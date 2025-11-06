import { Component, JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type LoadingStyle =
  | "spinner"
  | "dots"
  | "ring"
  | "ball"
  | "bars"
  | "infinity"
  | string;

export type LoadingSize = "xs" | "sm" | "md" | "lg" | "xl" | string;

export type LoadingProps = {
  class?: string;
  /** animation style, e.g. 'spinner'|'dots' */
  style?: LoadingStyle;
  /** size helper, default md */
  size?: LoadingSize;
  /** render as a different element (default: span) */
  as?: keyof JSX.IntrinsicElements;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const Loading: Component<LoadingProps> = (props) => {
  const [local, others] = splitProps(props, ["as", "class", "style", "size", "children"]);

  const as = (local.as || "span") as any;

  const classes = [
    "loading",
    local.style ? `loading-${local.style}` : null,
    local.size ? `loading-${local.size}` : null,
    local.class ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Dynamic component={as} class={classes} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default Loading;
