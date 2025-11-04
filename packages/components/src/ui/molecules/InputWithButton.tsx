import { Component, createSignal } from "solid-js";
import { Input } from "../atoms/Input";
import { Button } from "../atoms/Button";

export type InputWithButtonProps = {
  placeholder?: string;
  onSubmit?: (value: string) => void;
  buttonLabel?: string;
};

export const InputWithButton: Component<InputWithButtonProps> = (props) => {
  const [value, setValue] = createSignal("");
  return (
    <div class="flex gap-2">
      <Input value={value()} onInput={(e: Event) => setValue((e.target as HTMLInputElement).value)} placeholder={props.placeholder} />
      <Button onClick={() => props.onSubmit && props.onSubmit(value())}>{props.buttonLabel ?? "Go"}</Button>
    </div>
  );
};

export default InputWithButton;
