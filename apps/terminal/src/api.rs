//! Shared HTTP plumbing for the Foltree backend: base-URL resolution, a pooled
//! client, uniform success/error JSON handling, bearer auth and a browser opener.
//! Reused by the billing commands, the interactive menu and the TUI dashboard.

use std::env;
use std::process::Command;
use std::sync::OnceLock;

use anyhow::{Context, Result, bail};
use reqwest::{Client, RequestBuilder};
use serde::Deserialize;

use crate::commands::auth;
use crate::context::OutputCtx;

const API_BASE_ENV: &str = "FOLTREE_API_BASE";

/// Resolve the API base URL: `--api-base` flag → `FOLTREE_API_BASE` → `API_BASE`
/// → config file (`foltree config set api-base`) → `http://localhost:3000`.
pub fn api_base() -> String {
    OutputCtx::api_base()
        .or_else(|| env::var(API_BASE_ENV).ok())
        .or_else(|| env::var("API_BASE").ok())
        .or_else(crate::config::api_base)
        .unwrap_or_else(|| "http://localhost:3000".to_string())
        .trim_end_matches('/')
        .to_string()
}

/// A process-wide reqwest client (connection pooling).
pub fn client() -> Client {
    static CLIENT: OnceLock<Client> = OnceLock::new();
    CLIENT.get_or_init(Client::new).clone()
}

#[derive(Deserialize)]
struct ApiErrorBody {
    message: Option<String>,
    code: Option<String>,
}

/// Parse a successful JSON body, or surface the backend's `{ code, message }`
/// error as `code: message` (so the top-level renderer can attach hints).
pub async fn response_json<T: for<'de> Deserialize<'de>>(response: reqwest::Response) -> Result<T> {
    let status = response.status();
    if status.is_success() {
        return response.json::<T>().await.context("failed to parse API response");
    }
    let body = response.json::<ApiErrorBody>().await.ok();
    let message = body
        .as_ref()
        .and_then(|value| value.message.clone())
        .unwrap_or_else(|| format!("the API returned {status}"));
    let code = body
        .and_then(|value| value.code)
        .unwrap_or_else(|| "api_error".to_string());
    bail!("{code}: {message}")
}

/// Attach the current bearer token (from `--token`, env, or stored session).
pub async fn authenticated(request: RequestBuilder) -> Result<RequestBuilder> {
    Ok(request.bearer_auth(auth::access_token().await?))
}

/// Open a URL in the platform browser.
pub fn open_browser(url: &str) -> Result<()> {
    let status = if cfg!(target_os = "macos") {
        Command::new("open").arg(url).status()
    } else if cfg!(target_os = "windows") {
        Command::new("cmd").args(["/C", "start", "", url]).status()
    } else {
        Command::new("xdg-open").arg(url).status()
    }
    .context("failed to launch the system browser")?;
    if !status.success() {
        bail!("the browser command exited unsuccessfully");
    }
    Ok(())
}
