import { mergeProps, splitProps, createSignal, createMemo, createEffect, onCleanup, For, Show, type JSX } from "solid-js";

export interface Command {
  /** Stable unique id. */
  id: string;
  label: JSX.Element;
  /** Muted trailing text after the label. */
  hint?: string;
  icon?: JSX.Element;
  /** Keyboard hint shown on the right. */
  shortcut?: string;
  /** Group heading this command sits under. */
  group?: string;
  /** Extra terms to match against when filtering. */
  keywords?: string[];
  /** Run when the command is chosen. */
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose?: () => void;
  commands: Command[];
  /** @default "Type a command or search…" */
  placeholder?: string;
  /** @default "No results" */
  emptyText?: string;
  /** Max width in px. @default 540 */
  width?: number;
}

/** ⌘K command palette — modal fuzzy search over grouped commands with full keyboard nav. */
export function CommandPalette(props: CommandPaletteProps) {
  const merged = mergeProps(
    { commands: [] as Command[], placeholder: "Type a command or search…", emptyText: "No results", width: 540 },
    props,
  );
  const [local] = splitProps(merged, ["open", "onClose", "commands", "placeholder", "emptyText", "width"]);

  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  let inputRef!: HTMLInputElement;
  let listRef!: HTMLDivElement;

  createEffect(() => {
    if (local.open) { setQuery(""); setActive(0); setTimeout(() => inputRef?.focus(), 20); }
  });

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return local.commands;
    return local.commands.filter((c) => {
      const hay = [typeof c.label === "string" ? c.label : "", c.hint, c.group, ...(c.keywords || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });
  });

  const groups = createMemo<[string, { cmd: Command; index: number }[]][]>(() => {
    const map = new Map<string, { cmd: Command; index: number }[]>();
    filtered().forEach((c, i) => {
      const g = c.group || "";
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push({ cmd: c, index: i });
    });
    return [...map.entries()];
  });

  const run = (c: Command | undefined) => { if (!c) return; local.onClose?.(); c.onSelect?.(); };

  createEffect(() => {
    if (!local.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") local.onClose?.();
      else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered().length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
      else if (e.key === "Enter") { e.preventDefault(); run(filtered()[active()]); }
    };
    document.addEventListener("keydown", onKey);
    onCleanup(() => document.removeEventListener("keydown", onKey));
  });

  // keep the active row in view without scrollIntoView
  createEffect(() => {
    active();
    const list = listRef;
    if (!list) return;
    const el = list.querySelector(`[data-idx="${active()}"]`) as HTMLElement | null;
    if (!el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  });

  return (
    <Show when={local.open}>
      <div
        role="dialog" aria-modal="true" aria-label="Command palette"
        onMouseDown={(e) => { if (e.target === e.currentTarget) local.onClose?.(); }}
        style={{
          position: "fixed", inset: "0", "z-index": "120",
          display: "flex", "align-items": "flex-start", "justify-content": "center",
          padding: "12vh 16px 16px",
          background: "var(--overlay)", "backdrop-filter": "blur(2px)",
          animation: "gx-fade var(--duration-fast) var(--ease-standard)",
        }}
      >
            <div style={{
              width: "100%", "max-width": `${local.width}px`, "max-height": "min(60vh, 460px)",
              display: "flex", "flex-direction": "column", overflow: "hidden",
              background: "var(--surface-raised)", border: "1px solid var(--border)",
              "border-radius": "var(--radius-xl)", "box-shadow": "var(--shadow-xl)",
              animation: "gx-cmd-in var(--duration-normal) var(--ease-entrance)",
            }}>
              <div style={{ display: "flex", "align-items": "center", gap: "10px", padding: "13px 16px", "border-bottom": "1px solid var(--border-subtle)" }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--text-subtle)" stroke-width="2" stroke-linecap="round" style={{ flex: "none" }}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
                <input
                  ref={inputRef} type="text" value={query()} placeholder={local.placeholder}
                  onInput={(e) => { setQuery(e.currentTarget.value); setActive(0); }}
                  style={{ flex: "1", "min-width": "0", border: "none", outline: "none", background: "transparent", "font-size": "var(--text-md)", "font-family": "var(--font-sans)", color: "var(--text)" }}
                />
                <kbd style={{ "font-size": "var(--text-2xs)", color: "var(--text-subtle)", "font-family": "var(--font-mono)", border: "1px solid var(--border)", "border-radius": "var(--radius-xs)", padding: "1px 5px", flex: "none" }}>Esc</kbd>
              </div>
              <div ref={listRef} style={{ "overflow-y": "auto", padding: "6px" }}>
                <Show when={filtered().length === 0}>
                  <div style={{ padding: "26px 16px", "text-align": "center", "font-size": "var(--text-base)", color: "var(--text-subtle)" }}>{local.emptyText}</div>
                </Show>
                <For each={groups()}>
                  {([g, cmds]) => (
                    <div style={{ "margin-bottom": "4px" }}>
                      <Show when={g}>
                        <div style={{ padding: "8px 9px 4px", "font-size": "var(--text-2xs)", "font-weight": "600", "letter-spacing": "0.06em", "text-transform": "uppercase", color: "var(--text-subtle)" }}>{g}</div>
                      </Show>
                      <For each={cmds}>
                        {(entry) => {
                          const c = entry.cmd;
                          const i = entry.index;
                          const on = () => i === active();
                          return (
                            <div
                              data-idx={i} role="option" aria-selected={on()}
                              onMouseEnter={() => setActive(i)}
                              onMouseDown={(e) => { e.preventDefault(); run(c); }}
                              style={{
                                display: "flex", "align-items": "center", gap: "11px", padding: "9px 10px",
                                "border-radius": "var(--radius-md)", cursor: "pointer",
                                background: on() ? "var(--surface-hover)" : "transparent",
                              }}
                            >
                              <Show when={c.icon}><span style={{ display: "inline-flex", width: "17px", height: "17px", flex: "none", color: on() ? "var(--accent)" : "var(--text-subtle)" }}>{c.icon}</span></Show>
                              <span style={{ flex: "1", "min-width": "0", "font-size": "var(--text-base)", color: "var(--text)", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
                                {c.label}
                                <Show when={c.hint}><span style={{ color: "var(--text-subtle)", "margin-left": "8px", "font-size": "var(--text-sm)" }}>{c.hint}</span></Show>
                              </span>
                              <Show when={c.shortcut}><kbd style={{ "font-size": "var(--text-2xs)", color: "var(--text-subtle)", "font-family": "var(--font-mono)", flex: "none" }}>{c.shortcut}</kbd></Show>
                            </div>
                          );
                        }}
                      </For>
                    </div>
                  )}
                </For>
              </div>
            </div>
        <style>{`
          @keyframes gx-fade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes gx-cmd-in { from { opacity: 0; transform: translateY(-8px) scale(0.98); } to { opacity: 1; transform: none; } }
        `}</style>
      </div>
    </Show>
  );
}
