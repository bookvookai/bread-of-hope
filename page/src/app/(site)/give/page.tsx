import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CampaignCard } from "@/components/cards/campaign-card";
import { CheckCircle } from "@/components/icons/check-circle";
import { ThemeIcon } from "@/components/icons/theme-icons";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { PhotoCollage } from "@/components/media/photo-collage";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { Accordion } from "@/components/ui/accordion";
import { Icon } from "@/components/ui/icon";
import { getCampaigns, getCampaignStats } from "@/lib/content/campaigns";
import { getPage } from "@/lib/content/site";
import { getTestimonials } from "@/lib/content/stories";
import { cn, formatCurrency, initials } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("give");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/give" },
  };
}

/** The original's four colour tiles (donations-2), text darkened where needed for AA. */
const TILE_TONES = {
  red: "bg-red-strong text-white",
  amber: "bg-amber text-ink",
  teal: "bg-teal-strong text-white",
  violet: "bg-violet-strong text-white",
} as const;

/**
 * Give, after the original "Donation" pages (/all-donations and
 * /donations-2): banner; the photo collage beside the ticked ways to give;
 * the campaign grid; "We can save more lives" with the founder's quote and
 * the four colour tiles; then the violet band.
 *
 * Built on: naira giving through BridgePay as a way to give, ended campaigns
 * set apart from live ones, offline giving details and a FAQ (both new); the
 * dated "What we do" cards and the broken contact form are left out.
 */
