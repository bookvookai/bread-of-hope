import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** Small label above the title, e.g. "We are Hope Dealers". */
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "start" | "center";
  /** Heading level; visual size stays the same. */
  as?: "h1" | "h2" | "h3";
  /** Use on dark section tones. */
  invert?: boolean;
  /** Optional action (e.g. "View all" button) shown beside the title on wide screens. */
  action?: React.ReactNode;
  className?: string;
  id?: string;
};

/**
 * The "eyebrow + title" pattern used across the current site
 * ("We are Hope Dealers —— / What we do"), modernised.
 */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "start",
  as: Tag = "h2",
  invert = false,
  action,
  className,
  id,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-6 md:mb-14",
        action && !centered && "md:flex-row md:items-end md:justify-between",
        centered && "items-center text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex max-w-3xl flex-col gap-4",
          centered && "items-center",
        )}
      >
        {eyebrow && (
          <p
            className={cn(
              "inline-flex items-center gap-3 font-display text-eyebrow font-bold uppercase",
              invert ? "text-amber" : "text-teal-strong",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-0.5 w-8 rounded-pill",
                invert ? "bg-amber" : "bg-red",
              )}
            />
            {eyebrow}
          </p>
        )}
        <Tag
          id={id}
          className={cn("text-h2 font-extrabold", invert && "text-white")}
        >
          {title}
        </Tag>
        {intro && (
          <div
            className={cn(
              "text-lead",
              invert ? "text-white/80" : "text-muted",
              centered && "max-w-2xl",
            )}
          >
            {intro}
          </div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
