import { Component } from "solid-js";

const Icon_sliders: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <path d=\"M4 21v-7\" />\n    <path d=\"M4 10V3\" />\n    <path d=\"M12 21v-9\" />\n    <path d=\"M12 8V3\" />\n    <path d=\"M20 21v-5\" />\n    <path d=\"M20 12V3\" />\n    <path d=\"M2 14h4\" />\n    <path d=\"M10 8h4\" />\n    <path d=\"M18 16h4\" />\n  </g>\n</svg>\n"} />);
};

export default Icon_sliders;
