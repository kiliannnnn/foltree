import { Component, JSX } from "solid-js";

export type LabelProps = {
  children?: JSX.Element;
  class?: string;
  required?: boolean;
};

export const Label: Component<LabelProps> = (props) => {
  return (
    <label class={"label " + (props.class ?? "") }>
      <span class="label-text">{props.children}{props.required ? ' *' : ''}</span>
    </label>
  );
};

export default Label;
