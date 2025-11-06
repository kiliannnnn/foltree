import { splitProps } from "solid-js";
import type { JSX } from "solid-js";

export type ThemeControllerProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
  /** additional classes to merge with `theme-controller` */
  class?: string;
};

export function ThemeController(props: ThemeControllerProps) {
  const [local, others] = splitProps(props, ["class", "type"]);

  const cls = ["theme-controller", local.class].filter(Boolean).join(" ");

  return <input type={local.type ?? "checkbox"} class={cls} {...(others as any)} />;
}

export default ThemeController;
