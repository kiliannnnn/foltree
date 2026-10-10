import { splitProps, Show, type JSX } from "solid-js";

export interface EmptyStateProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  /** Action slot (e.g. a Button) below the copy. */
  action?: JSX.Element;
}

/** Centered empty/zero state with icon, copy and optional action. */
export function EmptyState(props: EmptyStateProps) {
  const [local, rest] = splitProps(props, ["icon", "title", "description", "action", "style"]);

  return (
    <div style={{
      display: "flex", "flex-direction": "column", "align-items": "center", "text-align": "center",
      padding: "var(--space-10) var(--space-6)", gap: "var(--space-2)", ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <Show when={local.icon}>
        <div style={{
          display: "inline-flex", "align-items": "center", "justify-content": "center",
          width: "48px", height: "48px", "margin-bottom": "var(--space-2)",
          "border-radius": "var(--radius-lg)", background: "var(--bg-subtle)",
          color: "var(--text-subtle)", border: "1px solid var(--border-subtle)",
        }}>{local.icon}</div>
      </Show>
      <Show when={local.title}><div style={{ "font-size": "var(--text-lg)", "font-weight": "var(--font-weight-semibold)", color: "var(--text)" }}>{local.title}</div></Show>
      <Show when={local.description}><div style={{ "font-size": "var(--text-sm)", color: "var(--text-muted)", "max-width": "320px", "line-height": "var(--leading-snug)" }}>{local.description}</div></Show>
      <Show when={local.action}><div style={{ "margin-top": "var(--space-4)" }}>{local.action}</div></Show>
    </div>
  );
}
