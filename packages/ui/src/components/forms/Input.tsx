import { mergeProps, splitProps, createUniqueId, children, Show, type JSX } from "solid-js";

export interface InputProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: JSX.Element;
  /** Helper text below the field. */
  hint?: JSX.Element;
  /** Error message — sets the danger ring and replaces the hint. */
  error?: JSX.Element;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Leading adornment (icon / text), inside the field. */
  leading?: JSX.Element;
  /** Trailing adornment. */
  trailing?: JSX.Element;
  /** Wrapper style. */
  style?: JSX.CSSProperties | string;
}

const IN_SIZES = {
  sm: { height: "var(--control-height-sm)", "font-size": "var(--text-sm)", padding: "0 9px" },
  md: { height: "var(--control-height-md)", "font-size": "var(--text-base)", padding: "0 11px" },
  lg: { height: "var(--control-height-lg)", "font-size": "var(--text-md)", padding: "0 13px" },
} as const;

/** Text input with label, hint, error and optional leading/trailing adornments. */
export function Input(props: InputProps) {
  const merged = mergeProps({ size: "md" as const, disabled: false }, props);
  const [local, rest] = splitProps(merged, [
    "label", "hint", "error", "size", "leading", "trailing", "disabled", "id", "style",
  ]);
  const inputId = () => local.id || createUniqueId();
  const s = () => IN_SIZES[local.size] ?? IN_SIZES.md;
  const invalid = () => Boolean(local.error);
  // Resolve adornment slots once. Accessing a JSX-element prop more than once
  // re-creates it, which corrupts SSR hydration ("template is not a function").
  const leading = children(() => local.leading);
  const trailing = children(() => local.trailing);

  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "6px", ...(local.style as JSX.CSSProperties) }}>
      <Show when={local.label}>
        <label for={inputId()} style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: "var(--text)" }}>
          {local.label}
        </label>
      </Show>
      <div
        class="gx-input-wrap"
        data-invalid={invalid() ? "true" : "false"}
        data-disabled={local.disabled ? "true" : "false"}
        style={{
          display: "flex", "align-items": "center", gap: "8px",
          height: s().height, padding: s().padding,
          background: local.disabled ? "var(--surface-sunken)" : "var(--surface)",
          border: `1px solid ${invalid() ? "var(--danger)" : "var(--border-strong)"}`,
          "border-radius": "var(--radius-md)",
          transition: "var(--transition-colors)",
          opacity: local.disabled ? "0.6" : "1",
        }}
      >
        {/* Adornment spans render unconditionally (toggled via display) so the
            field's DOM structure is stable for SSR hydration — a conditional
            <Show> here misaligns Solid's hydration walk past the spread input. */}
        <Show when={leading()}>
          <span style={{ display: "inline-flex", "align-items": "center", color: "var(--text-subtle)", flex: "none", height: "16px" }}>{leading()}</span>
        </Show>
        <input
          id={inputId()}
          disabled={local.disabled}
          aria-invalid={invalid()}
          style={{
            flex: "1", "min-width": "0", height: "100%", border: "none", outline: "none",
            background: "transparent", color: "var(--text)", "font-size": s()["font-size"],
            "font-family": "var(--font-sans)",
          }}
          {...rest}
        />
        <Show when={trailing()}>
          <span style={{ display: "inline-flex", "align-items": "center", color: "var(--text-subtle)", flex: "none", height: "16px" }}>{trailing()}</span>
        </Show>
      </div>
      <Show when={local.hint || local.error}>
        <span style={{ "font-size": "var(--text-caption-size)", color: invalid() ? "var(--danger)" : "var(--text-subtle)" }}>
          {local.error || local.hint}
        </span>
      </Show>
      <style>{`
        .gx-input-wrap:focus-within { border-color: var(--accent) !important; box-shadow: var(--ring-focus); }
        .gx-input-wrap[data-invalid="true"]:focus-within { box-shadow: var(--ring-danger); }
        .gx-input-wrap input::placeholder { color: var(--text-subtle); }`}</style>
    </div>
  );
}
