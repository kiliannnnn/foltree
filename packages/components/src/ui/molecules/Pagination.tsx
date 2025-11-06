import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type PaginationProps = {
  children?: JSX.Element;
  class?: string;
  /** direction: 'vertical' | 'horizontal' */
  direction?: "vertical" | "horizontal";
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Pagination = (props: PaginationProps) => {
  const [local, others] = splitProps(props, ["class", "children", "direction"]);

  const dir = local.direction === "vertical" ? "join-vertical" : local.direction === "horizontal" ? "join-horizontal" : null;

  return (
    <div class={["join", dir, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type PaginationItemProps<T extends keyof JSX.IntrinsicElements = "button"> = {
  as?: T;
  active?: boolean;
  disabled?: boolean;
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const PaginationItem = <T extends keyof JSX.IntrinsicElements = "button">(props: PaginationItemProps<T>) => {
  const [local, others] = splitProps(props, ["as", "active", "disabled", "class", "children"]);
  const as = (local.as || "button") as any;

  const classes = ["join-item", "btn", local.class, local.active ? "btn-active" : null, local.disabled ? "btn-disabled" : null].filter(Boolean).join(" ");

  return (
    <Dynamic component={as} class={classes} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default Pagination;
