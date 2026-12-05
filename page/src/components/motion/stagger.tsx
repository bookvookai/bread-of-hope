import { cn } from "@/lib/utils";

type StaggerProps = React.HTMLAttributes<HTMLElement> & {
  /** Seconds between children. */
  stagger?: number;
  as?: "div" | "ul" | "ol" | "dl";
};

/**
 * Reveals its <StaggerItem> children one after another when scrolled into view.
 * CSS-only (see [data-stagger] in globals.css): each item's delay is its
 * index × `stagger`, set via a CSS variable on the container.
 */
export function Stagger({
  stagger = 0.08,
  as: Tag = "div",
  className,
  style,
  children,
  ...props
}: StaggerProps) {
  return (
    <Tag
      data-stagger=""
      className={cn(className)}
      style={
        {
          ...style,
          "--stagger-step": `${Math.round(stagger * 1000)}ms`,
        } as React.CSSProperties
      }
      {...props}
    >
      {children}
    </Tag>
  );
}

type StaggerItemProps = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "li" | "article";
};

export function StaggerItem({
  as: Tag = "div",
  className,
  children,
  ...props
}: StaggerItemProps) {
  return (
    <Tag
      data-reveal="up"
      // RevealObserver may mark it (data-revealed) before hydration.
      suppressHydrationWarning
      className={className}
      {...props}
    >
      {children}
    </Tag>
  );
}
