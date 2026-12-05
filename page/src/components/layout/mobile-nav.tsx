"use client";

import { Menu } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { LinkItem, NavItem } from "@/content/schema";

// The drawer (Base UI) is fetched on first tap, not with every page.
const MobileDrawer = dynamic(() => import("./mobile-drawer"), { ssr: false });

type MobileNavProps = {
  items: NavItem[];
  cta: LinkItem;
  /** Server-rendered extras (contact details, socials) shown at the bottom of the drawer. */
  footer?: React.ReactNode;
};

/** Menu button for small screens; mounts the drawer on first open and keeps it for exit animations. */
export function MobileNav({ items, cta, footer }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className="grid size-11 place-items-center rounded-pill bg-mist text-ink transition-colors hover:bg-mist-strong lg:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>
      {mounted && (
        <MobileDrawer
          items={items}
          cta={cta}
          footer={footer}
          open={open}
          onOpenChange={setOpen}
          returnFocus={trigger}
        />
      )}
    </>
  );
}
