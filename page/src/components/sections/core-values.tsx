import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Icon } from "@/components/ui/icon";
import type { Pages } from "@/content/schema";

/**
 * The original "OUR CORE VALUES" band: dark teal, an upper-case centred
 * title and three columns of teal value bars.
 *
 * Built on: each bar carries a small gold icon for its value; on hover the
 * bar lights up to the brighter teal and the icon gives a nudge. Bars
 * cascade in row by row.
 */
export function CoreValues({ values }: { values: Pages["about"]["values"] }) {
  return (
    <section
      aria-labelledby="core-values-title"
      className="bg-pine py-16 text-white md:py-20"
    >
      <Container>
        <Reveal>
          <h2
            id="core-values-title"
            className="text-center font-display text-[clamp(1.625rem,1.3rem+1vw,2.125rem)] font-extrabold tracking-tight text-white uppercase"
          >
            {values.heading}
          </h2>
        </Reveal>
        <Stagger
          as="ul"
          stagger={0.035}
          className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-4 lg:grid-cols-3"
        >
          {values.items.map((v) => (
            <StaggerItem
              as="li"
              key={v.title}
              className="group/value flex items-center justify-center gap-3 bg-teal-deep px-5 py-3 text-center font-display font-bold transition-colors duration-300 hover:bg-teal-strong"
            >
              <Icon
                name={v.icon}
                className="size-4.5 shrink-0 text-amber transition-transform duration-500 ease-spring group-hover/value:scale-125 group-hover/value:-rotate-12"
              />
              {v.title}
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
