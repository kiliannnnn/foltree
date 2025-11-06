import { Component } from "solid-js";

export type IndicatorProps = {
  class?: string;
  children?: any;
};

/**
 * Indicator
 * Presentational wrapper for the `indicator` pattern used by daisyUI.
 * Styling/placement comes from utility classes on children (`indicator-item`, `indicator-start`, etc.).
 */
export const Indicator: Component<IndicatorProps> = (props) => {
  return (
    <div class={`indicator ${props.class ?? ""}`.trim()}>
      {props.children}
    </div>
  );
};

export default Indicator;
