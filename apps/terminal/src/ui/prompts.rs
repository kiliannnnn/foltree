//! Thin wrappers over `inquire` so command/menu code stays readable and we can
//! theme all prompts in one place later.

use anyhow::{Context, Result};
use inquire::{Confirm, Password, Select, Text};

pub fn text(message: &str) -> Result<String> {
    Text::new(message).prompt().context("prompt cancelled")
}

pub fn text_with_default(message: &str, default: &str) -> Result<String> {
    Text::new(message)
        .with_default(default)
        .prompt()
        .context("prompt cancelled")
}

pub fn password(message: &str) -> Result<String> {
    Password::new(message)
        .without_confirmation()
        .prompt()
        .context("prompt cancelled")
}

pub fn confirm(message: &str, default: bool) -> Result<bool> {
    Confirm::new(message)
        .with_default(default)
        .prompt()
        .context("prompt cancelled")
}

/// Single-choice select over any `Display` options. Returns the chosen value.
pub fn select<T: std::fmt::Display>(message: &str, options: Vec<T>) -> Result<T> {
    Select::new(message, options)
        .prompt()
        .context("prompt cancelled")
}
