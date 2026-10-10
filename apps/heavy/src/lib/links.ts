export type NavLink = {
  key: string;
  href: string;
  label: string;
  icon: string;
  iconFilled: string;
  showInDock?: boolean;
};

// Outline/fill icon pairs swap on the active route (see Main.tsx + App.css).
export const NAV_LINKS: NavLink[] = [
  { key: "home", href: "/", label: "Home", icon: "home_outline", iconFilled: "home_fill", showInDock: true },
  { key: "settings", href: "/settings", label: "Settings", icon: "settings_outline", iconFilled: "settings_fill", showInDock: true },
  { key: "about", href: "/about", label: "About", icon: "about_outline", iconFilled: "about_fill", showInDock: true },
];

export default NAV_LINKS;
