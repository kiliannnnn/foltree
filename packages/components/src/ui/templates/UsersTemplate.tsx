import { Component } from "solid-js";
import { UsersPanel } from "../organisms/UsersPanel";

export type UsersTemplateProps = {
  title?: string;
};

export const UsersTemplate: Component<UsersTemplateProps> = (props) => {
  return (
    <div class="min-h-screen bg-base-200 p-6">
      <header class="max-w-3xl mx-auto mb-6">
        <h1 class="text-3xl font-bold">{props.title ?? "Users"}</h1>
      </header>
      <main class="max-w-3xl mx-auto">
        <UsersPanel />
      </main>
      <footer class="max-w-3xl mx-auto mt-6 text-sm text-base-content/60">Powered by Galaxy</footer>
    </div>
  );
};

export default UsersTemplate;
