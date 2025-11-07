import { createSignal, onMount, onCleanup } from "solid-js";
import { Icon } from "../atoms/Icon";

export function Theme() {
  const themeToggleId = `themeToggle-${Math.random().toString(36).slice(2, 10)}`;
  const [checked, setChecked] = createSignal(false);

  const syncTheme = () => {
    const currentTheme = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    setChecked(currentTheme === "dark");
  };

  onMount(() => {
    syncTheme();
    window.addEventListener("storage", syncTheme);
  });

  onCleanup(() => {
    window.removeEventListener("storage", syncTheme);
  });

  interface HandleChangeEvent extends Event {
      target: HTMLInputElement;
  }

  function handleChange(e: HandleChangeEvent) {
    const isDark = e.target.checked;
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    setChecked(isDark);
    window.dispatchEvent(new Event("storage"));
  }

  return (
    <label class="swap swap-rotate btn btn-ghost p-1">
      <input
        id={themeToggleId}
        type="checkbox"
        class="theme-controller"
        value="dark"
        checked={checked()}
        onChange={handleChange}
        aria-label="Toggle theme"
        aria-checked={checked()}
      />

      <span class="sr-only">Toggle theme</span>

      {/* sun icon */}
      <Icon
        name="sun"
        class="swap-off h-7 w-7 sm:h-10 sm:w-10 fill-current"
      />

      {/* Using the Icon component makes the moon icon invisible */}
      {/* moon icon */}
      {/* <Icon
        name="moon"
        class="swap-on h-7 w-7 sm:h-10 sm:w-10 fill-current dark:fill-base-100"
      /> */}
      <svg
        class="swap-on h-7 w-7 sm:h-10 sm:w-10 fill-current"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24">
        <path
          d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
      </svg>
    </label>
  );
}
