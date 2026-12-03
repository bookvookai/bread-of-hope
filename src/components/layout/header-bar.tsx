"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

/** Sticky main bar: compacts and gains a shadow once the page scrolls. */
export function HeaderBar({ children }: { children: React.ReactNode }) {
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 8,
    () => false,
  );

  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(
        "group/header sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-300",
        scrolled
          ? "border-transparent bg-white/90 shadow-card backdrop-blur-xl"
          : "border-line bg-white",
      )}
    >
      {children}
    </header>
  );
}
