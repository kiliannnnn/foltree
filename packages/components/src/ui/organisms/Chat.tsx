import { JSX, splitProps } from "solid-js";

export type ChatProps = {
  class?: string;
  position?: "start" | "end";
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const Chat = (props: ChatProps) => {
  const [local, others] = splitProps(props, ["class", "position", "children"]);
  const pos = local.position === "end" ? "chat-end" : "chat-start";
  return (
    <div class={["chat", pos, local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type ChatImageProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const ChatImage = (props: ChatImageProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["chat-image", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type ChatHeaderProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const ChatHeader = (props: ChatHeaderProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["chat-header", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type ChatFooterProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const ChatFooter = (props: ChatFooterProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["chat-footer", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export type ChatBubbleProps = {
  class?: string;
  children?: JSX.Element;
} & JSX.HTMLAttributes<HTMLDivElement>;

export const ChatBubble = (props: ChatBubbleProps) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <div class={["chat-bubble", local.class].filter(Boolean).join(" ")} {...others}>
      {local.children}
    </div>
  );
};

export default Chat;
