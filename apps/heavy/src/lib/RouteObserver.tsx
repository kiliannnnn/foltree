import { createEffect } from "solid-js";
import { useLocation } from "@solidjs/router";

/**
 * RouteObserver: logs a message whenever the location (path/search/hash) changes.
 * Mounted at the app root so it runs on every navigation.
 */
export default function RouteObserver() {
  const location = useLocation();

  let prev: string | undefined;

  createEffect(() => {
    // Compose a single string to detect any change in pathname/search/hash
    const current = `${location.pathname}${location.search ?? ""}${location.hash ?? ""}`;

    if (prev === undefined) {
      // first run: initialize previous but don't log (optional)
      prev = current;
      return;
    }

    if (current !== prev) {
      // Log navigation change — can be replaced with any telemetry/api call
      console.log(`Route changed: ${prev} -> ${current}`);
      prev = current;
    }
  });

  return null;
}
