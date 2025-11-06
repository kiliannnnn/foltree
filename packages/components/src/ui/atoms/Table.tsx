import { splitProps } from "solid-js"
import type { JSX } from "solid-js/jsx-runtime"

export type TableSize = "xs" | "sm" | "md" | "lg" | "xl"

export type TableProps = JSX.HTMLAttributes<HTMLTableElement> & {
  zebra?: boolean
  pinRows?: boolean
  pinCols?: boolean
  size?: TableSize
}

export function Table(props: TableProps) {
  const [local, others] = splitProps(props, ["class", "children", "zebra", "pinRows", "pinCols", "size"])
  const classes = [
    "table",
    local.zebra ? "table-zebra" : undefined,
    local.pinRows ? "table-pin-rows" : undefined,
    local.pinCols ? "table-pin-cols" : undefined,
    local.size ? `table-${local.size}` : undefined,
    local.class,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <table class={classes} {...(others as any)}>
      {local.children}
    </table>
  )
}

export type TableHeadProps = JSX.HTMLAttributes<HTMLTableSectionElement>
export function TableHead(props: TableHeadProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <thead class={[local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </thead>
  )
}

export type TableBodyProps = JSX.HTMLAttributes<HTMLTableSectionElement>
export function TableBody(props: TableBodyProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <tbody class={[local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </tbody>
  )
}

export type TableFootProps = JSX.HTMLAttributes<HTMLTableSectionElement>
export function TableFoot(props: TableFootProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <tfoot class={[local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </tfoot>
  )
}

export type TableRowProps = JSX.HTMLAttributes<HTMLTableRowElement>
export function TableRow(props: TableRowProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <tr class={[local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </tr>
  )
}

export type TableThProps = JSX.HTMLAttributes<HTMLTableCellElement>
export function TableTh(props: TableThProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <th class={[local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </th>
  )
}

export type TableTdProps = JSX.HTMLAttributes<HTMLTableCellElement>
export function TableTd(props: TableTdProps) {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <td class={[local.class].filter(Boolean).join(" ")} {...(others as any)}>
      {local.children}
    </td>
  )
}

export default Object.assign(Table, {
  Head: TableHead,
  Body: TableBody,
  Foot: TableFoot,
  Row: TableRow,
  Th: TableTh,
  Td: TableTd,
})
