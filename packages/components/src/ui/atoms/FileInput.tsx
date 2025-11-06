import { JSX, splitProps } from "solid-js";

export type FileInputProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
  /** extra variant class like file-input-ghost or color classes */
  variantClass?: string;
};

export function FileInput(props: FileInputProps) {
  const [local, rest] = splitProps(props, ["class", "variantClass"]);

  return (
    <input
      type="file"
      class={`file-input ${local.variantClass ?? ""} ${local.class ?? ""}`.trim()}
      {...rest}
    />
  );
}

export default FileInput;
