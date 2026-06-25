//! Borderless comfy-table builder themed to the brand. Styling is driven through
//! comfy-table's own color API (not embedded ANSI) so column widths stay correct.

use comfy_table::presets::NOTHING;
use comfy_table::{ContentArrangement, Table};

pub use comfy_table::{Cell, Color};

use crate::context::OutputCtx;

/// Brand amber `#c9742a`.
pub const AMBER: Color = Color::Rgb { r: 0xc9, g: 0x74, b: 0x2a };
/// Muted gray `#6b7787`.
pub const MUTED: Color = Color::Rgb { r: 0x6b, g: 0x77, b: 0x87 };

/// A clean, border-free table that respects our global color decision. Columns
/// size to their content (no terminal-width probing), which keeps small tables
/// stable across terminals, pseudo-ttys and CI.
pub fn base() -> Table {
    let mut table = Table::new();
    table
        .load_preset(NOTHING)
        .set_content_arrangement(ContentArrangement::Disabled);
    if OutputCtx::color() {
        table.enforce_styling();
    } else {
        table.force_no_tty();
    }
    table
}
