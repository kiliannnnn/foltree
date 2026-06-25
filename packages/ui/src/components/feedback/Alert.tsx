import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** @default "info" */
  variant?: AlertVariant;
  title?: JSX.Element;
  /** Renders a dismiss × when provided. */
  onClose?: () => void;
}

const ICONS: Record<AlertVariant, JSX.Element> = {
  info: <path d="M12 16v-4M12 8h.01" />,
  success: <polyline points="20 6 9 17 4 12" />,
  warning: <path d="M12 9v4M12 17h.01M10.3 3.86 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.86a2 2 0 0 0-3.4 0Z" />,
  danger: <path d="M12 8v5M12 16h.01M12 3l9 16H3l9-16Z" />,
};

const V: Record<AlertVariant, { bg: string; fg: string; border: string; icon: string }> = {
  info: { bg: "var(--info-subtle)", fg: "var(--info-subtle-fg)", border: "var(--info-border)", icon: "var(--info)" },
  success: { bg: "var(--success-subtle)", fg: "var(--success-subtle-fg)", border: "var(--success-border)", icon: "var(--success)" },
  warning: { bg: "var(--warning-subtle)", fg: "var(--warning-subtle-fg)", border: "var(--warning-border)", icon: "var(--warning)" },
  danger: { bg: "var(--danger-subtle)", fg: "var(--danger-subtle-fg)", border: "var(--danger-border)", icon: "var(--danger)" },
};

/** Inline message banner with semantic color and optional dismiss. */
export function Alert(props: AlertProps) {
  const merged = mergeProps({ variant: "info" as AlertVariant }, props);
  const [local, rest] = splitProps(merged, ["variant", "title", "onClose", "children", "style"]);
  const v = () => V[local.variant];
  const isCheck = () => local.variant === "success";

  return (
    <div role="alert" style={{
      display: "flex", gap: "11px", "align-items": "flex-start",
      padding: "12px 14px", background: v().bg, color: v().fg,
      border: `1px solid ${v().border}`, "border-radius": "var(--radius-md)", ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <span style={{ display: "inline-flex", flex: "none", color: v().icon, "margin-top": "1px" }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <Show when={!isCheck()}>
            <circle cx="12" cy="12" r="9" opacity={local.variant === "info" ? "1" : "0"} />
          </Show>
          {ICONS[local.variant]}
        </svg>
      </span>
      <div style={{ flex: "1", "min-width": "0" }}>
        <Show when={local.title}><div style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-semibold)", "margin-bottom": local.children ? "2px" : "0" }}>{local.title}</div></Show>
        <Show when={local.children}><div style={{ "font-size": "var(--text-sm)", "line-height": "var(--leading-snug)", opacity: "0.92" }}>{local.children}</div></Show>
      </div>
      <Show when={local.onClose}>
        <button type="button" aria-label="Dismiss" onClick={() => local.onClose?.()} style={{
          display: "inline-flex", flex: "none", padding: "2px", margin: "-2px -2px 0 0",
          border: "none", background: "transparent", color: "currentColor", cursor: "pointer", opacity: "0.6",
          "border-radius": "var(--radius-xs)",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </Show>
    </div>
  );
}
