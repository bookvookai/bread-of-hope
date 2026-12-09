import { cn } from "@/lib/utils";

type Direction = "up" | "down" | "left" | "right" | "none";

type RevealProps = React.HTMLAttributes<HTMLElement> & {
  direction?: Direction;
  /** Seconds. */
  delay?: number;
  as?: "div" | "section" | "li" | "article" | "header" | "span" | "figure";
};

/**
 * Fades + slides content in once when it scrolls into view.
 *
 * Pure CSS + one shared IntersectionObserver (<RevealObserver> in the root
 * layout) — no per-element JS, observers or compositing layers. Styles live
 * in globals.css ([data-reveal]). Visible without JS (noscript rule) and
 * static for prefers-reduced-motion. Never wrap the LCP element in this.
 */
export function Reveal({
  direction = "up",
  delay = 0,
  as: Tag = "div",
  className,
  style,
  children,
  ...props
}: RevealProps) {
  return (
    <Tag
      data-reveal={direction}
      // RevealObserver may mark it (data-revealed) before hydration.
      suppressHydrationWarning
      className={cn(className)}
      style={
        delay
          ? ({
              ...style,
              "--reveal-delay": `${Math.round(delay * 1000)}ms`,
            } as React.CSSProperties)
          : style
      }
      {...props}
    >
      {children}
    </Tag>
  );
}
