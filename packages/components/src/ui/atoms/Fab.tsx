import { JSX, splitProps } from "solid-js";

export type FabProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export type FabPartProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Fab = (props: FabProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["fab", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export const FabClose = (props: FabPartProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["fab-close", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export const FabMainAction = (props: FabPartProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["fab-main-action", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export default Fab;
