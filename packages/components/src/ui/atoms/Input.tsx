import { Component, JSX } from "solid-js";

export type InputProps = {
  value?: string;
  placeholder?: string;
  onInput?: (e: Event) => void;
  class?: string;
  type?: string;
};

export const Input: Component<InputProps> = (props) => {
  return (
    <input
      class={"input input-bordered " + (props.class ?? "")}
      value={props.value}
      placeholder={props.placeholder}
      type={props.type ?? "text"}
      onInput={props.onInput}
    />
  );
};

export default Input;
