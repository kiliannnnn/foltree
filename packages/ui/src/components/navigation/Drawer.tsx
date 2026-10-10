import { mergeProps, splitProps, createEffect, onCleanup, Show, type JSX } from "solid-js";

export interface DrawerProps {
  open: boolean;
  onClose?: () => void;
  /** Anchor edge. @default "right" */
  side?: "left" | "right";
  title?: JSX.Element;
  children?: JSX.Element;
  footer?: JSX.Element;
  /** Panel max width in px. @default 380 */
  width?: number;
  style?: JSX.CSSProperties;
}

/** Slide-in side panel anchored to the left or right edge. */
export function Drawer(props: DrawerProps) {
  const merged = mergeProps({ side: "right" as const, width: 380 }, props);
  const [local] = splitProps(merged, ["open", "onClose", "side", "title", "children", "footer", "width", "style"]);

  createEffect(() => {
    if (!local.open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") local.onClose?.(); };
    document.addEventListener("keydown", onKey);
    onCleanup(() => document.removeEventListener("keydown", onKey));
  });

  const isRight = () => local.side === "right";

  return (
    <Show when={local.open}>
      <div role="dialog" aria-modal="true" style={{
        position: "fixed", inset: "0", "z-index": "100",
        display: "flex", "justify-content": isRight() ? "flex-end" : "flex-start",
        background: "var(--overlay)",
        animation: "gx-fade var(--duration-fast) var(--ease-standard)",
      }} onMouseDown={(e) => { if (e.target === e.currentTarget) local.onClose?.(); }}>
        <div style={{
          width: "100%", "max-width": `${local.width}px`, height: "100%",
          display: "flex", "flex-direction": "column",
          background: "var(--surface-raised)", color: "var(--text)",
          "border-left": isRight() ? "1px solid var(--border)" : "none",
          "border-right": isRight() ? "none" : "1px solid var(--border)",
          "box-shadow": "var(--shadow-xl)",
          animation: `${isRight() ? "gx-drawer-r" : "gx-drawer-l"} var(--duration-slow) var(--ease-entrance)`,
          ...(local.style as JSX.CSSProperties),
        }}>
          <Show when={local.title || local.onClose}>
            <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "12px", padding: "var(--space-4) var(--space-5)", "border-bottom": "1px solid var(--border-subtle)" }}>
              <Show when={local.title}><div style={{ "font-size": "var(--text-lg)", "font-weight": "var(--font-weight-semibold)", "letter-spacing": "-0.01em" }}>{local.title}</div></Show>
              <Show when={local.onClose}>
                <button type="button" aria-label="Close" onClick={() => local.onClose?.()} class="gx-drawer-x" style={{
                  display: "inline-flex", padding: "5px", margin: "-3px -3px -3px 0",
                  border: "none", background: "transparent", color: "var(--text-subtle)", cursor: "pointer",
                  "border-radius": "var(--radius-sm)", transition: "var(--transition-colors)",
                }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                </button>
              </Show>
            </div>
          </Show>
          <div style={{ flex: "1", "overflow-y": "auto", padding: "var(--space-5)", "font-size": "var(--text-base)", color: "var(--text-muted)", "line-height": "var(--leading-normal)" }}>
            {local.children}
          </div>
          <Show when={local.footer}>
            <div style={{ display: "flex", "justify-content": "flex-end", gap: "var(--space-2)", padding: "var(--space-4) var(--space-5)", "border-top": "1px solid var(--border-subtle)", background: "var(--surface)" }}>
              {local.footer}
            </div>
          </Show>
        </div>
        <style>{`
          @keyframes gx-fade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes gx-drawer-r { from { transform: translateX(100%); } to { transform: none; } }
          @keyframes gx-drawer-l { from { transform: translateX(-100%); } to { transform: none; } }
          .gx-drawer-x:hover { background: var(--surface-hover); color: var(--text); }`}</style>
      </div>
    </Show>
  );
}
