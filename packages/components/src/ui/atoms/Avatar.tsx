import { Component } from "solid-js";

export type AvatarProps = {
  name?: string;
  size?: number;
  class?: string;
};

export const Avatar: Component<AvatarProps> = (props) => {
  const initials = (props.name || "").split(" ").map(s => s[0]).join("").slice(0,2).toUpperCase();
  const size = props.size ?? 36;
  return (
    <div class={"rounded-full bg-base-300 flex items-center justify-center " + (props.class ?? "")} style={{ width: `${size}px`, height: `${size}px` }}>
      <span class="font-semibold">{initials || "?"}</span>
    </div>
  );
};

export default Avatar;
