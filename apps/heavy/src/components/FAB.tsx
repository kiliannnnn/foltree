import { Component, createSignal } from "solid-js";
import { Icon } from "./icons/InlineIcon";

export const FAB: Component = () => {
  const [open, setOpen] = createSignal(false);

  return (
    <div class="md:hidden">
      <div class="fab fixed bottom-4 left-4 z-50 w-max h-auto inline-flex flex-col-reverse items-center gap-2 overflow-visible">
        <button
          tabindex={0}
          role="button"
          aria-label="Open menu"
          class="btn btn-circle btn-lg z-50"
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name="menu" />
        </button>

        <div class={`flex flex-col-reverse items-center gap-2 ${open() ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <a class="btn btn-circle btn-lg z-50" href="#/" aria-label="Home">
            <Icon name="home" />
          </a>
          <a class="btn btn-circle btn-lg z-50" href="#/profile" aria-label="Profile">
            <Icon name="person" />
          </a>
          <a class="btn btn-circle btn-lg z-50" href="#/about" aria-label="About">
            <Icon name="info" />
          </a>
          <a class="btn btn-circle btn-lg z-50" href="#/contact" aria-label="Contact">
            <Icon name="mail" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAB;
