import { JSX, splitProps } from "solid-js";

export type StackProps = {
  class?: string;
  /** vertical alignment: 'top' | 'bottom' (default 'bottom') */
  vertical?: "top" | "bottom";
  /** horizontal alignment: 'start' | 'end' */
  horizontal?: "start" | "end";
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Stack = (props: StackProps) => {
  const [local, others] = splitProps(props, ["class", "vertical", "horizontal", "children"]);

  const v = local.vertical === "top" ? "stack-top" : local.vertical === "bottom" ? "stack-bottom" : null;
  const h = local.horizontal === "start" ? "stack-start" : local.horizontal === "end" ? "stack-end" : null;

  const className = ["stack", v, h, local.class].filter(Boolean).join(" ");

  return (
    <div class={className} {...others}>
      {local.children}
    </div>
  );
};

export default Stack;
