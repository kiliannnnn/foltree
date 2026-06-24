import { mergeProps, splitProps, createSignal, createEffect, onCleanup, For, Show, type JSX } from "solid-js";

export interface MenubarMenuItem {
  label?: JSX.Element;
  /** Keyboard hint rendered in <kbd> on the right. */
  shortcut?: string;
  onClick?: () => void;
  danger?: boolean;
  divider?: boolean;
  disabled?: boolean;
}

export interface MenubarMenu {
  label: JSX.Element;
  items: MenubarMenuItem[];
}

export interface MenubarProps extends JSX.HTMLAttributes<HTMLDivElement> {
  menus: MenubarMenu[];
}

/** Horizontal application menu bar (File / Edit / View) with click-to-open menus. */
export function Menubar(props: MenubarProps) {
  const merged = mergeProps({ menus: [] as MenubarMenu[] }, props);
  const [local, rest] = splitProps(merged, ["menus", "style"]);

  const [open, setOpen] = createSignal<number | null>(null);
  let ref!: HTMLDivElement;

  createEffect(() => {
    if (open() == null) return;
    const onDoc = (e: MouseEvent) => { if (ref && !ref.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    onCleanup(() => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); });
  });

  return (
    <div
      ref={ref}
      role="menubar"
      style={{
        display: "inline-flex", "align-items": "center", gap: "1px",
        padding: "3px", background: "var(--surface)",
        border: "1px solid var(--border)", "border-radius": "var(--radius-md)", ...(local.style as JSX.CSSProperties),
      }}
      {...rest}
    >
      <For each={local.menus}>
        {(m, i) => {
          const on = () => open() === i();
          return (
            <div style={{ position: "relative" }}>
              <button
                type="button" role="menuitem" aria-haspopup="menu" aria-expanded={on()}
                onClick={() => setOpen(on() ? null : i())}
                onMouseEnter={() => { if (open() != null) setOpen(i()); }}
                class="gx-menubar-trigger"
                data-open={on()}
                style={{
                  display: "inline-flex", "align-items": "center", height: "26px", padding: "0 10px",
                  "font-size": "var(--text-base)", "font-family": "var(--font-sans)",
                  "font-weight": "var(--font-weight-medium)",
                  color: on() ? "var(--text)" : "var(--text-muted)",
                  background: on() ? "var(--surface-hover)" : "transparent",
                  border: "none", "border-radius": "var(--radius-sm)", cursor: "pointer",
                  transition: "var(--transition-colors)",
                }}
              >
                {m.label}
              </button>
              <Show when={on()}>
                <div role="menu" style={{
                  position: "absolute", top: "calc(100% + 5px)", left: "0", "z-index": "60",
                  "min-width": "190px", padding: "5px",
                  background: "var(--surface-raised)", border: "1px solid var(--border)",
                  "border-radius": "var(--radius-md)", "box-shadow": "var(--shadow-lg)",
                  animation: "gx-menu-in var(--duration-fast) var(--ease-entrance)",
                }}>
                  <For each={m.items}>
                    {(it) => (
                      <Show
                        when={!it.divider}
                        fallback={<div style={{ height: "1px", background: "var(--border-subtle)", margin: "5px 0" }} />}
                      >
                        <button
                          role="menuitem" type="button" disabled={it.disabled}
                          onClick={() => { setOpen(null); it.onClick?.(); }}
                          class="gx-menu-item"
                          style={{
                            display: "flex", "align-items": "center", gap: "10px", width: "100%",
                            padding: "7px 9px", "font-size": "var(--text-base)", "text-align": "left",
                            "font-family": "var(--font-sans)",
                            color: it.danger ? "var(--danger)" : "var(--text)",
                            background: "transparent", border: "none", "border-radius": "var(--radius-sm)",
                            cursor: it.disabled ? "not-allowed" : "pointer", opacity: it.disabled ? "0.5" : "1",
                            transition: "var(--transition-colors)",
                          }}
                        >
                          <span style={{ flex: "1" }}>{it.label}</span>
                          <Show when={it.shortcut}><kbd style={{ "font-size": "var(--text-2xs)", color: "var(--text-subtle)", "font-family": "var(--font-mono)" }}>{it.shortcut}</kbd></Show>
                        </button>
                      </Show>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          );
        }}
      </For>
      <style>{`
        @keyframes gx-menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: none; } }
        .gx-menubar-trigger[data-open="false"]:hover { background: var(--surface-hover); color: var(--text); }
        .gx-menu-item:hover:not(:disabled) { background: var(--surface-hover); }
      `}</style>
    </div>
  );
}
