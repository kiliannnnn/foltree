import { Component, JSX, createSignal } from "solid-js";
import FAB from "../components/FAB";
import { isTouchDevice } from "core";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => {
  const [open, setOpen] = createSignal(false);

  return (
    <div class="min-h-screen bg-base-200 flex flex-col">
      <nav class="navbar bg-base-100 shadow">
        <div class="flex-1">
          <a class="btn btn-ghost text-xl">Galaxy</a>
        </div>

        <div class="flex-none lg:hidden">
          <button class="btn btn-square" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        <div class="hidden lg:flex lg:items-center">
          <a href="#/" class="btn btn-ghost">Home</a>
          <a href="#/components" class="btn btn-ghost">Components</a>
          <a href="#/profile" class="btn btn-ghost">Profile</a>
          <a href="#/about" class="btn btn-ghost">About</a>
          <a href="#/contact" class="btn btn-ghost">Contact</a>
        </div>
      </nav>

      {/* mobile menu */}
      {open() && (
        <div class="bg-base-100 p-2 lg:hidden">
          <a href="#/" class="block py-2">Home</a>
          <a href="#/components" class="block py-2">Components</a>
          <a href="#/profile" class="block py-2">Profile</a>
          <a href="#/about" class="block py-2">About</a>
          <a href="#/contact" class="block py-2">Contact</a>
        </div>
      )}

      <main class="flex-1 container mx-auto px-4 py-6 max-w-4xl">
        {props.children}
      </main>
      {/* Floating action button for touch devices */}
      {isTouchDevice() && <FAB />}

      <footer class="bg-base-100 border-t py-4">
        <div class="container mx-auto px-4 text-sm text-center text-base-content/60">
          © {new Date().getFullYear()} Galaxy — built with ❤️
        </div>
      </footer>
    </div>
  );
};

export default Main;
