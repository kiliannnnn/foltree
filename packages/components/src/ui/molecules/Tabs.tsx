import { splitProps } from "solid-js"
import { Dynamic } from "solid-js/web"
import type { JSX } from "solid-js/jsx-runtime"

export type TabSize = "xs" | "sm" | "md" | "lg" | "xl"

export type TabsProps = JSX.HTMLAttributes<HTMLDivElement> & {
  box?: boolean
  border?: boolean
  lift?: boolean
  placement?: "top" | "bottom"
  size?: TabSize
}

export function Tabs(props: TabsProps) {
  const [local, others] = splitProps(props, ["class", "children", "box", "border", "lift", "placement", "size"])
  const placementClass = local.placement === "bottom" ? "tabs-bottom" : "tabs-top"
  const sizeClass = local.size ? `tabs-${local.size}` : undefined
  const styleClass = local.box ? "tabs-box" : local.border ? "tabs-border" : local.lift ? "tabs-lift" : undefined
  const classes = ["tabs", placementClass, sizeClass, styleClass, local.class].filter(Boolean).join(" ")

  return (
    <div role="tablist" class={classes} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type TabProps = JSX.HTMLAttributes<HTMLElement> & {
  as?: any
  active?: boolean
  disabled?: boolean
}

export function Tab(props: TabProps) {
  const [local, others] = splitProps(props, ["class", "children", "as", "active", "disabled"])
  const Component = local.as ?? "button"
  const classes = ["tab", local.active ? "tab-active" : undefined, local.disabled ? "tab-disabled" : undefined, local.class]
    .filter(Boolean)
    .join(" ")

  return (
    <Dynamic component={Component} role="tab" class={classes} aria-selected={local.active ? "true" : undefined} aria-disabled={local.disabled ? "true" : undefined} {...(others as any)}>
      {local.children}
    </Dynamic>
  )
}

export type TabContentProps = JSX.HTMLAttributes<HTMLDivElement>
export function TabContent(props: TabContentProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  const classes = ["tab-content", local.class].filter(Boolean).join(" ")
  return (
    <div class={classes} {...(others as any)}>
      {local.children}
    </div>
  )
}

export default Object.assign(Tabs, {
  Tab,
  Content: TabContent,
})
