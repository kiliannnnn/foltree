import { Component, JSX } from "solid-js";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | string;
export type AvatarRounded = "full" | "xl" | "none" | string;

export type AvatarProps = {
  src?: string;
  alt?: string;
  /** name used to generate initials when no src/placeholder is provided */
  name?: string;
  /** one of xs|sm|md|lg|xl, or raw width class like 'w-20' */
  size?: AvatarSize;
  /** rounded-full | rounded-xl | etc. */
  rounded?: AvatarRounded;
  placeholder?: string; // letters to show when no image
  class?: string;
  online?: boolean;
  offline?: boolean;
  children?: JSX.Element;
};

const sizeMap: Record<string, string> = {
  xs: "w-8",
  sm: "w-12",
  md: "w-16",
  lg: "w-24",
  xl: "w-32",
};

const roundedMap: Record<string, string> = {
  full: "rounded-full",
  xl: "rounded-xl",
  none: "rounded-none",
};

export const Avatar: Component<AvatarProps> = (props) => {
  const outerClasses = [
    "avatar",
    props.online ? "avatar-online" : null,
    props.offline ? "avatar-offline" : null,
    props.class ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const sizeClass = props.size
    ? (sizeMap[props.size] ?? props.size)
    : sizeMap.md;

  const roundedClass = props.rounded
    ? roundedMap[props.rounded] ?? props.rounded
    : roundedMap.full;

  const innerClasses = [sizeClass, roundedClass].filter(Boolean).join(" ");

  return (
    <div class={outerClasses}>
      <div class={innerClasses}>
        {props.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={props.src} alt={props.alt ?? "avatar"} />
        ) : props.placeholder ? (
          <div class="bg-neutral text-neutral-content flex items-center justify-center">
            <span class="text-base">{props.placeholder}</span>
          </div>
        ) : props.name ? (
          <div class="bg-neutral text-neutral-content flex items-center justify-center">
            <span class="font-semibold">{(props.name || "").split(" ").map(s => s[0]).join("").slice(0,2).toUpperCase()}</span>
          </div>
        ) : (
          props.children
        )}
      </div>
    </div>
  );
};

export type AvatarGroupProps = {
  children?: JSX.Element;
  class?: string;
};

export const AvatarGroup: Component<AvatarGroupProps> = (props) => {
  const classes = ["avatar-group", props.class ?? ""].filter(Boolean).join(" ");
  return <div class={classes}>{props.children}</div>;
};

export default Avatar;

