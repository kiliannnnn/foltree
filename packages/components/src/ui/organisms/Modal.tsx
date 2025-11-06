import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type ModalPlacement = "top" | "middle" | "bottom" | "start" | "end" | string;

export type ModalProps = {
  class?: string;
  /** keep modal open by adding `modal-open` class */
  open?: boolean;
  /** placement helpers: 'top'|'middle'|'bottom'|'start'|'end' map to `modal-*` classes */
  placement?: ModalPlacement | ModalPlacement[];
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

function placementToClasses(p?: ModalPlacement | ModalPlacement[]) {
  if (!p) return null;
  const arr = Array.isArray(p) ? p : [p];
  return arr.map((x) => `modal-${x}`);
}

export const Modal = <T extends keyof JSX.IntrinsicElements = "div">(props: ModalProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "open", "placement", "children"]);
  const as = (local.as || "div") as any;

  const placementClasses = placementToClasses(local.placement) || [];

  const classes = ["modal", local.open ? "modal-open" : null, ...placementClasses, local.class]
    .filter(Boolean)
    .join(" ");

  return (
    <Dynamic component={as} class={classes} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type ModalBoxProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const ModalBox = <T extends keyof JSX.IntrinsicElements = "div">(props: ModalBoxProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["modal-box", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type ModalActionProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const ModalAction = <T extends keyof JSX.IntrinsicElements = "div">(props: ModalActionProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["modal-action", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type ModalBackdropProps = {
  class?: string;
  /** renders as a label by default so it can target a checkbox toggle via `for` */
  as?: keyof JSX.IntrinsicElements;
  children?: JSX.Element;
} & JSX.HTMLAttributes<any>;

export const ModalBackdrop = <T extends keyof JSX.IntrinsicElements = "label">(props: ModalBackdropProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "label") as any;
  return (
    <Dynamic component={as} class={["modal-backdrop", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type ModalToggleProps = {
  id?: string;
  class?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  children?: JSX.Element;
} & JSX.InputHTMLAttributes<HTMLInputElement>;

export const ModalToggle = (props: ModalToggleProps) => {
  const [local, others] = splitProps(props, ["id", "class", "checked", "defaultChecked"]);
  // solid-js uses `checked` and `onChange` — avoid passing defaultChecked directly to input props in type position
  const inputProps: any = { type: "checkbox", id: local.id, class: ["modal-toggle", local.class].filter(Boolean).join(" ") };
  if (local.checked !== undefined) inputProps.checked = local.checked;
  if (local.defaultChecked !== undefined) inputProps.defaultChecked = local.defaultChecked;
  return <input {...inputProps} {...(others as any)} />;
};

export default Modal;
