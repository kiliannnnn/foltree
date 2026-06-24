import { mergeProps, splitProps, type JSX } from "solid-js";

export interface SpinnerProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** @default "md" */
  size?: "xs" | "sm" | "md" | "lg";
  /** Stroke color. @default "currentColor" */
  color?: string;
}

const PX = { xs: 14, sm: 18, md: 24, lg: 36 } as const;

/** Indeterminate loading spinner. */
export function Spinner(props: SpinnerProps) {
  const merged = mergeProps({ size: "md" as const, color: "currentColor" }, props);
  const [local, rest] = splitProps(merged, ["size", "color", "style"]);
  const px = () => PX[local.size] ?? 24;
  const stroke = () => (px() <= 18 ? 2 : px() <= 24 ? 2.5 : 3);

  return (
    <span role="status" aria-label="Loading" style={{ display: "inline-flex", width: `${px()}px`, height: `${px()}px`, ...(local.style as JSX.CSSProperties) }} {...rest}>
      <svg width={px()} height={px()} viewBox="0 0 24 24" fill="none" style={{ animation: "gx-spin 0.7s linear infinite" }}>
        <circle cx="12" cy="12" r="9" stroke={local.color} stroke-width={stroke()} opacity="0.18" />
        <path d="M12 3a9 9 0 0 1 9 9" stroke={local.color} stroke-width={stroke()} stroke-linecap="round" />
      </svg>
      <style>{`@keyframes gx-spin { to { transform: rotate(360deg); } }`}</style>
    </span>
  );
}
