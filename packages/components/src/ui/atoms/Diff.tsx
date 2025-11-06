import { JSX, splitProps } from "solid-js";

export type DiffProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLElement>;

export const Diff = (props: DiffProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <figure class={["diff", local.class].filter(Boolean).join(" ")} tabindex={0} {...others}>
      {local.children}
    </figure>
  );
};

export type DiffItemProps = {
  class?: string;
  role?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const DiffItem1 = (props: DiffItemProps) => {
  const [local, others] = splitProps(props, ["class", "children", "role"]);
  return (
    <div class={["diff-item-1", local.class].filter(Boolean).join(" ")} role={local.role ?? "img"} tabindex={0} {...others}>
      {local.children}
    </div>
  );
};

export const DiffItem2 = (props: DiffItemProps) => {
  const [local, others] = splitProps(props, ["class", "children", "role"]);
  return (
    <div class={["diff-item-2", local.class].filter(Boolean).join(" ")} role={local.role ?? "img"} {...others}>
      {local.children}
    </div>
  );
};

export const DiffResizer = (props: { class?: string } & JSX.HTMLAttributes<HTMLDivElement>) => {
  const [local, others] = splitProps(props, ["class"]);
  return <div class={["diff-resizer", local.class].filter(Boolean).join(" ")} {...others} />;
};

export default Diff;
