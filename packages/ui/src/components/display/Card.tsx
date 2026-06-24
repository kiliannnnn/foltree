import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Inner padding. @default "md" */
  padding?: "none" | "sm" | "md" | "lg";
  /** Drop shadow depth. @default "sm" */
  elevation?: "none" | "sm" | "md" | "lg";
  /** Adds hover lift + pointer for clickable cards. */
  interactive?: boolean;
}

export interface CardHeaderProps {
  title?: JSX.Element;
  subtitle?: JSX.Element;
  /** Right-aligned action slot (buttons, menus). */
  actions?: JSX.Element;
  style?: JSX.CSSProperties;
}

const PADS = { none: "0", sm: "var(--space-3)", md: "var(--space-5)", lg: "var(--space-6)" } as const;
const SHADOWS = { none: "none", sm: "var(--shadow-sm)", md: "var(--shadow-md)", lg: "var(--shadow-lg)" } as const;

/** Surface container with optional padding and elevation. */
export function Card(props: CardProps) {
  const merged = mergeProps({ padding: "md" as const, elevation: "sm" as const, interactive: false }, props);
  const [local, rest] = splitProps(merged, ["padding", "elevation", "interactive", "children", "style", "class"]);

  return (
    <div
      class={`${local.interactive ? "gx-card gx-card-interactive" : "gx-card"}${local.class ? " " + local.class : ""}`}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        "border-radius": "var(--radius-lg)",
        "box-shadow": SHADOWS[local.elevation] ?? SHADOWS.sm,
        padding: PADS[local.padding] ?? PADS.md,
        transition: "var(--transition-colors), transform var(--duration-fast) var(--ease-standard)",
        cursor: local.interactive ? "pointer" : "default",
        ...(local.style as JSX.CSSProperties),
      }}
      {...rest}
    >
      {local.children}
      <Show when={local.interactive}>
        <style>{`
          .gx-card-interactive:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); transform: translateY(-1px); }
          .gx-card-interactive:active { transform: translateY(0); }`}</style>
      </Show>
    </div>
  );
}

/** Optional header slot for a Card: title + subtitle + actions. */
export function CardHeader(props: CardHeaderProps) {
  return (
    <div style={{ display: "flex", "align-items": "flex-start", "justify-content": "space-between", gap: "12px", "margin-bottom": "var(--space-4)", ...(props.style as JSX.CSSProperties) }}>
      <div style={{ display: "flex", "flex-direction": "column", gap: "2px" }}>
        <Show when={props.title}><div style={{ "font-size": "var(--text-lg)", "font-weight": "var(--font-weight-semibold)", "letter-spacing": "-0.01em", color: "var(--text)" }}>{props.title}</div></Show>
        <Show when={props.subtitle}><div style={{ "font-size": "var(--text-sm)", color: "var(--text-muted)" }}>{props.subtitle}</div></Show>
      </div>
      <Show when={props.actions}><div style={{ display: "flex", gap: "8px", flex: "none" }}>{props.actions}</div></Show>
    </div>
  );
}
