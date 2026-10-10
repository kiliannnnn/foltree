//! The `✦ Galaxy` brand header shared by the menu, overview and dashboards.

use super::{symbols, theme};

/// One-line brand header: `✦ Galaxy  vX.Y.Z`.
pub fn header_line(version: &str) -> String {
    format!(
        "{} {}  {}",
        theme::brand(symbols::spark()),
        theme::brand("Galaxy"),
        theme::muted(&format!("v{version}")),
    )
}

pub fn print_header(version: &str) {
    println!("{}", header_line(version));
}
