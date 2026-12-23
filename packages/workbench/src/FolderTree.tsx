import { formatSize, type Node } from "core";
import { For, Show, type JSX } from "solid-js";

/** Folders with more children than this show the rest as a count. */
const CHILD_LIMIT = 300;

export interface FolderTreeProps {
  root: Node;
  /** Folders whose open state was flipped, by path. */
  toggled: ReadonlySet<string>;
  onToggle(path: string): void;
  /** Whether folders below the first two levels start open. */
  openAll: boolean;
  sizes?: boolean;
  /** Paths left out of the text; with `onHide`, rows offer to hide them. */
  hidden?: ReadonlySet<string>;
  onHide?(path: string): void;
  labels?: { hide: string; show: string; more(count: number): string };
}

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export function FolderTree(props: FolderTreeProps) {
  let shown = 0;
  /** Rows appear one after the other, up to a short total. */
  const delay = () => `${Math.min(shown++, 16) * 25}ms`;

  const row = (node: Node, path: string, depth: number, hiddenAbove: boolean): JSX.Element => {
    const open = () => (props.openAll || depth < 1) !== props.toggled.has(path);
    const hiddenHere = () => props.hidden?.has(path) ?? false;
    const hidden = () => hiddenAbove || hiddenHere();
    return (
      <>
        <div class="ft-row" data-hidden={hidden() ? "" : undefined} style={{ "padding-left": `${8 + depth * 18}px`, "animation-delay": delay() }}>
          <button
            type="button"
            class="flex h-full min-w-0 flex-1 items-center gap-2 border-0 bg-transparent p-0 text-left text-[13px]"
            classList={{ "cursor-pointer": node.isDir }}
            aria-expanded={node.isDir ? open() : undefined}
            onClick={() => node.isDir && props.onToggle(path)}
          >
            <Show when={node.isDir} fallback={<span class="w-3.5 flex-none" />}>
              <span class="ft-chevron">
                <Chevron />
              </span>
            </Show>
            <span class="ft-icon" data-file={node.isDir ? undefined : ""} aria-hidden="true" />
            <span class="ft-name truncate">{node.name}</span>
            <Show when={node.truncated}>
              <span class="text-[var(--text-subtle)]">…</span>
            </Show>
            <Show when={node.error}>
              <span class="truncate text-xs text-[var(--danger)]">{node.error}</span>
            </Show>
            <Show when={props.sizes && node.size !== null}>
              <span class="ml-auto flex-none pr-2 text-xs text-[var(--text-subtle)]">{formatSize(node.size)}</span>
            </Show>
          </button>
          <Show when={props.onHide && !hiddenAbove}>
            <button type="button" class="ft-btn ft-hide mr-1.5 !h-6 !px-2 !text-xs" onClick={() => props.onHide!(path)} aria-label={`${hiddenHere() ? props.labels?.show : props.labels?.hide} ${node.name}`}>
              {hiddenHere() ? props.labels?.show : props.labels?.hide}
            </button>
          </Show>
        </div>
        <Show when={node.isDir && open()}>{children(node, path, depth + 1, hidden())}</Show>
      </>
    );
  };

  const children = (node: Node, path: string, depth: number, hidden: boolean): JSX.Element => {
    shown = 0;
    return (
      <>
        <For each={node.children.slice(0, CHILD_LIMIT)}>
          {(child) => row(child, path ? `${path}/${child.name}` : child.name, depth, hidden)}
        </For>
        <Show when={node.children.length > CHILD_LIMIT}>
          <div class="ft-row text-xs text-[var(--text-subtle)]" style={{ "padding-left": `${30 + depth * 18}px` }}>
            {props.labels?.more(node.children.length - CHILD_LIMIT)}
          </div>
        </Show>
      </>
    );
  };

  // An anonymous root only wraps a fragment: its entries are the top level.
  return (
    <Show when={props.root} keyed>
      {(root) =>
        root.name ? (
          <>
            <div class="ft-row" style={{ "padding-left": "8px" }}>
              <span class="flex min-w-0 items-center gap-2 text-[13px] font-semibold">
                <span class="ft-icon ml-[22px]" aria-hidden="true" />
                <span class="truncate">{root.name}</span>
              </span>
            </div>
            {children(root, "", 1, false)}
          </>
        ) : (
          children(root, "", 0, false)
        )
      }
    </Show>
  );
}
