import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type SkeletonProps<T extends keyof JSX.IntrinsicElements = "div"> = {
  as?: T;
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const Skeleton = <T extends keyof JSX.IntrinsicElements = "div">(props: SkeletonProps<T>) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;

  return (
    <Dynamic component={as} class={["skeleton", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default Skeleton;
