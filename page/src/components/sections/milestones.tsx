import { ThemeIcon, type ThemeIconName } from "@/components/icons/theme-icons";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { CountUp } from "@/components/motion/count-up";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Icon } from "@/components/ui/icon";
import type { ImpactStat } from "@/content/schema";
import { cn } from "@/lib/utils";

/** The original counter icons, per stat. */
const ICONS: Partial<Record<string, ThemeIconName>> = {
  campaigns: "fruit",
  fundsRaised: "mission",
  childrenServed: "crowdfunding",
  volunteers: "thumbsUp",
  mealsServed: "fruit",
  hopeTourChildren: "solidarity",
};

/** The original counters' badge colours, in order (orange, gold, teal, violet). */
const BADGES = ["#df5311", "#fdbe44", "#138999", "#8139e7"] as const;

type MilestonesProps = {
  stats: ImpactStat[];
  /** Screen-reader heading for the section (the original has no visible one). */
  label?: string;
  /** Optional visible heading, centred above the counters (Impact page). */
  eyebrow?: string;
  heading?: string;
  intro?: string;
  tone?: "white" | "mist";
  className?: string;
};

/**
 * The original home counters ("milestone" blocks): a row of big colour
 * circles with the theme's line icons, a large number and a label, on white.
 *
 * Built on, not replaced:
 * - Same colours and the original icons (as inline SVG, no icon font).
 * - Numbers formatted ($126,700, 18,356) and counting up when scrolled to.
 * - Each badge has a dashed orbit ring in its colour; on hover the badge
 *   lifts with a coloured glow, the ring turns and the icon gives a nod.
 * - Badges pop in one after another; all motion respects reduced motion.
 */
export function Milestones({
  stats,
  label = "Our impact in numbers",
  eyebrow,
  heading,
  intro,
  tone = "white",
  className,
}: MilestonesProps) {
  return (
    <section
      aria-label={heading ? undefined : label}
      className={cn(
        "py-16 md:py-24",
        tone === "mist" ? "bg-mist" : "bg-white",
        className,
      )}
    >
      <Container>
        {heading && (
          <SectionHeading
            align="center"
            eyebrow={eyebrow}
            title={heading}
            intro={intro}
          />
        )}
        <Stagger
          as="div"
          stagger={0.12}
          className={cn(
            "grid grid-cols-2 gap-x-6 gap-y-14",
            stats.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
          )}
        >
          {stats.map((s, i) => {
            const color = BADGES[i % BADGES.length];
            const themeIcon = ICONS[s.key];
            return (
              <StaggerItem
                key={s.key}
                className="group/milestone flex flex-col items-center text-center"
              >
                <div
                  className="relative mb-6 grid size-28 place-items-center md:size-36"
                  style={{ "--badge": color } as React.CSSProperties}
                >
                  {/* Orbit ring */}
                  <span
                    aria-hidden="true"
                    className="absolute -inset-2.5 rounded-pill border-2 border-dashed border-(--badge) opacity-35 transition-opacity duration-500 group-hover/milestone:opacity-70 motion-safe:group-hover/milestone:animate-[orbit_14s_linear_infinite]"
                  />
                  {/* Badge */}
                  <span className="relative grid size-full place-items-center rounded-pill bg-(--badge) text-white shadow-[0_14px_32px_-14px_var(--badge)] transition-[translate,box-shadow] duration-500 ease-spring group-hover/milestone:-translate-y-1.5 group-hover/milestone:shadow-[0_22px_40px_-14px_var(--badge)]">
                    {themeIcon ? (
                      <ThemeIcon
                        name={themeIcon}
                        className="size-14 transition-transform duration-500 ease-spring group-hover/milestone:scale-110 group-hover/milestone:-rotate-8 md:size-16"
                      />
                    ) : s.icon ? (
                      <Icon
                        name={s.icon}
                        className="size-12 stroke-[1.25] md:size-14"
                      />
                    ) : null}
                  </span>
                </div>
                <p className="font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] leading-none font-extrabold tracking-tight text-pine tabular-nums">
                  <CountUp
                    value={s.value}
                    prefix={s.prefix}
                    suffix={s.suffix}
                  />
                </p>
                <p className="mt-3 text-base text-muted md:text-lg">
                  {s.label}
                </p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}
