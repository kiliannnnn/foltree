import { mergeProps, splitProps, createUniqueId, Show, type JSX } from "solid-js";

export interface SwitchProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: JSX.Element;
  description?: JSX.Element;
  /** @default "md" */
  size?: "sm" | "md";
  /** Wrapper style. */
  style?: JSX.CSSProperties | string;
}

const SW_DIMS = {
  sm: { w: "32px", h: "18px", knob: "14px", travel: "14px" },
  md: { w: "40px", h: "22px", knob: "18px", travel: "18px" },
} as const;

/** Toggle switch with optional label/description. Controlled or uncontrolled. */
export function Switch(props: SwitchProps) {
  const merged = mergeProps({ disabled: false, size: "md" as const }, props);
  const [local, rest] = splitProps(merged, ["label", "description", "disabled", "size", "id", "style"]);
  const inputId = () => local.id || createUniqueId();
  const d = () => SW_DIMS[local.size] ?? SW_DIMS.md;

  return (
    <label
      for={inputId()}
      style={{
        display: "inline-flex", "align-items": local.description ? "flex-start" : "center", gap: "10px",
        cursor: local.disabled ? "not-allowed" : "pointer", opacity: local.disabled ? "0.55" : "1",
        ...(local.style as JSX.CSSProperties),
      }}
    >
      <span style={{ position: "relative", display: "inline-flex", flex: "none", "margin-top": local.description ? "1px" : "0" }}>
        <input
          id={inputId()}
          type="checkbox"
          role="switch"
          disabled={local.disabled}
          class="gx-switch"
          style={{
            appearance: "none", "-webkit-appearance": "none", margin: "0",
            width: d().w, height: d().h, "border-radius": "var(--radius-full)",
            background: "var(--gray-300)", cursor: "inherit",
            transition: "background-color var(--duration-normal) var(--ease-standard)",
          }}
          {...rest}
        />
        <span class="gx-switch-knob" style={{
          position: "absolute", top: "2px", left: "2px", width: d().knob, height: d().knob,
          "border-radius": "50%", background: "#fff", "box-shadow": "var(--shadow-sm)",
          "pointer-events": "none", transition: "transform var(--duration-normal) var(--ease-spring)",
          "--gx-travel": d().travel,
        }} />
      </span>
      <Show when={local.label || local.description}>
        <span style={{ display: "flex", "flex-direction": "column", gap: "2px" }}>
          <Show when={local.label}><span style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: "var(--text)", "line-height": "1.3" }}>{local.label}</span></Show>
          <Show when={local.description}><span style={{ "font-size": "var(--text-caption-size)", color: "var(--text-subtle)", "line-height": "1.4" }}>{local.description}</span></Show>
        </span>
      </Show>
      <style>{`
        .gx-switch:checked { background: var(--accent) !important; }
        .gx-switch:checked + .gx-switch-knob { transform: translateX(var(--gx-travel)); }
        .gx-switch:focus-visible { box-shadow: var(--ring-focus); }`}</style>
    </label>
  );
}
