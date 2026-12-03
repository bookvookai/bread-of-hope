"use client";

import { m, type HTMLMotionProps, type Variants } from "motion/react";
import { duration, ease, inViewOptions, revealOffset } from "@/lib/motion";

const container: Variants = {
  hidden: {},
  visible: (stagger: number) => ({ transition: { staggerChildren: stagger } }),
};

const item: Variants = {
  hidden: { opacity: 0, y: revealOffset },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: ease.outExpo },
  },
};

type StaggerProps = Omit<
  HTMLMotionProps<"div">,
  "variants" | "initial" | "whileInView"
> & {
  /** Seconds between children. */
  stagger?: number;
  as?: "div" | "ul" | "ol";
};

/** Reveals its <StaggerItem> children one after another when scrolled into view. */
export function Stagger({
  stagger = 0.08,
  as = "div",
  children,
  ...props
}: StaggerProps) {
  const Tag = m[as] as typeof m.div;
  return (
    <Tag
      variants={container}
      custom={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOptions}
      {...props}
    >
      {children}
    </Tag>
  );
}

type StaggerItemProps = Omit<HTMLMotionProps<"div">, "variants"> & {
  as?: "div" | "li" | "article";
};

export function StaggerItem({
  as = "div",
  children,
  ...props
}: StaggerItemProps) {
  const Tag = m[as] as typeof m.div;
  return (
    <Tag data-reveal="" variants={item} {...props}>
      {children}
    </Tag>
  );
}
