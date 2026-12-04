import { cn } from "@/lib/utils";

/**
 * The original theme's section tagline: plain medium-weight text followed by
 * a short red rule ("Who We Serve ——"). Not uppercase, not an "eyebrow pill".
 */
export function Tagline({
  children,
  invert = false,
  className,
}: {
  children: React.ReactNode;
  invert?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-3 text-base font-medium",
        invert ? "text-white/80" : "text-muted",
        className,
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn("h-px w-12 origin-left", invert ? "bg-amber" : "bg-red")}
      />
    </p>
  );
}
