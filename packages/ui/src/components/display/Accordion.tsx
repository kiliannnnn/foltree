import { mergeProps, splitProps, createSignal, For, type JSX } from "solid-js";

export interface AccordionItem {
  /** Stable identifier for open/close state. */
  value: string;
  title: JSX.Element;
  content: JSX.Element;
}

export interface AccordionProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: AccordionItem[];
  /** "single" keeps one panel open; "multiple" allows many. @default "single" */
  type?: "single" | "multiple";
  /** Initially open value(s) when uncontrolled. */
  defaultValue?: string | string[] | null;
  /** Controlled open value(s). */
  value?: string | string[] | null;
  /** Fires with the next open value(s). */
  onChange?: (value: string | string[] | null) => void;
}

/** Collapsible disclosure sections with animated open/close. */
export function Accordion(props: AccordionProps) {
  const merged = mergeProps({ type: "single" as const }, props);
  const [local, rest] = splitProps(merged, ["items", "type", "defaultValue", "value", "onChange", "style", "class"]);

  const initial = () =>
    local.defaultValue !== undefined ? local.defaultValue : (local.type === "multiple" ? [] : null);
  const [internal, setInternal] = createSignal<string | string[] | null>(initial());
  const open = () => (local.value !== undefined ? local.value : internal());

  const isOpen = (v: string) =>
    local.type === "multiple" ? ((open() as string[]) || []).includes(v) : open() === v;

  const toggle = (v: string) => {
    let next: string | string[] | null;
    if (local.type === "multiple") {
      const arr = (open() as string[]) || [];
      next = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
    } else {
      next = open() === v ? null : v;
    }
    if (local.value === undefined) setInternal(next);
    local.onChange?.(next);
  };

  return (
    <div
      class={local.class}
      style={{
        border: "1px solid var(--border)", "border-radius": "var(--radius-lg)",
        overflow: "hidden", background: "var(--surface)", ...(local.style as JSX.CSSProperties),
      }}
      {...rest}
    >
      <For each={local.items}>
        {(it, i) => (
          <div style={{ "border-top": i() === 0 ? "none" : "1px solid var(--border-subtle)" }}>
            <button
              type="button" aria-expanded={isOpen(it.value)}
              onClick={() => toggle(it.value)}
              class="gx-accordion-trigger"
              style={{
                display: "flex", "align-items": "center", gap: "12px", width: "100%",
                padding: "14px 16px", "text-align": "left", border: "none",
                background: "transparent", cursor: "pointer",
                "font-size": "var(--text-md)", "font-weight": "var(--font-weight-medium)",
                "font-family": "var(--font-sans)", color: "var(--text)",
                transition: "var(--transition-colors)",
              }}
            >
              <span style={{ flex: "1", "min-width": "0" }}>{it.title}</span>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--text-subtle)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style={{ flex: "none", transform: isOpen(it.value) ? "rotate(180deg)" : "none", transition: "transform var(--duration-normal) var(--ease-standard)" }}><polyline points="6 9 12 15 18 9" /></svg>
            </button>
            <div style={{
              display: "grid",
              "grid-template-rows": isOpen(it.value) ? "1fr" : "0fr",
              transition: "grid-template-rows var(--duration-normal) var(--ease-standard)",
            }}>
              <div style={{ overflow: "hidden" }}>
                <div style={{ padding: "0 16px 16px", "font-size": "var(--text-base)", color: "var(--text-muted)", "line-height": "var(--leading-normal)" }}>
                  {it.content}
                </div>
              </div>
            </div>
          </div>
        )}
      </For>
      <style>{`.gx-accordion-trigger:hover { background: var(--surface-hover); }
        .gx-accordion-trigger:focus-visible { outline: none; box-shadow: var(--ring-focus); }`}</style>
    </div>
  );
}
