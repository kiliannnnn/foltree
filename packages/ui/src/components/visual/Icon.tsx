import { Component, JSX, createMemo } from "solid-js";
import * as ICONS_MODULE from "../../icons";

export type IconProps = {
  name: string;
  class?: string;
  size?: string;
  color?: string;
  title?: string;
  ariaHidden?: boolean;
  ariaLabel?: string;
};

const ICONS: Record<string, string | Component<any> | JSX.Element> =
  (ICONS_MODULE as any).ICONS ?? (ICONS_MODULE as any).default ?? (ICONS_MODULE as any).ICONS_RAW ?? {};

export const Icon: Component<IconProps> = (props) => {
  const entry = createMemo(() => ICONS[props.name]);
  const defaultSize = props.size ?? "w-6 h-6";
  const spanClass = `${defaultSize} ${props.class ?? "inline-block align-middle"}`.trim();
  const isHidden = props.ariaHidden ?? false;
  const ariaLabel = props.ariaLabel ?? props.title ?? undefined;

  if (!entry()) {
    return (
      <span class={spanClass} aria-hidden={isHidden} title={props.title ?? props.name}>
        ?
      </span>
    );
  }

  if (typeof entry() === "string") {
    let svgMarkup = (entry() as string).replace(/\s*(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    svgMarkup = svgMarkup.replace(/<svg([^>]*)>/i, (_match, attrs) => {
      let svg = "<svg" + attrs;
      if (!/preserveAspectRatio=/i.test(attrs)) svg += ' preserveAspectRatio="xMidYMid meet"';
      if (!/width=/i.test(attrs)) svg += ' width="100%"';
      if (!/height=/i.test(attrs)) svg += ' height="100%"';
      if (!/style=/i.test(attrs)) svg += ' style="display:inline-block;vertical-align:middle;color:inherit;"';
      svg += ">";
      return svg;
    });

    const attrs: Record<string, any> = {
      class: spanClass,
      innerHTML: svgMarkup,
      title: props.title ?? props.name,
      style: props.color ? { color: props.color } : undefined,
    };

    if (isHidden) {
      attrs["aria-hidden"] = true;
    } else if (ariaLabel) {
      attrs.role = "img";
      attrs["aria-label"] = ariaLabel;
    } else {
      attrs.role = "img";
      attrs["aria-hidden"] = false;
    }

    return <span {...attrs} />;
  }

  const Comp = entry() as any;
  return (
    <span
      class={spanClass}
      title={props.title ?? props.name}
      style={props.color ? { color: props.color } : undefined}
      role={isHidden ? undefined : "img"}
      aria-hidden={isHidden || (!ariaLabel ? false : undefined)}
      aria-label={ariaLabel}
    >
      {typeof Comp === "function" ? <Comp /> : (Comp as JSX.Element)}
    </span>
  );
};

export default Icon;
