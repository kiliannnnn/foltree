import { splitProps } from "solid-js"
import type { JSX } from "solid-js/jsx-runtime"

export type StatusSize = "xs" | "sm" | "md" | "lg" | "xl"
export type StatusColor = "primary" | "secondary" | "accent" | "neutral" | "info" | "success" | "warning" | "error"

export type StatusProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  size?: StatusSize
  color?: StatusColor
}

export default function Status(props: StatusProps) {
  const [local, others] = splitProps(props, ["class", "children", "size", "color"]) as [any, any]

  const sizeClass = local.size ? `status-${local.size}` : "status-md"
  const colorClass = local.color ? `status-${local.color}` : undefined
  const classes = ["status", sizeClass, colorClass, local.class].filter(Boolean).join(" ")

  return (
    <span class={classes} {...others}>
      {local.children}
    </span>
  )
}
