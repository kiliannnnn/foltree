import { JSX, splitProps } from "solid-js";

export type DropdownProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export type DropdownContentProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

/**
 * Dropdown — thin wrapper that applies the daisyUI `dropdown` class.
 * Use with a focusable toggle element and a `.dropdown-content` element inside.
 */
export const Dropdown = (props: DropdownProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["dropdown", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export const DropdownContent = (props: DropdownContentProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["dropdown-content", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export default Dropdown;
