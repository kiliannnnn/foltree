import { JSX, splitProps } from "solid-js";

export type CollapseProps = {
  class?: string;
  tabIndex?: number;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Collapse = (props: CollapseProps) => {
  const [local, others] = splitProps(props, ["class", "tabIndex", "children"]);
  const classes = ["collapse", local.class].filter(Boolean).join(" ");
  return (
    <div tabindex={local.tabIndex ?? 0} class={classes} {...others}>
      {local.children}
    </div>
  );
};

export type CollapseTitleProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const CollapseTitle = (props: CollapseTitleProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["collapse-title", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type CollapseContentProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const CollapseContent = (props: CollapseContentProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["collapse-content", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export default Collapse;
