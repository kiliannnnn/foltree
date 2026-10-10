use anyhow::Result;
use serde_json::json;

use crate::api;
use crate::commands::auth;
use crate::config;
use crate::context::OutputCtx;
use crate::ui::{output, symbols, theme};

/// Health check: resolved API URL, backend reachability, session validity and
/// where settings are read from. Degrades gracefully when the API is down.
pub async fn run() -> Result<()> {
    let base = api::api_base();
    let reachable = api::client()
        .get(format!("{base}/billing/status"))
        .send()
        .await
        .map(|response| response.status().is_success())
        .unwrap_or(false);
    let session = auth::current_session().await.ok().flatten();
    let config_path = config::path().map(|path| path.display().to_string());
    let store = auth::session_location();

    if OutputCtx::json() {
        return output::json_value(&json!({
            "apiBase": base,
            "apiReachable": reachable,
            "signedIn": session.is_some(),
            "user": session.as_ref().map(|value| json!({ "id": value.user.id, "email": value.user.email })),
            "sessionStore": store,
            "configPath": config_path,
        }));
    }

    output::heading("Galaxy doctor");
    row(theme::muted(symbols::dot()), "API URL", &base);
    row(mark(reachable), "API reachable", &base);
    row(
        mark(session.is_some()),
        "Signed in",
        &session
            .as_ref()
            .map(|value| value.user.label().to_string())
            .unwrap_or_else(|| "no session".into()),
    );
    row(theme::muted(symbols::dot()), "Session store", store);
    row(
        theme::muted(symbols::dot()),
        "Config",
        &config_path.unwrap_or_else(|| "(using defaults)".into()),
    );
    Ok(())
}

fn mark(ok: bool) -> String {
    if ok {
        theme::success(symbols::check())
    } else {
        theme::danger(symbols::cross())
    }
}

fn row(mark: String, name: &str, detail: &str) {
    println!("  {mark} {name:<14} {}", theme::muted(detail));
}
