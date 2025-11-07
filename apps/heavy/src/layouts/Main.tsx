import { Component, JSX } from "solid-js";
import { Icon } from "../components/icons/InlineIcon";
import { Footer } from "components";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => {
  return (
  <div class="min-h-screen bg-base-200 flex">
      {/* Responsive Sidebar: icons-only on small screens, labels appear at md+ */}
  <aside class="hidden sm:flex sm:flex-col p-3 gap-4 transition-all duration-200 sm:w-16 md:w-44 lg:w-56 xl:w-64 bg-base-100/60 backdrop-blur-md shadow-slate-700/10 sm:sticky sm:top-0 sm:h-screen">
        <div class="flex items-center gap-3 px-2">
          <div class="avatar-placeholder w-10 h-10 rounded-full bg-primary/20 backdrop-brightness-95 flex items-center justify-center text-primary font-bold">G</div>
          <div class="hidden md:block">
            <div class="font-bold text-lg">Galaxy</div>
          </div>
        </div>

        <nav class="flex-1 mt-4 overflow-y-auto pr-2">
            <ul class="menu menu-vertical">
            <li>
              <a href="#/" class="flex items-center gap-3 p-2">
                <Icon name="home" />
                <span class="hidden md:inline">Home</span>
              </a>
            </li>
            <li>
              <a href="#/profile" class="flex items-center gap-3 p-2">
                <Icon name="person" />
                <span class="hidden md:inline">Profile</span>
              </a>
            </li>
            <li>
              <a href="#/settings" class="flex items-center gap-3 p-2">
                <Icon name="info" />
                <span class="hidden md:inline">Settings</span>
              </a>
            </li>
            <li>
              <a href="#/about" class="flex items-center gap-3 p-2">
                <Icon name="info" />
                <span class="hidden md:inline">About</span>
              </a>
            </li>
            <li>
              <a href="#/contact" class="flex items-center gap-3 p-2">
                <Icon name="mail" />
                <span class="hidden md:inline">Contact</span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="mt-auto text-sm text-base-content/60 hidden md:block px-2 opacity-80">
          v{(import.meta as any).env?.VITE_APP_VERSION ?? "dev"}
        </div>
      </aside>

      {/* Dock for the smallest screens */}
      <div class="sm:hidden fixed bottom-4 left-4 right-4 bg-base-100/60 backdrop-blur-md rounded-xl p-2 z-40 shadow-lg">
        <div class="max-w-3xl mx-auto flex justify-around">
          <a href="#/" class="btn btn-ghost btn-circle" aria-label="Home"><Icon name="home" /></a>
          <a href="#/profile" class="btn btn-ghost btn-circle" aria-label="Profile"><Icon name="person" /></a>
          <a href="#/settings" class="btn btn-ghost btn-circle" aria-label="Settings"><Icon name="info" /></a>
          <a href="#/contact" class="btn btn-ghost btn-circle" aria-label="Contact"><Icon name="mail" /></a>
        </div>
      </div>

      <div class="flex-1 flex flex-col">
        <main class="flex-1 container mx-auto px-4 py-6 max-w-7xl">
          {props.children}
        </main>

        <Footer center class="p-3">
          <div class="text-sm text-base-content/60">© {new Date().getFullYear()} Galaxy</div>
        </Footer>
      </div>
    </div>
  );
};

export default Main;
