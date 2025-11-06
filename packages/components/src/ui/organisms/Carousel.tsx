import { JSX, splitProps } from "solid-js";

export type CarouselProps = {
  class?: string;
  snap?: "start" | "center" | "end";
  direction?: "horizontal" | "vertical";
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Carousel = (props: CarouselProps) => {
  const [local, others] = splitProps(props, ["class", "snap", "direction", "children"]);

  const snapClass = local.snap === "center" ? "carousel-center" : local.snap === "end" ? "carousel-end" : "carousel-start";
  const dirClass = local.direction === "vertical" ? "carousel-vertical" : "carousel-horizontal";

  return (
    <div class={["carousel rounded-box", snapClass, dirClass, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type CarouselItemProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const CarouselItem = (props: CarouselItemProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["carousel-item", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export default Carousel;
