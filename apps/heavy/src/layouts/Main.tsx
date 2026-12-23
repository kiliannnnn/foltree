import type { Component, JSX } from "solid-js";
import RouteObserver from "../lib/RouteObserver";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => (
  <div class="flex h-dvh flex-col overflow-hidden bg-[var(--bg)] text-[var(--text)]">
    <main class="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">{props.children}</main>
    <RouteObserver />
  </div>
);

export default Main;
