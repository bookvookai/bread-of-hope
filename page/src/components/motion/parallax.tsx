"use client";

import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type ParallaxProps = {
  children: React.ReactNode;
  /** Max travel in px across the scroll range. Keep it subtle (≤ 60). */
  distance?: number;
  className?: string;
};

/** Subtle vertical parallax for decorative imagery. Disabled for reduced motion. Loads Motion locally. */
export function Parallax({
  children,
  distance = 40,
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} className={cn("overflow-hidden", className)}>
        <m.div style={{ y: reduce ? 0 : y }} className="h-full w-full">
          {children}
        </m.div>
      </div>
    </LazyMotion>
  );
}
