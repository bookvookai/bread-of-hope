import { MediaImage } from "@/components/media/media-image";
import { Carousel } from "@/components/ui/carousel";
import type { Person } from "@/content/schema";
import { cn, initials } from "@/lib/utils";

/**
 * Card colours, after the original "Hope Dealers" cards (gold, violet, teal),
 * plus red. Darker steps of the brand colours where white text sits on them,
 * and dark text on gold, so names and roles pass WCAG AA.
 */
const TONES = [
  { bg: "bg-[#f6a609]", name: "text-ink", role: "text-ink/75" },
  { bg: "bg-violet-strong", name: "text-white", role: "text-white" },
  { bg: "bg-teal-strong", name: "text-white", role: "text-white" },
  { bg: "bg-red-strong", name: "text-white", role: "text-white" },
] as const;

/**
 * The original About team cards: a block of colour with the name and role at
 * the top and the portrait set into it, flush to the right and bottom.
 *
 * Like the original, a carousel showing four at a time, auto-advancing (paused on hover). Built on: it can
 * be swiped, dragged or driven with arrows, dots and the keyboard; it loops;
 * and on hover the portrait rises and zooms while a rule draws under the name.
 */
export function TeamCards({ people }: { people: Person[] }) {
  return (
    <Carousel
      label="Team members"
      loop
      autoplay={4}
      gap="md"
      slideClassName="basis-[72%] sm:basis-[42%] md:basis-1/3 lg:basis-1/4"
    >
      {people.map((p, i) => {
        const tone = TONES[i % TONES.length];
        const role = p.roles.find((r) => r.current) ?? p.roles[0];
        return (
          <article
            key={p.slug}
            className={cn(
              "group/person flex h-full flex-col overflow-hidden pt-7 pl-7",
              tone.bg,
            )}
          >
            <div className="pr-5 pb-5">
              <h3
                className={cn(
                  "font-display text-lg leading-tight font-extrabold",
                  tone.name,
                )}
              >
                {p.name}
              </h3>
              <span
                aria-hidden="true"
                className="mt-2 block h-0.5 w-6 bg-current opacity-60 transition-[width] duration-500 ease-spring group-hover/person:w-14"
              />
              {role && (
                <p className={cn("mt-2 text-sm font-medium", tone.role)}>
                  {role.title}
                </p>
              )}
            </div>
            <div className="mt-auto overflow-hidden">
              <MediaImage
                media={{ ...p.photo, kind: "person", aspect: "4/5" }}
                placeholderLabel={initials(p.name)}
                sizes="(min-width: 1024px) 16rem, (min-width: 768px) 30vw, (min-width: 640px) 40vw, 70vw"
                imgClassName="transition-[scale,translate] duration-700 ease-out-expo group-hover/person:scale-105 group-hover/person:-translate-y-1"
              />
            </div>
          </article>
        );
      })}
    </Carousel>
  );
}
