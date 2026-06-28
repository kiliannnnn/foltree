import { Component } from "solid-js";

const Icon_cabin: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\"><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M2.6 10.4a2.12 2.12 0 1 0 3.02 2.98L12 7l6.4 6.4a2.12 2.12 0 1 0 2.979-3.021L13.7 2.7a2.4 2.4 0 0 0-3.404.004Z\"/><path d=\"M14 22v-7a2 2 0 0 0-4 0v7\"/><path d=\"M14 14h6v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6h6m-6 4h6m4 0h6\"/></g></svg>"} />);
};

export default Icon_cabin;
