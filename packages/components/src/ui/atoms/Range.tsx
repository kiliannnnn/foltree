import { JSX, splitProps } from "solid-js";

export type RangeProps = {
  class?: string;
  /** sizes: xs|sm|md|lg|xl — default md */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** additional color class like 'range-primary' */
  color?: string;
  children?: never;
} & JSX.InputHTMLAttributes<HTMLInputElement>;

export const Range = (props: RangeProps) => {
  const [local, others] = splitProps(props, ["class", "size", "color"]);

  const sizeClass = local.size ? `range-${local.size}` : "range-md";
  const colorClass = local.color ? local.color : undefined;

  return (
    <input
      type="range"
      class={["range", sizeClass, colorClass, local.class].filter(Boolean).join(" ")}
      {...others}
    />
  );
};

export default Range;
