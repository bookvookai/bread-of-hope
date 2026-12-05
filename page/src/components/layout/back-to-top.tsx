"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const R = 26; // ring radius in the 60×60 viewBox
const C = 2 * Math.PI * R;

/**
 * Floating "back to top" button with a reading-progress ring around it.
 *
 * - Appears only once the page's first section (the home hero or an inner
 *   page banner) has scrolled out of view, and hides again above it.
 * - The ring fills teal as the page scrolls; hover turns the button red with
 *   a gold ring, like the Donate button and the scrollbar thumb.
 * - Hidden state is `inert`, so it never sits in the tab order unseen.
 */
export function BackToTop() {
  const ring = useRef<SVGCircleElement>(null);
  const [visible, setVisible] = useState(false);

  // Show after the first section of <main>; re-attach on client navigation.
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    let io: IntersectionObserver | undefined;
    let watched: Element | null = null;
    const watch = () => {
      // Pages wrap their sections in <main>; the hero is its first child.
      let first = main.firstElementChild;
      while (first?.tagName === "MAIN") first = first.firstElementChild;
      if (first === watched) return;
      watched = first;
      io?.disconnect();
      if (!first) return setVisible(false);
      io = new IntersectionObserver(([entry]) =>
        setVisible(
          !entry.isIntersecting && entry.boundingClientRect.bottom <= 0,
        ),
      );
      io.observe(first);
    };
    const mo = new MutationObserver(watch);
    mo.observe(main, { childList: true, subtree: true });
    watch();
    return () => {
      io?.disconnect();
      mo.disconnect();
    };
  }, []);

  // Page progress → ring offset (no React re-render per scroll frame).
  useEffect(() => {
    const el = ring.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const page = document.documentElement;
      const range = page.scrollHeight - page.clientHeight;
      const p = range > 0 ? Math.min(1, page.scrollTop / range) : 0;
      el.style.strokeDashoffset = String(C * (1 - p));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const toTop = () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    // Keep keyboard users in step with the scroll.
    document
      .querySelector<HTMLElement>("#main")
      ?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      inert={!visible}
      data-visible={visible || undefined}
      className="group/top fixed right-5 bottom-5 z-40 grid size-14 translate-y-4 scale-90 place-items-center rounded-pill bg-white text-pine opacity-0 shadow-lift transition-[opacity,translate,scale,background-color,color] duration-500 ease-out-expo hover:bg-red hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal data-visible:translate-y-0 data-visible:scale-100 data-visible:opacity-100 md:right-8 md:bottom-8 md:size-16"
    >
      <svg
        viewBox="0 0 60 60"
        aria-hidden="true"
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx="30"
          cy="30"
          r={R}
          fill="none"
          strokeWidth="3"
          className="stroke-line transition-colors duration-300 group-hover/top:stroke-white/30"
        />
        <circle
          ref={ring}
          cx="30"
          cy="30"
          r={R}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          className="stroke-teal transition-colors duration-300 group-hover/top:stroke-amber"
        />
      </svg>
      <span className="relative block overflow-hidden">
        <ArrowUp
          aria-hidden="true"
          strokeWidth={2.5}
          className="size-5 transition-transform duration-500 ease-out-expo group-hover/top:-translate-y-6 md:size-6"
        />
        <ArrowUp
          aria-hidden="true"
          strokeWidth={2.5}
          className="absolute inset-0 size-5 translate-y-6 transition-transform duration-500 ease-out-expo group-hover/top:translate-y-0 md:size-6"
        />
      </span>
    </button>
  );
}
