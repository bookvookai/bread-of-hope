import { connection } from "next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LiveCampaignCard } from "@/components/cards/live-campaign-card";
import { Tagline } from "@/components/layout/tagline";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { PostCard } from "@/components/cards/post-card";
import { ProgrammeCard } from "@/components/cards/programme-card";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { Marquee } from "@/components/motion/marquee";
import { PageTransition } from "@/components/motion/page-transition";
import { FocusAreas } from "@/components/sections/focus-areas";
import { HeroSlider } from "@/components/sections/hero-slider";
import { HopeGiver } from "@/components/sections/hope-giver";
import { HopefullPromo } from "@/components/sections/hopefull-promo";
import { Milestones } from "@/components/sections/milestones";
import { WhoWeServe } from "@/components/sections/who-we-serve";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import {
  getCampaign,
  getCampaignSchedule,
  getCampaigns,
  getCampaignTotals,
} from "@/lib/content/campaigns";
import { toDonateCampaign, turnstileSiteKey } from "@/lib/donations/form-props";
import { getPartners } from "@/lib/content/people";
import {
  getProgrammeCategories,
  getProgrammes,
} from "@/lib/content/programmes";
import { getFocusAreas, getImpactStats, getPage } from "@/lib/content/site";
import {
  getPostCategories,
  getPosts,
  getTestimonials,
} from "@/lib/content/stories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  return {
    title: { absolute: page.seo.title },
    description: page.seo.description,
    alternates: { canonical: "/" },
  };
}

/** The Hope Giver block with its campaign's live total (fresh after every gift). */
async function LiveHopeGiver(
  props: Omit<Parameters<typeof HopeGiver>[0], "stats">,
) {
  await connection(); // request-time: never baked into the prebuilt page
  const totals = await getCampaignTotals(props.campaign.slug);
  return (
    <HopeGiver
      {...props}
      stats={
        totals
          ? { raised: totals.raised, goal: props.campaign.goalAmount }
          : null
      }
    />
  );
}

