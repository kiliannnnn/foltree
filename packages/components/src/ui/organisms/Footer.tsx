import { JSX, splitProps } from "solid-js";

export type FooterProps = JSX.HTMLAttributes<HTMLElement> & {
  center?: boolean;
  horizontal?: boolean;
};

export function Footer(props: FooterProps) {
  const [local, rest] = splitProps(props, ["class", "center", "horizontal"]);
  const cls = `footer ${local.center ? "footer-center" : ""} ${local.horizontal ? "footer-horizontal" : ""} ${local.class ?? ""}`.trim();

  return (
    <footer class={cls} {...(rest as any)}>
      {props.children}
    </footer>
  );
}

export default Footer;
