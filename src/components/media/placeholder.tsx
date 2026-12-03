import { Building2, ImageIcon, Play, User } from "lucide-react";
import type { MediaRefResolved } from "@/content/schema";
import { cn, hash } from "@/lib/utils";

/**
 * Branded stand-in for an image that hasn't been supplied yet.
 * Same box as the real image (the parent sets the aspect ratio), exposes the
 * alt text to assistive tech, and in development shows the slot id + the
 * minimum size we need, so it's obvious what to ask the client for.
 */
const tones = [
  "from-pine to-teal-deep text-white/70",
  "from-teal-strong to-pine text-white/70",
  "from-amber-soft to-mist-strong text-teal-deep/60",
  "from-mist to-mist-strong text-teal-strong/60",
  "from-red-soft to-amber-soft text-red-deep/50",
] as const;

const icons = {
  photo: ImageIcon,
  person: User,
  logo: Building2,
  "video-poster": Play,
} as const;

type PlaceholderProps = {
  media: Pick<
    MediaRefResolved,
    "slot" | "alt" | "aspect" | "kind" | "minWidth"
  >;
  /** Text instead of an icon: initials for people, a wordmark for logos. */
  label?: string;
  className?: string;
};

export function Placeholder({ media, label, className }: PlaceholderProps) {
  // Decorative images (empty alt, e.g. hero backgrounds) get a quiet dark tone and no icon.
  const decorative = !media.alt;
  const tone = decorative ? tones[0] : tones[hash(media.slot) % tones.length];
  const Icon = icons[media.kind];
  const showDevLabel = process.env.NODE_ENV === "development";

  return (
    <div
      role={media.alt ? "img" : undefined}
      aria-label={media.alt || undefined}
      aria-hidden={media.alt ? undefined : true}
      data-placeholder={media.slot}
      className={cn(
        "relative isolate flex h-full w-full items-center justify-center overflow-hidden bg-linear-135",
        tone,
        className,
      )}
    >
      {/* Soft dot texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:18px_18px] opacity-25"
      />
      {decorative ? null : label ? (
        <span
          className={cn(
            "font-display font-bold tracking-tight",
            media.kind === "person"
              ? "text-[clamp(1.5rem,22cqi,4rem)]"
              : "px-4 text-center text-lg leading-tight",
          )}
        >
          {label}
        </span>
      ) : (
        <Icon
          aria-hidden="true"
          className="size-[min(22%,3rem)] min-h-5 min-w-5"
          strokeWidth={1.5}
        />
      )}
      {showDevLabel && (
        <span className="pointer-events-none absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-ink/70 px-1.5 py-0.5 font-mono text-[10px] leading-tight text-white">
          {media.slot} · {media.aspect} · ≥{media.minWidth}px
        </span>
      )}
    </div>
  );
}
