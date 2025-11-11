import { Component } from "solid-js";

export interface SignOutProps {
  onSignOut: () => Promise<void>;
  class?: string;
  t?: (key: string) => string;
}

export const SignOut: Component<SignOutProps> = (props) => {
  return (
    <button class={`btn btn-outline btn-error ${props.class || ""}`} onClick={props.onSignOut}>
      {props.t?.("auth.signOut") ?? "Sign Out"}
    </button>
  );
};