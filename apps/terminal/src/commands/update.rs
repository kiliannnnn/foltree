use std::{env, path::PathBuf, process};

#[cfg(unix)]
use std::os::unix::fs::PermissionsExt;

use anyhow::{Context, Result, bail};
use indicatif::{ProgressBar, ProgressStyle};
use reqwest::Client;
use semver::Version;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use tokio::{fs, io::AsyncWriteExt};

use crate::context::OutputCtx;
use crate::ui::output;

const RELEASE_REPO_ENV: &str = "FOLTREE_RELEASE_REPO";
const RELEASE_TAG_ENV: &str = "FOLTREE_RELEASE_TAG";

pub async fn run(tag_arg: Option<String>) -> Result<()> {
    let release_repo = release_repo()?;
    let requested_tag = tag_arg
        .or_else(|| env::var(RELEASE_TAG_ENV).ok())
        .filter(|tag| tag != "latest");
    let artifact = select_artifact().context("unsupported platform")?;
    let client = Client::builder().build()?;
    let release_tag = match requested_tag {
        Some(tag) => tag,
        None => {
            let tag = latest_release_tag(&client, &release_repo).await?;
            if is_current_or_older(&tag)? {
                if OutputCtx::json() {
                    return output::json_value(&serde_json::json!({
                        "updated": false, "version": env!("CARGO_PKG_VERSION")
                    }));
                }
                output::success(&format!(
                    "foltree {} is already up to date",
                    env!("CARGO_PKG_VERSION")
                ));
                return Ok(());
            }
            tag
        }
    };
    validate_release_tag(&release_tag)?;

    let base_url = format!(
        "https://github.com/{}/releases/download/{}",
        release_repo, release_tag
    );
    let url = format!("{}/{}", base_url, artifact);

    let current = env::current_exe().context("failed to locate foltree executable")?;
    let parent = current
        .parent()
        .context("failed to determine install directory")?
        .to_path_buf();
    let staging = parent.join(format!(".foltree-update-{}-{}", release_tag, process::id()));

    let expected_checksum = fetch_checksum(&client, &base_url, artifact).await?;
    let mut resp = client
        .get(&url)
        .send()
        .await?
        .error_for_status()
        .with_context(|| format!("failed to download {}", url))?;

    let mut file = fs::File::create(&staging)
        .await
        .context("failed to create update file")?;

    // Progress bar when we have a content length on a color-capable TTY.
    let progress = match (OutputCtx::color(), resp.content_length()) {
        (true, Some(total)) => {
            let pb = ProgressBar::new(total);
            pb.set_style(
                ProgressStyle::with_template("  {bar:30.yellow/dim} {bytes}/{total_bytes}")
                    .unwrap()
                    .progress_chars("█▉ "),
            );
            Some(pb)
        }
        _ => None,
    };

    while let Some(chunk) = resp.chunk().await? {
        file.write_all(&chunk)
            .await
            .context("failed to write update chunk")?;
        if let Some(pb) = &progress {
            pb.inc(chunk.len() as u64);
        }
    }
    if let Some(pb) = &progress {
        pb.finish_and_clear();
    }

    file.flush().await?;
    drop(file);

    verify_checksum(&staging, &expected_checksum).await?;
    make_executable(&staging).await?;
    replace_binary(&staging, &current).await?;

    if OutputCtx::json() {
        return output::json_value(&serde_json::json!({ "updated": true, "tag": release_tag }));
    }
    output::success(&format!("Updated foltree to {release_tag}"));
    Ok(())
}

#[derive(Deserialize)]
struct LatestRelease {
    tag_name: String,
}

fn release_repo() -> Result<String> {
    let repo = env::var(RELEASE_REPO_ENV).with_context(|| {
        format!("set {RELEASE_REPO_ENV}=owner/repo before running foltree update")
    })?;
    validate_release_repo(&repo)?;
    Ok(repo)
}

fn validate_release_repo(repo: &str) -> Result<()> {
    let mut parts = repo.split('/');
    let owner = parts.next().unwrap_or_default();
    let name = parts.next().unwrap_or_default();
    if parts.next().is_some() || !is_safe_github_segment(owner) || !is_safe_github_segment(name) {
        bail!("invalid {RELEASE_REPO_ENV}: expected owner/repo");
    }
    Ok(())
}

