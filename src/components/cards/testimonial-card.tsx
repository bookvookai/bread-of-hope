import { Quote } from "lucide-react";
import type { MediaRef } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { cn, initials } from "@/lib/utils";

type TestimonialCardProps = {
  quote: string;
  name: string;
  descriptor?: string;
  photo?: MediaRef;
  tone?: "light" | "dark";
  className?: string;
};

export function TestimonialCard({
  quote,
  name,
  descriptor,
  photo,
  tone = "light",
  className,
}: TestimonialCardProps) {
  const dark = tone === "dark";
  return (
    <figure
      className={cn(
        "flex h-full flex-col gap-6 rounded-card p-7 sm:p-8",
        dark
          ? "bg-white/8 text-white ring-1 ring-white/12"
          : "bg-white text-body shadow-card",
        className,
      )}
    >
      <Quote
        aria-hidden="true"
        className={cn("size-9", dark ? "text-amber" : "text-red")}
        strokeWidth={1.5}
      />
      <blockquote
        className={cn(
          "flex-1 font-display text-lg leading-relaxed font-medium",
          dark ? "text-white" : "text-ink",
        )}
      >
        <p>“{quote}”</p>
      </blockquote>
      <figcaption className="flex items-center gap-4">
        <div className="size-12 shrink-0 overflow-hidden rounded-pill">
          {photo ? (
            <MediaImage
              media={{ ...photo, kind: "person", aspect: "1/1" }}
              placeholderLabel={initials(name)}
              sizes="48px"
            />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                "grid h-full w-full place-items-center font-display text-sm font-bold",
                dark ? "bg-amber text-ink" : "bg-teal-soft text-teal-deep",
              )}
            >
              {initials(name)}
            </span>
          )}
        </div>
        <div>
          <p
            className={cn(
              "font-display font-bold",
              dark ? "text-white" : "text-ink",
            )}
          >
            {name}
          </p>
          {descriptor && (
            <p className={cn("text-sm", dark ? "text-white/70" : "text-muted")}>
              {descriptor}
            </p>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
