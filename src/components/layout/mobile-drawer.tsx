"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Drawer } from "@base-ui/react/drawer";
import { ChevronDown, X } from "lucide-react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { LinkItem, NavItem } from "@/content/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isActive, isItemActive } from "./nav-utils";

type MobileDrawerProps = {
  items: NavItem[];
  cta: LinkItem;
  /** Server-rendered extras (contact details, socials) shown at the bottom of the drawer. */
  footer?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The menu button, which gets focus back on close. */
  returnFocus: React.RefObject<HTMLButtonElement | null>;
};

/**
 * Slide-in menu for small screens (Base UI Drawer: focus trap, Esc, swipe to
 * close, scroll lock). Loaded on demand by <MobileNav> on first tap.
 */
export default function MobileDrawer({
  items,
  cta,
  footer,
  open,
  onOpenChange,
  returnFocus,
}: MobileDrawerProps) {
  const close = () => onOpenChange(false);

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-pine-deep/60 opacity-[calc(1-var(--drawer-swipe-progress))] backdrop-blur-sm transition-opacity duration-500 ease-out-expo data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex justify-end">
          <Drawer.Popup
            finalFocus={returnFocus}
            className="flex h-full w-[min(24rem,100vw)] [transform:translateX(var(--drawer-swipe-movement-x))] flex-col overflow-y-auto overscroll-contain bg-white shadow-lift transition-transform duration-500 ease-out-expo outline-none data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)] data-swiping:select-none"
          >
            <Drawer.Content className="flex min-h-full flex-col">
              <div className="flex items-center justify-between px-5 pt-5 pb-2">
                <Drawer.Title className="font-display text-sm font-bold tracking-[0.14em] text-muted uppercase">
                  Menu
                </Drawer.Title>
                <Drawer.Close
                  aria-label="Close menu"
                  className="grid size-11 place-items-center rounded-pill bg-mist text-ink hover:bg-mist-strong"
                >
                  <X aria-hidden="true" className="size-5" />
                </Drawer.Close>
              </div>
              <nav aria-label="Main" className="flex-1 px-3">
                <Suspense
                  fallback={
                    <MobileLinks
                      items={items}
                      pathname={null}
                      onNavigate={close}
                    />
                  }
                >
                  <ActiveMobileLinks items={items} onNavigate={close} />
                </Suspense>
              </nav>
              <div className="flex flex-col gap-6 border-t border-line p-5">
                <Button
                  href={cta.href}
                  variant="donate"
                  size="lg"
                  className="w-full"
                  onClick={close}
                >
                  {cta.label}
                </Button>
                {footer}
              </div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function ActiveMobileLinks(props: {
  items: NavItem[];
  onNavigate: () => void;
}) {
  return <MobileLinks {...props} pathname={usePathname()} />;
}

function MobileLinks({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string | null;
  onNavigate: () => void;
}) {
  const openByDefault = items
    .filter((i) => i.children?.length && isItemActive(i, pathname))
    .map((i) => i.label);
  const link =
    "flex min-h-12 items-center rounded-2xl px-4 font-display text-lg font-bold text-ink transition-colors hover:bg-mist aria-[current=page]:text-red-strong";

  return (
    <Accordion.Root
      multiple
      defaultValue={openByDefault}
      className="flex flex-col"
    >
      {items.map((item) =>
        item.children?.length ? (
          <Accordion.Item key={item.label} value={item.label}>
            <Accordion.Header render={<div />}>
              <Accordion.Trigger
                className={cn(
                  link,
                  "group w-full justify-between",
                  isItemActive(item, pathname) && "text-red-strong",
                )}
              >
                {item.label}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 text-muted transition-transform duration-300 ease-out-expo group-data-panel-open:rotate-180"
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out-expo data-ending-style:h-0 data-starting-style:h-0">
              <ul className="mb-2 ml-4 flex flex-col border-l-2 border-line pl-2">
                {item.children.map((child) => (
                  <li key={child.href}>
                    <NextLink
                      href={child.href}
                      onClick={onNavigate}
                      aria-current={
                        isActive(child.href, pathname) &&
                        pathname === child.href
                          ? "page"
                          : undefined
                      }
                      className="flex min-h-11 items-center rounded-xl px-4 font-medium text-body transition-colors hover:bg-mist aria-[current=page]:font-bold aria-[current=page]:text-red-strong"
                    >
                      {child.label}
                    </NextLink>
                  </li>
                ))}
              </ul>
            </Accordion.Panel>
          </Accordion.Item>
        ) : (
          <NextLink
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive(item.href, pathname) ? "page" : undefined}
            className={link}
          >
            {item.label}
          </NextLink>
        ),
      )}
    </Accordion.Root>
  );
}
