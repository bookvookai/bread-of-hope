import {
  ArrowUpRight,
  Globe2,
  HandHeart,
  MapPin,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CampaignCard } from "@/components/cards/campaign-card";
import { ProgrammeCard } from "@/components/cards/programme-card";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Ticker } from "@/components/sections/ticker";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { RichText } from "@/components/ui/rich-text";
import { VideoModal } from "@/components/ui/video-modal";
import { getCampaign, getCampaignStats } from "@/lib/content/campaigns";
import {
  getCategoryLabels,
  getProgramme,
  getProgrammes,
} from "@/lib/content/programmes";

export async function generateStaticParams() {
  const programmes = await getProgrammes({ includeUnlisted: true });
  return programmes.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const programme = await getProgramme((await params).slug);
  if (!programme) return {};
  return {
    title: programme.seo?.title ?? programme.title,
    description: programme.seo?.description ?? programme.summary.slice(0, 160),
    alternates: { canonical: `/programs/${programme.slug}` },
  };
}

export default async function ProgrammePage({
  params,
}: PageProps<"/programs/[slug]">) {
  const programme = await getProgramme((await params).slug);
  if (!programme) notFound();

  const [labels, all, campaigns] = await Promise.all([
    getCategoryLabels(programme.categories),
    getProgrammes(),
    Promise.all(programme.relatedCampaigns.map((slug) => getCampaign(slug))),
  ]);
  const related = campaigns.filter((c) => c !== null);
  const stats = await Promise.all(related.map((c) => getCampaignStats(c.slug)));
  const others = all.filter((p) => p.slug !== programme.slug);
  const otherLabels = await Promise.all(
    others.map((p) => getCategoryLabels(p.categories)),
  );
  const activeCampaign = related.find((c) => c.status === "active");
  const donateHref = activeCampaign
    ? `/campaigns/${activeCampaign.slug}`
    : "/donate";

  const facts = [
    { icon: Sparkles, label: "Program", value: programme.title },
    { icon: TrendingUp, label: "Impact", value: programme.impactLine },
    { icon: MapPin, label: "Region", value: programme.region },
  ].filter((f) => f.value);

  const pillars = [
    { icon: Target, title: "Our mission", text: programme.mission },
    { icon: Globe2, title: "Impact stories", text: programme.impactStory },
    {
      icon: HandHeart,
      title: "Donate or join us",
      text: programme.donateBlurb,
    },
  ].filter((p) => p.text);

  return (
    <PageTransition>
      <main>
        {/* Hero: text + the image the programme card morphs into */}
        <header
          data-tone="pine"
          className="relative isolate overflow-hidden bg-pine text-white"
        >
          <div
            aria-hidden="true"
            className="absolute -bottom-40 -left-32 -z-10 size-[30rem] rounded-full border-[3rem] border-teal/20"
          />
          <Container className="grid gap-10 pt-12 pb-14 md:pt-16 md:pb-20 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div className="flex flex-col gap-6">
              <Breadcrumb
                invert
                items={[
                  { label: "Home", href: "/" },
                  { label: "Programs", href: "/programs" },
                  { label: programme.title },
                ]}
              />
              <div className="flex flex-wrap gap-2">
                {labels.map((l) => (
                  <Badge key={l} tone="glass" size="md">
                    {l}
                  </Badge>
                ))}
              </div>
              <h1 className="text-h1 font-extrabold text-white">
                {programme.title}
              </h1>
              <p className="text-lead text-white/85">{programme.summary}</p>
              <div className="flex flex-wrap gap-3">
                <Button href={donateHref} variant="donate" size="lg">
                  Support this program
                </Button>
                {programme.externalSite && (
                  <Button
                    href={programme.externalSite}
                    variant="outline-light"
                    size="lg"
                  >
                    Visit the program site
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </Button>
                )}
              </div>
            </div>
            <ViewTransition
              name={`programme-${programme.slug}`}
              share="morph"
              default="none"
            >
              <div className="overflow-hidden rounded-card shadow-lift">
                <MediaImage
                  media={{ ...programme.heroImage, aspect: "4/3" }}
                  preload
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              </div>
            </ViewTransition>
          </Container>
        </header>

        {programme.tickerItems.length > 0 && (
          <Ticker
            label={`${programme.title} at a glance`}
            items={programme.tickerItems}
          />
        )}

        {/* Info bar */}
        {facts.length > 1 && (
          <Container className="relative z-10 -mt-px">
            <dl className="grid gap-px overflow-hidden rounded-b-card bg-line shadow-card sm:grid-cols-3">
              {facts.map(({ icon: FactIcon, label, value }) => (
                <div
                  key={label}
                  className="flex flex-col justify-center gap-1 bg-white p-6"
                >
                  <dt className="flex items-center gap-3 text-sm text-muted">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-red-soft text-red-strong">
                      <FactIcon aria-hidden="true" className="size-5" />
                    </span>
                    {label}
                  </dt>
                  <dd className="pl-13 font-display font-bold text-ink">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </Container>
        )}

        {/* Problem + solution */}
        {(programme.problem.length > 0 || programme.solution.length > 0) && (
          <Section>
            <div className="grid gap-12 lg:grid-cols-2">
              {programme.problem.length > 0 && (
                <Reveal className="flex flex-col gap-5">
                  <p className="font-display text-eyebrow font-bold text-teal-strong uppercase">
                    The challenge
                  </p>
                  <RichText value={programme.problem} className="text-lead" />
                </Reveal>
              )}
              {programme.solution.length > 0 && (
                <Reveal delay={0.1} className="flex flex-col gap-5">
                  <h2 className="text-h3 font-extrabold">
                    How we solve this problem
                  </h2>
                  <RichText value={programme.solution} />
                </Reveal>
              )}
            </div>
          </Section>
        )}

        {/* Image strip */}
        {programme.gallery.length > 0 && (
          <Container>
            <Stagger as="ul" className="grid gap-4 sm:grid-cols-3">
              {programme.gallery.slice(0, 3).map((img) => (
                <StaggerItem as="li" key={img.slot}>
                  <MediaImage
                    media={img}
                    className="rounded-card"
                    sizes="(min-width: 640px) 33vw, 100vw"
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        )}

        {/* Video + CTA headline */}
        <Section tone="mist" className="mt-16 md:mt-24">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            {programme.video ? (
              <VideoModal
                youtubeId={programme.video}
                title={`${programme.title}: video`}
                label="Watch the story"
                poster={{
                  slot: `programme.${programme.slug}.video-poster`,
                  alt: `Still from a ${programme.title} video`,
                  aspect: "16/9",
                }}
              />
            ) : (
              <MediaImage
                media={programme.gallery[0] ?? programme.heroImage}
                className="rounded-card"
              />
            )}
            <div className="flex flex-col items-start gap-6">
              <h2 className="text-h2 font-extrabold">
                {programme.ctaHeadline || `Support ${programme.title}`}
              </h2>
              <Button href={donateHref} variant="donate" size="lg">
                Donate
              </Button>
            </div>
          </div>
        </Section>

        {/* Mission / impact / donate */}
        {pillars.length > 0 && (
          <Section>
            <Stagger className="grid gap-5 md:grid-cols-3">
              {pillars.map(({ icon: PillarIcon, title, text }, i) => (
                <StaggerItem
                  key={title}
                  className={
                    "flex flex-col gap-4 rounded-card p-8 " +
                    (i === 2 ? "bg-red-strong text-white" : "bg-mist text-body")
                  }
                >
                  <PillarIcon
                    aria-hidden="true"
                    className={
                      "size-8 " + (i === 2 ? "text-amber" : "text-red")
                    }
                    strokeWidth={1.75}
                  />
                  <h3
                    className={
                      "font-display text-xl font-extrabold " +
                      (i === 2 ? "text-white" : "")
                    }
                  >
                    {title}
                  </h3>
                  <p className={i === 2 ? "text-white" : "text-muted"}>
                    {text}
                  </p>
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        )}

        {/* Related campaigns */}
        {related.length > 0 && (
          <Section tone="mist">
            <SectionHeading
              eyebrow="Give"
              title={`Support ${programme.title}`}
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c, i) => (
                <CampaignCard
                  key={c.slug}
                  campaign={c}
                  raised={stats[i]?.raised ?? 0}
                />
              ))}
            </div>
          </Section>
        )}

        {/* More programmes */}
        {others.length > 0 && (
          <Section>
            <SectionHeading
              eyebrow="Learn more about our programs"
              title="More ways we bring hope"
              action={
                <Button href="/programs" variant="outline" size="sm" arrow>
                  All programs
                </Button>
              }
            />
            <Carousel
              label="More programs"
              slideClassName="basis-[85%] sm:basis-1/2 lg:basis-1/3"
            >
              {others.map((p, i) => (
                <ProgrammeCard
                  key={p.slug}
                  programme={p}
                  categoryLabels={otherLabels[i] ?? []}
                />
              ))}
            </Carousel>
          </Section>
        )}
      </main>
    </PageTransition>
  );
}
