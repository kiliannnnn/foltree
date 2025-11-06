import { Component, JSX } from "solid-js";

export type LabelProps = {
  children?: JSX.Element;
  /** extra classes to append to the default `label` class */
  class?: string;
};

/**
 * Label atom — renders a span with the daisyUI `label` class.
 *
 * Usage examples (from upstream daisyUI):
 * <label class="input">
 *   <span class="label">https://</span>
 *   <input />
 * </label>
 *
 * For floating labels, the parent uses `floating-label` and the span is the text node.
 */
export const Label: Component<LabelProps> = (props) => {
  return (
    <span class={"label " + (props.class ?? "")}>
      {props.children}
    </span>
  );
};

export default Label;