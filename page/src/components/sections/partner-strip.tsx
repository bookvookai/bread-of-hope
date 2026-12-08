import { Container } from "@/components/layout/container";
import { MediaImage } from "@/components/media/media-image";
import { Marquee } from "@/components/motion/marquee";
import { mediaSources } from "@/content/media-sources";
import type { Partner } from "@/content/schema";
import { cn } from "@/lib/utils";

/**
 * The original's partner logo carousel: a calm row of faded, greyscale logos.
 * Built on: it glides continuously (pauses on hover/focus, stops for reduced
 * motion) and each logo comes back to full colour when pointed at; logos
 * with a website link out.
 *
 * `tone="red"` is the Programs page band: a heading over the logos on brand
 * red, as on the original; the logos sit on white tiles so they stay legible.
 */
export function PartnerStrip({
  partners,
  label,
  heading,
  tone = "white",
}: {
  partners: Partner[];
  label: string;
  /** Visible heading (red band). Without it, `label` names the region. */
  heading?: string;
  tone?: "white" | "red";
}) {
  const red = tone === "red";
  // Only partners whose logo we actually have (no placeholder tiles).
  const items = partners
    .filter((p) => mediaSources[p.logo.slot])
    .map((p) => {
      const logo = (
        <MediaImage
          media={{ ...p.logo, kind: "logo" }}
          placeholderLabel={p.name}
          fill
          sizes="13rem"
          imgClassName={
            red
              ? "transition-transform duration-500 ease-out-expo group-hover/logo:scale-105"
              : "opacity-45 grayscale transition-[opacity,filter] duration-500 group-hover/logo:opacity-100 group-hover/logo:grayscale-0"
          }
        />
      );
      return (
        <li
          key={p.slug}
          className={cn(
            "h-24 w-44 shrink-0 md:h-28 md:w-52",
            red &&
              "bg-white p-4 shadow-card transition-transform duration-300 hover:-translate-y-1",
          )}
        >
          {p.url ? (
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="group/logo relative block h-full"
              aria-label={`${p.name} (opens in a new tab)`}
            >
              {logo}
            </a>
          ) : (
            <div className="group/logo relative h-full" title={p.name}>
              {logo}
            </div>
          )}
        </li>
      );
    });

  return (
    <section
      aria-label={heading ? undefined : label}
      aria-labelledby={heading ? "partner-strip-title" : undefined}
      data-tone={red ? "red" : "white"}
      className={cn(
        red
          ? "relative isolate overflow-hidden bg-red-strong py-16 text-white md:py-24"
          : "bg-white pb-14 md:pb-20",
      )}
    >
      {red && (
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-24 -z-10 size-96 rounded-full border-[3rem] border-white/8"
        />
      )}
      {heading && (
        <Container>
          <h2
            id="partner-strip-title"
            className="mx-auto mb-10 max-w-3xl text-center text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-tight font-extrabold text-white md:mb-14"
          >
            {heading}
          </h2>
        </Container>
      )}
      {red ? (
        // Full bleed on red: logos glide in from the screen edges.
        <Marquee label={label} duration={44} gap="3.5rem">
          <ul className="flex items-center gap-14 py-2">{items}</ul>
        </Marquee>
      ) : (
        <Container>
          <Marquee label={label} duration={36} gap="3.5rem" fade="white">
            <ul className="flex items-center gap-14">{items}</ul>
          </Marquee>
        </Container>
      )}
    </section>
  );
}
