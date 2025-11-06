import { Component, JSX } from "solid-js";

export type BreadcrumbsProps = {
  children?: JSX.Element;
  class?: string;
};

export const Breadcrumbs: Component<BreadcrumbsProps> = (props) => {
  const classes = ["breadcrumbs", props.class ?? ""].filter(Boolean).join(" ");
  return (
    <div class={classes}>
      <ul>{props.children}</ul>
    </div>
  );
};

export type BreadcrumbItemProps = {
  children?: JSX.Element;
  href?: string;
  class?: string;
  icon?: JSX.Element;
};

export const BreadcrumbItem: Component<BreadcrumbItemProps> = (props) => {
  const inner = props.href ? (
    <a href={props.href} class={props.class ?? ""}>
      {props.icon}
      {props.children}
    </a>
  ) : (
    <span class={props.class ?? ""}>
      {props.icon}
      {props.children}
    </span>
  );

  return <li>{inner}</li>;
};

export default Breadcrumbs;
