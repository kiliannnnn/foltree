import { Component, JSX } from "solid-js";

export type NavbarProps = {
  children?: JSX.Element;
  class?: string;
};

export const Navbar: Component<NavbarProps> = (props) => {
  return (
    <div class={"navbar " + (props.class ?? "")}>
      {props.children}
    </div>
  );
};

export type NavbarPartProps = {
  children?: JSX.Element;
  class?: string;
};

export const NavbarStart: Component<NavbarPartProps> = (props) => {
  return (
    <div class={"navbar-start " + (props.class ?? "")}>
      {props.children}
    </div>
  );
};

export const NavbarCenter: Component<NavbarPartProps> = (props) => {
  return (
    <div class={"navbar-center " + (props.class ?? "")}>
      {props.children}
    </div>
  );
};

export const NavbarEnd: Component<NavbarPartProps> = (props) => {
  return (
    <div class={"navbar-end " + (props.class ?? "")}>
      {props.children}
    </div>
  );
};

export default Navbar;
