import { JSX, splitProps } from "solid-js";

export type FilterProps = JSX.HTMLAttributes<HTMLFormElement> & {
  /** render as div instead of form */
  asDiv?: boolean;
};

export function Filter(props: FilterProps) {
  const [local, rest] = splitProps(props, ["class", "asDiv"]);

  const cls = `filter ${local.class ?? ""}`.trim();

  if (local.asDiv) {
    return (
      <div class={cls} {...(rest as any)}>
        {props.children}
      </div>
    );
  }

  return (
    <form class={cls} {...(rest as any)}>
      {props.children}
    </form>
  );
}

export default Filter;
