// Shared Tailwind utility-class strings for recurring navigation/menu patterns.
// These are plain Tailwind classes (token-backed arbitrary values) — no CSS rules,
// fully purgeable — kept here only to stay DRY across Nav, Lang and Avatar.

/** Vertical menu list container (ul). */
export const MENU = "m-0 flex list-none flex-col gap-1 p-1.5";

/** Single menu entry (a/button): muted text, hover + data-active highlight. */
export const MENU_ITEM =
	"flex items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium text-muted-foreground no-underline transition-colors hover:bg-[var(--surface-hover)] hover:text-foreground data-[active=true]:bg-[var(--surface-hover)] data-[active=true]:text-foreground";

/** Dashed empty-state / placeholder panel. */
export const PANEL_DASHED = "rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)]";

/** Floating dropdown surface. Position (left/right/top) is supplied per use. */
export const POPOVER =
	"absolute z-[120] min-w-[13rem] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-lg)]";

/** Muted text link that darkens to full text colour on hover. */
export const LINK_MUTED = "text-muted-foreground no-underline transition-colors hover:text-foreground";

/** Ghost icon trigger (menu/avatar toggles) sized for a responsive child icon. */
export const ICON_ACTION =
	"inline-flex h-9 w-9 flex-none items-center justify-center rounded-[var(--radius-md)] text-muted-foreground transition-colors hover:bg-[var(--surface-hover)] hover:text-foreground";

/** Large circular floating action button (mobile FAB stack). */
export const FAB_BUTTON =
	"inline-flex h-12 w-12 flex-none items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-muted-foreground shadow-[var(--shadow-md)] transition-colors hover:bg-[var(--surface-hover)] hover:text-foreground";
