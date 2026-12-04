"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";

/**
 * One IntersectionObserver for the whole page: marks [data-reveal] elements
 * as revealed when they enter the viewport (CSS does the animation).
 * Re-scans after client navigations and when new nodes are added.
 */
function Observer() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          // Stagger: delay = index among siblings × the container's step.
          const parent = el.parentElement;
          if (parent?.hasAttribute("data-stagger")) {
            const index = Array.prototype.indexOf.call(parent.children, el);
            el.style.setProperty(
              "--reveal-delay",
              `calc(${Math.min(index, 12)} * var(--stagger-step, 80ms))`,
            );
          }
          el.setAttribute("data-revealed", "");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    const scan = (root: ParentNode) =>
      root
        .querySelectorAll?.("[data-reveal]:not([data-revealed])")
        .forEach((el) => io.observe(el));
    scan(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches("[data-reveal]:not([data-revealed])")) io.observe(n);
          scan(n);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}

export function RevealObserver() {
  return (
    <Suspense fallback={null}>
      <Observer />
    </Suspense>
  );
}
