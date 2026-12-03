import { Section, type SectionTone } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import type { Pages } from "@/content/schema";

type Cta = Pages["gallery"]["cta"];

/** Closing call-to-action band used at the bottom of most pages. */
export function CtaBand({
  cta,
  tone = "red",
}: {
  cta: Cta;
  tone?: Extract<SectionTone, "red" | "pine" | "violet">;
}) {
  const primaryVariant = tone === "red" ? "light" : "donate";
  return (
    <Section tone={tone} space="md" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 -z-10 size-96 rounded-full border-[3rem] border-white/10"
      />
      <div
        aria-hidden="true"
        className="absolute -right-16 -bottom-40 -z-10 size-[28rem] rounded-full bg-white/5"
      />
      <Reveal className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-4">
          {cta.eyebrow && (
            <p className="font-display text-eyebrow font-bold text-amber uppercase">
              {cta.eyebrow}
            </p>
          )}
          <h2 className="text-h2 font-extrabold">{cta.heading}</h2>
          {cta.body && <p className="text-lead text-white">{cta.body}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            href={cta.primary.href}
            variant={primaryVariant}
            size="lg"
            arrow
          >
            {cta.primary.label}
          </Button>
          {cta.secondary && (
            <Button href={cta.secondary.href} variant="outline-light" size="lg">
              {cta.secondary.label}
            </Button>
          )}
        </div>
      </Reveal>
    </Section>
  );
}
