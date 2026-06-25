import { createSignal, onCleanup, onMount, Show, type JSX } from "solid-js";
import { IconButton, type IconButtonProps } from "../forms/IconButton";

const STORAGE_KEY = "theme";
const DARK_THEME = "deep-field"; // aliased to "dark"/.dark in colors.css
const LIGHT_THEME = "light";

/** Treat both the canonical "deep-field" and the legacy "dark" value as dark. */
function isDarkValue(value: string | null): boolean {
  return value === DARK_THEME || value === "dark";
}

// Inline, self-contained icons (currentColor, no external classes) so the
// component fully controls sizing and can swap reactively via <Show>. They fill
// the IconButton slot via 100%/100%.
const svgProps: JSX.SvgSVGAttributes<SVGSVGElement> = {
  viewBox: "0 0 24 24",
  width: "100%",
  height: "100%",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
};

const SunIcon = () => (
  <svg {...svgProps}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
  </svg>
);

const MoonIcon = () => (
  <svg {...svgProps}>
    <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z" />
  </svg>
);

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
      label={dark() ? "Switch to light theme" : "Switch to dark theme"}
      size={props.size}
      variant={props.variant}
      class={props.class}
      aria-pressed={dark()}
      onClick={toggle}
    >
      <Show when={dark()} fallback={<SunIcon />}>
        <MoonIcon />
      </Show>
    </IconButton>
  );
}

export default ThemeToggle;
