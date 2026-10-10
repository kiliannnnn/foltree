import { mergeProps, splitProps, createUniqueId, For, Show, type JSX } from "solid-js";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  label?: JSX.Element;
  hint?: JSX.Element;
  error?: JSX.Element;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Options as strings or {value,label}. */
  options?: (string | SelectOption)[];
  /** Disabled first option shown when nothing is selected. */
  placeholder?: string;
  /** Wrapper style. */
  style?: JSX.CSSProperties | string;
}

const SEL_SIZES = {
  sm: { height: "var(--control-height-sm)", "font-size": "var(--text-sm)", padding: "0 30px 0 9px" },
  md: { height: "var(--control-height-md)", "font-size": "var(--text-base)", padding: "0 32px 0 11px" },
  lg: { height: "var(--control-height-lg)", "font-size": "var(--text-md)", padding: "0 34px 0 13px" },
} as const;

/** Native select styled to match Input, with a custom chevron. */
export function Select(props: SelectProps) {
  const merged = mergeProps({ size: "md" as const, disabled: false, options: [] as (string | SelectOption)[] }, props);
  const [local, rest] = splitProps(merged, [
    "label", "hint", "error", "size", "disabled", "options", "placeholder", "id", "children", "style",
  ]);
  const inputId = () => local.id || createUniqueId();
  const s = () => SEL_SIZES[local.size] ?? SEL_SIZES.md;
  const invalid = () => Boolean(local.error);

  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "6px", ...(local.style as JSX.CSSProperties) }}>
      <Show when={local.label}>
        <label for={inputId()} style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: "var(--text)" }}>
          {local.label}
        </label>
      </Show>
      <div style={{ position: "relative", display: "flex" }}>
        <select
          id={inputId()}
          disabled={local.disabled}
          aria-invalid={invalid()}
          class="gx-select"
          style={{
            appearance: "none", "-webkit-appearance": "none", width: "100%",
            height: s().height, padding: s().padding, "font-size": s()["font-size"],
            "font-family": "var(--font-sans)",
            color: "var(--text)", background: local.disabled ? "var(--surface-sunken)" : "var(--surface)",
            border: `1px solid ${invalid() ? "var(--danger)" : "var(--border-strong)"}`,
            "border-radius": "var(--radius-md)", outline: "none", cursor: local.disabled ? "not-allowed" : "pointer",
            transition: "var(--transition-colors)", opacity: local.disabled ? "0.6" : "1",
          }}
          {...rest}
        >
          <Show when={local.placeholder}>
            <option value="" disabled>{local.placeholder}</option>
          </Show>
          <For each={local.options}>
            {(o) => typeof o === "string"
              ? <option value={o}>{o}</option>
              : <option value={o.value}>{o.label}</option>}
          </For>
          {local.children}
        </select>
        <span aria-hidden="true" style={{
          position: "absolute", right: "11px", top: "50%", transform: "translateY(-50%)",
          "pointer-events": "none", color: "var(--text-subtle)", display: "inline-flex",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
        </span>
      </div>
      <Show when={local.hint || local.error}>
        <span style={{ "font-size": "var(--text-caption-size)", color: invalid() ? "var(--danger)" : "var(--text-subtle)" }}>{local.error || local.hint}</span>
      </Show>
      <style>{`.gx-select:focus { border-color: var(--accent) !important; box-shadow: var(--ring-focus); }`}</style>
    </div>
  );
}
