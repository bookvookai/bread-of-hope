"use client";

import { useEffect, useRef } from "react";

/**
 * Slim floating page scrollbar in the brand colours (teal thumb, gold on
 * hover/drag), replacing the native one for mouse users.
 *
 * - A tiny inline script in the root layout adds `has-page-scrollbar` before
 *   first paint (fine pointer, no forced colours), which hides the native bar
 *   with no layout shift. Touch devices and Windows high-contrast keep theirs.
 * - The thumb can be dragged; wheel over it scrolls. Keyboard, touch and
 *   assistive tech keep using the page's own scrolling, so it is aria-hidden.
 */
export function PageScrollbar() {
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = thumb.current;
    const page = document.scrollingElement;
    if (!el || !(page instanceof HTMLElement)) return;
    const html = document.documentElement;
    const capable = matchMedia("(any-pointer: fine) and (forced-colors: none)");
    let range = 0; // scrollable distance (px)
    let travel = 0; // thumb travel (px)
    let grab = 0; // pointer offset inside the thumb while dragging

    const sync = () => {
      const progress = range
        ? Math.min(1, Math.max(0, page.scrollTop / range))
        : 0;
      el.style.setProperty("--thumb-offset", `${progress * travel}px`);
    };
    const measure = () => {
      const view = page.clientHeight;
      range = page.scrollHeight - view;
      const on = capable.matches && range > 0;
      html.classList.toggle("has-page-scrollbar", capable.matches);
      el.hidden = !on;
      if (!on) return;
      const size = Math.min(
        view,
        Math.max(48, (view * view) / page.scrollHeight),
      );
      travel = view - size;
      el.style.setProperty("--thumb-size", `${size}px`);
      sync();
    };

    const scrollTo = (top: number) =>
      page.scrollTo({ top, behavior: "instant" });
    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      grab = e.clientY - el.getBoundingClientRect().top;
      el.setPointerCapture(e.pointerId);
    };
    const onDrag = (e: PointerEvent) => {
      if (travel && el.hasPointerCapture(e.pointerId))
        scrollTo(((e.clientY - grab) * range) / travel);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      page.scrollBy({ top: e.deltaY, behavior: "instant" });
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onDrag);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", measure);
    capable.addEventListener("change", measure);
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    measure();
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onDrag);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", measure);
      capable.removeEventListener("change", measure);
      resize.disconnect();
    };
  }, []);

  return (
    <div ref={thumb} className="page-scrollbar" aria-hidden="true" hidden />
  );
}
