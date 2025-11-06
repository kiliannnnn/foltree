import { JSX, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type MockupPhoneProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MockupPhone = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupPhoneProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["mockup-phone", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type MockupPhoneCameraProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MockupPhoneCamera = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupPhoneCameraProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["mockup-phone-camera", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export type MockupPhoneDisplayProps = {
  class?: string;
  children?: JSX.Element;
  as?: keyof JSX.IntrinsicElements;
} & JSX.HTMLAttributes<any>;

export const MockupPhoneDisplay = <T extends keyof JSX.IntrinsicElements = "div">(props: MockupPhoneDisplayProps & { as?: T }) => {
  const [local, others] = splitProps(props, ["as", "class", "children"]);
  const as = (local.as || "div") as any;
  return (
    <Dynamic component={as} class={["mockup-phone-display", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </Dynamic>
  );
};

export default MockupPhone;
