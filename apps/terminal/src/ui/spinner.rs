//! Indicatif spinner helpers. Spinners only render on a color-capable TTY, so
//! piped/JSON output stays clean.

use std::time::Duration;

use indicatif::{ProgressBar, ProgressStyle};

use super::symbols;
use crate::context::OutputCtx;

fn spinner(message: &str) -> Option<ProgressBar> {
    if !OutputCtx::color() {
        return None;
    }
    let pb = ProgressBar::new_spinner();
    let style = ProgressStyle::with_template("{spinner:.yellow} {msg}")
        .unwrap()
        .tick_strings(symbols::spinner_frames());
    pb.set_style(style);
    pb.enable_steady_tick(Duration::from_millis(90));
    pb.set_message(message.to_string());
    Some(pb)
}

/// Run an async operation while showing a spinner, clearing it when done.
pub async fn with_spinner<F, T>(message: &str, future: F) -> T
where
    F: std::future::Future<Output = T>,
{
    let pb = spinner(message);
    let result = future.await;
    if let Some(pb) = pb {
        pb.finish_and_clear();
    }
    result
}
