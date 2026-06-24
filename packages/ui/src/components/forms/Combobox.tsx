import { mergeProps, splitProps, createSignal, createMemo, createEffect, onCleanup, For, Show, type JSX } from "solid-js";

export interface ComboboxOption {
  value: string;
  label: string;
  /** Muted trailing hint shown after the label. */
  hint?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  /** Selected option value (controlled). */
  value?: string | null;
  /** Fires with the chosen option's value. */
  onChange?: (value: string) => void;
  /** @default "Search…" */
  placeholder?: string;
  /** @default "No matches" */
  emptyText?: string;
  disabled?: boolean;
  /** Field width in px (or any CSS width). @default 260 */
  width?: number | string;
  style?: JSX.CSSProperties;
}

/** Autocomplete combobox — type to filter, arrow keys to navigate, Enter to select. */
export function Combobox(props: ComboboxProps) {
  const merged = mergeProps(
    { options: [] as ComboboxOption[], value: null as string | null, placeholder: "Search…", emptyText: "No matches", disabled: false, width: 260 as number | string },
    props,
  );
  const [local] = splitProps(merged, ["options", "value", "onChange", "placeholder", "emptyText", "disabled", "width", "style"]);

  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  let ref!: HTMLDivElement;

  const selected = () => local.options.find((o) => o.value === local.value) || null;
  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return local.options;
    return local.options.filter((o) => o.label.toLowerCase().includes(q));
  });

  const close = () => { setOpen(false); setQuery(""); setActive(0); };
  const pick = (o: ComboboxOption) => { local.onChange?.(o.value); close(); };

  createEffect(() => {
    if (!open()) return;
    const onDoc = (e: MouseEvent) => { if (ref && !ref.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", onDoc);
    onCleanup(() => document.removeEventListener("mousedown", onDoc));
  });

  const onKey = (e: KeyboardEvent) => {
    if (!open() && (e.key === "ArrowDown" || e.key === "Enter")) { setOpen(true); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered().length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); const o = filtered()[active()]; if (o) pick(o); }
    else if (e.key === "Escape") { close(); }
  };

  const widthCss = () => (typeof local.width === "number" ? `${local.width}px` : local.width);

  return (
    <div ref={ref} style={{ position: "relative", width: widthCss(), ...(local.style as JSX.CSSProperties) }}>
      <div
        class="gx-combobox-field"
        style={{
          display: "flex", "align-items": "center", gap: "8px",
          height: "var(--control-height-md)", padding: "0 10px",
          background: "var(--surface)", border: "1px solid var(--border)",
          "border-radius": "var(--radius-md)", cursor: local.disabled ? "not-allowed" : "text",
          opacity: local.disabled ? "0.5" : "1",
        }}
        onClick={() => !local.disabled && setOpen(true)}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-subtle)" stroke-width="2" stroke-linecap="round" style={{ flex: "none" }}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
        <input
          type="text"
          disabled={local.disabled}
          role="combobox"
          aria-expanded={open()}
          value={open() ? query() : (selected() ? selected()!.label : "")}
          placeholder={selected() ? selected()!.label : local.placeholder}
          onInput={(e) => { setQuery(e.currentTarget.value); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          style={{
            flex: "1", "min-width": "0", border: "none", outline: "none", background: "transparent",
            "font-size": "var(--text-base)", "font-family": "var(--font-sans)", color: "var(--text)",
          }}
        />
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-subtle)" stroke-width="2.2" stroke-linecap="round" style={{ flex: "none", transform: open() ? "rotate(180deg)" : "none", transition: "transform var(--duration-fast) var(--ease-standard)" }}><polyline points="6 9 12 15 18 9" /></svg>
      </div>
      <Show when={open()}>
        <div role="listbox" style={{
          position: "absolute", top: "calc(100% + 6px)", left: "0", right: "0", "z-index": "60",
          "max-height": "240px", "overflow-y": "auto", padding: "5px",
          background: "var(--surface-raised)", border: "1px solid var(--border)",
          "border-radius": "var(--radius-md)", "box-shadow": "var(--shadow-lg)",
          animation: "gx-menu-in var(--duration-fast) var(--ease-entrance)",
        }}>
          <Show when={filtered().length === 0}>
            <div style={{ padding: "9px 9px", "font-size": "var(--text-sm)", color: "var(--text-subtle)" }}>{local.emptyText}</div>
          </Show>
          <For each={filtered()}>
            {(o, i) => {
              const on = () => o.value === local.value;
              return (
                <div
                  role="option"
                  aria-selected={on()}
                  onMouseEnter={() => setActive(i())}
                  onMouseDown={(e) => { e.preventDefault(); pick(o); }}
                  style={{
                    display: "flex", "align-items": "center", gap: "9px", padding: "7px 9px",
                    "font-size": "var(--text-base)", color: "var(--text)", cursor: "pointer",
                    "border-radius": "var(--radius-sm)",
                    background: i() === active() ? "var(--surface-hover)" : "transparent",
                  }}
                >
                  <span style={{ flex: "1", "min-width": "0", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
                    {o.label}
                    <Show when={o.hint}><span style={{ color: "var(--text-subtle)", "margin-left": "6px", "font-size": "var(--text-sm)" }}>{o.hint}</span></Show>
                  </span>
                  <Show when={on()}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style={{ flex: "none" }}><polyline points="20 6 9 17 4 12" /></svg>
                  </Show>
                </div>
              );
            }}
          </For>
        </div>
      </Show>
      <style>{`
        @keyframes gx-menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: none; } }
        .gx-combobox-field:focus-within { border-color: var(--accent); box-shadow: var(--ring-focus); }
      `}</style>
    </div>
  );
}
