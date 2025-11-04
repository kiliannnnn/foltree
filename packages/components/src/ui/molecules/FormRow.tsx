import { Component, JSX } from "solid-js";
import { Label } from "../atoms/Label";

export type FormRowProps = {
  label?: string;
  required?: boolean;
  help?: string;
  class?: string;
  children?: JSX.Element;
};

export const FormRow: Component<FormRowProps> = (props) => {
  return (
    <div class={"form-control " + (props.class ?? "")}>
      {props.label && <Label required={props.required}>{props.label}</Label>}
      {props.children}
      {props.help && <p class="text-sm text-base-content/60 mt-1">{props.help}</p>}
    </div>
  );
};

export default FormRow;
