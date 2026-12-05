import { siFacebook, siInstagram, siX, siYoutube } from "simple-icons";
import { cn } from "@/lib/utils";

type Platform = "facebook" | "instagram" | "x" | "youtube" | "linkedin";

const paths: Record<Exclude<Platform, "linkedin">, string> = {
  facebook: siFacebook.path,
  instagram: siInstagram.path,
  x: siX.path,
  youtube: siYoutube.path,
};

export const platformLabel: Record<Platform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  linkedin: "LinkedIn",
};

/** Brand glyphs (Simple Icons, CC0). LinkedIn isn't in Simple Icons, so it's drawn here. */
export function SocialIcon({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("size-4", className)}
    >
      {platform === "linkedin" ? (
        <>
          <rect x="1" y="1" width="22" height="22" rx="3" />
          <g fill="var(--li-fg, white)">
            <rect x="5" y="9.5" width="3.2" height="9" rx="0.4" />
            <circle cx="6.6" cy="6.4" r="1.9" />
            <path d="M10.4 9.5h3v1.4c.5-.9 1.6-1.7 3.2-1.7 2.6 0 3.4 1.6 3.4 4.2v5.1h-3.2v-4.6c0-1.2-.3-2.1-1.5-2.1-1.3 0-1.7.9-1.7 2.1v4.6h-3.2z" />
          </g>
        </>
      ) : (
        <path d={paths[platform]} />
      )}
    </svg>
  );
}
