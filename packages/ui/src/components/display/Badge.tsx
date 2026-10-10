import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export type BadgeVariant = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

export interface BadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** @default "neutral" */
  variant?: BadgeVariant;
  /** @default "md" */
  size?: "sm" | "md";
  /** Leading status dot in the variant color. */
  dot?: boolean;
}

const B_VARIANTS: Record<BadgeVariant, JSX.CSSProperties> = {
  neutral: { background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" },
  accent: { background: "var(--accent-subtle)", color: "var(--accent-subtle-fg)", border: "1px solid var(--accent-border)" },
  success: { background: "var(--success-subtle)", color: "var(--success-subtle-fg)", border: "1px solid var(--success-border)" },
  warning: { background: "var(--warning-subtle)", color: "var(--warning-subtle-fg)", border: "1px solid var(--warning-border)" },
  danger: { background: "var(--danger-subtle)", color: "var(--danger-subtle-fg)", border: "1px solid var(--danger-border)" },
  info: { background: "var(--info-subtle)", color: "var(--info-subtle-fg)", border: "1px solid var(--info-border)" },
};

const B_DOTS: Record<BadgeVariant, string> = {
  neutral: "var(--gray-400)", accent: "var(--accent)", success: "var(--success)",
  warning: "var(--warning)", danger: "var(--danger)", info: "var(--info)",
};

/** Small status/label pill. Solid-subtle by default; `dot` for status. */
export function Badge(props: BadgeProps) {
  const merged = mergeProps({ variant: "neutral" as BadgeVariant, size: "md" as const, dot: false }, props);
  const [local, rest] = splitProps(merged, ["variant", "size", "dot", "children", "style"]);

  const sizeStyle = (): JSX.CSSProperties => local.size === "sm"
    ? { "font-size": "var(--text-2xs)", padding: local.dot ? "1px 7px 1px 6px" : "1px 7px" }
    : { "font-size": "var(--text-xs)", padding: local.dot ? "2px 9px 2px 7px" : "2px 9px" };

  return (
    <span style={{
      display: "inline-flex", "align-items": "center", gap: "5px",
      "font-weight": "var(--font-weight-medium)", "line-height": "1.5",
      "border-radius": "var(--radius-full)", "white-space": "nowrap",
      ...sizeStyle(), ...B_VARIANTS[local.variant], ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <Show when={local.dot}>
        <span style={{ width: "6px", height: "6px", "border-radius": "50%", background: B_DOTS[local.variant], flex: "none" }} />
      </Show>
      {local.children}
    </span>
  );
}
