import { splitProps } from "solid-js"
import { Dynamic } from "solid-js/web"
import type { JSX } from "solid-js/jsx-runtime"

export type SwapProps = JSX.HTMLAttributes<HTMLElement> & {
  as?: any
  /** activate swap via class instead of checkbox */
  active?: boolean
  /** add rotate effect */
  rotate?: boolean
  /** add flip effect */
  flip?: boolean
}

export function Swap(props: SwapProps) {
  const [local, others] = splitProps(props, ["class", "children", "as", "active", "rotate", "flip"])
  const Component = local.as ?? "label"
  const classes = [
    "swap",
    local.active ? "swap-active" : undefined,
    local.rotate ? "swap-rotate" : undefined,
    local.flip ? "swap-flip" : undefined,
    local.class,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <Dynamic component={Component} class={classes} {...(others as any)}>
      {local.children}
    </Dynamic>
  )
}

export type SwapPartProps = JSX.HTMLAttributes<HTMLElement>

export function SwapOn(props: SwapPartProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["swap-on", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export function SwapOff(props: SwapPartProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["swap-off", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export function SwapIndeterminate(props: SwapPartProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["swap-indeterminate", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export default Object.assign(Swap, {
  On: SwapOn,
  Off: SwapOff,
  Indeterminate: SwapIndeterminate,
})
