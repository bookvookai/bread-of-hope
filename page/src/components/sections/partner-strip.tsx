import { Container } from "@/components/layout/container";
import { MediaImage } from "@/components/media/media-image";
import { Marquee } from "@/components/motion/marquee";
import type { Partner } from "@/content/schema";

/**
 * The original's partner logo carousel: a calm row of faded, greyscale logos.
 * Built on: it glides continuously (pauses on hover/focus, stops for reduced
 * motion) and each logo comes back to full colour when pointed at; logos
 * with a website link out.
 */
export function PartnerStrip({
  partners,
  label,
}: {
  partners: Partner[];
  label: string;
}) {
  const items = partners.map((p) => {
    const logo = (
      <MediaImage
        media={{ ...p.logo, kind: "logo" }}
        placeholderLabel={p.name}
        fill
        sizes="13rem"
        imgClassName="opacity-45 grayscale transition-[opacity,filter] duration-500 group-hover/logo:opacity-100 group-hover/logo:grayscale-0"
      />
    );
    return (
      <li key={p.slug} className="h-24 w-44 shrink-0 md:h-28 md:w-52">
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
    <section aria-label={label} className="bg-white pb-14 md:pb-20">
      <Container>
        <Marquee label={label} duration={36} gap="3.5rem" fade="white">
          <ul className="flex items-center gap-14">{items}</ul>
        </Marquee>
      </Container>
    </section>
  );
}
