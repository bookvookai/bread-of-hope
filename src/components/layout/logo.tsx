import Image from "next/image";
import Link from "next/link";
import { mediaSources } from "@/content/media-sources";
import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "light" | "dark";
  className?: string;
  /** Visible name next to the mark (used until the real logo file arrives). */
  name?: string;
};

/**
 * Site logo: the real Bread of Hope logo from media-sources (imported from
 * the old site). Falls back to a typographic wordmark if no file exists.
 */
export function Logo({
  variant = "light",
  className,
  name = "Bread of Hope",
}: LogoProps) {
  const dark = variant === "dark";
  const darkSource = mediaSources["site.logo.dark"];
  const lightSource = mediaSources["site.logo.light"];
  // The old site only has a light-mode logo. On dark backgrounds, use the
  // dark version if one is supplied, else show the light logo on a white badge.
  const source = dark ? (darkSource ?? lightSource) : lightSource;
  const onBadge = dark && !darkSource && !!lightSource;

  return (
    <Link
      href="/"
      aria-label={`${name}, home`}
      className={cn("inline-flex shrink-0 items-center gap-2.5", className)}
    >
      {source ? (
        <span className={cn(onBadge && "rounded-2xl bg-white px-3 py-2")}>
          <Image
            src={source.src}
            alt=""
            width={source.width}
            height={source.height}
            sizes="160px"
            className={cn("w-auto", onBadge ? "h-12" : "h-14 md:h-16")}
            preload={!dark}
          />
        </span>
      ) : (
        <>
          <svg
            viewBox="0 0 40 40"
            aria-hidden="true"
            className="size-10 shrink-0 md:size-11"
          >
            <circle
              cx="20"
              cy="20"
              r="20"
              className={dark ? "fill-white" : "fill-red"}
            />
            <path
              d="M20 29.5s-9-5.6-9-12.1A5.1 5.1 0 0 1 20 14a5.1 5.1 0 0 1 9 3.4c0 6.5-9 12.1-9 12.1Z"
              className={dark ? "fill-red" : "fill-white"}
            />
            <path
              d="M15.5 17.6c1.4-1.3 3-1.9 4.5-1.9s3.1.6 4.5 1.9"
              className={cn(
                "fill-none stroke-[1.6]",
                dark ? "stroke-white" : "stroke-red",
              )}
              strokeLinecap="round"
            />
          </svg>
          <span
            className={cn(
              "font-display text-lg leading-none font-extrabold tracking-tight md:text-xl",
              dark ? "text-white" : "text-ink",
            )}
          >
            Bread{" "}
            <span className={dark ? "text-amber" : "text-red-strong"}>of</span>{" "}
            Hope
          </span>
        </>
      )}
    </Link>
  );
}
