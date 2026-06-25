// The theme toggle is the shared @galaxy/ui `ThemeToggle`. It is re-exported as
// the default here so `ThemeIsland` can lazy-load it via `clientOnly` — it must
// stay client-only because it reads window/localStorage on mount.
export { ThemeToggle as default } from "@galaxy/ui";
