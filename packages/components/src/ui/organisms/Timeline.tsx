import { splitProps } from "solid-js";
import type { JSX } from "solid-js";

export type TimelineProps = JSX.HTMLAttributes<HTMLUListElement> & {
  /** vertical layout */
  vertical?: boolean;
  /** snap icon to start */
  snapIcon?: boolean;
  /** apply box style to start/end */
  box?: boolean;
  /** compact layout */
  compact?: boolean;
  class?: string;
};

export function Timeline(props: TimelineProps) {
  const [local, others] = splitProps(props, ["class", "vertical", "snapIcon", "box", "compact"]);

  const classes = [
    "timeline",
    local.vertical ? "timeline-vertical" : undefined,
    local.snapIcon ? "timeline-snap-icon" : undefined,
    local.box ? "timeline-box" : undefined,
    local.compact ? "timeline-compact" : undefined,
    local.class,
  ]
    .filter(Boolean)
    .join(" ");

  return <ul class={classes} {...(others as any)} />;
}

export type TimelineItemProps = JSX.LiHTMLAttributes<HTMLLIElement> & {
  class?: string;
};

export function TimelineItem(props: TimelineItemProps) {
  const [local, others] = splitProps(props, ["class"]);
  const cls = [local.class].filter(Boolean).join(" ");
  return <li class={cls} {...(others as any)} />;
}

export default Timeline;
