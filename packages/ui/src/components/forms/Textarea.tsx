import { mergeProps, splitProps, createUniqueId, Show, type JSX } from "solid-js";

export interface TextareaProps extends JSX.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: JSX.Element;
  hint?: JSX.Element;
  error?: JSX.Element;
  /** @default 4 */
  rows?: number;
  /** Wrapper style. */
  style?: JSX.CSSProperties | string;
}

/** Multi-line text input matching Input's framing. */
export function Textarea(props: TextareaProps) {
  const merged = mergeProps({ rows: 4, disabled: false }, props);
  const [local, rest] = splitProps(merged, ["label", "hint", "error", "rows", "disabled", "id", "style"]);
  const inputId = () => local.id || createUniqueId();
  const invalid = () => Boolean(local.error);

  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "6px", ...(local.style as JSX.CSSProperties) }}>
      <Show when={local.label}>
        <label for={inputId()} style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: "var(--text)" }}>
          {local.label}
        </label>
      </Show>
      <textarea
        id={inputId()}
        rows={local.rows}
        disabled={local.disabled}
        aria-invalid={invalid()}
        class="gx-textarea"
        style={{
          resize: "vertical", "min-height": "72px", padding: "9px 11px",
          background: local.disabled ? "var(--surface-sunken)" : "var(--surface)",
          color: "var(--text)", "font-size": "var(--text-base)", "font-family": "var(--font-sans)",
          "line-height": "var(--leading-normal)",
          border: `1px solid ${invalid() ? "var(--danger)" : "var(--border-strong)"}`,
          "border-radius": "var(--radius-md)", outline: "none",
          transition: "var(--transition-colors)", opacity: local.disabled ? "0.6" : "1",
        }}
        {...rest}
      />
      <Show when={local.hint || local.error}>
        <span style={{ "font-size": "var(--text-caption-size)", color: invalid() ? "var(--danger)" : "var(--text-subtle)" }}>
          {local.error || local.hint}
        </span>
      </Show>
      <style>{`
        .gx-textarea:focus { border-color: var(--accent) !important; box-shadow: var(--ring-focus); }
        .gx-textarea[aria-invalid="true"]:focus { box-shadow: var(--ring-danger); }
        .gx-textarea::placeholder { color: var(--text-subtle); }`}</style>
    </div>
  );
}
