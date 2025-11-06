import { splitProps } from "solid-js"
import type { JSX } from "solid-js/jsx-runtime"

export type TextareaSize = "xs" | "sm" | "md" | "lg" | "xl"
export type TextareaColor = "primary" | "secondary" | "accent" | "neutral" | "info" | "success" | "warning" | "error"

export type TextareaProps = JSX.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  size?: TextareaSize
  ghost?: boolean
  color?: TextareaColor
}

export default function Textarea(props: TextareaProps) {
  const [local, others] = splitProps(props, ["class", "children", "size", "ghost", "color"])

  const sizeClass = local.size ? `textarea-${local.size}` : undefined
  const ghostClass = local.ghost ? "textarea-ghost" : undefined
  const colorClass = local.color ? `textarea-${local.color}` : undefined

  const classes = ["textarea", sizeClass, ghostClass, colorClass, local.class].filter(Boolean).join(" ")

  return (
    <textarea class={classes} {...(others as any)}>
      {local.children}
    </textarea>
  )
}
