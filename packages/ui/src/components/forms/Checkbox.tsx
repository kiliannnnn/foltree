import { mergeProps, splitProps, createUniqueId, Show, type JSX } from "solid-js";

export interface CheckboxProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: JSX.Element;
  description?: JSX.Element;
  /** Renders the dash glyph and the accent fill. */
  indeterminate?: boolean;
  /** Wrapper style. */
  style?: JSX.CSSProperties | string;
}

/** Checkbox with custom check glyph and optional label/description. */
export function Checkbox(props: CheckboxProps) {
  const merged = mergeProps({ indeterminate: false, disabled: false }, props);
  const [local, rest] = splitProps(merged, ["label", "description", "indeterminate", "disabled", "id", "style"]);
  const inputId = () => local.id || createUniqueId();
  let ref!: HTMLInputElement;

  // keep the DOM indeterminate flag in sync (it isn't a content attribute)
  const sync = (el: HTMLInputElement) => { ref = el; el.indeterminate = local.indeterminate; };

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
          ref={sync}
          id={inputId()}
          type="checkbox"
          disabled={local.disabled}
          class="gx-checkbox"
          style={{
            appearance: "none", "-webkit-appearance": "none", width: "18px", height: "18px", margin: "0",
            border: "1.5px solid var(--border-strong)", "border-radius": "var(--radius-xs)",
            background: "var(--surface)", cursor: "inherit",
            transition: "var(--transition-colors)",
          }}
          {...rest}
        />
        <svg class="gx-check-glyph" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style={{
          position: "absolute", left: "3px", top: "3px", "pointer-events": "none", opacity: "0",
        }}><polyline points="20 6 9 17 4 12" /></svg>
      </span>
      <Show when={local.label || local.description}>
        <span style={{ display: "flex", "flex-direction": "column", gap: "2px" }}>
          <Show when={local.label}><span style={{ "font-size": "var(--text-label-size)", color: "var(--text)", "line-height": "1.3" }}>{local.label}</span></Show>
          <Show when={local.description}><span style={{ "font-size": "var(--text-caption-size)", color: "var(--text-subtle)", "line-height": "1.4" }}>{local.description}</span></Show>
        </span>
      </Show>
      <style>{`
        .gx-checkbox:checked, .gx-checkbox:indeterminate { background: var(--accent) !important; border-color: var(--accent) !important; }
        .gx-checkbox:checked + .gx-check-glyph { opacity: 1; }
        .gx-checkbox:focus-visible { box-shadow: var(--ring-focus); }`}</style>
    </label>
  );
}
