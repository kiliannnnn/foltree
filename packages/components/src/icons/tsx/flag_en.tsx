import { Component } from "solid-js";

const Icon_flag_en: Component<{ class?: string; style?: any; title?: string }> = (props) => {
  return (<span class={props.class} style={props.style} title={props.title} innerHTML={"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 480\" preserveAspectRatio=\"xMidYMid meet\" width=\"100%\" height=\"100%\" style=\"display:inline-block;vertical-align:middle;color:inherit;\"><path fill=\"#012169\" d=\"M0 0h640v480H0z\"/><path fill=\"#fff\" d=\"m75 0l244 181L562 0h78v62L400 241l240 178v61h-80L320 301L81 480H0v-60l239-178L0 64V0z\"/><path fill=\"#c8102e\" d=\"m424 281l216 159v40L369 281zm-184 20l6 35L54 480H0zM640 0v3L391 191l2-44L590 0zM0 0l239 176h-60L0 42z\"/><path fill=\"#fff\" d=\"M241 0v480h160V0zM0 160v160h640V160z\"/><path fill=\"#c8102e\" d=\"M0 193v96h640v-96zM273 0v480h96V0z\"/></svg>"} />);
};

export default Icon_flag_en;
