import { cn } from "@/lib/utils";

/** Font Awesome-style solid check circle in gold, as on the original lists. */
export function CheckCircle({
  className,
  tick = "white",
}: {
  className?: string;
  /** Colour of the tick. */
  tick?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn("mt-0.5 size-5 shrink-0 text-amber", className)}
    >
      <circle cx="10" cy="10" r="10" fill="currentColor" />
      <path
        d="m5.8 10.3 2.8 2.8 5.6-5.8"
        fill="none"
        stroke={tick}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
