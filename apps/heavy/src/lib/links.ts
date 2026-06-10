export type NavLink = {
  key: string;
  href: string;
  label: string;
  icon: string;
  iconFilled: string;
  showInDock?: boolean;
};

export const NAV_LINKS: NavLink[] = [
  { key: "home", href: "/", label: "Home", icon: "home_outline", iconFilled: "home_fill", showInDock: true },
  { key: "profile", href: "/profile", label: "Profile", icon: "person_outline", iconFilled: "person_fill", showInDock: true },
  { key: "about", href: "/about", label: "About", icon: "about_outline", iconFilled: "about_fill", showInDock: true },
  { key: "contact", href: "/contact", label: "Contact", icon: "letter_outline", iconFilled: "letter_fill", showInDock: true },
  { key: "settings", href: "/settings", label: "Settings", icon: "settings_outline", iconFilled: "settings_fill", showInDock: true },
  { key: "pricing", href: "/pricing", label: "Pricing", icon: "portfolio", iconFilled: "portfolio", showInDock: false },
  { key: "products", href: "/products", label: "Products", icon: "portfolio", iconFilled: "portfolio", showInDock: false },
  { key: "subscription", href: "/account/subscription", label: "Subscription", icon: "portfolio", iconFilled: "portfolio", showInDock: false },
];

export default NAV_LINKS;
