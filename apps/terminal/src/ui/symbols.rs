//! Status glyphs with ASCII fallbacks. Unicode is used on capable (color) TTYs;
//! plain ASCII otherwise so logs and dumb terminals stay readable.

use crate::context::OutputCtx;

fn glyph(fancy: &'static str, plain: &'static str) -> &'static str {
    if OutputCtx::color() { fancy } else { plain }
}

pub fn check() -> &'static str {
    glyph("✔", "+")
}

pub fn cross() -> &'static str {
    glyph("✖", "x")
}

pub fn dot() -> &'static str {
    glyph("●", "*")
}

pub fn warn() -> &'static str {
    glyph("⚠", "!")
}

pub fn star() -> &'static str {
    glyph("★", "*")
}

pub fn spark() -> &'static str {
    glyph("✦", "*")
}

/// Spinner frames for indicatif (braille when fancy, ASCII otherwise).
pub fn spinner_frames() -> &'static [&'static str] {
    if OutputCtx::color() {
        &["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
    } else {
        &["-", "\\", "|", "/"]
    }
}
