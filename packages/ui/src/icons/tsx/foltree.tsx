import { Component } from "solid-js";

const Icon_foltree: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\">\n  <path fill=\"currentColor\" d=\"M5 3h15v4.5h-9.5v3h8v4.5h-8V21H5z M13 18h5v3h-5z\"/>\n</svg>\n"} />);
};

export default Icon_foltree;
