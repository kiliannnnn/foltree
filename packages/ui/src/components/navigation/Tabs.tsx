import { mergeProps, splitProps, createSignal, For, Show, type JSX } from "solid-js";

export interface TabItem {
  value: string;
  label: JSX.Element;
  icon?: JSX.Element;
  /** Count pill on the right of the label. */
  count?: number;
}

export interface TabsProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TabItem[];
  /** Controlled active value. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** @default "underline" */
  variant?: "underline" | "pill";
}

/** Tab bar — underline or pill style. Render panels yourself off the active value. */
export function Tabs(props: TabsProps) {
  const merged = mergeProps({ items: [] as TabItem[], variant: "underline" as const }, props);
  const [local, rest] = splitProps(merged, ["items", "value", "defaultValue", "onChange", "variant", "style"]);

  const [internal, setInternal] = createSignal(local.defaultValue ?? local.items[0]?.value);
  const active = () => (local.value !== undefined ? local.value : internal());
  const select = (v: string) => { if (local.value === undefined) setInternal(v); local.onChange?.(v); };
  const isPill = () => local.variant === "pill";

  return (
    <div role="tablist" style={{
      display: "inline-flex", gap: "2px",
      padding: isPill() ? "3px" : "0",
      background: isPill() ? "var(--surface-sunken)" : "transparent",
      "border-radius": isPill() ? "var(--radius-md)" : "0",
      "border-bottom": isPill() ? "none" : "1px solid var(--border)",
      ...(local.style as JSX.CSSProperties),
    }} {...rest}>
      <For each={local.items}>
        {(it) => {
          const on = () => it.value === active();
          return (
            <button
              role="tab" aria-selected={on()} type="button"
              onClick={() => select(it.value)}
              class="gx-tab"
              style={{
                display: "inline-flex", "align-items": "center", gap: "6px",
                padding: isPill() ? "5px 12px" : "8px 12px",
                "font-size": "var(--text-base)", "font-weight": "var(--font-weight-medium)",
                "font-family": "var(--font-sans)",
                color: on() ? "var(--text)" : "var(--text-muted)",
                background: isPill() && on() ? "var(--surface)" : "transparent",
                border: "none",
                "border-radius": isPill() ? "var(--radius-sm)" : "0",
                "box-shadow": isPill() && on() ? "var(--shadow-xs)" : "none",
                cursor: "pointer", position: "relative",
                "margin-bottom": isPill() ? "0" : "-1px",
                "border-bottom": isPill() ? "none" : `2px solid ${on() ? "var(--accent)" : "transparent"}`,
                transition: "var(--transition-colors)",
              }}
            >
              <Show when={it.icon}><span style={{ display: "inline-flex", width: "15px", height: "15px" }}>{it.icon}</span></Show>
              {it.label}
              <Show when={it.count != null}>
                <span style={{
                  "font-size": "var(--text-2xs)", "font-weight": "600", padding: "0 5px", "border-radius": "var(--radius-full)",
                  background: on() ? "var(--accent-subtle)" : "var(--bg-subtle)", color: on() ? "var(--accent-subtle-fg)" : "var(--text-subtle)",
                }}>{it.count}</span>
              </Show>
            </button>
          );
        }}
      </For>
      <style>{`.gx-tab:hover { color: var(--text) !important; }`}</style>
    </div>
  );
}
