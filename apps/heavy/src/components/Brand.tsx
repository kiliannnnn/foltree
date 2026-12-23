import type { Component } from "solid-js";

/** The mark and the name, at the top left of every screen. */
export const Brand: Component = () => (
  <span class="flex items-center gap-2.5 pl-1">
    <img src="/foltree.svg" alt="" width="28" height="28" />
    <b class="text-[17px] tracking-tight">foltree</b>
  </span>
);
