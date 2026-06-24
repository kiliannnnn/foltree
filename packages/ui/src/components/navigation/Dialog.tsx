import { mergeProps, splitProps, createEffect, onCleanup, Show, type JSX } from "solid-js";

export interface DialogProps {
  open: boolean;
  onClose?: () => void;
  title?: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
  footer?: JSX.Element;
  /** Max width in px. @default 460 */
  width?: number;
  style?: JSX.CSSProperties;
}

/** Modal dialog with scrim, centered card, header/body/footer slots. */
export function Dialog(props: DialogProps) {
  const merged = mergeProps({ width: 460 }, props);
  const [local] = splitProps(merged, ["open", "onClose", "title", "description", "children", "footer", "width", "style"]);

  createEffect(() => {
    if (!local.open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") local.onClose?.(); };
    document.addEventListener("keydown", onKey);
    onCleanup(() => document.removeEventListener("keydown", onKey));
  });

  return (
    <Show when={local.open}>
      <div
        role="dialog" aria-modal="true"
        style={{
          position: "fixed", inset: "0", "z-index": "100",
          display: "flex", "align-items": "center", "justify-content": "center",
          padding: "var(--space-6)",
          background: "var(--overlay)", "backdrop-filter": "blur(2px)",
          animation: "gx-fade var(--duration-fast) var(--ease-standard)",
        }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) local.onClose?.(); }}
      >
        <div style={{
          width: "100%", "max-width": `${local.width}px`, "max-height": "calc(100vh - 48px)",
          display: "flex", "flex-direction": "column",
          background: "var(--surface-raised)", color: "var(--text)",
          border: "1px solid var(--border)", "border-radius": "var(--radius-xl)",
          "box-shadow": "var(--shadow-xl)", overflow: "hidden",
          animation: "gx-dialog-in var(--duration-normal) var(--ease-entrance)",
          ...(local.style as JSX.CSSProperties),
        }}>
          <Show when={local.title || local.onClose}>
            <div style={{ display: "flex", "align-items": "flex-start", "justify-content": "space-between", gap: "12px", padding: "var(--space-5) var(--space-5) 0" }}>
              <div style={{ display: "flex", "flex-direction": "column", gap: "3px" }}>
                <Show when={local.title}><div style={{ "font-size": "var(--text-lg)", "font-weight": "var(--font-weight-semibold)", "letter-spacing": "-0.01em" }}>{local.title}</div></Show>
                <Show when={local.description}><div style={{ "font-size": "var(--text-sm)", color: "var(--text-muted)" }}>{local.description}</div></Show>
              </div>
              <Show when={local.onClose}>
                <button type="button" aria-label="Close" onClick={() => local.onClose?.()} class="gx-dialog-x" style={{
                  display: "inline-flex", flex: "none", padding: "5px", margin: "-3px -3px 0 0",
                  border: "none", background: "transparent", color: "var(--text-subtle)", cursor: "pointer",
                  "border-radius": "var(--radius-sm)", transition: "var(--transition-colors)",
                }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                </button>
              </Show>
            </div>
          </Show>
          <div style={{ padding: "var(--space-4) var(--space-5)", "overflow-y": "auto", "font-size": "var(--text-base)", color: "var(--text-muted)", "line-height": "var(--leading-normal)" }}>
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
          @keyframes gx-dialog-in { from { opacity: 0; transform: translateY(8px) scale(0.97); } to { opacity: 1; transform: none; } }
          .gx-dialog-x:hover { background: var(--surface-hover); color: var(--text); }`}</style>
      </div>
    </Show>
  );
}
