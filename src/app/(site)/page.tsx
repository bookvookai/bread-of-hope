import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { CampaignCard } from "@/components/cards/campaign-card";
import { PostCard } from "@/components/cards/post-card";
import { ProgrammeCard } from "@/components/cards/programme-card";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { Marquee } from "@/components/motion/marquee";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { FocusAreas } from "@/components/sections/focus-areas";
import { HeroSlider } from "@/components/sections/hero-slider";
import { QuickDonate } from "@/components/sections/quick-donate";
import { StatsBand } from "@/components/sections/stats-band";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Icon } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { VideoModal } from "@/components/ui/video-modal";
import {
  getCampaign,
  getCampaigns,
  getCampaignStats,
} from "@/lib/content/campaigns";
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
import { formatCurrency, formatNumber } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  return {
    title: { absolute: page.seo.title },
    description: page.seo.description,
    alternates: { canonical: "/" },
  };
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

  const givingCampaign = await getCampaign(page.giving.campaign);
  const [givingStats, ...campaignStats] = await Promise.all([
    givingCampaign ? getCampaignStats(givingCampaign.slug) : null,
    ...activeCampaigns.map((c) => getCampaignStats(c.slug)),
  ]);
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

        <StatsBand
          stats={bandStats}
          tone="mist"
          eyebrow={page.stats.eyebrow}
          heading={page.stats.heading}
        />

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

        {/* Who we serve */}
        <Section tone="mist">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal direction="right" className="relative">
              <MediaImage
                media={page.whoWeServe.image}
                className="rounded-card"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
              {years && (
                <div className="absolute -right-2 -bottom-6 flex flex-col items-center rounded-card bg-red-strong px-7 py-5 text-center text-white shadow-lift sm:right-6">
                  <span className="font-display text-4xl font-extrabold">
                    {formatNumber(years.value)}
                    {years.suffix}
                  </span>
                  <span className="text-sm font-semibold">{years.label}</span>
                </div>
              )}
            </Reveal>
            <div className="flex flex-col gap-8">
              <SectionHeading
                eyebrow={page.whoWeServe.eyebrow}
                title={page.whoWeServe.heading}
                intro={page.whoWeServe.body}
                className="mb-0 md:mb-0"
              />
              <ul className="flex flex-col gap-4">
                {page.whoWeServe.items.map((item) => (
                  <li
                    key={item.title}
                    className="flex gap-4 rounded-card bg-white p-5 shadow-card"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-soft text-teal-deep">
                      <Icon name={item.icon} className="size-6" />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-extrabold text-ink">
                        {item.title}
                      </span>
                      <span className="text-muted">{item.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div>
                <Button href={page.whoWeServe.cta.href} variant="dark" arrow>
                  {page.whoWeServe.cta.label}
                </Button>
              </div>
            </div>
          </div>
        </Section>

        {/* Become a Hope Giver: quick donate */}
        {givingCampaign && (
          <Section id="give">
            <div
              className="grid overflow-hidden rounded-card bg-pine text-white lg:grid-cols-[1fr_1.1fr]"
              data-tone="pine"
            >
              <div className="relative hidden lg:block">
                <MediaImage media={page.giving.image} fill sizes="45vw" />
                <span className="absolute inset-0 bg-linear-to-r from-transparent to-pine/40" />
              </div>
              <div className="flex flex-col gap-8 p-7 sm:p-10 lg:p-14">
                <div className="flex flex-col gap-4">
                  <p className="font-display text-eyebrow font-bold text-amber uppercase">
                    {page.giving.eyebrow}
                  </p>
                  <h2 className="text-h2 font-extrabold text-white">
                    {page.giving.heading}
                  </h2>
                  <p className="text-lead text-white/85">{page.giving.body}</p>
                </div>
                {givingCampaign.showProgress && givingStats && (
                  <div className="flex flex-col gap-2">
                    <ProgressBar
                      value={givingStats.raised}
                      max={givingStats.goal}
                      tone="amber"
                      label={`${givingCampaign.title}: amount raised`}
                      valueText={`${formatCurrency(givingStats.raised)} raised of ${formatCurrency(givingStats.goal)} goal`}
                    />
                    <p className="flex justify-between text-sm text-white/85">
                      <span>
                        <span className="font-display font-bold text-white">
                          {formatCurrency(givingStats.raised)}
                        </span>{" "}
                        raised
                      </span>
                      <span>Goal {formatCurrency(givingStats.goal)}</span>
                    </p>
                  </div>
                )}
                <div className="rounded-card bg-white p-5 text-body sm:p-7">
                  <QuickDonate
                    campaignSlug={givingCampaign.slug}
                    campaignTitle={givingCampaign.title}
                    amounts={givingCampaign.suggestedAmounts}
                    minAmount={givingCampaign.minAmount}
                    allowRecurring={givingCampaign.allowRecurring}
                  />
                </div>
              </div>
            </div>
          </Section>
        )}

        {/* Urgent causes */}
        {activeCampaigns.length > 0 && (
          <Section tone="mist">
            <SectionHeading
              eyebrow={page.urgent.eyebrow}
              title={page.urgent.heading}
              intro={page.urgent.body}
              action={
                <Button href="/give" variant="outline" size="sm" arrow>
                  All causes
                </Button>
              }
            />
            <Carousel
              label={page.urgent.heading}
              slideClassName="basis-[88%] sm:basis-1/2 lg:basis-1/3"
            >
              {activeCampaigns.map((c, i) => (
                <CampaignCard
                  key={c.slug}
                  campaign={c}
                  raised={campaignStats[i]?.raised ?? 0}
                />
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
        />

        {/* HopeFull promo */}
        <Section tone="violet" className="overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-white/10"
          />
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="flex flex-col gap-6">
              <p className="font-display text-eyebrow font-bold text-sun uppercase">
                {page.hopefull.eyebrow}
              </p>
              <h2 className="text-h2 font-extrabold">
                {page.hopefull.heading}
              </h2>
              <p className="text-lead text-white">{page.hopefull.body}</p>
              <ul className="flex flex-col gap-3">
                {page.hopefull.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 font-semibold text-white"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-5 shrink-0 text-amber"
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <div>
                <Button
                  href={page.hopefull.cta.href}
                  variant="light"
                  size="lg"
                  arrow
                >
                  {page.hopefull.cta.label}
                </Button>
              </div>
            </div>
            <VideoModal
              youtubeId={page.hopefull.video.youtubeId}
              title={page.hopefull.video.title}
              poster={page.hopefull.video.poster}
              label="Watch the HopeFull story"
            />
          </div>
        </Section>

        {/* Programmes */}
        {programmes.length > 0 && (
          <Section>
            <SectionHeading
              eyebrow={page.programmes.eyebrow}
              title={page.programmes.heading}
              action={
                <Button href="/programs" variant="outline" size="sm" arrow>
                  All programs
                </Button>
              }
            />
            <Carousel
              label={page.programmes.heading}
              slideClassName="basis-[85%] sm:basis-1/2 lg:basis-1/3"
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
          <Section tone="mist">
            <SectionHeading
              eyebrow={page.news.eyebrow}
              title={page.news.heading}
              action={
                <Button href="/news" variant="outline" size="sm" arrow>
                  View all news
                </Button>
              }
            />
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <PostCard
                  key={p.slug}
                  post={p}
                  categoryLabel={postLabel(p.categories[0] ?? "")}
                />
              ))}
            </div>
          </Section>
        )}
      </main>
    </PageTransition>
  );
}
