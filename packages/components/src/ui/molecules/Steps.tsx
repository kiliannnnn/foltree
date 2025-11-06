import { splitProps } from "solid-js"
import type { JSX } from "solid-js/jsx-runtime"

export type StepsProps = JSX.HTMLAttributes<HTMLUListElement> & {
  /** When true the steps are horizontal; default is vertical */
  horizontal?: boolean
}

export function Steps(props: StepsProps) {
  const [local, others] = splitProps(props, ["class", "children", "horizontal"])
  const dirClass = local.horizontal ? "steps-horizontal" : "steps-vertical"
  const classes = ["steps", dirClass, local.class].filter(Boolean).join(" ")
  return (
    <ul class={classes} {...(others as any)}>
      {local.children}
    </ul>
  )
}

export type StepProps = JSX.HTMLAttributes<HTMLLIElement> & {
  /** Optional semantic color class suffix, e.g. 'primary', 'error' */
  color?: "neutral" | "primary" | "secondary" | "accent" | "info" | "success" | "warning" | "error"
}

export function Step(props: StepProps) {
  const [local, others] = splitProps(props, ["class", "children", "color"])
  const colorClass = local.color ? `step-${local.color}` : undefined
  const classes = ["step", colorClass, local.class].filter(Boolean).join(" ")
  return (
    <li class={classes} {...(others as any)}>
      {local.children}
    </li>
  )
}

export type StepIconProps = JSX.HTMLAttributes<HTMLSpanElement>
export function StepIcon(props: StepIconProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  const classes = ["step-icon", local.class].filter(Boolean).join(" ")
  return (
    <span class={classes} {...(others as any)}>
      {local.children}
    </span>
  )
}

export default Object.assign(Steps, {
  Step,
  Icon: StepIcon,
})
