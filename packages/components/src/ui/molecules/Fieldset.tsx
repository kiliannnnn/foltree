import { JSX, splitProps } from "solid-js";

export type FieldsetProps = JSX.HTMLAttributes<HTMLFieldSetElement> & {
  legend?: JSX.Element | string;
  legendClass?: string;
  label?: JSX.Element | string;
  labelClass?: string;
};

export function Fieldset(props: FieldsetProps) {
  const [local, rest] = splitProps(props, ["legend", "legendClass", "label", "labelClass", "class"]);

  return (
    <fieldset class={`fieldset ${local.class ?? ""}`} {...rest}>
      {local.legend ? (
        <legend class={`fieldset-legend ${local.legendClass ?? ""}`}>{local.legend}</legend>
      ) : null}

      {props.children}

      {local.label ? <p class={`label ${local.labelClass ?? ""}`}>{local.label}</p> : null}
    </fieldset>
  );
}

export default Fieldset;
