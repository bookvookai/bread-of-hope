import { Eye, Target } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { StatsBand } from "@/components/sections/stats-band";
import { TeamGrid } from "@/components/sections/team-grid";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { VideoModal } from "@/components/ui/video-modal";
import { getPeople } from "@/lib/content/people";
import { getImpactStats, getPage } from "@/lib/content/site";
import { getTestimonials } from "@/lib/content/stories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const [page, stats, people, testimonials] = await Promise.all([
    getPage("about"),
    getImpactStats("about"),
    getPeople(),
    getTestimonials({ featuredOn: "about" }),
  ]);

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]}
          actions={
            <>
              <Button href="/donate" variant="donate">
                Give hope
              </Button>
              <Button href="#team" variant="outline-light">
                Meet the team
              </Button>
            </>
          }
        />

        {/* Mission, vision, story */}
        <Section>
          <SectionHeading
            eyebrow={page.intro.eyebrow}
            title={page.intro.heading}
          />
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                icon: Target,
                title: "Our mission",
                text: page.mission,
                tone: "bg-red-strong text-white",
              },
              {
                icon: Eye,
                title: "Our vision",
                text: page.vision,
                tone: "bg-pine text-white",
              },
            ].map(({ icon: CardIcon, title, text, tone }, i) => (
              <Reveal
                key={title}
                delay={i * 0.1}
                className={`flex flex-col gap-5 rounded-card p-8 sm:p-10 ${tone}`}
              >
                <CardIcon
                  aria-hidden="true"
                  className="size-9 text-amber"
                  strokeWidth={1.75}
                />
                <h3 className="font-display text-2xl font-extrabold text-white">
                  {title}
                </h3>
                <p className="text-lead text-white">{text}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-16 grid gap-10 lg:grid-cols-2 lg:items-center">
            <Reveal direction="right">
              <MediaImage
                media={page.storyImage}
                className="rounded-card"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </Reveal>
            <Reveal className="flex flex-col gap-5">
              <h3 className="text-h3 font-extrabold">Our story</h3>
              <p className="text-lead text-muted">{page.story}</p>
            </Reveal>
          </div>
        </Section>

        {/* Video */}
        <Section tone="mist">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <VideoModal
              youtubeId={page.video.youtubeId}
              title={page.video.title}
              poster={page.video.poster}
              label="Watch our story"
            />
            <div className="flex flex-col items-start gap-5">
              <SectionHeading
                eyebrow={page.stats.eyebrow}
                title={page.stats.heading}
                intro={page.stats.body}
                className="mb-2 md:mb-2"
              />
              <Button href="/donate" variant="donate" size="lg">
                Donate
              </Button>
            </div>
          </div>
        </Section>

        <StatsBand stats={stats} />

        {/* Core values */}
        <Section>
          <SectionHeading
            eyebrow={page.values.eyebrow}
            title={page.values.heading}
            align="center"
          />
          <Stagger
            as="ul"
            stagger={0.04}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {page.values.items.map((v) => (
              <StaggerItem
                as="li"
                key={v.title}
                className="flex items-center gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-transparent hover:bg-mist sm:p-5"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-soft text-red-strong">
                  <Icon name={v.icon} className="size-5" />
                </span>
                <span className="font-display font-bold text-ink">
                  {v.title}
                </span>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>

        {/* Team (the "Team" menu item links here) */}
        <Section tone="mist" id="team" className="scroll-mt-24">
          <SectionHeading
            eyebrow={page.team.eyebrow}
            title={page.team.heading}
            intro={page.team.body}
          />
          <TeamGrid people={people} />
        </Section>

        <TestimonialsSection
          testimonials={testimonials}
          eyebrow={page.testimonials.eyebrow}
          heading={page.testimonials.heading}
          body={page.testimonials.body}
        />

        <CtaBand cta={page.cta} />
      </main>
    </PageTransition>
  );
}
