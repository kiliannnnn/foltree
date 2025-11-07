export type NavLink = {
  key: string;
  href: string;
  label: string;
  icon: string; // name expected by InlineIcon
  showInDock?: boolean; // default true
};

export const NAV_LINKS: NavLink[] = [
  { key: "home", href: "#/", label: "Home", icon: "home", showInDock: true },
  { key: "profile", href: "#/profile", label: "Profile", icon: "person", showInDock: true },
  { key: "about", href: "#/about", label: "About", icon: "info", showInDock: true },
  { key: "contact", href: "#/contact", label: "Contact", icon: "mail", showInDock: true },
  { key: "settings", href: "#/settings", label: "Settings", icon: "info", showInDock: true },
];

export default NAV_LINKS;
