import { JSX, splitProps } from "solid-js";

export type DividerProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Divider = (props: DividerProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);

  const cls = ["divider", local.class].filter(Boolean).join(" ");

  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export default Divider;
