import { Component } from "solid-js";

const Icon_cross: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\"><path fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"12\" stroke-dashoffset=\"12\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M12 12l7 7M12 12l-7 -7M12 12l-7 7M12 12l7 -7\"><animate fill=\"freeze\" attributeName=\"stroke-dashoffset\" dur=\"0.3s\" values=\"12;0\"/></path></svg>"} />);
};

export default Icon_cross;
