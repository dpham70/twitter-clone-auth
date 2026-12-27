import { Bell, Home, User, type LucideIcon } from "lucide-react";

export interface NavigationItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

export function getNavigation(username?: string): NavigationItem[] {
  return [
    { name: "Home", href: "/", icon: Home },
    { name: "Notifications", href: "/notifications", icon: Bell },
    {
      name: "Profile",
      href: username ? `/profile/${username}` : "#",
      icon: User,
    },
  ];
}

export function isActiveItem(item: NavigationItem, pathname: string) {
  return item.name === "Profile"
    ? pathname.startsWith("/profile")
    : pathname === item.href;
}
