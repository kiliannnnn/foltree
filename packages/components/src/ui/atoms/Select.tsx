import { JSX, splitProps } from "solid-js";

export type SelectProps = {
  class?: string;
  /** size: xs|sm|md|lg|xl */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** ghost style: select-ghost */
  ghost?: boolean;
  /** additional color class like 'select-primary' */
  color?: string;
  children?: JSX.Element;
} & JSX.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = (props: SelectProps) => {
  const [local, others] = splitProps(props, ["class", "size", "ghost", "color", "children"]);

  const sizeClass = local.size ? `select-${local.size}` : "select-md";
  const ghostClass = local.ghost ? "select-ghost" : null;
  const colorClass = local.color ? local.color : null;

  const className = ["select", sizeClass, ghostClass, colorClass, local.class].filter(Boolean).join(" ");

  return (
    <select class={className} {...others}>
      {local.children}
    </select>
  );
};

export default Select;
