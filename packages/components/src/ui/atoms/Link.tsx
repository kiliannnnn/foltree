import { Component, JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type LinkColor =
  | "neutral"
  | "primary"
  | "secondary"
  | "accent"
  | "success"
  | "info"
  | "warning"
  | "error"
  | string;

export type LinkProps = {
  children?: JSX.Element;
  class?: string;
  /** color modifier like 'primary'|'secondary' etc maps to `link-<color>` */
  color?: LinkColor;
  /** show underline only on hover */
  hover?: boolean;
  /** render as a different element (defaults to <a>) */
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const Link: Component<LinkProps> = (props) => {
  const [local, others] = splitProps(props, ["as", "class", "color", "hover", "children"]);

  const as = (local.as || "a") as any;

  const classes = [
    "link",
    local.color ? `link-${local.color}` : null,
    local.hover ? "link-hover" : null,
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

export default Link;
