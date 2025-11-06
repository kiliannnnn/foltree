import { Component, JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type MaskStyle =
  | "squircle"
  | "heart"
  | "hexagon"
  | "hexagon-2"
  | "decagon"
  | "pentagon"
  | "diamond"
  | "square"
  | "circle"
  | "star"
  | "star-2"
  | "triangle"
  | "triangle-2"
  | "triangle-3"
  | "triangle-4"
  | string;

export type MaskHalf = "1" | "2";

export type MaskProps<T extends keyof JSX.IntrinsicElements = "img"> = {
  /** mask style like 'squircle'|'heart' etc -> adds `mask-<style>` */
  style?: MaskStyle;
  /** crop only half: '1' or '2' -> adds `mask-half-1` or `mask-half-2` */
  half?: MaskHalf;
  class?: string;
  /** render as different element (defaults to img) */
  as?: T;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const Mask = <T extends keyof JSX.IntrinsicElements = "img">(props: MaskProps<T>) => {
  const [local, others] = splitProps(props, ["as", "class", "style", "half", "children"]);
  const as = (local.as || "img") as any;

  const classes = [
    "mask",
    local.style ? `mask-${local.style}` : null,
    local.half ? `mask-half-${local.half}` : null,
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

export default Mask;
