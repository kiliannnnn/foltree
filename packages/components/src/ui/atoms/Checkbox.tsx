import { JSX, splitProps, onMount, createEffect } from "solid-js";

export type CheckboxProps = {
  class?: string;
  indeterminate?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: string; // additional utility classes like 'checkbox-primary'
  children?: never;
} & JSX.InputHTMLAttributes<HTMLInputElement>;

export const Checkbox = (props: CheckboxProps) => {
  const [local, others] = splitProps(props, ["class", "indeterminate", "size", "color"]);
  let el: HTMLInputElement | undefined;

  const sizeClass = local.size ? `checkbox-${local.size}` : "checkbox-md";
  const colorClass = local.color ? local.color : undefined;

  onMount(() => {
    if (el && typeof local.indeterminate !== "undefined") el.indeterminate = !!local.indeterminate;
  });

  createEffect(() => {
    if (el) el.indeterminate = !!local.indeterminate;
  });

  return (
    <input
      ref={el}
      type="checkbox"
      class={["checkbox", sizeClass, colorClass, local.class].filter(Boolean).join(" ")}
      {...others}
    />
  );
};

export default Checkbox;
