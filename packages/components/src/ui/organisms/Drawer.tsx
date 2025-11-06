import { JSX, splitProps } from "solid-js";

export type DrawerProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export type DrawerToggleProps = {
  id?: string;
  class?: string;
} & JSX.InputHTMLAttributes<HTMLInputElement>;

export type DrawerContentProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export type DrawerSideProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export type DrawerOverlayProps = {
  htmlFor?: string;
  class?: string;
} & JSX.LabelHTMLAttributes<HTMLLabelElement>;

export const Drawer = (props: DrawerProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["drawer", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export const DrawerToggle = (props: DrawerToggleProps) => {
  const [local, others] = splitProps(props, ["id", "class"]);
  const cls = ["drawer-toggle", local.class].filter(Boolean).join(" ");
  return <input id={local.id} type="checkbox" class={cls} {...others} />;
};

export const DrawerContent = (props: DrawerContentProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["drawer-content", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export const DrawerSide = (props: DrawerSideProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  const cls = ["drawer-side", local.class].filter(Boolean).join(" ");
  return (
    <div class={cls} {...others}>
      {local.children}
    </div>
  );
};

export const DrawerOverlay = (props: DrawerOverlayProps) => {
  const [local, others] = splitProps(props, ["htmlFor", "class"]);
  const cls = ["drawer-overlay", local.class].filter(Boolean).join(" ");
  // label must use htmlFor to target the checkbox
  return <label for={local.htmlFor} class={cls} {...others}></label>;
};

export default Drawer;
