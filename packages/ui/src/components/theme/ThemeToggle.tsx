import { createSignal, onCleanup, onMount } from "solid-js";
import { Icon } from "../visual/Icon";
import { IconButton, type IconButtonProps } from "../forms/IconButton";

const STORAGE_KEY = "theme";
const DARK_THEME = "deep-field"; // aliased to "dark"/.dark in colors.css
const LIGHT_THEME = "light";

/** Treat both the canonical "deep-field" and the legacy "dark" value as dark. */
function isDarkValue(value: string | null): boolean {
  return value === DARK_THEME || value === "dark";
}

export interface ThemeToggleProps {
  /** Size of the underlying IconButton. @default "md" */
  size?: IconButtonProps["size"];
  /** Visual style of the underlying IconButton. @default "ghost" */
  variant?: IconButtonProps["variant"];
  class?: string;
}

/**
 * Light/dark theme switch shared across apps. Persists to
 * `localStorage("theme")` and flips `<html data-theme>` between "light" and
 * "deep-field", syncing across tabs/components via the `storage` event.
 */
export function ThemeToggle(props: ThemeToggleProps) {
  const [dark, setDark] = createSignal(false);

  const apply = (next: boolean) => {
    document.documentElement.setAttribute("data-theme", next ? DARK_THEME : LIGHT_THEME);
    setDark(next);
  };

  const sync = () => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* localStorage unavailable */
    }
    apply(isDarkValue(stored ?? document.documentElement.getAttribute("data-theme")));
  };

  onMount(() => {
    sync();
    window.addEventListener("storage", sync);
  });

  onCleanup(() => {
    if (typeof window !== "undefined") window.removeEventListener("storage", sync);
  });

  const toggle = () => {
    const next = !dark();
    try {
      localStorage.setItem(STORAGE_KEY, next ? DARK_THEME : LIGHT_THEME);
    } catch {
      /* localStorage unavailable */
    }
    apply(next);
    // Notify other ThemeToggle instances / listeners in this tab.
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <IconButton
      label="Toggle theme"
      size={props.size}
      variant={props.variant}
      class={props.class}
      aria-pressed={dark()}
      onClick={toggle}
    >
      <Icon name={dark() ? "moon" : "sun"} size="h-full w-full" ariaHidden />
    </IconButton>
  );
}

export default ThemeToggle;
