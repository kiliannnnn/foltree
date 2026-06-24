import { mergeProps, splitProps, createUniqueId, type JSX } from "solid-js";

export interface TooltipProps {
  content: JSX.Element;
  /** @default "top" */
  placement?: "top" | "bottom" | "left" | "right";
  children: JSX.Element;
  style?: JSX.CSSProperties;
}

/**
 * Hover/focus tooltip. CSS-only show/hide via group hover.
 * Note: unlike the React version (which clones the child to add aria-describedby),
 * the Solid port wraps the trigger in an inline-flex span.
 */
export function Tooltip(props: TooltipProps) {
  const merged = mergeProps({ placement: "top" as const }, props);
  const [local] = splitProps(merged, ["content", "placement", "children", "style"]);
  const id = createUniqueId();

  const pos = (): JSX.CSSProperties => ({
    top: { bottom: "calc(100% + 7px)", left: "50%", transform: "translateX(-50%)" },
    bottom: { top: "calc(100% + 7px)", left: "50%", transform: "translateX(-50%)" },
    left: { right: "calc(100% + 7px)", top: "50%", transform: "translateY(-50%)" },
    right: { left: "calc(100% + 7px)", top: "50%", transform: "translateY(-50%)" },
  }[local.placement] || {});

  return (
    <span class="gx-tip" style={{ position: "relative", display: "inline-flex", ...(local.style as JSX.CSSProperties) }}>
      <span aria-describedby={id} style={{ display: "inline-flex" }}>{local.children}</span>
      <span role="tooltip" id={id} class="gx-tip-bubble" style={{
        position: "absolute", ...pos(), "z-index": "50",
        padding: "5px 9px", "border-radius": "var(--radius-sm)",
        background: "var(--gray-900)", color: "var(--gray-0)",
        "font-size": "var(--text-xs)", "font-weight": "var(--font-weight-medium)",
        "line-height": "1.4", "white-space": "nowrap", "pointer-events": "none",
        "box-shadow": "var(--shadow-md)",
        opacity: "0", visibility: "hidden",
        transition: "opacity var(--duration-fast) var(--ease-standard), visibility var(--duration-fast)",
      }}>
        {local.content}
      </span>
      <style>{`
        .gx-tip:hover .gx-tip-bubble, .gx-tip:focus-within .gx-tip-bubble { opacity: 1 !important; visibility: visible !important; }
        [data-theme="dark"] .gx-tip-bubble, .dark .gx-tip-bubble { background: var(--gray-700); }`}</style>
    </span>
  );
}
