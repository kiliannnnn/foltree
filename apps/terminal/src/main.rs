mod api;
mod cli;
mod commands;
mod config;
mod context;
mod dashboard;
mod menu;
mod ui;

use std::process::ExitCode;

use tracing_subscriber::{EnvFilter, fmt};

#[tokio::main]
async fn main() -> ExitCode {
    init_tracing();
    match cli::run_cli().await {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            render_error(&error);
            ExitCode::FAILURE
        }
    }
}

/// Top-level error renderer. Honors `--json`, otherwise prints a red `✖` line
/// plus a remediation hint for a few well-known billing/auth error codes.
fn render_error(error: &anyhow::Error) {
    let message = error.to_string();
    if context::OutputCtx::json() {
        let (code, msg) = split_code(&message);
        let _ = ui::output::json_value(&serde_json::json!({
            "error": { "code": code, "message": msg }
        }));
        return;
    }
    let (code, msg) = split_code(&message);
    ui::output::error_line(msg);
    if let Some(hint) = hint_for(code) {
        ui::output::hint(hint);
    }
}

/// Billing errors are formatted as `code: message`; pull the code apart when present.
fn split_code(message: &str) -> (Option<&str>, &str) {
    match message.split_once(": ") {
        Some((code, rest)) if !code.contains(' ') => (Some(code), rest),
        _ => (None, message),
    }
}

fn hint_for(code: Option<&str>) -> Option<&'static str> {
    match code? {
        "authentication_required" | "invalid_session" => Some("run `foltree auth login`"),
        "subscription_exists" => Some("you already have a plan — use `foltree subscription change`"),
        "subscription_not_found" => Some("you have no active subscription yet"),
        "billing_unavailable" | "billing_persistence_unavailable" => {
            Some("billing is not configured on the server — try `foltree doctor`")
        }
        _ => None,
    }
}

fn init_tracing() {
    // Stay quiet by default so the styled output isn't drowned in logs; opt in
    // with RUST_LOG=debug etc.
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("warn"));
    fmt().with_env_filter(filter).with_writer(std::io::stderr).init();
}
