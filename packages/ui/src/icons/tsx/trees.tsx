import { Component } from "solid-js";

const Icon_trees: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\"><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path d=\"M15 19v-2h6l-3.5-4.5h3L15 5l-2 2\"/><path d=\"M10 17h7l-4.5-6.5h3L10 3l-5.5 7.5h3L3 17zm0 0v4\"/></g></svg>"} />);
};

export default Icon_trees;
