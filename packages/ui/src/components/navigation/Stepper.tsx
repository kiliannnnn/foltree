import { mergeProps, splitProps, For, Show, type JSX } from "solid-js";

export interface StepperStep {
  label: JSX.Element;
  /** Optional supporting line under the label. */
  description?: JSX.Element;
}

export interface StepperProps extends JSX.HTMLAttributes<HTMLOListElement> {
  steps: StepperStep[];
  /** 0-based index of the current step. @default 0 */
  active?: number;
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}

type StepState = "complete" | "active" | "upcoming";

function dotStyle(state: StepState): JSX.CSSProperties {
  const base: JSX.CSSProperties = {
    display: "inline-flex", "align-items": "center", "justify-content": "center",
    width: "26px", height: "26px", flex: "none", "border-radius": "var(--radius-full)",
    "font-size": "var(--text-sm)", "font-weight": "var(--font-weight-semibold)",
    "font-variant-numeric": "tabular-nums", transition: "var(--transition-colors)",
  };
  if (state === "complete") return { ...base, background: "var(--accent)", color: "var(--accent-fg)", border: "1px solid var(--accent)" };
  if (state === "active") return { ...base, background: "var(--accent-subtle)", color: "var(--accent-subtle-fg)", border: "1.5px solid var(--accent)" };
  return { ...base, background: "var(--surface)", color: "var(--text-subtle)", border: "1px solid var(--border)" };
}

/** Multi-step progress indicator; steps before `active` show complete, the rest upcoming. */
export function Stepper(props: StepperProps) {
  const merged = mergeProps({ steps: [] as StepperStep[], active: 0, orientation: "horizontal" as const }, props);
  const [local, rest] = splitProps(merged, ["steps", "active", "orientation", "style"]);
  const vertical = () => local.orientation === "vertical";

  return (
    <ol
      style={{
        display: "flex", "flex-direction": vertical() ? "column" : "row",
        gap: vertical() ? "0" : "8px", "list-style": "none", margin: "0", padding: "0",
        "align-items": vertical() ? "stretch" : "flex-start", ...(local.style as JSX.CSSProperties),
      }}
      {...rest}
    >
      <For each={local.steps}>
        {(s, i) => {
          const state = (): StepState => (i() < local.active ? "complete" : i() === local.active ? "active" : "upcoming");
          const last = () => i() === local.steps.length - 1;
          const lineColor = () => (i() < local.active ? "var(--accent)" : "var(--border)");
          return (
            <li style={{
              display: "flex", "flex-direction": vertical() ? "row" : "column",
              gap: vertical() ? "12px" : "8px",
              flex: vertical() ? "none" : "1", "min-width": "0",
              "align-items": vertical() ? "flex-start" : "stretch",
            }}>
              <div style={{
                display: "flex", "flex-direction": vertical() ? "column" : "row",
                "align-items": "center", gap: "8px",
                "min-height": vertical() && !last() ? "52px" : "auto",
              }}>
                <div style={dotStyle(state())}>
                  <Show when={state() === "complete"} fallback={i() + 1}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  </Show>
                </div>
                <Show when={!last()}>
                  <div style={vertical()
                    ? { background: lineColor(), width: "1.5px", flex: "1", "min-height": "20px" }
                    : { background: lineColor(), height: "1.5px", flex: "1" }} />
                </Show>
              </div>
              <div style={{ display: "flex", "flex-direction": "column", gap: "2px", "padding-top": vertical() ? "3px" : "0", "padding-bottom": vertical() && !last() ? "16px" : "0", "min-width": "0" }}>
                <span style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: state() === "upcoming" ? "var(--text-subtle)" : "var(--text)" }}>{s.label}</span>
                <Show when={s.description}>
                  <span style={{ "font-size": "var(--text-sm)", color: "var(--text-subtle)", "line-height": "var(--leading-snug)" }}>{s.description}</span>
                </Show>
              </div>
            </li>
          );
        }}
      </For>
    </ol>
  );
}
