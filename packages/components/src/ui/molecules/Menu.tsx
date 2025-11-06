import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type MenuSize = "xs" | "sm" | "md" | "lg" | "xl" | string;
export type MenuDirection = "vertical" | "horizontal" | string;

export type MenuProps = {
  class?: string;
  size?: MenuSize;
  direction?: MenuDirection;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLUListElement>;

export const Menu = (props: MenuProps) => {
  const [local, others] = splitProps(props, ["class", "size", "direction", "children"]);

  const sizeClass = local.size ? `menu-${local.size}` : null;
  const dirClass = local.direction ? `menu-${local.direction}` : null;

  return (
    <ul class={["menu", sizeClass, dirClass, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </ul>
  );
};

export type MenuItemProps = {
  class?: string;
  disabled?: boolean;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MenuItem = <T extends keyof JSX.IntrinsicElements = "li">(props: MenuItemProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "disabled", "children"]);
  const as = (local.as || "li") as any;
  const classes = [local.disabled ? "menu-disabled" : null, local.class].filter(Boolean).join(" ");
  return (
    <Dynamic component={as} class={classes} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type MenuTitleProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MenuTitle = <T extends keyof JSX.IntrinsicElements = "li">(props: MenuTitleProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "li") as any;
  return (
    <Dynamic component={as} class={["menu-title", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type MenuDropdownProps = {
  class?: string;
  show?: boolean;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLUListElement>;

export const MenuDropdown = (props: MenuDropdownProps) => {
  const [local, others] = splitProps(props, ["class", "show", "children"]);
  return (
    <ul class={["menu-dropdown", local.show ? "menu-dropdown-show" : null, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </ul>
  );
};

export type MenuDropdownToggleProps = {
  class?: string;
  show?: boolean;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MenuDropdownToggle = <T extends keyof JSX.IntrinsicElements = "span">(props: MenuDropdownToggleProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "show", "children"]);
  const as = (local.as || "span") as any;
  return (
    <Dynamic component={as} class={["menu-dropdown-toggle", local.show ? "menu-dropdown-show" : null, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default Menu;
