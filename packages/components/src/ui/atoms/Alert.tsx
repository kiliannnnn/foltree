import { Component, JSX } from "solid-js";

export type AlertProps = {
  children?: JSX.Element;
  class?: string;
  /** one of: info, success, warning, error */
  color?: "info" | "success" | "warning" | "error";
  outline?: boolean;
  dash?: boolean;
  soft?: boolean;
  /** vertical layout useful for mobile; consumer can add responsive classes */
  vertical?: boolean;
  role?: any;
};

export const Alert: Component<AlertProps> = (props) => {
  const classes = [
    "alert",
    "w-full",
    props.color ? `alert-${props.color}` : null,
    props.outline ? "alert-outline" : null,
    props.dash ? "alert-dash" : null,
    props.soft ? "alert-soft" : null,
    props.vertical ? "alert-vertical" : null,
    props.class ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div role={props.role ?? "alert"} class={classes}>
      {props.children}
    </div>
  );
};

export default Alert;
