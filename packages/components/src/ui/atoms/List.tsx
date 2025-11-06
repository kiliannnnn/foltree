import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type ListProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLUListElement>;

export const List = (props: ListProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <ul class={["list", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </ul>
  );
};

export type ListRowProps<T extends keyof JSX.IntrinsicElements = "li"> = {
  as?: T;
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const ListRow = <T extends keyof JSX.IntrinsicElements = "li">(props: ListRowProps<T>) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "li") as any;
  return (
    <Dynamic component={as} class={["list-row", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type ListColProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const ListColWrap = (props: ListColProps) => {
  const classes = ["list-col-wrap", props.class].filter(Boolean).join(" ");
  return (
    <div class={classes} {...props}>
      {props.children}
    </div>
  );
};

export const ListColGrow = (props: ListColProps) => {
  const classes = ["list-col-grow", props.class].filter(Boolean).join(" ");
  return (
    <div class={classes} {...props}>
      {props.children}
    </div>
  );
};

export default List;
