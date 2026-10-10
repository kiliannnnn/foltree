import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export type BannerVariant = "accent" | "info" | "success" | "warning" | "danger";

export interface BannerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** @default "accent" */
  variant?: BannerVariant;
  /** "subtle" = tinted with a left accent rule; "solid" = filled. @default "subtle" */
  tone?: "subtle" | "solid";
  /** Override the leading icon. */
  icon?: JSX.Element;
  /** Right-aligned inline action (e.g. a Button or link). */
  action?: JSX.Element;
  /** Renders a dismiss × when provided. */
  onClose?: () => void;
}

const BANNER_ICONS: Record<BannerVariant, JSX.Element> = {
  info: <path d="M12 16v-4M12 8h.01" />,
  success: <polyline points="20 6 9 17 4 12" />,
  warning: <path d="M12 9v4M12 17h.01M10.3 3.86 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.86a2 2 0 0 0-3.4 0Z" />,
  danger: <path d="M12 8v5M12 16h.01M12 3l9 16H3l9-16Z" />,
  accent: <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />,
};
const HUE: Record<BannerVariant, string> = { accent: "var(--accent)", info: "var(--info)", success: "var(--success)", warning: "var(--warning)", danger: "var(--danger)" };
const FG: Record<BannerVariant, string> = { accent: "var(--accent-fg)", info: "var(--info-fg)", success: "var(--success-fg)", warning: "var(--warning-fg)", danger: "var(--danger-fg)" };
const SUBTLE_BG: Record<BannerVariant, string> = { accent: "var(--accent-subtle)", info: "var(--info-subtle)", success: "var(--success-subtle)", warning: "var(--warning-subtle)", danger: "var(--danger-subtle)" };
const SUBTLE_FG: Record<BannerVariant, string> = { accent: "var(--accent-subtle-fg)", info: "var(--info-subtle-fg)", success: "var(--success-subtle-fg)", warning: "var(--warning-subtle-fg)", danger: "var(--danger-subtle-fg)" };

/** Full-width, page-level notice with an optional inline action. */
export function Banner(props: BannerProps) {
  const merged = mergeProps({ variant: "accent" as BannerVariant, tone: "subtle" as const }, props);
  const [local, rest] = splitProps(merged, ["variant", "tone", "icon", "action", "onClose", "children", "style"]);

  const solid = () => local.tone === "solid";
  const hue = () => HUE[local.variant] ?? HUE.accent;
  const bg = () => (solid() ? hue() : SUBTLE_BG[local.variant]);
  const text = () => (solid() ? (FG[local.variant] ?? FG.accent) : SUBTLE_FG[local.variant]);
  const iconColor = () => (solid() ? (FG[local.variant] ?? FG.accent) : hue());

  return (
    <div role="status" style={{
      display: "flex", "align-items": "center", gap: "12px", width: "100%",
      padding: "11px 16px", background: bg(), color: text(),
      "border-radius": "var(--radius-md)",
      "border-left": solid() ? "none" : `3px solid ${hue()}`,
      ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <span style={{ display: "inline-flex", flex: "none", color: iconColor() }}>
        <Show when={local.icon} fallback={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <Show when={local.variant === "info"}><circle cx="12" cy="12" r="9" /></Show>
            {BANNER_ICONS[local.variant]}
          </svg>
        }>{local.icon}</Show>
      </span>
      <div style={{ flex: "1", "min-width": "0", "font-size": "var(--text-base)", "font-weight": "var(--font-weight-medium)", "line-height": "var(--leading-snug)" }}>
        {local.children}
      </div>
      <Show when={local.action}><span style={{ flex: "none", display: "inline-flex" }}>{local.action}</span></Show>
      <Show when={local.onClose}>
        <button type="button" aria-label="Dismiss" onClick={() => local.onClose?.()} style={{
          display: "inline-flex", flex: "none", padding: "3px", margin: "0 -4px 0 0",
          border: "none", background: "transparent", color: "currentColor", cursor: "pointer",
          opacity: "0.65", "border-radius": "var(--radius-xs)",
        }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </Show>
    </div>
  );
}
