import { mergeProps, splitProps, createSignal, For, Show, type JSX } from "solid-js";

export interface ChipInputProps {
  /** Current chips (controlled). */
  value: string[];
  /** Fires with the full next array on add or remove. */
  onChange?: (value: string[]) => void;
  /** @default "Add tag…" */
  placeholder?: string;
  /** Maximum number of chips; input is blocked once reached. */
  max?: number;
  disabled?: boolean;
  /** Field width in px (or any CSS width). @default 320 */
  width?: number | string;
  style?: JSX.CSSProperties;
}

/** Tag / token input — Enter or comma to add, Backspace to remove the last, × to remove any. */
export function ChipInput(props: ChipInputProps) {
  const merged = mergeProps(
    { value: [] as string[], placeholder: "Add tag…", disabled: false, width: 320 as number | string },
    props,
  );
  const [local] = splitProps(merged, ["value", "onChange", "placeholder", "max", "disabled", "width", "style"]);

  const [draft, setDraft] = createSignal("");
  let inputRef!: HTMLInputElement;

  const atMax = () => local.max != null && local.value.length >= local.max;

  const add = (raw: string) => {
    const t = raw.trim().replace(/,$/, "").trim();
    if (!t || atMax()) return;
    if (local.value.some((v) => v.toLowerCase() === t.toLowerCase())) { setDraft(""); return; }
    local.onChange?.([...local.value, t]);
    setDraft("");
  };
  const removeAt = (i: number) => local.onChange?.(local.value.filter((_, idx) => idx !== i));

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(draft()); }
    else if (e.key === "Backspace" && !draft() && local.value.length) { removeAt(local.value.length - 1); }
  };

  const widthCss = () => (typeof local.width === "number" ? `${local.width}px` : local.width);

  return (
    <div
      class="gx-chipinput"
      onClick={() => inputRef?.focus()}
      style={{
        display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "6px",
        width: widthCss(), "min-height": "var(--control-height-md)", padding: "5px 8px",
        background: "var(--surface)", border: "1px solid var(--border)",
        "border-radius": "var(--radius-md)", cursor: local.disabled ? "not-allowed" : "text",
        opacity: local.disabled ? "0.5" : "1", ...(local.style as JSX.CSSProperties),
      }}
    >
      <For each={local.value}>
        {(chip, i) => (
          <span style={{
            display: "inline-flex", "align-items": "center", gap: "5px",
            height: "22px", padding: "0 6px 0 9px",
            background: "var(--accent-subtle)", color: "var(--accent-subtle-fg)",
            "font-size": "var(--text-sm)", "font-weight": "var(--font-weight-medium)",
            "border-radius": "var(--radius-sm)",
          }}>
            {chip}
            <Show when={!local.disabled}>
              <button type="button" aria-label={`Remove ${chip}`} onClick={(e) => { e.stopPropagation(); removeAt(i()); }} class="gx-chip-x" style={{
                display: "inline-flex", padding: "2px", margin: "0", border: "none",
                background: "transparent", color: "currentColor", cursor: "pointer",
                "border-radius": "var(--radius-full)", opacity: "0.7",
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </Show>
          </span>
        )}
      </For>
      <input
        ref={inputRef}
        type="text"
        disabled={local.disabled || atMax()}
        value={draft()}
        placeholder={atMax() ? "" : local.placeholder}
        onInput={(e) => setDraft(e.currentTarget.value)}
        onKeyDown={onKey}
        onBlur={() => add(draft())}
        style={{
          flex: "1", "min-width": "80px", height: "22px", border: "none", outline: "none",
          background: "transparent", "font-size": "var(--text-base)", "font-family": "var(--font-sans)",
          color: "var(--text)",
        }}
      />
      <style>{`
        .gx-chipinput:focus-within { border-color: var(--accent); box-shadow: var(--ring-focus); }
        .gx-chip-x:hover { opacity: 1 !important; background: rgba(0,0,0,0.08) !important; }
      `}</style>
    </div>
  );
}
