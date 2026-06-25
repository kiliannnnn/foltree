import { mergeProps, splitProps, createUniqueId, createSignal, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";

export interface TooltipProps {
  content: JSX.Element;
  /** @default "top" */
  placement?: "top" | "bottom" | "left" | "right";
  children: JSX.Element;
  style?: JSX.CSSProperties;
}

/**
 * Hover/focus tooltip. The bubble is rendered through a <Portal> into
 * document.body and positioned `fixed` from the trigger's measured rect, so it
 * escapes ancestor `overflow` (no phantom scrollbars) and `filter`/`transform`
 * containing blocks (no clipping behind sibling content). The wrapper span
 * stays zero-width beyond the trigger, so a wide tooltip never widens its
 * container.
 */
export function Tooltip(props: TooltipProps) {
  const merged = mergeProps({ placement: "top" as const }, props);
  const [local] = splitProps(merged, ["content", "placement", "children", "style"]);
  const id = createUniqueId();

  let trigger: HTMLSpanElement | undefined;
  const [open, setOpen] = createSignal(false);
  const [rect, setRect] = createSignal<DOMRect | null>(null);

  const show = () => {
    if (trigger) setRect(trigger.getBoundingClientRect());
    setOpen(true);
  };
  const hide = () => setOpen(false);

  // Re-hide if the layout shifts out from under an open bubble.
  const onScroll = () => open() && hide();
  if (typeof window !== "undefined") {
    window.addEventListener("scroll", onScroll, true);
    onCleanup(() => window.removeEventListener("scroll", onScroll, true));
  }

  const bubbleStyle = (): JSX.CSSProperties => {
    const r = rect();
    if (!r) return {};
    const gap = 7;
    const place: Record<string, JSX.CSSProperties> = {
      top: { left: `${r.left + r.width / 2}px`, top: `${r.top - gap}px`, transform: "translate(-50%, -100%)" },
      bottom: { left: `${r.left + r.width / 2}px`, top: `${r.bottom + gap}px`, transform: "translate(-50%, 0)" },
      left: { left: `${r.left - gap}px`, top: `${r.top + r.height / 2}px`, transform: "translate(-100%, -50%)" },
      right: { left: `${r.right + gap}px`, top: `${r.top + r.height / 2}px`, transform: "translate(0, -50%)" },
    };
    return place[local.placement] || {};
  };

  return (
    <span
      ref={trigger}
      class="gx-tip"
      style={{ position: "relative", display: "inline-flex", ...(local.style as JSX.CSSProperties) }}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusIn={show}
      onFocusOut={hide}
    >
      <span aria-describedby={id} style={{ display: "inline-flex" }}>{local.children}</span>
      <Show when={open()}>
        <Portal>
          <span
            role="tooltip"
            id={id}
            class="gx-tip-bubble"
            style={{
              position: "fixed", ...bubbleStyle(), "z-index": "9999",
              padding: "5px 9px", "border-radius": "var(--radius-sm)",
              background: "var(--gray-900)", color: "var(--gray-0)",
              "font-size": "var(--text-xs)", "font-weight": "var(--font-weight-medium)",
              "line-height": "1.4", "white-space": "nowrap", "pointer-events": "none",
              "box-shadow": "var(--shadow-md)",
            }}
          >
            {local.content}
            <style>{`[data-theme="dark"] .gx-tip-bubble, .dark .gx-tip-bubble { background: var(--gray-700); }`}</style>
          </span>
        </Portal>
      </Show>
    </span>
  );
}
