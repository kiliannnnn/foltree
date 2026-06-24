import { mergeProps, splitProps, For, Show, type JSX } from "solid-js";

export interface TableColumn<T = any> {
  key: string;
  header?: JSX.Element;
  /** Cell renderer; defaults to row[key]. */
  render?: (row: T, index: number) => JSX.Element;
  align?: "left" | "center" | "right";
  /** Fixed column width (CSS value). */
  width?: string | number;
}

export interface TableProps<T = any> extends Omit<JSX.HTMLAttributes<HTMLTableElement>, "style"> {
  columns?: TableColumn<T>[];
  rows?: T[];
  /** Stable key per row. */
  getRowKey?: (row: T, index: number) => string | number;
  /** Tighter row padding. */
  dense?: boolean;
  /** Container style. */
  style?: JSX.CSSProperties;
}

/** Lightweight data table. Pass `columns` + `rows`, or compose manually via children. */
export function Table<T = any>(props: TableProps<T>) {
  const merged = mergeProps({ dense: false }, props);
  const [local, rest] = splitProps(merged, ["columns", "rows", "getRowKey", "dense", "children", "style"]);
  const cellPad = () => (local.dense ? "7px 12px" : "11px 14px");

  return (
    <div style={{ border: "1px solid var(--border)", "border-radius": "var(--radius-lg)", overflow: "hidden", background: "var(--surface)", ...(local.style as JSX.CSSProperties) }}>
      <table style={{ width: "100%", "border-collapse": "collapse", "font-size": "var(--text-base)" }} {...rest}>
        <Show when={local.columns && local.rows} fallback={local.children}>
          <thead>
            <tr>
              <For each={local.columns}>
                {(c) => (
                  <th style={{
                    "text-align": c.align || "left", padding: cellPad(),
                    "font-size": "var(--text-xs)", "font-weight": "var(--font-weight-semibold)",
                    "letter-spacing": "0.03em", "text-transform": "uppercase", color: "var(--text-subtle)",
                    background: "var(--surface-sunken)", "border-bottom": "1px solid var(--border)",
                    "white-space": "nowrap", width: typeof c.width === "number" ? `${c.width}px` : c.width,
                  }}>{c.header}</th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={local.rows}>
              {(row, i) => (
                <tr class="gx-tr" style={{ transition: "background-color var(--duration-fast) var(--ease-standard)" }}>
                  <For each={local.columns}>
                    {(c) => (
                      <td style={{
                        "text-align": c.align || "left", padding: cellPad(),
                        color: "var(--text)", "border-bottom": i() === local.rows!.length - 1 ? "none" : "1px solid var(--border-subtle)",
                        "vertical-align": "middle",
                      }}>{c.render ? c.render(row, i()) : (row as any)[c.key]}</td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </Show>
      </table>
      <style>{`.gx-tr:hover td { background: var(--surface-hover); }`}</style>
    </div>
  );
}
