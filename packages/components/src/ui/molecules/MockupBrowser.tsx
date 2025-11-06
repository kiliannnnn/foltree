import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type MockupBrowserProps = {
  class?: string;
  children?: JSX.Element;
  /** render as a different element (default div) */
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MockupBrowser = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupBrowserProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["mockup-browser", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type MockupBrowserToolbarProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MockupBrowserToolbar = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupBrowserToolbarProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["mockup-browser-toolbar", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default MockupBrowser;
