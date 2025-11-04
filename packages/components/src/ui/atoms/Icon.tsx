import { Component } from "solid-js";

export type IconProps = {
  name?: string;
  class?: string;
};

export const Icon: Component<IconProps> = (props) => {
  // Minimal icon switch for samples
  if (props.name === "user") {
    return (
      <svg class={props.class} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5z" stroke="currentColor" stroke-width="1.5"/>
        <path d="M4 20c0-4 4-6 8-6s8 2 8 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    );
  }
  return <svg class={props.class}></svg>;
};

export default Icon;
