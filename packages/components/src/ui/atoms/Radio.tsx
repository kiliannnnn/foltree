import { JSX, splitProps } from "solid-js";

export type RadioProps = {
  class?: string;
  /** sizes: xs|sm|md|lg|xl — default md */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** additional color class like 'radio-primary' */
  color?: string;
  children?: never;
} & JSX.InputHTMLAttributes<HTMLInputElement>;

export const Radio = (props: RadioProps) => {
  const [local, others] = splitProps(props, ["class", "size", "color"]);

  const sizeClass = local.size ? `radio-${local.size}` : "radio-md";
  const colorClass = local.color ? local.color : undefined;

  return (
    <input
      type="radio"
      class={["radio", sizeClass, colorClass, local.class].filter(Boolean).join(" ")}
      {...others}
    />
  );
};

export default Radio;
