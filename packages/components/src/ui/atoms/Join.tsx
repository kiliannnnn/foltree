import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type JoinProps = {
  class?: string;
  /** 'vertical'|'horizontal' — adds join-vertical or join-horizontal class */
  direction?: "vertical" | "horizontal";
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Join = (props: JoinProps) => {
  const [local, others] = splitProps(props, ["class", "direction", "children"]);

  const dir = local.direction === "vertical" ? "join-vertical" : local.direction === "horizontal" ? "join-horizontal" : null;

  return (
    <div class={["join", dir, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type JoinItemProps<T extends keyof JSX.IntrinsicElements = "div"> = {
  as?: T;
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const JoinItem = <T extends keyof JSX.IntrinsicElements = "div">(props: JoinItemProps<T>) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;

  return (
    <Dynamic component={as} class={["join-item", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default Join;
