export type NavLink = {
  key: string;
  href: string;
  label: string;
  icon: string;
};

/** The screens besides the editor. */
export const NAV_LINKS: NavLink[] = [
  { key: "settings", href: "/settings", label: "Settings", icon: "settings_outline" },
  { key: "about", href: "/about", label: "About", icon: "about_outline" },
];

export default NAV_LINKS;