export default async function HomePage() {
  const [
    page,
    stats,
    allStats,
    areas,
    activeCampaigns,
    partners,
    testimonials,
    programmes,
    categories,
    posts,
    postCategories,
  ] = await Promise.all([
    getPage("home"),
    getImpactStats("home"),
    getImpactStats(),
    getFocusAreas(),
    // Urgent causes: active campaigns only, so ended ones disappear on their own.
    getCampaigns({ status: "active" }),
    getPartners(),
    getTestimonials({ featuredOn: "home" }),
    getProgrammes(),
    getProgrammeCategories(),
    getPosts({ limit: 3 }),
    getPostCategories(),
  ]);

  // The donate block gives to the campaign picked in the Studio; it hides
  // itself if that campaign has ended (its form would be refused).
  const [givingCampaign, givingSchedule] = await Promise.all([
    getCampaign(page.giving.campaign),
    getCampaignSchedule(page.giving.campaign),
  ]);
  const giving =
    givingCampaign && givingSchedule && !givingSchedule.ended
      ? {
          content: page.giving,
          campaign: givingCampaign,
          maxAmount: toDonateCampaign(givingCampaign).maxAmount,
          turnstileSiteKey: turnstileSiteKey(),
        }
      : null;
  const years = allStats.find((s) => s.key === "yearsServing");
  const label = (slug: string) =>
    categories.find((c) => c.slug === slug)?.title ?? slug;
  const postLabel = (slug: string) =>
    postCategories.find((c) => c.slug === slug)?.title;
  // Stats band: like the original's stat row (campaigns, funds, children, volunteers);
  // "years of serving" is shown on the Who we serve badge instead.
  const order = ["campaigns", "fundsRaised", "childrenServed", "volunteers"];
  const rank = (key: string) =>
    order.includes(key) ? order.indexOf(key) : order.length;
  const bandStats = stats
    .filter((s) => s.key !== "yearsServing")
    .sort((a, b) => rank(a.key) - rank(b.key));

  return (
    <PageTransition>
      <main>
        <HeroSlider hero={page.hero} />

        <Milestones stats={bandStats} label={page.stats.eyebrow} />

        {/* What we do */}
        <Section>
          <SectionHeading
            eyebrow={page.whatWeDo.eyebrow}
            title={page.whatWeDo.heading}
            intro={page.whatWeDo.body}
            action={
              <Button href="/programs" variant="outline" size="sm" arrow>
                Our programs
              </Button>
            }
          />
          <FocusAreas areas={areas} />
        </Section>

        <WhoWeServe content={page.whoWeServe} years={years} />

        {giving && (
          <Suspense fallback={<HopeGiver {...giving} stats={null} />}>
            <LiveHopeGiver {...giving} />
          </Suspense>
        )}

        {/* Urgent causes (the original's "Start donating today" carousel) */}
        {activeCampaigns.length > 0 && (
          <Section aria-labelledby="urgent-title">
            <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
              <div>
                <Reveal>
                  <Tagline>{page.urgent.eyebrow}</Tagline>
                </Reveal>
                <Reveal delay={0.05}>
                  <h2
                    id="urgent-title"
                    className="mt-3 text-section font-extrabold tracking-tight text-pine"
                  >
                    {page.urgent.heading}
                  </h2>
                </Reveal>
              </div>
              <Button
                href="/give"
                variant="primary"
                size="md"
                arrow
                className="self-start md:self-auto"
              >
                View more
              </Button>
            </div>
            <Carousel
              label={page.urgent.heading}
              slideClassName="basis-[88%] sm:basis-1/2 lg:basis-1/3 pb-8 pt-2"
              gap="lg"
            >
              {activeCampaigns.map((c) => (
                <LiveCampaignCard key={c.slug} campaign={c} />
              ))}
            </Carousel>
          </Section>
        )}

        {/* Supporters */}
        {partners.length > 0 && (
          <Section space="sm">
            <p className="mb-8 text-center font-display text-eyebrow font-bold text-muted uppercase">
              {page.supporters.heading}
            </p>
            <Marquee
              label={page.supporters.heading}
              fade="white"
              duration={32}
              gap="1.5rem"
            >
              {partners.map((p) => (
                <div
                  key={p.slug}
                  className="w-48 overflow-hidden rounded-2xl border border-line"
                >
                  <MediaImage
                    media={p.logo}
                    placeholderLabel={p.name}
                    sizes="192px"
                  />
                </div>
              ))}
            </Marquee>
          </Section>
        )}

        <TestimonialsSection
          testimonials={testimonials}
          eyebrow={page.testimonials.eyebrow}
          heading={page.testimonials.heading}
          body={page.testimonials.body}
          cta={{ label: "View all feedbacks", href: "/impact" }}
        />

        <HopefullPromo content={page.hopefull} />

        {/* Programmes */}
        {programmes.length > 0 && (
          <Section aria-labelledby="programmes-title">
            <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
              <div>
                <Reveal>
                  <Tagline>{page.programmes.eyebrow}</Tagline>
                </Reveal>
                <Reveal delay={0.05}>
                  <h2
                    id="programmes-title"
                    className="mt-3 text-section font-extrabold tracking-tight text-pine"
                  >
                    {page.programmes.heading}
                  </h2>
                </Reveal>
              </div>
              <Button
                href="/programs"
                variant="primary"
                size="md"
                arrow
                className="self-start md:self-auto"
              >
                All programs
              </Button>
            </div>
            <Carousel
              label={page.programmes.heading}
              slideClassName="basis-[78%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4 pt-2 pb-8"
            >
              {programmes.map((p) => (
                <ProgrammeCard
                  key={p.slug}
                  programme={p}
                  categoryLabels={p.categories.map(label)}
                />
              ))}
            </Carousel>
          </Section>
        )}

        {/* Latest news */}
        {posts.length > 0 && (
          <Section tone="mist" aria-labelledby="news-title">
            <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
              <div>
                <Reveal>
                  <Tagline>{page.news.eyebrow}</Tagline>
                </Reveal>
                <Reveal delay={0.05}>
                  <h2
                    id="news-title"
                    className="mt-3 text-section font-extrabold tracking-tight text-pine"
                  >
                    {page.news.heading}
                  </h2>
                </Reveal>
              </div>
              <Button
                href="/news"
                variant="primary"
                size="md"
                arrow
                className="self-start md:self-auto"
              >
                View all news
              </Button>
            </div>
            <Stagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <StaggerItem key={p.slug}>
                  <PostCard
                    post={p}
                    categoryLabel={postLabel(p.categories[0] ?? "")}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        )}
      </main>
    </PageTransition>
  );
}
