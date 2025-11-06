import { Component, JSX } from "solid-js";

export type HoverGalleryProps = {
  class?: string;
  /** Limit the number of images rendered (max 10) */
  maxImages?: number;
  children?: any;
};

/**
 * HoverGallery
 * A very small presentational wrapper that expects multiple <img> children.
 * Styling comes from the consuming app's Tailwind/daisyUI setup (class `hover-gallery`).
 */
export const HoverGallery: Component<HoverGalleryProps> = (props) => {
  const max = Math.min(10, Math.max(1, props.maxImages ?? 10));

  // If children is an array-like, slice to max; otherwise render as-is.
  const children = (() => {
    const c = props.children as any;
    if (!c) return null;
    // If Solid gives a single child or a string, return directly
    if (!Array.isArray(c) && typeof c !== "object") return c;
    try {
      // try to slice if it's array-like
      if (Array.isArray(c)) {
        return c.slice(0, max);
      }
    } catch (e) {
      // fallthrough
    }
    return c;
  })();

  return (
    <figure class={`hover-gallery ${props.class ?? ""}`.trim()}>
      {children}
    </figure>
  );
};

export default HoverGallery;
