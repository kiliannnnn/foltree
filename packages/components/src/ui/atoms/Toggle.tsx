import { splitProps, onMount } from "solid-js";
import type { JSX } from "solid-js";

export type ToggleSize = "xs" | "sm" | "md" | "lg" | "xl";
export type ToggleColor = "primary" | "secondary" | "accent" | "neutral" | "info" | "success" | "warning" | "error";

export type ToggleProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
  size?: ToggleSize;
  color?: ToggleColor;
  /** make the native checkbox indeterminate on mount */
  indeterminate?: boolean;
  class?: string;
};

export function Toggle(props: ToggleProps) {
  const [local, others] = splitProps(props, ["class", "size", "color", "indeterminate", "type"]);
  let inputEl: HTMLInputElement | undefined;

  const classes = [
    "toggle",
    local.size ? `toggle-${local.size}` : undefined,
    local.color ? `toggle-${local.color}` : undefined,
    local.class,
  ]
    .filter(Boolean)
    .join(" ");

  onMount(() => {
    if (inputEl && local.indeterminate) inputEl.indeterminate = true;
  });

  return (
    <input
      ref={(el) => (inputEl = el)}
      type={local.type ?? "checkbox"}
      class={classes}
      {...(others as any)}
    />
  );
}

export default Toggle;
