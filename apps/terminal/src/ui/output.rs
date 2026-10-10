//! Small print helpers used by command renderers. Keeps the look consistent
//! (glyph + color + spacing) and centralizes the JSON-mode escape hatch.

use serde::Serialize;

use super::{symbols, theme};

pub fn success(message: &str) {
    println!("{} {}", theme::success(symbols::check()), message);
}

pub fn error_line(message: &str) {
    eprintln!("{} {}", theme::danger(symbols::cross()), message);
}

pub fn info(message: &str) {
    println!("{} {}", theme::info(symbols::dot()), message);
}

pub fn heading(title: &str) {
    println!("{}", theme::heading(title));
}

pub fn note(message: &str) {
    println!("{}", theme::muted(message));
}

/// Indented remediation hint, e.g. after an error.
pub fn hint(message: &str) {
    println!("  {} {}", theme::muted("→"), theme::muted(message));
}

/// A link line — links read in info blue.
pub fn url(link: &str) {
    println!("{}", theme::info(link));
}

/// Aligned `key   value` row for compact summaries.
pub fn kv(key: &str, value: &str) {
    println!("  {} {}", theme::muted(&format!("{key:<16}")), value);
}

/// Emit a value as pretty JSON (used in `--json` mode).
pub fn json_value<T: Serialize>(value: &T) -> anyhow::Result<()> {
    println!("{}", serde_json::to_string_pretty(value)?);
    Ok(())
}
