import { mergeProps, splitProps, type JSX } from "solid-js";

export interface RadialProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  size?: string;
  thickness?: string;
  children?: JSX.Element;
}

export function RadialProgress(props: RadialProgressProps) {
  const merged = mergeProps({ value: 0, max: 100, size: "5rem", thickness: "10px" }, props);
  const [local, rest] = splitProps(merged, ["value", "max", "size", "thickness", "children", "style", "class"]);
  const pct = () => Math.max(0, Math.min(100, (local.value / local.max) * 100));

  return (
    <div
      class={local.class}
      role="progressbar"
      aria-valuenow={Math.round(pct())}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        width: local.size,
        height: local.size,
        display: "inline-grid",
        "place-items": "center",
        "border-radius": "var(--radius-full)",
        background: `conic-gradient(var(--accent) ${pct()}%, var(--surface-sunken) 0)`,
        color: "var(--text)",
        "font-size": "var(--text-sm)",
        "font-weight": "var(--font-weight-semibold)",
        "font-family": "var(--font-mono)",
        position: "relative",
        ...(local.style as JSX.CSSProperties),
      }}
      {...rest}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: local.thickness,
          "border-radius": "var(--radius-full)",
          background: "var(--surface)",
        }}
      />
      <span style={{ position: "relative" }}>{local.children ?? `${Math.round(pct())}%`}</span>
    </div>
  );
}
