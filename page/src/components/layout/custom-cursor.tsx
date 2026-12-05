"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number };

const place = (el: HTMLElement, { x, y }: Point) => {
  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
};

/** The hand-drawn gold heart from the home hero (Slider Revolution layer-1.png, redrawn). */
const HEART =
  "M3.5.3C1 .3 0 2 0 4.5 0 11 1.5 20 4.5 27.5 8 35 14 41.5 19.5 42.8c5 1 11.5-6.3 16-13.8C39 23 41 17 41 11.5 41 6.5 38 4 33.5 4c-5 0-9 4.5-11.5 10l-2.5 6c-1-5.5-3.5-11-7-15C10 2 7 .3 3.5.3Z";

/** Each crumb eases toward the one in front of it, so they string out into a trail. */
const CRUMBS = 3;
const EASE = 0.32;

/**
 * "Bread crumbs of hope": the pointer is the brand's gold heart, trailed by
 * teal crumbs that gather back under it when the mouse rests.
 * - Links/buttons: a teal halo opens around the heart and it grows.
 * - Donate links: the halo fills red and the heart turns white and beats.
 * - Pressing squishes the heart.
 *
 * Only for a real mouse (fine pointer + hover) without reduced motion or
 * forced colours. Text fields, the YouTube player, keyboard use, touch and
 * window blur all hand back the native cursor. Rendered as a manual popover
 * so it stays above modals (top layer). One rAF loop, running only while the
 * crumbs are still catching up.
 */
export function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const crumbs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const cursor = root.current;
    const headEl = head.current;
    const crumbEls = crumbs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (!cursor || !headEl || crumbEls.length !== CRUMBS) return;

    const capable = matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
    );
    const html = document.documentElement;
    const target: Point = { x: 0, y: 0 };
    const trail: Point[] = crumbEls.map(() => ({ x: 0, y: 0 }));
    let frame = 0;

    const toTopLayer = () => {
      try {
        if (cursor.matches(":popover-open")) cursor.hidePopover();
        cursor.showPopover();
      } catch {
        // Popover unsupported: the fixed z-index still covers the page.
      }
    };
    toTopLayer();

    const off = () => {
      html.classList.remove("has-custom-cursor");
      delete cursor.dataset.pressed;
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const tick = () => {
      let moving = false;
      trail.forEach((p, i) => {
        const lead = i === 0 ? target : trail[i - 1];
        const dx = lead.x - p.x;
        const dy = lead.y - p.y;
        if (Math.abs(dx) + Math.abs(dy) < 0.3) {
          Object.assign(p, lead);
        } else {
          p.x += dx * EASE;
          p.y += dy * EASE;
          moving = true;
        }
        place(crumbEls[i], p);
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    /** Pick the mode for the element under the pointer; false = use the native cursor. */
    const setMode = (el: EventTarget | null) => {
      if (
        !(el instanceof Element) ||
        el.closest(
          "input, textarea, select, iframe, [contenteditable]:not([contenteditable='false'])",
        )
      ) {
        off();
        return false;
      }
      let mode = "page";
      const link = el.closest(
        "a[href], button:not(:disabled), [role='button'], label[for], summary",
      );
      if (link)
        mode =
          link.matches("[href^='/donate']") ||
          link.closest("[data-cursor='donate']")
            ? "donate"
            : "link";
      if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
      return true;
    };

    let lastModal: Element | null = null;
    const onMove = (e: PointerEvent) => {
      if (!capable.matches || e.pointerType !== "mouse") return off();
      if (!setMode(e.target)) return;
      // A modal opened since the last move: re-enter the top layer above it.
      const modal = document.querySelector("[role='dialog']");
      if (modal !== lastModal) {
        lastModal = modal;
        if (modal) toTopLayer();
      }
      target.x = e.clientX;
      target.y = e.clientY;
      place(headEl, target);
      if (!html.classList.contains("has-custom-cursor")) {
        // Appearing: start the crumbs under the heart, not from the corner.
        trail.forEach((p, i) => {
          Object.assign(p, target);
          place(crumbEls[i], p);
        });
        html.classList.add("has-custom-cursor");
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    // Content scrolls under a still pointer: refresh the mode.
    const onScroll = () => {
      if (html.classList.contains("has-custom-cursor"))
        setMode(document.elementFromPoint(target.x, target.y));
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return off();
      cursor.dataset.pressed = "";
    };
    const onUp = () => {
      delete cursor.dataset.pressed;
    };
    const passive = { passive: true } as const;

    document.addEventListener("pointermove", onMove, passive);
    document.addEventListener("pointerdown", onDown, passive);
    document.addEventListener("pointerup", onUp, passive);
    document.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    html.addEventListener("pointerleave", off);
    document.addEventListener("keydown", off);
    window.addEventListener("blur", off);
    capable.addEventListener("change", off);
    return () => {
      off();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("scroll", onScroll, { capture: true });
      html.removeEventListener("pointerleave", off);
      document.removeEventListener("keydown", off);
      window.removeEventListener("blur", off);
      capable.removeEventListener("change", off);
    };
  }, []);

  return (
    <div ref={root} className="site-cursor" aria-hidden="true" popover="manual">
      {Array.from({ length: CRUMBS }, (_, i) => (
        <div
          key={i}
          ref={(el) => {
            crumbs.current[i] = el;
          }}
          className="cursor-crumb"
          style={{ "--crumb": i } as React.CSSProperties}
        />
      ))}
      <div ref={head} className="cursor-head">
        <span className="cursor-halo" />
        <svg viewBox="0 0 41 43" className="cursor-heart">
          <path fill="currentColor" d={HEART} />
        </svg>
      </div>
    </div>
  );
}
