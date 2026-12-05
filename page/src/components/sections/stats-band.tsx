import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Icon } from "@/components/ui/icon";
import { Stat } from "@/components/ui/stat";
import type { ImpactStat } from "@/content/schema";
import { cn } from "@/lib/utils";

type StatsBandProps = {
  stats: ImpactStat[];
  eyebrow?: string;
  heading?: string;
  body?: string;
  tone?: "pine" | "mist";
};

/** Animated impact figures (values come only from impactStats). */
export function StatsBand({
  stats,
  eyebrow,
  heading,
  body,
  tone = "pine",
}: StatsBandProps) {
  const dark = tone === "pine";
  return (
    <Section tone={tone}>
      {heading && (
        <SectionHeading
          invert={dark}
          eyebrow={eyebrow}
          title={heading}
          intro={body}
        />
      )}
      <dl
        className={cn(
          "grid grid-cols-2 gap-x-6 gap-y-12",
          // Avoid a lonely last row: 5 → one row of 5, 6 → two rows of 3, otherwise 4.
          stats.length === 5
            ? "lg:grid-cols-5"
            : stats.length === 6 || stats.length === 3
              ? "lg:grid-cols-3"
              : "lg:grid-cols-4",
        )}
      >
        {stats.map((s) => (
          <div
            key={s.key}
            className={cn(
              "border-l-2 pl-5",
              dark ? "border-white/15" : "border-mist-strong",
            )}
          >
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <Stat
                tone={dark ? "dark" : "light"}
                value={s.value}
                prefix={s.prefix}
                suffix={s.suffix}
                label={s.label}
                unconfirmed={s.unconfirmed}
                icon={
                  s.icon ? <Icon name={s.icon} className="size-6" /> : undefined
                }
              />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
