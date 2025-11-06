import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type MockupWindowProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MockupWindow = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupWindowProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["mockup-window", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default MockupWindow;
