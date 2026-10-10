use std::env;
use std::path::PathBuf;

use anyhow::{Context, Result, bail};
use keyring::Entry;
use reqwest::StatusCode;
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::api;
use crate::context::OutputCtx;
use crate::ui::{output, prompts, theme};

const SERVICE: &str = "foltree";
const ACCOUNT: &str = "session";
const ACCESS_TOKEN_ENV: &str = "FOLTREE_ACCESS_TOKEN";

/// The session persisted in the OS credential store.
#[derive(Clone, Deserialize, Serialize)]
pub struct StoredSession {
    pub access_token: String,
    pub refresh_token: String,
    pub user: AccountUser,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct AccountUser {
    pub id: String,
    pub email: Option<String>,
}

impl AccountUser {
    /// Best display label for the account (email, falling back to id).
    pub fn label(&self) -> &str {
        self.email.as_deref().unwrap_or(&self.id)
    }
}

// Shape returned by the API's `/auth/signin` and `/auth/refresh` routes.
#[derive(Deserialize)]
struct AuthResponse {
    session: SessionPart,
    user: UserPart,
}
#[derive(Deserialize)]
struct SessionPart {
    access_token: String,
    refresh_token: String,
}
#[derive(Deserialize)]
struct UserPart {
    id: String,
    #[serde(default)]
    email: Option<String>,
}
#[derive(Deserialize)]
struct AuthError {
    error: Option<String>,
}

// ---- Session store: OS keychain with a verified file fallback ------------
//
// The OS keychain is preferred, but it can silently fail for unsigned dev
// binaries, locked keychains or headless/CI environments. So we write, then
// read back to confirm it actually persisted; if not, we fall back to a 0600
// file under the config dir. `load` checks the keychain first, then the file.

fn keyring_set(payload: &str) -> bool {
    Entry::new(SERVICE, ACCOUNT)
        .and_then(|entry| entry.set_password(payload))
        .is_ok()
}

fn keyring_get() -> Option<String> {
    Entry::new(SERVICE, ACCOUNT)
        .and_then(|entry| entry.get_password())
        .ok()
}

fn keyring_delete() {
    if let Ok(entry) = Entry::new(SERVICE, ACCOUNT) {
        let _ = entry.delete_credential();
    }
}

fn session_file() -> Option<PathBuf> {
    crate::config::path().and_then(|path| path.parent().map(|dir| dir.join("session.json")))
}

fn file_set(payload: &str) -> Result<()> {
    let path = session_file().context("could not determine a config directory")?;
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).context("failed to create the config directory")?;
    }
    std::fs::write(&path, payload).context("failed to write the session file")?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o600));
    }
    Ok(())
}

fn file_get() -> Option<String> {
    session_file().and_then(|path| std::fs::read_to_string(path).ok())
}

fn file_delete() {
    if let Some(path) = session_file() {
        let _ = std::fs::remove_file(path);
    }
}

fn save(session: &StoredSession) -> Result<()> {
    let payload = serde_json::to_string(session)?;
    // Trust the keychain only if it reads back what we just wrote.
    if keyring_set(&payload) && keyring_get().as_deref() == Some(payload.as_str()) {
        file_delete();
        return Ok(());
    }
    file_set(&payload)
}

fn load() -> Result<Option<StoredSession>> {
    let raw = keyring_get().or_else(file_get);
    match raw {
        Some(value) => Ok(Some(
            serde_json::from_str(&value).context("stored session is invalid")?,
        )),
        None => Ok(None),
    }
}

/// Where the active session currently lives — surfaced by `foltree doctor`.
pub fn session_location() -> &'static str {
    if keyring_get().is_some() {
        "OS keychain"
    } else if file_get().is_some() {
        "config file"
    } else {
        "not signed in"
    }
}

/// Parse an `{ session, user }` auth response, or surface the API's `{ error }`.
async fn parse_session(response: reqwest::Response) -> Result<StoredSession> {
    let status = response.status();
    if !status.is_success() {
        let message = response
            .json::<AuthError>()
            .await
            .ok()
            .and_then(|body| body.error)
            .unwrap_or_else(|| format!("authentication failed ({status})"));
        bail!("{message}");
    }
    let body = response
        .json::<AuthResponse>()
        .await
        .context("invalid auth response from the API")?;
    Ok(StoredSession {
        access_token: body.session.access_token,
        refresh_token: body.session.refresh_token,
        user: AccountUser {
            id: body.user.id,
            email: body.user.email,
        },
    })
}

/// Load and refresh the stored session without printing anything — used by the
/// banner, interactive menu and dashboard to greet the signed-in user.
pub async fn current_session() -> Result<Option<StoredSession>> {
    match load()? {
        Some(session) => Ok(Some(refresh(session).await?)),
        None => Ok(None),
    }
}

pub async fn login(email_arg: Option<String>) -> Result<()> {
    let email = match email_arg {
        Some(value) => value,
        None => {
            if !OutputCtx::interactive() {
                bail!("provide --email when running without an interactive terminal");
            }
            prompts::text("Email")?
        }
    };
    if !OutputCtx::interactive() {
        bail!("a terminal is required to read your password");
    }
    let password = prompts::password("Password")?;

    let base = api::api_base();
    let response = api::client()
        .post(format!("{base}/auth/signin"))
        .json(&json!({ "email": email, "password": password }))
        .send()
        .await
        .context("failed to contact the API")?;
    let session = parse_session(response).await?;
    save(&session)?;

    if OutputCtx::json() {
        return output::json_value(&json!({
            "user": { "id": session.user.id, "email": session.user.email }
        }));
    }
    output::success(&format!("Signed in as {}", theme::bold(session.user.label())));
    Ok(())
}

async fn refresh(session: StoredSession) -> Result<StoredSession> {
    let base = api::api_base();
    let response = api::client()
        .post(format!("{base}/auth/refresh"))
        .json(&json!({ "refresh_token": session.refresh_token }))
        .send()
        .await
        .context("failed to refresh the session")?;
    if response.status() == StatusCode::UNAUTHORIZED {
        bail!("stored session has expired; run `foltree auth login`");
    }
    let refreshed = parse_session(response).await?;
    save(&refreshed)?;
    Ok(refreshed)
}

pub async fn access_token() -> Result<String> {
    if let Some(token) = OutputCtx::token().or_else(|| env::var(ACCESS_TOKEN_ENV).ok()) {
        return Ok(token);
    }
    let session = load()?.context("not signed in; run `foltree auth login` or pass --token")?;
    Ok(refresh(session).await?.access_token)
}

pub async fn status() -> Result<()> {
    let session = current_session().await?;
    if OutputCtx::json() {
        return output::json_value(&json!({
            "signedIn": session.is_some(),
            "user": session.as_ref().map(|value| json!({ "id": value.user.id, "email": value.user.email })),
        }));
    }
    match session {
        Some(session) => {
            output::success(&format!("Signed in as {}", theme::bold(session.user.label())));
            output::kv("User ID", &theme::muted(&session.user.id));
        }
        None => output::info("Not signed in."),
    }
    Ok(())
}

pub async fn logout() -> Result<()> {
    // Best-effort server-side revoke before clearing the local credential.
    if let Ok(Some(session)) = load() {
        let base = api::api_base();
        let _ = api::client()
            .post(format!("{base}/auth/signout"))
            .json(&json!({ "refresh_token": session.refresh_token }))
            .send()
            .await;
    }
    keyring_delete();
    file_delete();
    if OutputCtx::json() {
        return output::json_value(&json!({ "signedOut": true }));
    }
    output::success("Signed out.");
    Ok(())
}
