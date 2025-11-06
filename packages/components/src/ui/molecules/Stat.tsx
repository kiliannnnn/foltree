import { splitProps } from "solid-js"
import type { JSX } from "solid-js/jsx-runtime"

export type StatsProps = JSX.HTMLAttributes<HTMLDivElement> & {
  vertical?: boolean
}

export function Stats(props: StatsProps) {
  const [local, others] = splitProps(props, ["class", "vertical", "children"])
  const classes = ["stats", local.vertical ? "stats-vertical" : "stats-horizontal", local.class]
    .filter(Boolean)
    .join(" ")

  return (
    <div class={classes} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type StatProps = JSX.HTMLAttributes<HTMLDivElement>

export function Stat(props: StatProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  const classes = ["stat", local.class].filter(Boolean).join(" ")
  return (
    <div class={classes} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type StatTitleProps = JSX.HTMLAttributes<HTMLDivElement>
export function StatTitle(props: StatTitleProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["stat-title", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type StatValueProps = JSX.HTMLAttributes<HTMLDivElement>
export function StatValue(props: StatValueProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["stat-value", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type StatDescProps = JSX.HTMLAttributes<HTMLDivElement>
export function StatDesc(props: StatDescProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["stat-desc", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type StatFigureProps = JSX.HTMLAttributes<HTMLDivElement>
export function StatFigure(props: StatFigureProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["stat-figure", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export type StatActionsProps = JSX.HTMLAttributes<HTMLDivElement>
export function StatActions(props: StatActionsProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <div class={["stat-actions", local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </div>
  )
}

export default Object.assign(Stats, {
  Stat,
  Title: StatTitle,
  Value: StatValue,
  Desc: StatDesc,
  Figure: StatFigure,
  Actions: StatActions,
})
