import { mergeProps, splitProps, createMemo, For, Show, type JSX } from "solid-js";

export interface BreadcrumbItem {
  label: JSX.Element;
  href?: string;
  icon?: JSX.Element;
  /** Called instead of navigating (preventDefaults the link). */
  onClick?: () => void;
}

export interface BreadcrumbsProps extends JSX.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  /** @default "chevron" */
  separator?: "chevron" | "slash";
  /** Collapse the middle to an ellipsis past this many items. */
  maxItems?: number;
}

type Shown = (BreadcrumbItem & { ellipsis?: false }) | { ellipsis: true };

function Sep(props: { variant: "chevron" | "slash" }) {
  return (
    <Show
      when={props.variant === "slash"}
      fallback={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-disabled)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>}
    >
      <span style={{ color: "var(--text-disabled)", "user-select": "none" }}>/</span>
    </Show>
  );
}

/** Hierarchical breadcrumb trail; the last item is the current page. */
export function Breadcrumbs(props: BreadcrumbsProps) {
  const merged = mergeProps({ items: [] as BreadcrumbItem[], separator: "chevron" as const }, props);
  const [local, rest] = splitProps(merged, ["items", "separator", "maxItems", "style"]);

  const shown = createMemo<Shown[]>(() => {
    if (local.maxItems && local.items.length > local.maxItems) {
      return [local.items[0], { ellipsis: true }, ...local.items.slice(local.items.length - (local.maxItems - 2))];
    }
    return local.items;
  });

  return (
    <nav aria-label="Breadcrumb" style={local.style} {...rest}>
      <ol style={{ display: "flex", "align-items": "center", gap: "8px", "list-style": "none", margin: "0", padding: "0", "flex-wrap": "wrap" }}>
        <For each={shown()}>
          {(it, i) => {
            const last = () => i() === shown().length - 1;
            return (
              <li style={{ display: "flex", "align-items": "center", gap: "8px" }}>
                <Show when={!("ellipsis" in it && it.ellipsis)} fallback={<span style={{ color: "var(--text-subtle)", padding: "0 2px" }}>…</span>}>
                  <Show
                    when={!last()}
                    fallback={
                      <span aria-current="page" style={{ display: "inline-flex", "align-items": "center", gap: "6px", "font-size": "var(--text-base)", "font-weight": "var(--font-weight-medium)", color: "var(--text)" }}>
                        <Show when={(it as BreadcrumbItem).icon}><span style={{ display: "inline-flex", width: "15px", height: "15px" }}>{(it as BreadcrumbItem).icon}</span></Show>
                        {(it as BreadcrumbItem).label}
                      </span>
                    }
                  >
                    <a
                      href={(it as BreadcrumbItem).href || "#"}
                      onClick={(e) => { const o = (it as BreadcrumbItem).onClick; if (o) { e.preventDefault(); o(); } }}
                      class="gx-crumb"
                      style={{ display: "inline-flex", "align-items": "center", gap: "6px", "font-size": "var(--text-base)", color: "var(--text-muted)", "text-decoration": "none", "border-radius": "var(--radius-xs)", transition: "var(--transition-colors)" }}
                    >
                      <Show when={(it as BreadcrumbItem).icon}><span style={{ display: "inline-flex", width: "15px", height: "15px" }}>{(it as BreadcrumbItem).icon}</span></Show>
                      {(it as BreadcrumbItem).label}
                    </a>
                  </Show>
                </Show>
                <Show when={!last()}><Sep variant={local.separator} /></Show>
              </li>
            );
          }}
        </For>
      </ol>
      <style>{`.gx-crumb:hover { color: var(--text-link) !important; }`}</style>
    </nav>
  );
}
