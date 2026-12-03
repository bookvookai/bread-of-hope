"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

/**
 * Loads only Motion's DOM animation features (~15kb) and honours the OS
 * "reduce motion" setting for every animation in the tree.
 * `strict` makes accidental use of the full `motion.*` components an error;
 * use `m.*` instead.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
