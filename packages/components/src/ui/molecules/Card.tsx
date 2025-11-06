import { Component, JSX } from "solid-js";

export type CardProps = {
  children?: JSX.Element;
  class?: string;
  /** add border */
  border?: boolean;
  /** dash border */
  dash?: boolean;
  /** place image to the side */
  side?: boolean;
  /** image as background */
  imageFull?: boolean;
  /** sizes: xs|sm|md|lg|xl */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | string;
};

export const Card: Component<CardProps> = (props) => {
  const classes = [
    "card",
    props.class ?? "",
    props.border ? "card-border" : null,
    props.dash ? "card-dash" : null,
    props.side ? "card-side" : null,
    props.imageFull ? "image-full" : null,
    props.size ? `card-${props.size}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return <div class={classes}>{props.children}</div>;
};

export const CardBody: Component<{ children?: JSX.Element; class?: string }> = (
  props
) => {
  return <div class={`card-body ${props.class ?? ""}`}>{props.children}</div>;
};

export const CardTitle: Component<{ children?: JSX.Element; class?: string }> = (
  props
) => {
  return <h2 class={`card-title ${props.class ?? ""}`}>{props.children}</h2>;
};

export const CardActions: Component<{ children?: JSX.Element; class?: string }> = (
  props
) => {
  return <div class={`card-actions ${props.class ?? ""}`}>{props.children}</div>;
};

export const CardFigure: Component<{ children?: JSX.Element; class?: string }> = (
  props
) => <figure class={props.class ?? ""}>{props.children}</figure>;

export default Card;

