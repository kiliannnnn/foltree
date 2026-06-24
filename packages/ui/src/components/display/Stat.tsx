import { splitProps, Show, type JSX } from "solid-js";

export interface StatDelta {
  /** The change text, e.g. "12%" or "+248". */
  value: JSX.Element;
  /** Arrow + color direction. */
  direction?: "up" | "down";
  /** "normal" (up = good) or "inverse" (down = good, e.g. latency). @default "normal" */
  polarity?: "normal" | "inverse";
}

export interface StatProps extends JSX.HTMLAttributes<HTMLDivElement> {
  label: JSX.Element;
  value: JSX.Element;
  /** Period-over-period change shown beside the value. */
  delta?: StatDelta;
  /** Small icon shown top-right in an accent-subtle tile. */
  icon?: JSX.Element;
  /** Muted supporting line under the value. */
  hint?: JSX.Element;
}

/** Single metric / KPI card with an optional trend delta. */
export function Stat(props: StatProps) {
  const [local, rest] = splitProps(props, ["label", "value", "delta", "icon", "hint", "style"]);

  const deltaColor = () => {
    const d = local.delta;
    if (!d) return "var(--text-muted)";
    if (!d.direction) return "var(--text-muted)";
    const good = d.polarity === "inverse" ? d.direction === "down" : d.direction === "up";
    return good ? "var(--success)" : "var(--danger)";
  };

  return (
    <div style={{
      display: "flex", "flex-direction": "column", gap: "10px",
      padding: "16px 18px", background: "var(--surface)",
      border: "1px solid var(--border)", "border-radius": "var(--radius-lg)",
      "box-shadow": "var(--shadow-sm)", "min-width": "0", ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" }}>
        <span style={{ "font-size": "var(--text-sm)", "font-weight": "var(--font-weight-medium)", color: "var(--text-muted)" }}>{local.label}</span>
        <Show when={local.icon}>
          <span style={{
            display: "inline-flex", "align-items": "center", "justify-content": "center",
            width: "30px", height: "30px", flex: "none", color: "var(--accent-subtle-fg)",
            background: "var(--accent-subtle)", "border-radius": "var(--radius-md)",
          }}>{local.icon}</span>
        </Show>
      </div>
      <div style={{ display: "flex", "align-items": "baseline", gap: "9px", "flex-wrap": "wrap" }}>
        <span style={{ "font-size": "var(--text-3xl)", "font-weight": "var(--font-weight-semibold)", color: "var(--text)", "letter-spacing": "-0.02em", "line-height": "1", "font-variant-numeric": "tabular-nums" }}>{local.value}</span>
        <Show when={local.delta}>
          <span style={{ display: "inline-flex", "align-items": "center", gap: "2px", "font-size": "var(--text-sm)", "font-weight": "var(--font-weight-medium)", color: deltaColor(), "font-variant-numeric": "tabular-nums" }}>
            <Show when={local.delta!.direction === "up"}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 15 12 9 18 15" /></svg>
            </Show>
            <Show when={local.delta!.direction === "down"}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
            </Show>
            {local.delta!.value}
          </span>
        </Show>
      </div>
      <Show when={local.hint}>
        <span style={{ "font-size": "var(--text-sm)", color: "var(--text-subtle)" }}>{local.hint}</span>
      </Show>
    </div>
  );
}
