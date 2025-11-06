import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type RatingProps = {
  class?: string;
  /** size: xs|sm|md|lg|xl */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** show halves */
  half?: boolean;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Rating = (props: RatingProps) => {
  const [local, others] = splitProps(props, ["class", "size", "half", "children"]);

  const sizeClass = local.size ? `rating-${local.size}` : null;
  const halfClass = local.half ? "rating-half" : null;

  const className = ["rating", sizeClass, halfClass, local.class].filter(Boolean).join(" ");

  return (
    <div class={className} {...others}>
      {local.children}
    </div>
  );
};

export type RatingItemProps<T extends keyof JSX.IntrinsicElements = "input"> = {
  as?: T;
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const RatingItem = <T extends keyof JSX.IntrinsicElements = "input">(props: RatingItemProps<T>) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "input") as any;

  // if rendering an input and no type provided, default to radio
  if (as === "input") {
    (others as any).type = (others as any).type ?? "radio";
  }

  return (
    <Dynamic component={as} class={[local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export const RatingHidden = (props: JSX.InputHTMLAttributes<HTMLInputElement>) => {
  const [local, others] = splitProps(props, ["class"]);
  return <input type="radio" class={["rating-hidden", local.class].filter(Boolean).join(" ")} {...others} />;
};

export default Rating;
