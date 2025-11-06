import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type ToastProps<T extends keyof JSX.IntrinsicElements = "div"> = {
  as?: T;
  /** horizontal placement: start | center | end */
  horizontal?: "start" | "center" | "end";
  /** vertical placement: top | middle | bottom */
  vertical?: "top" | "middle" | "bottom";
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const Toast = <T extends keyof JSX.IntrinsicElements = "div">(props: ToastProps<T>) => {
  const [local, others] = splitProps(props, ["as", "horizontal", "vertical", "class", "children"]);
  const as = (local.as || "div") as any;

  const h = local.horizontal ? `toast-${local.horizontal}` : null;
  const v = local.vertical ? `toast-${local.vertical}` : null;

  const className = ["toast", v, h, local.class].filter(Boolean).join(" ");

  return (
    <Dynamic component={as} class={className} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default Toast;
