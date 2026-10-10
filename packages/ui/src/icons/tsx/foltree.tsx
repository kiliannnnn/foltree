import { Component } from "solid-js";

const Icon_foltree: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\">\n  <g fill=\"currentColor\">\n    <path d=\"M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.2 1.2h2.2A1.5 1.5 0 0 1 11 5.7v3.8A1.5 1.5 0 0 1 9.5 11h-6A1.5 1.5 0 0 1 2 9.5z\"/>\n    <path d=\"M13 10.2A1.2 1.2 0 0 1 14.2 9h2.1l1 1h3.5a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1-1.2 1.2h-6.6a1.2 1.2 0 0 1-1.2-1.2z\"/>\n    <path d=\"M13 17.2a1.2 1.2 0 0 1 1.2-1.2h2.1l1 1h3.5a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1-1.2 1.2h-6.6a1.2 1.2 0 0 1-1.2-1.2z\"/>\n  </g>\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <path d=\"M5 11v7.5a1.5 1.5 0 0 0 1.5 1.5H12\"/>\n    <path d=\"M5 12.5h7\"/>\n  </g>\n</svg>\n"} />);
};

export default Icon_foltree;
