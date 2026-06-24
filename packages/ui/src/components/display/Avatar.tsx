import { mergeProps, splitProps, Show, type JSX } from "solid-js";

export type AvatarStatus = "online" | "away" | "busy" | "offline";

export interface AvatarProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** Name used for initials + deterministic color. */
  name?: string;
  /** Image URL; falls back to initials if absent. */
  src?: string;
  /** @default "md" */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Corner status dot. */
  status?: AvatarStatus;
}

const PALETTE = ["#5e6ad2", "#16a35b", "#e3920c", "#e5484d", "#2d8ff0", "#8b5cf6", "#0ea5a4"];
function hashName(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
}
function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
const SIZES = { xs: 22, sm: 28, md: 36, lg: 44, xl: 56 } as const;
const STATUS_COLORS: Record<AvatarStatus, string> = {
  online: "var(--success)", away: "var(--warning)", busy: "var(--danger)", offline: "var(--gray-400)",
};

/** Avatar with image fallback to colored initials, plus optional status dot. */
export function Avatar(props: AvatarProps) {
  const merged = mergeProps({ name: "", size: "md" as const }, props);
  const [local, rest] = splitProps(merged, ["name", "src", "size", "status", "style"]);

  const px = () => SIZES[local.size] ?? SIZES.md;
  const color = () => PALETTE[hashName(local.name) % PALETTE.length];

  return (
    <span style={{ position: "relative", display: "inline-flex", flex: "none", ...(local.style as JSX.CSSProperties) }} {...rest}>
      <Show
        when={local.src}
        fallback={
          <span aria-label={local.name} style={{
            width: `${px()}px`, height: `${px()}px`, "border-radius": "var(--radius-full)",
            display: "inline-flex", "align-items": "center", "justify-content": "center",
            background: color(), color: "#fff", "font-weight": "var(--font-weight-semibold)",
            "font-size": `${px() * 0.4}px`, "letter-spacing": "0.01em", "user-select": "none",
          }}>{initials(local.name)}</span>
        }
      >
        <img src={local.src} alt={local.name} width={px()} height={px()}
          style={{ width: `${px()}px`, height: `${px()}px`, "border-radius": "var(--radius-full)", "object-fit": "cover", display: "block", "box-shadow": "inset 0 0 0 1px rgba(0,0,0,0.08)" }} />
      </Show>
      <Show when={local.status}>
        <span style={{
          position: "absolute", right: "0", bottom: "0",
          width: `${px() * 0.3}px`, height: `${px() * 0.3}px`, "border-radius": "50%",
          background: STATUS_COLORS[local.status!] || STATUS_COLORS.offline,
          "box-shadow": "0 0 0 2px var(--surface)",
        }} />
      </Show>
    </span>
  );
}
