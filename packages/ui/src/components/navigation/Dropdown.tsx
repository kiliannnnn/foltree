import { mergeProps, splitProps, createSignal, createEffect, onCleanup, For, Show, type JSX } from "solid-js";

export interface DropdownItem {
  label?: JSX.Element;
  icon?: JSX.Element;
  onClick?: () => void;
  /** Renders in the danger color. */
  danger?: boolean;
  /** Renders a divider line instead of an item. */
  divider?: boolean;
  disabled?: boolean;
  /** Keyboard hint shown in <kbd> on the right. */
  shortcut?: string;
}

export interface DropdownProps {
  /** The clickable anchor (a single element). */
  trigger: JSX.Element;
  items?: DropdownItem[];
  /** @default "start" */
  align?: "start" | "end";
  /** Menu width in px. @default 200 */
  width?: number;
  style?: JSX.CSSProperties;
}

/**
 * Dropdown menu. Click the trigger to toggle a popover of items.
 * Note: the Solid port wraps the trigger in an inline-flex span (no cloneElement).
 */
export function Dropdown(props: DropdownProps) {
  const merged = mergeProps({ items: [] as DropdownItem[], align: "start" as const, width: 200 }, props);
  const [local] = splitProps(merged, ["trigger", "items", "align", "width", "style"]);

  const [open, setOpen] = createSignal(false);
  let ref!: HTMLDivElement;

  createEffect(() => {
    if (!open()) return;
    const onDoc = (e: MouseEvent) => { if (ref && !ref.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    onCleanup(() => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); });
  });

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-flex", ...(local.style as JSX.CSSProperties) }}>
      <span onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open()} style={{ display: "inline-flex" }}>
        {local.trigger}
      </span>
      <Show when={open()}>
        <div role="menu" style={{
          position: "absolute", top: "calc(100% + 6px)",
          ...(local.align === "end" ? { right: "0" } : { left: "0" }), "z-index": "60",
          "min-width": `${local.width}px`, padding: "5px",
          background: "var(--surface-raised)", border: "1px solid var(--border)",
          "border-radius": "var(--radius-md)", "box-shadow": "var(--shadow-lg)",
          animation: "gx-menu-in var(--duration-fast) var(--ease-entrance)",
        }}>
          <For each={local.items}>
            {(it) => (
              <Show
                when={!it.divider}
                fallback={<div style={{ height: "1px", background: "var(--border-subtle)", margin: "5px 0" }} />}
              >
                <button
                  role="menuitem" type="button" disabled={it.disabled}
                  onClick={() => { setOpen(false); it.onClick?.(); }}
                  class="gx-menu-item"
                  style={{
                    display: "flex", "align-items": "center", gap: "9px", width: "100%",
                    padding: "7px 9px", "font-size": "var(--text-base)", "text-align": "left",
                    "font-family": "var(--font-sans)",
                    color: it.danger ? "var(--danger)" : "var(--text)",
                    background: "transparent", border: "none", "border-radius": "var(--radius-sm)",
                    cursor: it.disabled ? "not-allowed" : "pointer", opacity: it.disabled ? "0.5" : "1",
                    transition: "var(--transition-colors)",
                  }}
                >
                  <Show when={it.icon}><span style={{ display: "inline-flex", width: "15px", height: "15px", color: it.danger ? "var(--danger)" : "var(--text-subtle)" }}>{it.icon}</span></Show>
                  <span style={{ flex: "1" }}>{it.label}</span>
                  <Show when={it.shortcut}><kbd style={{ "font-size": "var(--text-2xs)", color: "var(--text-subtle)", "font-family": "var(--font-mono)" }}>{it.shortcut}</kbd></Show>
                </button>
              </Show>
            )}
          </For>
        </div>
      </Show>
      <style>{`
        @keyframes gx-menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: none; } }
        .gx-menu-item:hover:not(:disabled) { background: var(--surface-hover); }
        .gx-menu-item:hover:not(:disabled) span:first-child { color: inherit; }`}</style>
    </div>
  );
}
