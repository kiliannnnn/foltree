import { Component, JSX, createMemo } from "solid-js";
import * as ICONS_MODULE from "../../icons";

export type IconProps = {
  name: string;
  class?: string;
  size?: string;
  color?: string;
  forceMonochrome?: boolean;
  title?: string;
  ariaHidden?: boolean;
  ariaLabel?: string;
};

const ICONS: Record<string, string | Component<any> | JSX.Element> =
  (ICONS_MODULE as any).ICONS ?? (ICONS_MODULE as any).default ?? (ICONS_MODULE as any).ICONS_RAW ?? {};

export const Icon: Component<IconProps> = (props) => {
  const entry = createMemo(() => ICONS[props.name])();

  const defaultSize = props.size ?? "w-6 h-6";
  const spanClass = `${defaultSize} ${props.class ?? "inline-block align-middle"}`.trim();
  const isHidden = props.ariaHidden ?? false;
  const ariaLabel = props.ariaLabel ?? props.title ?? undefined;

  if (!entry) {
    return (
      <span class={spanClass} aria-hidden={isHidden} title={props.title ?? props.name}>
        ▢
      </span>
    );
  }

  if (typeof entry === "string") {
    let svgMarkup = entry.replace(/\s*(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

    svgMarkup = svgMarkup.replace(/<svg([^>]*)>/i, (match, attrs) => {
      let s = "<svg" + attrs;
      if (!/preserveAspectRatio=/i.test(attrs)) s += ' preserveAspectRatio="xMidYMid meet"';
      if (!/width=/i.test(attrs)) s += ' width="100%"';
      if (!/height=/i.test(attrs)) s += ' height="100%"';
      if (!/style=/i.test(attrs)) s += ' style="display:inline-block;vertical-align:middle;color:inherit;"';
      s += ">";
      return s;
    });

    const styleAttr: Record<string, any> = {};
    if (props.color) styleAttr.color = props.color;

    const attrs: Record<string, any> = {
      class: spanClass,
      innerHTML: svgMarkup,
      title: props.title ?? props.name,
      style: Object.keys(styleAttr).length ? styleAttr : undefined,
    };

    if (isHidden) {
      attrs["aria-hidden"] = true;
    } else if (ariaLabel) {
      attrs["role"] = "img";
      attrs["aria-label"] = ariaLabel;
    } else {
      attrs["role"] = "img";
      attrs["aria-hidden"] = false;
    }

    return <span {...attrs} />;
  }

  const styleAttr: Record<string, any> = {};
  if (props.color) styleAttr.color = props.color;

  const attrsCommon: Record<string, any> = {
    class: spanClass,
    title: props.title ?? props.name,
    style: Object.keys(styleAttr).length ? styleAttr : undefined,
  };

  if (isHidden) {
    attrsCommon["aria-hidden"] = true;
  } else if (ariaLabel) {
    attrsCommon["role"] = "img";
    attrsCommon["aria-label"] = ariaLabel;
  } else {
    attrsCommon["role"] = "img";
    attrsCommon["aria-hidden"] = false;
  }

  const Comp = entry as any;
  return (
    <span {...attrsCommon}>
      {typeof Comp === "function" ? (
        <Comp class={spanClass} style={attrsCommon.style} title={attrsCommon.title} />
      ) : (
        (Comp as JSX.Element)
      )}
    </span>
  );
};

export default Icon;
