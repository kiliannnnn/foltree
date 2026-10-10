import { mergeProps, splitProps, createMemo, For, Show, type JSX } from "solid-js";

export interface PaginationProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Current page, 1-based. @default 1 */
  page?: number;
  /** Total number of pages. @default 1 */
  count?: number;
  onChange?: (page: number) => void;
  /** Page buttons on each side of the current page. @default 1 */
  siblingCount?: number;
}

function Arrow(props: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button" disabled={props.disabled} onClick={() => props.onClick()}
      aria-label={props.dir === "prev" ? "Previous page" : "Next page"}
      class="gx-page-btn"
      style={{
        display: "inline-flex", "align-items": "center", "justify-content": "center",
        width: "32px", height: "32px", padding: "0",
        background: "transparent", color: "var(--text-muted)",
        border: "1px solid var(--border)", "border-radius": "var(--radius-md)",
        cursor: props.disabled ? "not-allowed" : "pointer", opacity: props.disabled ? "0.4" : "1",
        transition: "var(--transition-colors)",
      }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style={{ transform: props.dir === "next" ? "rotate(180deg)" : "none" }}><polyline points="15 18 9 12 15 6" /></svg>
    </button>
  );
}

/** Page navigation with prev/next arrows and a windowed, ellipsised page list. */
export function Pagination(props: PaginationProps) {
  const merged = mergeProps({ page: 1, count: 1, siblingCount: 1 }, props);
  const [local, rest] = splitProps(merged, ["page", "count", "onChange", "siblingCount", "style"]);

  const go = (p: number) => { if (p >= 1 && p <= local.count && p !== local.page) local.onChange?.(p); };

  const range = createMemo<(number | string)[]>(() => {
    const total = local.count;
    const pages: (number | string)[] = [];
    const left = Math.max(2, local.page - local.siblingCount);
    const right = Math.min(total - 1, local.page + local.siblingCount);
    pages.push(1);
    if (left > 2) pages.push("…l");
    for (let p = left; p <= right; p++) pages.push(p);
    if (right < total - 1) pages.push("…r");
    if (total > 1) pages.push(total);
    return pages;
  });

  return (
    <nav aria-label="Pagination" style={{ display: "inline-flex", "align-items": "center", gap: "5px", ...(local.style as JSX.CSSProperties) }} {...rest}>
      <Arrow dir="prev" disabled={local.page <= 1} onClick={() => go(local.page - 1)} />
      <For each={range()}>
        {(p) => (
          <Show
            when={typeof p === "number"}
            fallback={<span style={{ width: "32px", "text-align": "center", color: "var(--text-subtle)", "font-size": "var(--text-base)" }}>…</span>}
          >
            <button
              type="button" onClick={() => go(p as number)}
              aria-current={p === local.page ? "page" : undefined}
              class="gx-page-btn"
              data-active={p === local.page}
              style={{
                "min-width": "32px", height: "32px", padding: "0 8px",
                "font-size": "var(--text-base)", "font-family": "var(--font-sans)",
                "font-weight": "var(--font-weight-medium)", "font-variant-numeric": "tabular-nums",
                background: p === local.page ? "var(--accent)" : "transparent",
                color: p === local.page ? "var(--accent-fg)" : "var(--text-muted)",
                border: `1px solid ${p === local.page ? "var(--accent)" : "var(--border)"}`,
                "border-radius": "var(--radius-md)", cursor: "pointer",
                transition: "var(--transition-colors)",
              }}
            >
              {p as number}
            </button>
          </Show>
        )}
      </For>
      <Arrow dir="next" disabled={local.page >= local.count} onClick={() => go(local.page + 1)} />
      <style>{`
        .gx-page-btn[data-active="false"]:hover, .gx-page-btn:not([data-active]):hover:not(:disabled) {
          background: var(--surface-hover); color: var(--text); border-color: var(--border-strong);
        }
        .gx-page-btn:focus-visible { outline: none; box-shadow: var(--ring-focus); }
      `}</style>
    </nav>
  );
}
