import { mergeProps, splitProps, type JSX } from "solid-js";

export interface SkeletonProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** @default "100%" */
  width?: number | string;
  /** @default 14 */
  height?: number | string;
  /** @default "var(--radius-sm)" */
  radius?: string;
  /** Circular (uses height for both dimensions). */
  circle?: boolean;
}

/** Shimmering placeholder block for loading states. */
export function Skeleton(props: SkeletonProps) {
  const merged = mergeProps({ width: "100%" as number | string, height: 14 as number | string, radius: "var(--radius-sm)", circle: false }, props);
  const [local, rest] = splitProps(merged, ["width", "height", "radius", "circle", "style"]);

  const h = () => (typeof local.height === "number" ? `${local.height}px` : local.height);
  const w = () => (typeof local.width === "number" ? `${local.width}px` : local.width);

  return (
    <span aria-hidden="true" class="gx-skeleton" style={{
      display: "block", width: local.circle ? h() : w(), height: h(),
      "border-radius": local.circle ? "50%" : local.radius,
      background: "linear-gradient(90deg, var(--bg-subtle) 25%, var(--surface-hover) 37%, var(--bg-subtle) 63%)",
      "background-size": "400% 100%",
      animation: "gx-shimmer 1.4s ease-in-out infinite",
      ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <style>{`
        @keyframes gx-shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
        @media (prefers-reduced-motion: reduce) { .gx-skeleton { animation: none !important; } }`}</style>
    </span>
  );
}
