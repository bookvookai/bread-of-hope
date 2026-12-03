import type { NavItem } from "@/content/schema";

/** Is `href` the current page or an ancestor of it? */
export function isActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** A top-level item is active when it or any child is. */
export function isItemActive(item: NavItem, pathname: string | null) {
  return (
    isActive(item.href, pathname) ||
    !!item.children?.some((c) => isActive(c.href, pathname))
  );
}
