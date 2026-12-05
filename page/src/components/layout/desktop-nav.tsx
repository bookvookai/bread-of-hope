"use client";

import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { ArrowRight, ChevronDown } from "lucide-react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { NavItem } from "@/content/schema";
import { cn } from "@/lib/utils";
import { isActive, isItemActive } from "./nav-utils";

const topItem =
  "relative flex h-11 items-center gap-1.5 rounded-pill px-4 font-display text-[0.9375rem] font-bold text-ink transition-colors hover:bg-mist data-popup-open:bg-mist aria-[current=page]:text-red-strong";

/** Desktop navigation with dropdown panels (Base UI NavigationMenu: keyboard, focus and ARIA handled). */
export function DesktopNav({ items }: { items: NavItem[] }) {
  return (
    // usePathname can suspend on routes with unknown dynamic params (Cache
    // Components); the fallback is the same nav without active highlighting.
    <Suspense fallback={<Nav items={items} pathname={null} />}>
      <ActiveNav items={items} />
    </Suspense>
  );
}

function ActiveNav({ items }: { items: NavItem[] }) {
  return <Nav items={items} pathname={usePathname()} />;
}

function Nav({
  items,
  pathname,
}: {
  items: NavItem[];
  pathname: string | null;
}) {
  return (
    <NavigationMenu.Root aria-label="Main" className="hidden lg:block">
      <NavigationMenu.List className="flex items-center gap-0.5">
        {items.map((item) => {
          const active = isItemActive(item, pathname);
          return (
            <NavigationMenu.Item key={item.href + item.label}>
              {item.children?.length ? (
                <>
                  <NavigationMenu.Trigger
                    className={cn(topItem, active && "text-red-strong")}
                  >
                    {item.label}
                    <NavigationMenu.Icon className="transition-transform duration-300 ease-out-expo data-popup-open:rotate-180">
                      <ChevronDown aria-hidden="true" className="size-4" />
                    </NavigationMenu.Icon>
                    {active && <ActiveDot />}
                  </NavigationMenu.Trigger>
                  <NavigationMenu.Content className="w-[min(34rem,calc(100vw-2rem))] p-3 transition-[opacity,translate] duration-300 ease-out-expo data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:data-[activation-direction=left]:translate-x-6 data-starting-style:data-[activation-direction=left]:-translate-x-6 data-ending-style:data-[activation-direction=right]:-translate-x-6 data-starting-style:data-[activation-direction=right]:translate-x-6">
                    <ul className="grid gap-1">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <NavigationMenu.Link
                            render={<NextLink href={child.href} />}
                            aria-current={
                              pathname === child.href ? "page" : undefined
                            }
                            className="group/link flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-mist focus-visible:bg-mist aria-[current=page]:bg-red-soft"
                          >
                            <span className="flex-1">
                              <span className="flex items-center gap-2 font-display font-bold text-ink">
                                {child.label}
                                <ArrowRight
                                  aria-hidden="true"
                                  className="size-4 -translate-x-1 text-red opacity-0 transition-all duration-300 ease-out-expo group-hover/link:translate-x-0 group-hover/link:opacity-100"
                                />
                              </span>
                              {child.description && (
                                <span className="mt-1 block text-sm text-muted">
                                  {child.description}
                                </span>
                              )}
                            </span>
                          </NavigationMenu.Link>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenu.Content>
                </>
              ) : (
                <NavigationMenu.Link
                  render={<NextLink href={item.href} />}
                  aria-current={
                    isActive(item.href, pathname) ? "page" : undefined
                  }
                  className={topItem}
                >
                  {item.label}
                  {active && <ActiveDot />}
                </NavigationMenu.Link>
              )}
            </NavigationMenu.Item>
          );
        })}
      </NavigationMenu.List>

      <NavigationMenu.Portal>
        <NavigationMenu.Positioner
          sideOffset={14}
          collisionPadding={16}
          collisionAvoidance={{ side: "none" }}
          className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-300 ease-out-expo data-instant:transition-none"
        >
          <NavigationMenu.Popup className="relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) overflow-hidden rounded-card bg-white shadow-lift ring-1 ring-ink/5 transition-[opacity,scale,width,height] duration-300 ease-out-expo data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-95 data-starting-style:opacity-0">
            <NavigationMenu.Viewport className="relative h-full w-full overflow-hidden" />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  );
}

function ActiveDot() {
  return (
    <span
      aria-hidden="true"
      className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-red"
    />
  );
}
