import { Component, JSX, createContext, useContext } from "solid-js";

// NOTE for Astro consumers:
//
// If you use this Accordion inside Astro islands, hydrate the parent Accordion
// element as a single island (e.g. <Accordion client:load>) instead of adding
// a client directive to each AccordionItem. Putting `client:load` on each item
// creates separate islands for every item which isolates their runtime
// contexts. That breaks expected native behaviors like radio-group handling
// (inputs in separate islands won't uncheck each other). See the components
// showcase pages for examples.

type AccordionProps = {
  /** Unique name for radio-based accordion groups. If omitted a random one is generated. */
  name?: string;
  /** Use "radio" (only one open) or "details" (native details element) */
  type?: "radio" | "details";
  class?: string;
  children?: JSX.Element;
};

export type ItemProps = {
  title: JSX.Element | string;
  /** If true the item is open by default */
  defaultOpen?: boolean;
  /** Adds collapse-arrow modifier */
  arrow?: boolean;
  /** Adds collapse-plus modifier */
  plus?: boolean;
  class?: string;
  children?: JSX.Element;
  value?: string;
};

function genName() {
  return `acc-${Math.random().toString(36).slice(2, 9)}`;
}

const AccordionContext = createContext<{ name: string; type: string }>();

export const Accordion: Component<AccordionProps> = (props) => {
  const name = props.name ?? genName();
  const type = props.type ?? "radio";
  return (
    <AccordionContext.Provider value={{ name, type }}>
      <div class={props.class} data-accordion-type={type}>
        {props.children}
      </div>
    </AccordionContext.Provider>
  );
};

export const AccordionItem: Component<ItemProps & { accordionName?: string; accordionType?: string }> = (props) => {
  const ctx = useContext(AccordionContext) as { name: string; type: string } | undefined;
  const name = props.accordionName ?? ctx?.name ?? genName();
  const type = props.accordionType ?? ctx?.type ?? "radio";
  const value = props.value ?? Math.random().toString(36).slice(2, 8);
  const modifiers = [props.arrow ? "collapse-arrow" : null, props.plus ? "collapse-plus" : null]
    .filter(Boolean)
    .join(" ");

  if (type === "details") {
    return (
      <details class={`collapse bg-base-100 border border-base-300 ${props.class ?? ""}`} open={!!props.defaultOpen}>
        <summary class="collapse-title font-semibold">{props.title}</summary>
        <div class="collapse-content text-sm">{props.children}</div>
      </details>
    );
  }

  // radio variant — follow daisyUI structure: input radio + title/content
  return (
    <div class={`collapse bg-base-100 border border-base-300 ${modifiers} ${props.class ?? ""}`}>
      <input type="radio" name={name} value={value} checked={!!props.defaultOpen} />
      <div class="collapse-title font-semibold">{props.title}</div>
      <div class="collapse-content text-sm">{props.children}</div>
    </div>
  );
};

// attach Item as static member
(Accordion as any).Item = (props: ItemProps) => {
  // top-level Accordion wrapper should pass name/type via props when composing.
  // If consumer uses Accordion.Item directly, generate a group name per item (no grouping)
  return <AccordionItem {...props} />;
};

export default Accordion;
