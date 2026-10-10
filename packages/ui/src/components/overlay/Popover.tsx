import { mergeProps, splitProps, createSignal, createEffect, onCleanup, Show, type JSX } from "solid-js";

export interface PopoverRenderProps {
  /** Imperatively close the popover. */
  close: () => void;
}

export interface PopoverProps {
  /** The clickable anchor element. */
  trigger: JSX.Element;
  /** Panel content, or a render function receiving `{ close }`. */
  children: JSX.Element | ((props: PopoverRenderProps) => JSX.Element);
  /** Anchor side + alignment. @default "bottom-start" */
  placement?: "bottom-start" | "bottom-center" | "bottom-end" | "top-start" | "top-center" | "top-end";
  /** Fixed panel width in px; defaults to fit content. */
  width?: number;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  style?: JSX.CSSProperties;
}

/**
 * Anchored floating panel for arbitrary content; closes on outside-click and Escape.
 * Note: the Solid port wraps the trigger in an inline-flex span (no cloneElement).
 */
export function Popover(props: PopoverProps) {
  const merged = mergeProps({ placement: "bottom-start" as const }, props);
  const [local] = splitProps(merged, ["trigger", "children", "placement", "width", "open", "onOpenChange", "style"]);

  const [internal, setInternal] = createSignal(false);
  const isOpen = () => (local.open !== undefined ? local.open : internal());
  const setOpen = (v: boolean) => { if (local.open === undefined) setInternal(v); local.onOpenChange?.(v); };
  let ref!: HTMLDivElement;

  createEffect(() => {
    if (!isOpen()) return;
    const onDoc = (e: MouseEvent) => { if (ref && !ref.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    onCleanup(() => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); });
  });

  const pos = (): JSX.CSSProperties => {
    const [vert, horiz] = local.placement.split("-");
    const p: JSX.CSSProperties = {};
    if (vert === "bottom") p.top = "calc(100% + 8px)"; else p.bottom = "calc(100% + 8px)";
    if (horiz === "end") p.right = "0";
    else if (horiz === "center") { p.left = "50%"; p.transform = "translateX(-50%)"; }
    else p.left = "0";
    return p;
  };

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-flex", ...(local.style as JSX.CSSProperties) }}>
      <span onClick={() => setOpen(!isOpen())} aria-haspopup="dialog" aria-expanded={isOpen()} style={{ display: "inline-flex" }}>
        {local.trigger}
      </span>
      <Show when={isOpen()}>
        <div role="dialog" style={{
          position: "absolute", "z-index": "70", ...pos(),
          width: local.width ? `${local.width}px` : "max-content", "max-width": "min(92vw, 360px)",
          padding: "14px", background: "var(--surface-raised)",
          border: "1px solid var(--border)", "border-radius": "var(--radius-lg)",
          "box-shadow": "var(--shadow-lg)", color: "var(--text)",
          "font-size": "var(--text-base)",
          animation: "gx-pop-in var(--duration-fast) var(--ease-entrance)",
        }}>
          {typeof local.children === "function"
            ? (local.children as (p: PopoverRenderProps) => JSX.Element)({ close: () => setOpen(false) })
            : local.children}
        </div>
      </Show>
      <style>{`@keyframes gx-pop-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: none; } }`}</style>
    </div>
  );
}
