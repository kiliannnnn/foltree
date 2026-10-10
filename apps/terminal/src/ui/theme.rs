//! Brand palette → truecolor ANSI. Values mirror the Galaxy design-system tokens
//! (`packages/ui/src/tokens/colors.css`, Observatory identity) so the CLI looks
//! like the rest of the product. Every helper is a no-op when color is disabled.

use owo_colors::Style;

use crate::context::OutputCtx;

fn paint(text: &str, style: Style) -> String {
    if OutputCtx::color() {
        style.style(text).to_string()
    } else {
        text.to_string()
    }
}

// ---- Brand: sodium amber -------------------------------------------------
/// Bold brand mark used for the banner / headings.
pub fn brand(text: &str) -> String {
    paint(text, Style::new().truecolor(0xc9, 0x74, 0x2a).bold())
}

/// Section heading (deep amber `#a85e1d`, bold).
pub fn heading(text: &str) -> String {
    paint(text, Style::new().truecolor(0xa8, 0x5e, 0x1d).bold())
}

// ---- Signal + semantic hues ---------------------------------------------
/// Observatory teal `#2f7d7a`.
pub fn teal(text: &str) -> String {
    paint(text, Style::new().truecolor(0x2f, 0x7d, 0x7a))
}

pub fn success(text: &str) -> String {
    paint(text, Style::new().truecolor(0x1f, 0x7d, 0x52))
}

pub fn warning(text: &str) -> String {
    paint(text, Style::new().truecolor(0xb8, 0x86, 0x0b))
}

pub fn danger(text: &str) -> String {
    paint(text, Style::new().truecolor(0xc0, 0x43, 0x2e))
}

pub fn info(text: &str) -> String {
    paint(text, Style::new().truecolor(0x2f, 0x7d, 0x9c))
}

// ---- Neutrals ------------------------------------------------------------
/// Muted gray `#6b7787` for secondary text.
pub fn muted(text: &str) -> String {
    paint(text, Style::new().truecolor(0x6b, 0x77, 0x87))
}

pub fn bold(text: &str) -> String {
    paint(text, Style::new().bold())
}
