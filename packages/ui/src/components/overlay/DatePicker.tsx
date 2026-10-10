import { mergeProps, splitProps, createSignal, createMemo, createEffect, onCleanup, For, Show, type JSX } from "solid-js";

export interface DatePickerProps {
  /** Selected date (controlled), or null. */
  value?: Date | null;
  onChange?: (date: Date) => void;
  /** Earliest selectable date (inclusive). */
  min?: Date;
  /** Latest selectable date (inclusive). */
  max?: Date;
  /** @default "Select date" */
  placeholder?: string;
  /** Format the field label; defaults to a localized medium date. */
  format?: (date: Date) => string;
  disabled?: boolean;
  /** Field width in px (or any CSS width). @default 240 */
  width?: number | string;
  style?: JSX.CSSProperties;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const sameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const stripTime = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

function CalArrow(props: { dir: "prev" | "next"; onClick: () => void }) {
  return (
    <button type="button" aria-label={props.dir === "prev" ? "Previous month" : "Next month"} onClick={() => props.onClick()} class="gx-cal-arrow" style={{
      display: "inline-flex", "align-items": "center", "justify-content": "center",
      width: "28px", height: "28px", border: "none", background: "transparent",
      color: "var(--text-muted)", cursor: "pointer", "border-radius": "var(--radius-sm)",
    }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style={{ transform: props.dir === "next" ? "rotate(180deg)" : "none" }}><polyline points="15 18 9 12 15 6" /></svg>
      <style>{`.gx-cal-arrow:hover { background: var(--surface-hover); color: var(--text); }`}</style>
    </button>
  );
}

/** Date field that opens a month-grid calendar popover; today is dotted, range bounded by min/max. */
export function DatePicker(props: DatePickerProps) {
  const merged = mergeProps({ value: null as Date | null, placeholder: "Select date", disabled: false, width: 240 as number | string }, props);
  const [local] = splitProps(merged, ["value", "onChange", "min", "max", "placeholder", "format", "disabled", "width", "style"]);

  const today = new Date();
  const [open, setOpen] = createSignal(false);
  const base = local.value || today;
  const [view, setView] = createSignal({ y: base.getFullYear(), m: base.getMonth() });
  let ref!: HTMLDivElement;

  createEffect(() => {
    if (!open()) return;
    if (local.value) setView({ y: local.value.getFullYear(), m: local.value.getMonth() });
    const onDoc = (e: MouseEvent) => { if (ref && !ref.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    onCleanup(() => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); });
  });

  const label = () => local.value
    ? (local.format ? local.format(local.value) : local.value.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }))
    : "";

  const outOfRange = (d: Date) => (local.min && d < stripTime(local.min)) || (local.max && d > stripTime(local.max));

  const cells = createMemo(() => {
    const v = view();
    const first = new Date(v.y, v.m, 1);
    const offset = (first.getDay() + 6) % 7; // Monday-first
    const days: Date[] = [];
    for (let i = 0; i < 42; i++) days.push(new Date(v.y, v.m, 1 - offset + i));
    return days;
  });

  const shift = (delta: number) => setView((v) => {
    const m = v.m + delta;
    return { y: v.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
  });

  const widthCss = () => (typeof local.width === "number" ? `${local.width}px` : local.width);

  return (
    <div ref={ref} style={{ position: "relative", width: widthCss(), ...(local.style as JSX.CSSProperties) }}>
      <button
        type="button" disabled={local.disabled} onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog" aria-expanded={open()}
        class="gx-date-field"
        style={{
          display: "flex", "align-items": "center", gap: "9px", width: "100%",
          height: "var(--control-height-md)", padding: "0 11px",
          background: "var(--surface)", border: "1px solid var(--border)",
          "border-radius": "var(--radius-md)", cursor: local.disabled ? "not-allowed" : "pointer",
          opacity: local.disabled ? "0.5" : "1", "text-align": "left",
          "font-size": "var(--text-base)", "font-family": "var(--font-sans)",
          color: local.value ? "var(--text)" : "var(--text-subtle)",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-subtle)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style={{ flex: "none" }}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9h18M8 2.5v4M16 2.5v4" /></svg>
        <span style={{ flex: "1", "min-width": "0" }}>{label() || local.placeholder}</span>
      </button>
      <Show when={open()}>
        <div role="dialog" aria-label="Choose date" style={{
          position: "absolute", top: "calc(100% + 6px)", left: "0", "z-index": "70",
          width: "278px", padding: "12px", background: "var(--surface-raised)",
          border: "1px solid var(--border)", "border-radius": "var(--radius-lg)",
          "box-shadow": "var(--shadow-lg)",
          animation: "gx-pop-in var(--duration-fast) var(--ease-entrance)",
        }}>
          <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "10px" }}>
            <span style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-semibold)", color: "var(--text)" }}>{MONTHS[view().m]} {view().y}</span>
            <div style={{ display: "flex", gap: "2px" }}>
              <CalArrow dir="prev" onClick={() => shift(-1)} />
              <CalArrow dir="next" onClick={() => shift(1)} />
            </div>
          </div>
          <div style={{ display: "grid", "grid-template-columns": "repeat(7,1fr)", gap: "2px", "margin-bottom": "4px" }}>
            <For each={DOW}>
              {(d) => <span style={{ "text-align": "center", "font-size": "var(--text-2xs)", "font-weight": "600", color: "var(--text-subtle)", padding: "2px 0" }}>{d}</span>}
            </For>
          </div>
          <div style={{ display: "grid", "grid-template-columns": "repeat(7,1fr)", gap: "2px" }}>
            <For each={cells()}>
              {(d) => {
                const inMonth = () => d.getMonth() === view().m;
                const selected = () => sameDay(d, local.value);
                const isToday = () => sameDay(d, today);
                const disabledCell = () => !!outOfRange(d);
                return (
                  <button
                    type="button" disabled={disabledCell()}
                    onClick={() => { local.onChange?.(d); setOpen(false); }}
                    class="gx-date-cell"
                    data-selected={selected()}
                    style={{
                      height: "32px", border: "none", "border-radius": "var(--radius-sm)",
                      "font-size": "var(--text-sm)", "font-family": "var(--font-sans)",
                      "font-variant-numeric": "tabular-nums", cursor: disabledCell() ? "not-allowed" : "pointer",
                      background: selected() ? "var(--accent)" : "transparent",
                      color: selected() ? "var(--accent-fg)" : inMonth() ? "var(--text)" : "var(--text-disabled)",
                      "font-weight": selected() || isToday() ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                      opacity: disabledCell() ? "0.35" : "1",
                      position: "relative",
                    }}
                  >
                    {d.getDate()}
                    <Show when={isToday() && !selected()}>
                      <span style={{ position: "absolute", bottom: "4px", left: "50%", transform: "translateX(-50%)", width: "3px", height: "3px", "border-radius": "50%", background: "var(--accent)" }} />
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>
      <style>{`
        @keyframes gx-pop-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: none; } }
        .gx-date-field:focus-visible { outline: none; border-color: var(--accent); box-shadow: var(--ring-focus); }
        .gx-date-cell:hover:not(:disabled)[data-selected="false"] { background: var(--surface-hover); }
        .gx-date-cell:focus-visible { outline: none; box-shadow: var(--ring-focus); }
      `}</style>
    </div>
  );
}
