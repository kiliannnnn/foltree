import { JSX, splitProps } from "solid-js";

export type DockProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

/**
 * Dock — thin wrapper that renders a daisyUI `.dock` container.
 * Children are typically `<button>` elements with optional `.dock-label` spans.
 */
export const Dock = (props: DockProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);

  const cls = ["dock", local.class].filter(Boolean).join(" ");

  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export default Dock;
