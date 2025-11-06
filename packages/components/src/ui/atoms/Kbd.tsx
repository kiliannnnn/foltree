import { Component, JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

export type KbdSize = "xs" | "sm" | "md" | "lg" | "xl" | string;

export type KbdProps = {
  children?: JSX.Element;
  class?: string;
  /** optional size helper that maps to kbd-<size> */
  size?: KbdSize;
  /** allow rendering as a different element (defaults to <kbd>) */
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const Kbd: Component<KbdProps> = (props) => {
  const as = (props.as || "kbd") as any;

  const classes = [
    "kbd",
    props.size ? `kbd-${props.size}` : null,
    props.class ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Dynamic component={as} class={classes} {...props}>
      {props.children}
    </Dynamic>
  );
};

export default Kbd;
