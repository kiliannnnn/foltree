import { Component, JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

export type BadgeSize = "xs" | "sm" | "md" | "lg" | "xl" | string;

export type BadgeProps = {
  children?: JSX.Element;
  class?: string;
  /** color: neutral, primary, secondary, accent, info, success, warning, error */
  color?: "neutral" | "primary" | "secondary" | "accent" | "info" | "success" | "warning" | "error";
  /** style modifiers */
  outline?: boolean;
  dash?: boolean;
  soft?: boolean;
  ghost?: boolean;
  /** size modifier */
  size?: BadgeSize;
  /** allow rendering as a different element */
  as?: keyof JSX.IntrinsicElements;
};

export const Badge: Component<BadgeProps> = (props) => {
  const as = (props.as || "span") as any;

  const classes = [
    "badge",
    props.size ? `badge-${props.size}` : null,
    props.color ? `badge-${props.color}` : null,
    props.outline ? "badge-outline" : null,
    props.dash ? "badge-dash" : null,
    props.soft ? "badge-soft" : null,
    props.ghost ? "badge-ghost" : null,
    props.class ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return <Dynamic component={as} class={classes}>{props.children}</Dynamic>;
};

export default Badge;
