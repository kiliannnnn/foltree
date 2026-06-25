import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export type ToastVariant = "neutral" | "success" | "warning" | "danger" | "info";

export interface ToastProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** @default "neutral" */
  variant?: ToastVariant;
  title?: JSX.Element;
  /** Renders a dismiss × when provided. */
  onClose?: () => void;
}

const ACCENTS: Record<ToastVariant, string> = {
  neutral: "var(--gray-400)", success: "var(--success)",
  warning: "var(--warning)", danger: "var(--danger)", info: "var(--info)",
};

/** Toast notification card. Render inside a fixed-position stack. */
export function Toast(props: ToastProps) {
  const merged = mergeProps({ variant: "neutral" as ToastVariant }, props);
  const [local, rest] = splitProps(merged, ["variant", "title", "onClose", "children", "style"]);
  const accent = () => ACCENTS[local.variant] ?? ACCENTS.neutral;

  return (
    <div role="status" style={{
      display: "flex", gap: "11px", "align-items": "flex-start",
      width: "320px", padding: "12px 14px",
      background: "var(--surface-raised)", color: "var(--text)",
      border: "1px solid var(--border)", "border-radius": "var(--radius-md)",
      "box-shadow": "var(--shadow-lg)", ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <span style={{ width: "8px", height: "8px", "border-radius": "50%", background: accent(), flex: "none", "margin-top": "6px" }} />
      <div style={{ flex: "1", "min-width": "0" }}>
        <Show when={local.title}><div style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-semibold)", color: "var(--text)" }}>{local.title}</div></Show>
        <Show when={local.children}><div style={{ "font-size": "var(--text-sm)", color: "var(--text-muted)", "margin-top": local.title ? "2px" : "0", "line-height": "var(--leading-snug)" }}>{local.children}</div></Show>
      </div>
      <Show when={local.onClose}>
        <button type="button" aria-label="Dismiss" onClick={() => local.onClose?.()} style={{
          display: "inline-flex", flex: "none", padding: "2px", margin: "-2px -2px 0 0",
          border: "none", background: "transparent", color: "var(--text-subtle)", cursor: "pointer",
          "border-radius": "var(--radius-xs)",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </Show>
    </div>
  );
}