export default async function GivePage() {
  const [page, campaigns, quotes] = await Promise.all([
    getPage("give"),
    getCampaigns({ status: ["active", "closed"] }),
    getTestimonials({ featuredOn: "give" }),
  ]);
  const stats = await Promise.all(
    campaigns.map((c) => getCampaignStats(c.slug)),
  );
  const withStats = campaigns.map((c, i) => ({
    campaign: c,
    raised: stats[i]?.raised ?? 0,
  }));
  const active = withStats.filter((c) => c.campaign.status === "active");
  const ended = withStats.filter((c) => c.campaign.status === "closed");
  const quote = quotes[0];

  return (
    <PageTransition>
      <main>
        <PageHero
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Give" }]}
        />

        {/* Ways to give */}
        <section
          aria-labelledby="ways-title"
          className="overflow-x-clip bg-white py-20 md:py-28"
        >
          <Container className="grid items-start gap-14 lg:grid-cols-[1fr_1.08fr] lg:gap-16 xl:gap-20">
            <PhotoCollage
              tall={page.ways.collage}
              square={page.ways.square}
              className="lg:sticky lg:top-28"
            />
            <div>
              <Reveal>
                <Tagline>{page.ways.eyebrow}</Tagline>
              </Reveal>
              <Reveal delay={0.05}>
                <h2
                  id="ways-title"
                  className="mt-3 text-section font-extrabold tracking-tight text-pine"
                >
                  {page.ways.heading}
                </h2>
              </Reveal>
              <Stagger as="ul" className="mt-10 flex flex-col gap-8">
                {page.ways.items.map((item) => (
                  <StaggerItem
                    as="li"
                    key={item.title}
                    className="group/way flex gap-5"
                  >
                    <span className="grid size-15 shrink-0 place-items-center bg-mist transition-colors duration-300 group-hover/way:bg-teal-strong">
                      <CheckCircle className="size-6 text-teal-strong transition-colors duration-300 group-hover/way:text-white" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-pine">
                        {item.title}
                      </h3>
                      <p className="mt-2 leading-relaxed text-muted">
                        {item.body}
                      </p>
                      {item.link && (
                        <Link
                          href={item.link.href}
                          className="group/link mt-3 inline-flex items-center gap-2 text-sm font-bold text-red-strong underline-offset-4 hover:underline"
                        >
                          {item.link.label}
                          <ArrowRight
                            aria-hidden="true"
                            className="size-4 transition-transform group-hover/link:translate-x-1"
                          />
                        </Link>
                      )}
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </Container>
        </section>

        {/* Campaigns */}
        <Section
          tone="mist"
          id="causes"
          aria-labelledby="causes-title"
          className="scroll-mt-20"
        >
          <div className="mb-10 max-w-2xl md:mb-12">
            <Reveal>
              <Tagline>{page.causes.eyebrow}</Tagline>
            </Reveal>
            <Reveal delay={0.05}>
              <h2
                id="causes-title"
                className="mt-3 text-section font-extrabold tracking-tight text-pine"
              >
                {page.causes.heading}
              </h2>
            </Reveal>
            {page.causes.body && (
              <Reveal delay={0.1}>
                <p className="mt-4 text-lg text-muted">{page.causes.body}</p>
              </Reveal>
            )}
          </div>
          <Stagger
            as="ul"
            className={cn(
              "grid gap-8 sm:grid-cols-2",
              // Four live campaigns fill one row on wide screens instead of leaving one alone.
              active.length === 4
                ? "xl:grid-cols-4 xl:gap-6"
                : "lg:grid-cols-3",
            )}
          >
            {active.map(({ campaign, raised }) => (
              <StaggerItem as="li" key={campaign.slug}>
                <CampaignCard campaign={campaign} raised={raised} />
              </StaggerItem>
            ))}
          </Stagger>

          {ended.length > 0 && (
            <div className="mt-16 border-t border-line pt-12">
              <h3 className="font-display text-2xl font-extrabold text-pine">
                {page.ended.heading}
              </h3>
              {page.ended.body && (
                <p className="mt-2 text-muted">{page.ended.body}</p>
              )}
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ended.map(({ campaign, raised }) => (
                  <li key={campaign.slug}>
                    <Link
                      href={`/campaigns/${campaign.slug}`}
                      className="group/ended flex items-center gap-4 bg-white p-3 pr-5 shadow-card transition-shadow duration-300 hover:shadow-lift"
                    >
                      <span className="w-20 shrink-0 overflow-hidden">
                        <MediaImage
                          media={{
                            ...campaign.heroImage,
                            alt: "",
                            aspect: "1/1",
                          }}
                          sizes="5rem"
                          imgClassName="grayscale-[60%] transition-[filter,scale] duration-500 group-hover/ended:scale-110 group-hover/ended:grayscale-0"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display leading-snug font-bold text-pine group-hover/ended:text-red-strong">
                          {campaign.title}
                        </span>
                        <span className="mt-1 block text-sm text-muted">
                          Ended
                          {campaign.showProgress && raised > 0
                            ? ` · ${formatCurrency(raised)} raised`
                            : ""}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Section>

        {/* We can save more lives */}
        <Section aria-labelledby="save-title">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <Reveal>
                <Tagline>{page.saveLives.eyebrow}</Tagline>
              </Reveal>
              <Reveal delay={0.05}>
                <h2
                  id="save-title"
                  className="mt-3 text-section font-extrabold tracking-tight text-pine"
                >
                  {page.saveLives.heading}
                </h2>
              </Reveal>
              {page.saveLives.body && (
                <Reveal delay={0.1}>
                  <p className="mt-5 leading-relaxed text-muted">
                    {page.saveLives.body}
                  </p>
                </Reveal>
              )}
              {quote && (
                <Reveal as="figure" delay={0.15} className="mt-8">
                  <blockquote className="relative flex gap-4 bg-mist p-6 pr-8 leading-relaxed font-semibold text-pine">
                    <ThemeIcon
                      name="quotes"
                      className="mt-1 size-7 shrink-0 text-amber"
                    />
                    <p>{quote.quote}</p>
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-4">
                    <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-red bg-white p-1">
                      {quote.photo ? (
                        <MediaImage
                          media={{ ...quote.photo, alt: "", aspect: "1/1" }}
                          sizes="4rem"
                          className="overflow-hidden rounded-full"
                        />
                      ) : (
                        <span className="font-display font-bold text-pine">
                          {initials(quote.name)}
                        </span>
                      )}
                    </span>
                    <span>
                      <span className="block font-display text-lg font-bold text-pine">
                        {quote.name}
                      </span>
                      {quote.descriptor && (
                        <span className="block text-xs font-semibold tracking-[0.18em] text-muted uppercase">
                          {quote.descriptor}
                        </span>
                      )}
                    </span>
                  </figcaption>
                </Reveal>
              )}
            </div>

            <Stagger as="ul" className="grid grid-cols-2 gap-4 sm:gap-6">
              {page.saveLives.tiles.map((tile) => (
                <StaggerItem as="li" key={tile.title}>
                  <Link
                    href={tile.href}
                    className={cn(
                      "group/tile flex aspect-square flex-col justify-between p-5 transition-[translate,box-shadow] duration-300 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift sm:p-7",
                      TILE_TONES[tile.tone],
                    )}
                  >
                    <span className="flex items-start justify-between">
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-5 opacity-0 transition-[opacity,rotate] duration-300 group-hover/tile:rotate-45 group-hover/tile:opacity-100"
                      />
                      <Icon
                        name={tile.icon}
                        strokeWidth={1.25}
                        className="size-12 transition-transform duration-500 ease-spring group-hover/tile:scale-110 sm:size-16"
                      />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-extrabold sm:text-xl">
                        {tile.title}
                      </span>
                      <span className="mt-1 block text-[0.6875rem] font-semibold tracking-[0.14em] uppercase sm:text-xs">
                        {tile.subtitle}
                      </span>
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Section>

        {/* Offline giving */}
        <Section tone="mist" aria-labelledby="offline-title">
          <div className="mb-10 max-w-2xl">
            <Reveal>
              <Tagline>{page.offline.eyebrow}</Tagline>
            </Reveal>
            <Reveal delay={0.05}>
              <h2
                id="offline-title"
                className="mt-3 text-section font-extrabold tracking-tight text-pine"
              >
                {page.offline.heading}
              </h2>
            </Reveal>
            {page.offline.body && (
              <Reveal delay={0.1}>
                <p className="mt-4 text-lg text-muted">{page.offline.body}</p>
              </Reveal>
            )}
          </div>
          <Stagger as="ul" className="grid gap-6 md:grid-cols-3">
            {page.offline.items.map((item) => (
              <StaggerItem
                as="li"
                key={item.title}
                className="flex flex-col border-t-4 border-red bg-white p-7 shadow-card"
              >
                <span className="grid size-12 place-items-center rounded-full bg-red-soft text-red-strong">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-extrabold text-pine">
                  {item.title}
                </h3>
                <address className="mt-3 flex flex-col gap-1 text-body not-italic">
                  {item.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
                {item.note && (
                  <p className="mt-auto pt-5 text-sm text-muted">{item.note}</p>
                )}
              </StaggerItem>
            ))}
          </Stagger>
        </Section>

        {/* FAQ */}
        <Section aria-labelledby="faq-title">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <Reveal>
                <Tagline>{page.faq.eyebrow}</Tagline>
              </Reveal>
              <Reveal delay={0.05}>
                <h2
                  id="faq-title"
                  className="mt-3 text-section font-extrabold tracking-tight text-pine"
                >
                  {page.faq.heading}
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <Accordion
                items={page.faq.items.map((f, i) => ({
                  id: `faq-${i}`,
                  title: f.question,
                  content: <p>{f.answer}</p>,
                }))}
              />
            </Reveal>
          </div>
        </Section>

        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
