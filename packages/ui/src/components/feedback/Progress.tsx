import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export type ProgressVariant = "accent" | "success" | "warning" | "danger" | "info";

export interface ProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Current value, 0–max. @default 0 */
  value?: number;
  /** @default 100 */
  max?: number;
  /** Fill color. @default "accent" */
  variant?: ProgressVariant;
  /** Track + fill height. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Looping indeterminate bar instead of a fixed value. */
  indeterminate?: boolean;
  /** Show a percentage readout next to the label. */
  showValue?: boolean;
  label?: JSX.Element;
}

const FILLS: Record<ProgressVariant, string> = {
  accent: "var(--accent)", success: "var(--success)",
  warning: "var(--warning)", danger: "var(--danger)", info: "var(--info)",
};
const HEIGHTS = { sm: "4px", md: "8px", lg: "12px" } as const;

/** Linear progress bar — determinate or indeterminate, in five semantic colors. */
export function Progress(props: ProgressProps) {
  const merged = mergeProps({ value: 0, max: 100, variant: "accent" as ProgressVariant, size: "md" as const, indeterminate: false, showValue: false }, props);
  const [local, rest] = splitProps(merged, ["value", "max", "variant", "size", "indeterminate", "showValue", "label", "style"]);

  const pct = () => Math.max(0, Math.min(100, (local.value / local.max) * 100));
  const height = () => HEIGHTS[local.size] ?? HEIGHTS.md;
  const fill = () => FILLS[local.variant] ?? FILLS.accent;

  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "7px", width: "100%", ...(local.style as JSX.CSSProperties) }} {...rest}>
      <Show when={local.label || local.showValue}>
        <div style={{ display: "flex", "justify-content": "space-between", "align-items": "baseline", gap: "12px" }}>
          <Show when={local.label}><span style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: "var(--text)" }}>{local.label}</span></Show>
          <Show when={local.showValue && !local.indeterminate}><span style={{ "font-size": "var(--text-sm)", "font-family": "var(--font-mono)", color: "var(--text-muted)", "font-variant-numeric": "tabular-nums" }}>{Math.round(pct())}%</span></Show>
        </div>
      </Show>
      <div
        role="progressbar"
        aria-valuenow={local.indeterminate ? undefined : Math.round(pct())}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          width: "100%", height: height(), overflow: "hidden",
          background: "var(--surface-sunken)", "border-radius": "var(--radius-full)",
        }}
      >
        <div
          class={local.indeterminate ? "gx-progress-indet" : undefined}
          style={{
            height: "100%", "border-radius": "var(--radius-full)", background: fill(),
            width: local.indeterminate ? "40%" : pct() + "%",
            transition: local.indeterminate ? "none" : "width var(--duration-normal) var(--ease-standard)",
          }}
        />
      </div>
      <style>{`
        @keyframes gx-progress-slide { 0% { transform: translateX(-120%); } 100% { transform: translateX(320%); } }
        .gx-progress-indet { animation: gx-progress-slide 1.2s var(--ease-standard) infinite; }
        @media (prefers-reduced-motion: reduce) { .gx-progress-indet { animation: none; width: 100% !important; opacity: 0.6; } }
      `}</style>
    </div>
  );
}
