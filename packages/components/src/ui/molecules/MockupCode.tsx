import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type MockupCodeProps = {
  class?: string;
  /** render as a different element (default div) */
  as?: keyof JSX.IntrinsicElements;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const MockupCode = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupCodeProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;

  return (
    <Dynamic component={as} class={["mockup-code", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default MockupCode;
