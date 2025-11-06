import { JSX, splitProps } from "solid-js";

export type CountdownProps = {
  value?: number;
  digits?: 1 | 2 | 3;
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLSpanElement>;

export const Countdown = (props: CountdownProps) => {
  const [local, others] = splitProps(props, ["value", "digits", "class", "children"]);

  const inner = typeof local.value !== "undefined" ? String(local.value) : local.children;
  const style = `--value:${typeof local.value !== "undefined" ? local.value : inner};${local.digits ? ` --digits: ${local.digits};` : ""}`;

  return (
    <span class={["countdown", local.class].filter(Boolean).join(" ")} {...others}>
      <span style={style} aria-live="polite" aria-label={String(inner)}>
        {inner}
      </span>
    </span>
  );
};

export default Countdown;
