import { Component } from "solid-js";

const Icon_flag_fr: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 480\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\"><path fill=\"#fff\" d=\"M0 0h640v480H0z\"/><path fill=\"#000091\" d=\"M0 0h213.3v480H0z\"/><path fill=\"#e1000f\" d=\"M426.7 0H640v480H426.7z\"/></svg>"} />);
};

export default Icon_flag_fr;
