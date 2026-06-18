import { clientOnly } from "@solidjs/start";

// Mirrors Astro's client:only="solid-js" directive on Theme — it must never be
// server-rendered since it touches window/localStorage directly in onMount.
export const Theme = clientOnly(() => import("./Theme"));

export default Theme;
