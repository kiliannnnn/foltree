import { A, useNavigate } from "@solidjs/router";
import { onCleanup, onMount, type Component, type JSX } from "solid-js";
import { t } from "../i18n";
import { Brand } from "./Brand";

/** A secondary screen: the brand, a way back (also Escape), and the content. */
export const Page: Component<{ children: JSX.Element }> = (props) => {
  const navigate = useNavigate();
  onMount(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) navigate("/");
    };
    window.addEventListener("keydown", onKey);
    onCleanup(() => window.removeEventListener("keydown", onKey));
  });

  return (
    <div class="ft-route ft-rise flex flex-col">
      <header class="flex flex-none items-center justify-between gap-2 px-3 py-2.5">
        <Brand />
        <A href="/" class="ft-btn !bg-[var(--surface)] no-underline">
          ← {t("nav.back")}
        </A>
      </header>
      {props.children}
    </div>
  );
};
