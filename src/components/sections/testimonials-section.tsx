import { TestimonialCard } from "@/components/cards/testimonial-card";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Carousel } from "@/components/ui/carousel";
import type { ResolvedTestimonial } from "@/lib/content/stories";

type TestimonialsSectionProps = {
  testimonials: ResolvedTestimonial[];
  eyebrow?: string;
  heading: string;
  body?: string;
  tone?: "pine" | "mist" | "white";
};

/** Testimonials carousel. Renders nothing when there are none. */
export function TestimonialsSection({
  testimonials,
  eyebrow,
  heading,
  body,
  tone = "pine",
}: TestimonialsSectionProps) {
  if (!testimonials.length) return null;
  const dark = tone === "pine";
  return (
    <Section tone={tone}>
      <SectionHeading
        invert={dark}
        eyebrow={eyebrow}
        title={heading}
        intro={body}
      />
      <Carousel
        label={heading}
        invert={dark}
        slideClassName="basis-[88%] md:basis-1/2 lg:basis-1/3"
        showDots={testimonials.length > 1}
      >
        {testimonials.map((t) => (
          <TestimonialCard
            key={t.id}
            tone={dark ? "dark" : "light"}
            quote={t.quote}
            name={t.name}
            descriptor={t.descriptor}
            photo={t.photo}
          />
        ))}
      </Carousel>
    </Section>
  );
}
