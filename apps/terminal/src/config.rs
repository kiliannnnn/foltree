//! Persistent user configuration (`~/.config/galaxy/config.toml`). Lets an
//! installed CLI remember settings — chiefly the API base URL — so users set it
//! once instead of relying on a working-directory `.env` or per-call flags.
//!
//! Resolution order for a setting is: explicit flag → environment → this file →
//! built-in default (handled at each use site, e.g. `api::api_base`).

use std::fs;
use std::path::PathBuf;
use std::sync::OnceLock;

use anyhow::{Context, Result, bail};
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::context::OutputCtx;
use crate::ui::output;

/// The on-disk config. Keep fields general and optional so the template can grow
/// without breaking existing files.
#[derive(Clone, Default, Deserialize, Serialize)]
#[serde(default)]
pub struct ConfigFile {
    pub api_base: Option<String>,
}

/// The keys exposed through `foltree config get/set` (kebab-case for the CLI).
const KEYS: &[&str] = &["api-base"];

/// Path to the config file, honoring `XDG_CONFIG_HOME` then `$HOME`/`%APPDATA%`.
pub fn path() -> Option<PathBuf> {
    let base = std::env::var_os("XDG_CONFIG_HOME")
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|home| PathBuf::from(home).join(".config")))
        .or_else(|| std::env::var_os("APPDATA").map(PathBuf::from))?;
    Some(base.join("foltree").join("config.toml"))
}

fn read() -> ConfigFile {
    let Some(path) = path() else {
        return ConfigFile::default();
    };
    match fs::read_to_string(&path) {
        Ok(text) => toml::from_str(&text).unwrap_or_default(),
        Err(_) => ConfigFile::default(),
    }
}

fn write(config: &ConfigFile) -> Result<PathBuf> {
    let path = path().context("could not determine a config directory")?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).context("failed to create the config directory")?;
    }
    let text = toml::to_string_pretty(config).context("failed to serialize config")?;
    fs::write(&path, text).context("failed to write the config file")?;
    Ok(path)
}

/// Cached `api_base` from the config file (read once per process).
pub fn api_base() -> Option<String> {
    static CACHE: OnceLock<Option<String>> = OnceLock::new();
    CACHE.get_or_init(|| read().api_base).clone()
}

// ---- `galaxy config` command ---------------------------------------------

pub fn set(key: &str, value: &str) -> Result<()> {
    let mut config = read();
    match key {
        "api-base" | "api_base" => config.api_base = Some(value.to_string()),
        other => bail!("unknown key '{other}' (known: {})", KEYS.join(", ")),
    }
    let path = write(&config)?;
    if OutputCtx::json() {
        return output::json_value(&json!({ "key": key, "value": value, "path": path }));
    }
    output::success(&format!("Set {key} = {value}"));
    output::hint(&format!("saved to {}", path.display()));
    Ok(())
}

pub fn get(key: Option<String>) -> Result<()> {
    let config = read();
    if OutputCtx::json() {
        return output::json_value(&config);
    }
    match key.as_deref() {
        Some("api-base") | Some("api_base") => {
            output::note(config.api_base.as_deref().unwrap_or("(unset)"))
        }
        Some(other) => bail!("unknown key '{other}' (known: {})", KEYS.join(", ")),
        None => {
            output::kv("api-base", config.api_base.as_deref().unwrap_or("(unset)"));
        }
    }
    Ok(())
}

pub fn show_path() -> Result<()> {
    let path = path().context("could not determine a config directory")?;
    if OutputCtx::json() {
        return output::json_value(&json!({ "path": path }));
    }
    println!("{}", path.display());
    Ok(())
}
