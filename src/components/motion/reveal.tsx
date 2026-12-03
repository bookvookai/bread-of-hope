"use client";

import { m, type HTMLMotionProps } from "motion/react";
import { duration, ease, inViewOptions, revealOffset } from "@/lib/motion";

type Direction = "up" | "down" | "left" | "right" | "none";

const offset: Record<Direction, { x?: number; y?: number }> = {
  up: { y: revealOffset },
  down: { y: -revealOffset },
  left: { x: revealOffset },
  right: { x: -revealOffset },
  none: {},
};

type RevealProps = Omit<HTMLMotionProps<"div">, "initial" | "whileInView"> & {
  direction?: Direction;
  delay?: number;
  /** Render as a different element, e.g. "section" or "li". */
  as?: "div" | "section" | "li" | "article" | "header" | "span";
};

/**
 * Fades + slides content in once when it scrolls into view.
 * Never wrap the LCP element (hero heading/image) in this.
 * Without JavaScript, the <noscript> rule in the root layout keeps it visible.
 */
export function Reveal({
  direction = "up",
  delay = 0,
  as = "div",
  children,
  ...props
}: RevealProps) {
  const Tag = m[as] as typeof m.div;
  return (
    <Tag
      data-reveal=""
      initial={{ opacity: 0, ...offset[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={inViewOptions}
      transition={{ duration: duration.slow, ease: ease.outExpo, delay }}
      {...props}
    >
      {children}
    </Tag>
  );
}
