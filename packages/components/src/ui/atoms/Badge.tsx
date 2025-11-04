import { Component, JSX } from "solid-js";

export type BadgeProps = {
  children?: JSX.Element;
  class?: string;
};

export const Badge: Component<BadgeProps> = (props) => {
  return (
    <span class={"badge badge-outline " + (props.class ?? "")}>{props.children}</span>
  );
};

export default Badge;
