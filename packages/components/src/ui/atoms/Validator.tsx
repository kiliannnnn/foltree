import { splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import type { JSX } from "solid-js";

export type ValidatorProps = JSX.HTMLAttributes<any> & {
  /** element tag or component to render: 'input' | 'select' | 'textarea' | component */
  as?: any;
  class?: string;
};

export function Validator(props: ValidatorProps) {
  const [local, others] = splitProps(props, ["class", "as"]);
  const cls = ["validator", local.class].filter(Boolean).join(" ");
  return <Dynamic component={local.as ?? "input"} class={cls} {...(others as any)} />;
}

export type ValidatorHintProps = JSX.HTMLAttributes<any> & {
  as?: any;
  class?: string;
};

export function ValidatorHint(props: ValidatorHintProps) {
  const [local, others] = splitProps(props, ["class", "as"]);
  const cls = ["validator-hint", local.class].filter(Boolean).join(" ");
  return <Dynamic component={local.as ?? "div"} class={cls} {...(others as any)} />;
}

export default Validator;
