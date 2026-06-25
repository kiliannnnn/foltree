import { mergeProps, splitProps, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

export interface IconButtonProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Visual style. @default "ghost" */
  variant?: "primary" | "secondary" | "ghost" | "subtle" | "danger";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Accessible label — required (sets aria-label + title). */
  label: string;
  /** When set, renders an anchor (`<a href>`) styled as an icon button. */
  href?: string;
  children?: JSX.Element;
}

// Sizes in rem so icon buttons ride the fluid root font-size (see base.css)
// and stay in step with the surrounding rem-based controls and spacing.
const IB_SIZES = {
  sm: { box: "1.75rem", radius: "var(--radius-sm)", icon: "1rem" },
  md: { box: "2.25rem", radius: "var(--radius-md)", icon: "1.25rem" },
  lg: { box: "2.75rem", radius: "var(--radius-md)", icon: "1.5rem" },
} as const;

const IB_VARIANTS = {
  primary: { background: "var(--accent)", color: "var(--accent-fg)", border: "1px solid transparent" },
  secondary: { background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border-strong)" },
  ghost: { background: "transparent", color: "var(--text-muted)", border: "1px solid transparent" },
  subtle: { background: "var(--accent-subtle)", color: "var(--accent-subtle-fg)", border: "1px solid transparent" },
  danger: { background: "var(--danger)", color: "var(--danger-fg)", border: "1px solid transparent" },
} as const;

/** Square, icon-only button. Shares Button's variants and sizing. */
export function IconButton(props: IconButtonProps) {
  const merged = mergeProps({ variant: "ghost" as const, size: "md" as const, type: "button" as const, disabled: false }, props);
  const [local, rest] = splitProps(merged, ["variant", "size", "type", "disabled", "label", "href", "children", "style", "class"]);

  const s = () => IB_SIZES[local.size] ?? IB_SIZES.md;
  const v = () => IB_VARIANTS[local.variant] ?? IB_VARIANTS.ghost;
  const isLink = () => local.href != null;

  return (
    <Dynamic
      component={isLink() ? "a" : "button"}
      href={isLink() ? local.href : undefined}
      type={isLink() ? undefined : local.type}
      disabled={isLink() ? undefined : local.disabled}
      aria-label={local.label}
      title={local.label}
      data-variant={local.variant}
      class={`gx-iconbutton${local.class ? " " + local.class : ""}`}
      style={{
        display: "inline-flex", "align-items": "center", "justify-content": "center",
        width: s().box, height: s().box, flex: "none",
        "border-radius": s().radius, cursor: local.disabled ? "not-allowed" : "pointer",
        opacity: local.disabled ? "0.5" : "1",
        transition: "var(--transition-colors), transform var(--duration-instant) var(--ease-standard)",
        ...v(),
        ...(local.style as JSX.CSSProperties),
      }}
      onMouseDown={(e: MouseEvent & { currentTarget: HTMLElement }) => { if (!local.disabled) e.currentTarget.style.transform = "scale(0.92)"; }}
      onMouseUp={(e: MouseEvent & { currentTarget: HTMLElement }) => { e.currentTarget.style.transform = "scale(1)"; }}
      onMouseLeave={(e: MouseEvent & { currentTarget: HTMLElement }) => { e.currentTarget.style.transform = "scale(1)"; }}
      {...rest}
    >
      <span style={{ display: "inline-flex", "align-items": "center", "justify-content": "center", width: s().icon, height: s().icon }}>{local.children}</span>
      <style>{`
        .gx-iconbutton[data-variant="ghost"]:hover:not(:disabled) { background: var(--surface-hover) !important; color: var(--text) !important; }
        .gx-iconbutton[data-variant="secondary"]:hover:not(:disabled) { background: var(--surface-hover) !important; }
        .gx-iconbutton[data-variant="primary"]:hover:not(:disabled) { background: var(--accent-hover) !important; }
        .gx-iconbutton[data-variant="subtle"]:hover:not(:disabled) { background: var(--accent-border) !important; }
        .gx-iconbutton[data-variant="danger"]:hover:not(:disabled) { background: var(--danger-hover) !important; }
        .gx-iconbutton:focus-visible { box-shadow: var(--ring-focus) !important; }`}</style>
    </Dynamic>
  );
}
