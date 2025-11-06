import { Component, JSX, splitProps } from "solid-js";

export type ProgressProps = {
  class?: string;
  /** color: primary|secondary|accent|info|success|warning|error|neutral */
  color?:
    | "primary"
    | "secondary"
    | "accent"
    | "info"
    | "success"
    | "warning"
    | "error"
    | "neutral";
  value?: number | string;
  max?: number | string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLProgressElement>;

export const Progress: Component<ProgressProps> = (props) => {
  const [local, others] = splitProps(props, ["class", "color", "value", "max", "children"]);

  const colorClass = local.color ? `progress-${local.color}` : null;

  const className = ["progress", colorClass, local.class].filter(Boolean).join(" ");

  return (
    <progress class={className} value={local.value as any} max={local.max as any} {...others}>
      {local.children}
    </progress>
  );
};

export default Progress;
