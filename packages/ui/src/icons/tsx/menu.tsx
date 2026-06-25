import { Component } from "solid-js";

const Icon_menu: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\"><rect x=\"3\" y=\"7.001\" fill=\"currentColor\" rx=\".75\"/><rect x=\"3\" y=\"11.251\" fill=\"currentColor\" rx=\".75\"/><rect x=\"3\" y=\"15.499\" fill=\"currentColor\" rx=\".75\"/></svg>"} />);
};

export default Icon_menu;
