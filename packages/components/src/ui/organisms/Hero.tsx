import { Component, JSX } from "solid-js";

export type HeroProps = {
  class?: string;
  contentClass?: string;
  /** background image url */
  bgImage?: string;
  /** inline style object or string */
  style?: JSX.CSSProperties | string;
  /** render a hero-overlay element */
  overlay?: boolean;
  children?: any;
};

export const Hero: Component<HeroProps> = (props) => {
  const styleAttr = () => {
    if (props.bgImage) {
      if (typeof props.style === "string") {
        return `${props.style};background-image: url(${props.bgImage});`;
      }
      return { ...(typeof props.style === "object" ? props.style : {}), backgroundImage: `url(${props.bgImage})` };
    }
    return props.style as any;
  };

  return (
    <section class={`hero ${props.class ?? ""}`.trim()} style={styleAttr() as any}>
      {props.overlay ? <div class="hero-overlay rounded" /> : null}
      <div class={`hero-content ${props.contentClass ?? ""}`.trim()}>{props.children}</div>
    </section>
  );
};

export default Hero;