fn is_safe_github_segment(value: &str) -> bool {
    !value.is_empty()
        && value.chars().all(|character| {
            character.is_ascii_alphanumeric() || matches!(character, '.' | '_' | '-')
        })
}

async fn latest_release_tag(client: &Client, release_repo: &str) -> Result<String> {
    let url = format!(
        "https://api.github.com/repos/{}/releases/latest",
        release_repo
    );
    let release = client
        .get(url)
        .header("User-Agent", "foltree-updater")
        .send()
        .await
        .context("failed to query the latest foltree release")?
        .error_for_status()
        .context("failed to query the latest foltree release")?
        .json::<LatestRelease>()
        .await
        .context("failed to parse the latest foltree release")?;

    Ok(release.tag_name)
}

fn is_current_or_older(release_tag: &str) -> Result<bool> {
    let latest = parse_version(release_tag)?;
    let current = parse_version(env!("CARGO_PKG_VERSION"))?;
    Ok(latest <= current)
}

fn parse_version(value: &str) -> Result<Version> {
    Version::parse(value.trim_start_matches('v'))
        .with_context(|| format!("invalid release version: {}", value))
}

fn validate_release_tag(tag: &str) -> Result<()> {
    if tag.is_empty()
        || !tag.chars().all(|character| {
            character.is_ascii_alphanumeric() || matches!(character, '.' | '_' | '-')
        })
    {
        bail!("invalid release tag: {}", tag);
    }
    Ok(())
}

async fn fetch_checksum(client: &Client, base_url: &str, artifact: &str) -> Result<String> {
    let url = format!("{}/checksums.txt", base_url);
    let manifest = client
        .get(&url)
        .send()
        .await?
        .error_for_status()
        .with_context(|| format!("failed to download {}", url))?
        .text()
        .await?;

    manifest
        .lines()
        .filter_map(|line| {
            let mut fields = line.split_whitespace();
            Some((fields.next()?, fields.next()?))
        })
        .find_map(|(checksum, filename)| (filename == artifact).then(|| checksum.to_string()))
        .with_context(|| format!("checksum not found for {}", artifact))
}

async fn verify_checksum(path: &PathBuf, expected: &str) -> Result<()> {
    let bytes = fs::read(path)
        .await
        .context("failed to read downloaded update")?;
    let actual = format!("{:x}", Sha256::digest(bytes));
    if actual != expected {
        bail!("checksum mismatch for downloaded update");
    }
    Ok(())
}

#[cfg(unix)]
async fn make_executable(path: &PathBuf) -> Result<()> {
    let mut permissions = fs::metadata(path).await?.permissions();
    permissions.set_mode(0o755);
    fs::set_permissions(path, permissions)
        .await
        .context("failed to make updated binary executable")
}

#[cfg(not(unix))]
async fn make_executable(_path: &PathBuf) -> Result<()> {
    Ok(())
}

fn select_artifact() -> Option<&'static str> {
    match (env::consts::OS, env::consts::ARCH) {
        ("macos", "x86_64") => Some("foltree-macos-amd64"),
        ("macos", "aarch64") => Some("foltree-macos-arm64"),
        ("linux", "x86_64") => Some("foltree-linux-amd64"),
        ("windows", "x86_64") => Some("foltree-win-amd64.exe"),
        _ => None,
    }
}

#[cfg(not(target_os = "windows"))]
async fn replace_binary(tmp: &PathBuf, dest: &PathBuf) -> Result<()> {
    fs::rename(tmp, dest)
        .await
        .context("failed to install updated binary")?;
    Ok(())
}

#[cfg(target_os = "windows")]
async fn replace_binary(tmp: &PathBuf, dest: &PathBuf) -> Result<()> {
    let staged = dest.with_extension("new");
    fs::rename(tmp, &staged)
        .await
        .context("failed to stage windows update")?;
    let cmd = format!(
        "ping -n 5 127.0.0.1 >nul & move /Y \"{}\" \"{}\"",
        staged.display(),
        dest.display()
    );
    process::Command::new("cmd")
        .args(["/C", &cmd])
        .spawn()
        .context("failed to schedule windows update")?;
    println!(
        "Scheduled {} to replace the running binary",
        staged.display()
    );
    Ok(())
}
