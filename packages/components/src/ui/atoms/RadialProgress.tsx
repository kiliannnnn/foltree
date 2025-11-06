import { Component, JSX, splitProps } from "solid-js";

export type RadialProgressProps = {
  value?: number | string;
  /** CSS size like '5rem' or '48px' */
  size?: string;
  /** CSS thickness like '2px' or '10%' */
  thickness?: string;
  class?: string;
  children?: JSX.Element;
  role?: string;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const RadialProgress: Component<RadialProgressProps> = (props) => {
  const [local, others] = splitProps(props, ["class", "children", "value", "size", "thickness", "style", "role"]);

  const varParts = [
    local.style ? (typeof local.style === "string" ? local.style : "") : null,
    local.value != null ? `--value:${local.value}` : null,
    local.size ? `--size:${local.size}` : null,
    local.thickness ? `--thickness:${local.thickness}` : null,
  ].filter(Boolean).join("; ");

  const className = ["radial-progress", local.class].filter(Boolean).join(" ");
  const role = local.role ?? "progressbar";

  return (
    <div class={className} style={varParts} role={role} aria-valuenow={local.value as any} {...others}>
      {local.children}
    </div>
  );
};

export default RadialProgress;
