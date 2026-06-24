import { splitProps, Show, type JSX } from "solid-js";

export interface TagProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Renders a × that calls this when clicked. */
  onRemove?: () => void;
  /** Leading icon. */
  leading?: JSX.Element;
}

/** Compact, optionally-removable keyword tag. */
export function Tag(props: TagProps) {
  const [local, rest] = splitProps(props, ["children", "onRemove", "leading", "style"]);

  return (
    <span style={{
      display: "inline-flex", "align-items": "center", gap: "5px",
      height: "22px", padding: local.onRemove ? "0 4px 0 8px" : "0 8px",
      "font-size": "var(--text-xs)", "font-weight": "var(--font-weight-medium)",
      color: "var(--text-muted)", background: "var(--surface)",
      border: "1px solid var(--border-strong)", "border-radius": "var(--radius-sm)",
      "white-space": "nowrap", ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <Show when={local.leading}>
        <span style={{ display: "inline-flex", width: "13px", height: "13px", color: "var(--text-subtle)" }}>{local.leading}</span>
      </Show>
      {local.children}
      <Show when={local.onRemove}>
        <button
          type="button" aria-label="Remove" onClick={() => local.onRemove?.()}
          class="gx-tag-x"
          style={{
            display: "inline-flex", "align-items": "center", "justify-content": "center",
            width: "16px", height: "16px", padding: "0", border: "none", "border-radius": "var(--radius-xs)",
            background: "transparent", color: "var(--text-subtle)", cursor: "pointer",
            transition: "var(--transition-colors)",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          <style>{`.gx-tag-x:hover { background: var(--surface-hover); color: var(--text); }`}</style>
        </button>
      </Show>
    </span>
  );
}
