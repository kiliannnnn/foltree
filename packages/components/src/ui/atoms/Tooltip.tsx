import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type TooltipProps<T extends keyof JSX.IntrinsicElements = "div"> = {
  as?: T;
  /** text shown via data-tip (if content not provided) */
  tip?: string;
  /** content override element rendered with class tooltip-content */
  content?: JSX.Element;
  /** placement: top|bottom|left|right */
  placement?: "top" | "bottom" | "left" | "right";
  /** force open */
  open?: boolean;
  /** color variant: primary|secondary|accent|info|success|warning|error|neutral */
  color?:
    | "primary"
    | "secondary"
    | "accent"
    | "info"
    | "success"
    | "warning"
    | "error"
    | "neutral";
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const Tooltip = <T extends keyof JSX.IntrinsicElements = "div">(props: TooltipProps<T>) => {
  const [local, others] = splitProps(props, ["as", "tip", "content", "placement", "open", "color", "class", "children"]);
  const as = (local.as || "div") as any;

  const placementClass = local.placement ? `tooltip-${local.placement}` : "tooltip-top";
  const openClass = local.open ? "tooltip-open" : null;
  const colorClass = local.color ? `tooltip-${local.color}` : null;

  const className = ["tooltip", placementClass, openClass, colorClass, local.class].filter(Boolean).join(" ");

  // If a tip string is provided, set data-tip attribute
  if (local.tip) {
    (others as any)["data-tip"] = local.tip;
  }

  return (
    <Dynamic component={as} class={className} {...others}>
      {local.content ? <div class="tooltip-content">{local.content}</div> : null}
      {local.children}
    </Dynamic>
  );
};

export default Tooltip;
