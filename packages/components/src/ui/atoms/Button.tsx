import { Component, JSX } from "solid-js";

export type ButtonProps = {
  children?: JSX.Element;
  onClick?: (e?: MouseEvent) => void;
  class?: string;
  type?: "button" | "submit" | "reset";
};

export const Button: Component<ButtonProps> = (props) => {
  return (
    <button
      type={props.type ?? "button"}
      class={"px-3 py-1 rounded bg-primary text-white " + (props.class ?? "")}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
};

export default Button;
