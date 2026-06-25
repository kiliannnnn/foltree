import { mergeProps, splitProps, Show, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. @default "primary" */
  variant?: "primary" | "secondary" | "ghost" | "subtle" | "danger";
  /** Control size, shares the control-height scale. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Shows an inline spinner and blocks interaction. */
  loading?: boolean;
  /** Stretch to fill the container width. */
  fullWidth?: boolean;
  /** Element rendered before the label. */
  iconLeft?: JSX.Element;
  /** Element rendered after the label. */
  iconRight?: JSX.Element;
  /** When set, renders an anchor (`<a href>`) styled as a button. */
  href?: string;
}

const SIZES = {
  sm: { height: "var(--control-height-sm)", padding: "0 10px", "font-size": "var(--text-sm)", gap: "6px", radius: "var(--radius-sm)" },
  md: { height: "var(--control-height-md)", padding: "0 14px", "font-size": "var(--text-base)", gap: "7px", radius: "var(--radius-md)" },
  lg: { height: "var(--control-height-lg)", padding: "0 20px", "font-size": "var(--text-md)", gap: "8px", radius: "var(--radius-md)" },
} as const;

const VARIANTS = {
  primary: { background: "var(--accent)", color: "var(--accent-fg)", border: "1px solid transparent", "box-shadow": "var(--shadow-xs)" },
  secondary: { background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border-strong)", "box-shadow": "var(--shadow-xs)" },
  ghost: { background: "transparent", color: "var(--text-muted)", border: "1px solid transparent" },
  subtle: { background: "var(--accent-subtle)", color: "var(--accent-subtle-fg)", border: "1px solid transparent" },
  danger: { background: "var(--danger)", color: "var(--danger-fg)", border: "1px solid transparent", "box-shadow": "var(--shadow-xs)" },
} as const;

/** Primary action button with five brand variants, three sizes, loading and icon support. */
export function Button(props: ButtonProps) {
  const merged = mergeProps(
    { variant: "primary" as const, size: "md" as const, type: "button" as const, disabled: false, loading: false, fullWidth: false },
    props,
  );
  const [local, rest] = splitProps(merged, [
    "variant", "size", "type", "disabled", "loading", "fullWidth", "iconLeft", "iconRight", "children", "style", "class", "href",
  ]);

  const s = () => SIZES[local.size] ?? SIZES.md;
  const v = () => VARIANTS[local.variant] ?? VARIANTS.primary;
  const isDisabled = () => local.disabled || local.loading;
  const isLink = () => local.href != null;

  return (
    <Dynamic
      component={isLink() ? "a" : "button"}
      href={isLink() ? local.href : undefined}
      type={isLink() ? undefined : local.type}
      disabled={isLink() ? undefined : isDisabled()}
      aria-disabled={isLink() && isDisabled() ? "true" : undefined}
      data-variant={local.variant}
      class={`gx-button${local.class ? " " + local.class : ""}`}
      style={{
        display: "inline-flex", "align-items": "center", "justify-content": "center",
        gap: s().gap, height: s().height, padding: s().padding,
        width: local.fullWidth ? "100%" : "auto",
        "font-size": s()["font-size"],
        "font-family": "var(--font-sans)", "font-weight": "var(--font-weight-medium)",
        "line-height": "1", "letter-spacing": "-0.005em",
        "border-radius": s().radius, cursor: isDisabled() ? "not-allowed" : "pointer",
        opacity: isDisabled() && !local.loading ? "0.5" : "1",
        "white-space": "nowrap", "user-select": "none",
        transition: "var(--transition-colors), transform var(--duration-instant) var(--ease-standard)",
        ...v(),
        ...(local.style as JSX.CSSProperties),
      }}
      onMouseDown={(e: MouseEvent & { currentTarget: HTMLElement }) => { if (!isDisabled()) e.currentTarget.style.transform = "scale(0.97)"; }}
      onMouseUp={(e: MouseEvent & { currentTarget: HTMLElement }) => { e.currentTarget.style.transform = "scale(1)"; }}
      onMouseLeave={(e: MouseEvent & { currentTarget: HTMLElement }) => { e.currentTarget.style.transform = "scale(1)"; }}
      {...rest}
    >
      <Show when={local.loading}>
        <span aria-hidden="true" style={{
          width: "1em", height: "1em", "border-radius": "50%",
          border: "2px solid currentColor", "border-top-color": "transparent",
          display: "inline-block", animation: "gx-spin 0.6s linear infinite",
        }} />
      </Show>
      <Show when={!local.loading}>{local.iconLeft}</Show>
      {local.children}
      <Show when={!local.loading}>{local.iconRight}</Show>
      <style>{`@keyframes gx-spin { to { transform: rotate(360deg); } }
        .gx-button[data-variant="primary"]:hover:not(:disabled) { background: var(--accent-hover) !important; }
        .gx-button[data-variant="secondary"]:hover:not(:disabled) { background: var(--surface-hover) !important; border-color: var(--border-strong) !important; }
        .gx-button[data-variant="ghost"]:hover:not(:disabled) { background: var(--surface-hover) !important; color: var(--text) !important; }
        .gx-button[data-variant="subtle"]:hover:not(:disabled) { background: var(--accent-border) !important; }
        .gx-button[data-variant="danger"]:hover:not(:disabled) { background: var(--danger-hover) !important; }
        .gx-button[aria-disabled="true"] { pointer-events: none; }
        .gx-button:focus-visible { box-shadow: var(--ring-focus) !important; }`}</style>
    </Dynamic>
  );
}
