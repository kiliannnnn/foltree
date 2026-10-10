import { mergeProps, splitProps, createUniqueId, Show, type JSX } from "solid-js";

export interface RadioProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: JSX.Element;
  description?: JSX.Element;
  /** Wrapper style. */
  style?: JSX.CSSProperties | string;
}

/** Radio button with custom dot and optional label/description. */
export function Radio(props: RadioProps) {
  const merged = mergeProps({ disabled: false }, props);
  const [local, rest] = splitProps(merged, ["label", "description", "disabled", "id", "style"]);
  const inputId = () => local.id || createUniqueId();

  return (
    <label
      for={inputId()}
      style={{
        display: "inline-flex", "align-items": local.description ? "flex-start" : "center", gap: "9px",
        cursor: local.disabled ? "not-allowed" : "pointer", opacity: local.disabled ? "0.55" : "1",
        ...(local.style as JSX.CSSProperties),
      }}
    >
      <span style={{ position: "relative", display: "inline-flex", flex: "none", "margin-top": local.description ? "1px" : "0" }}>
        <input
          id={inputId()}
          type="radio"
          disabled={local.disabled}
          class="gx-radio"
          style={{
            appearance: "none", "-webkit-appearance": "none", width: "18px", height: "18px", margin: "0",
            border: "1.5px solid var(--border-strong)", "border-radius": "var(--radius-full)",
            background: "var(--surface)", cursor: "inherit", transition: "var(--transition-colors)",
          }}
          {...rest}
        />
        <span class="gx-radio-dot" style={{
          position: "absolute", left: "5px", top: "5px", width: "8px", height: "8px",
          "border-radius": "50%", background: "#fff", "pointer-events": "none",
          transform: "scale(0)", transition: "transform var(--duration-fast) var(--ease-spring)",
        }} />
      </span>
      <Show when={local.label || local.description}>
        <span style={{ display: "flex", "flex-direction": "column", gap: "2px" }}>
          <Show when={local.label}><span style={{ "font-size": "var(--text-label-size)", color: "var(--text)", "line-height": "1.3" }}>{local.label}</span></Show>
          <Show when={local.description}><span style={{ "font-size": "var(--text-caption-size)", color: "var(--text-subtle)", "line-height": "1.4" }}>{local.description}</span></Show>
        </span>
      </Show>
      <style>{`
        .gx-radio:checked { background: var(--accent) !important; border-color: var(--accent) !important; }
        .gx-radio:checked + .gx-radio-dot { transform: scale(1); }
        .gx-radio:focus-visible { box-shadow: var(--ring-focus); }`}</style>
    </label>
  );
}
