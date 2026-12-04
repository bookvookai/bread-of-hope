import { TestimonialCard } from "@/components/cards/testimonial-card";
import { Container } from "@/components/layout/container";
import { Tagline } from "@/components/layout/tagline";
import { Reveal } from "@/components/motion/reveal";
import { TestimonialSlider } from "@/components/sections/testimonial-slider";
import { Button } from "@/components/ui/button";
import type { ResolvedTestimonial } from "@/lib/content/stories";

type TestimonialsSectionProps = {
  testimonials: ResolvedTestimonial[];
  eyebrow?: string;
  heading: string;
  body?: string;
  /** "View all feedbacks" on the original home page. */
  cta?: { label: string; href: string };
  id?: string;
};

/**
 * The original "What are they saying about us?" band: teal, the heading on
 * the left (tagline, title, line of copy, dark button) and one quote card at
 * a time on the right. Renders nothing when there are no testimonials.
 *
 * The original laid its teal at 85% over white, which white body text can't
 * be read on; this uses the deeper brand teal so the copy passes AA.
 */
export function TestimonialsSection({
  testimonials,
  eyebrow,
  heading,
  body,
  cta,
  id = "testimonials",
}: TestimonialsSectionProps) {
  if (!testimonials.length) return null;
  const titleId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      data-tone="pine"
      className="overflow-hidden bg-teal-strong pt-16 pb-10 text-white md:pt-24 md:pb-16"
    >
      <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:pt-4">
          {eyebrow && (
            <Reveal>
              <Tagline invert className="text-white/90">
                {eyebrow}
              </Tagline>
            </Reveal>
          )}
          <Reveal delay={0.05}>
            <h2
              id={titleId}
              className="mt-3 text-section font-extrabold tracking-tight text-white"
            >
              {heading}
            </h2>
          </Reveal>
          {body && (
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-md text-white/90">{body}</p>
            </Reveal>
          )}
          {cta && (
            <Reveal delay={0.15}>
              <Button href={cta.href} variant="dark" size="lg" className="mt-9">
                {cta.label}
              </Button>
            </Reveal>
          )}
        </div>

        <Reveal delay={0.1}>
          <TestimonialSlider label="Testimonials">
            {testimonials.map((t) => (
              <TestimonialCard
                key={t.id}
                quote={t.quote}
                name={t.name}
                descriptor={t.descriptor}
                photo={t.photo}
              />
            ))}
          </TestimonialSlider>
        </Reveal>
      </Container>
    </section>
  );
}
