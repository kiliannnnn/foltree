import { JSX, splitProps, createSignal, onMount, onCleanup } from "solid-js";

export type TooltipProps<T extends keyof JSX.IntrinsicElements = "div"> = {
  as?: T;
  /** text shown in tooltip */
  tip?: string;
  /** content override element rendered in tooltip */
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
  const [isVisible, setIsVisible] = createSignal(false);
  let triggerRef: HTMLDivElement | undefined;
  let tooltipRef: HTMLDivElement | undefined;

  const as = (local.as || "div") as any;

  const placementClass = local.placement ? `tooltip-${local.placement}` : "tooltip-top";
  const openClass = local.open || isVisible() ? "tooltip-open" : null;
  const colorClass = local.color ? `tooltip-${local.color}` : null;

  const className = ["tooltip", placementClass, openClass, colorClass, local.class].filter(Boolean).join(" ");

  const handleMouseEnter = () => setIsVisible(true);
  const handleMouseLeave = () => setIsVisible(false);

  onMount(() => {
    if (triggerRef) {
      triggerRef.addEventListener('mouseenter', handleMouseEnter);
      triggerRef.addEventListener('mouseleave', handleMouseLeave);
    }
  });

  onCleanup(() => {
    if (triggerRef) {
      triggerRef.removeEventListener('mouseenter', handleMouseEnter);
      triggerRef.removeEventListener('mouseleave', handleMouseLeave);
    }
  });

  return (
    <div class={className} {...others}>
      <div ref={triggerRef}>
        {local.children}
      </div>
      {(local.content || local.tip) && (
        <div class="tooltip-content" ref={tooltipRef}>
          {local.content || local.tip}
        </div>
      )}
    </div>
  );
};

export default Tooltip;
