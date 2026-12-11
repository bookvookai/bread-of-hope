import { connection } from "next/server";
import { ArrowRight, Camera, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DonateForm } from "@/components/donate/donate-form";
import { BridgepayWidget } from "@/components/campaign/bridgepay-widget";
import { CampaignGallery } from "@/components/campaign/campaign-gallery";
import { CampaignProgress } from "@/components/campaign/campaign-progress";
import { QrDialog } from "@/components/campaign/qr-dialog";
import { parseBridgepay } from "@/lib/bridgepay";
import { RecentDonors } from "@/components/campaign/recent-donors";
import { CAMPAIGN_ACCENTS } from "@/components/cards/campaign-card";
import { LiveCampaignCard } from "@/components/cards/live-campaign-card";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { sourceOf } from "@/lib/media-source";
import {
  getCampaign,
  getCampaigns,
  getCampaignPaymentLink,
  getCampaignSchedule,
  getCampaignTotals,
  type CampaignSchedule,
} from "@/lib/content/campaigns";
import { getProgramme } from "@/lib/content/programmes";
import { getPage } from "@/lib/content/site";
import {
  donateFee,
  toDonateCampaign,
  turnstileSiteKey,
} from "@/lib/donations/form-props";

export async function generateStaticParams() {
  const campaigns = await getCampaigns({ status: ["active", "closed"] });
  return campaigns.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/campaigns/[slug]">): Promise<Metadata> {
  const campaign = await getCampaign((await params).slug);
  if (!campaign) return {};
  return {
    title: campaign.seo?.title ?? campaign.title,
    description: campaign.seo?.description ?? campaign.summary.slice(0, 160),
    alternates: { canonical: `/campaigns/${campaign.slug}` },
  };
}

/** Raised / donors, read per request so a gift shows on the next view. */
async function LiveProgress(props: {
  slug: string;
  title: string;
  schedule: CampaignSchedule;
  accent: { line: string; text: string };
}) {
  await connection(); // request-time: never baked into the prebuilt page
  const totals = await getCampaignTotals(props.slug);
  return (
    <CampaignProgress
      title={props.title}
      schedule={props.schedule}
      totals={totals}
      accent={props.accent}
    />
  );
}

async function LiveRecentDonors({ slug }: { slug: string }) {
  await connection();
  const totals = await getCampaignTotals(slug);
  if (!totals) return null;
  return (
    <RecentDonors donors={totals.recentDonors} asOf={Date.parse(totals.asOf)} />
  );
}

/**
 * Campaign, after the original single donation page ("Donation Platform"):
 * the photo with its category tag and colour rule, the progress (percentage
 * on the bar, Raised and Goal), the amount levels and Donate, the story, then
 * share icons and other campaigns.
 *
 * Built on, GoFundMe style: donors and days left; "Give in naira" through
 * the BridgePay widget; share links that work plus a printable QR code; a
 * clean photo row (the original's overlapped and broke); the programme it
 * funds; an optional recent-donors list; and an ended state that points to
 * live campaigns instead of taking gifts.
 */
export default function CampaignPage({
  params,
}: PageProps<"/campaigns/[slug]">) {
  // The campaign comes from the URL: read it inside a boundary so client
  // navigations share one App Shell (Next "instant navigation"). Every known
  // campaign is still prerendered in full via generateStaticParams.
  return (
    <Suspense fallback={<CampaignSkeleton />}>
      <CampaignContent params={params} />
    </Suspense>
  );
}

/** Shown only during a client navigation, before the campaign streams in. */
function CampaignSkeleton() {
  return (
    <main aria-busy="true">
      <div className="h-[22rem] animate-pulse bg-pine/90" />
      <Container className="grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="aspect-[3/2] animate-pulse bg-mist" />
        <div className="h-96 animate-pulse bg-mist" />
      </Container>
    </main>
  );
}

async function CampaignContent({
  params,
}: {
  params: PageProps<"/campaigns/[slug]">["params"];
}) {
  const { slug } = await params;
  const campaign = await getCampaign(slug);
  if (
    !campaign ||
    campaign.status === "draft" ||
    campaign.status === "archived"
  )
    notFound();

  const [stats, give, programme, active, cardLink] = await Promise.all([
    getCampaignSchedule(slug),
    getPage("give"),
    campaign.programme ? getProgramme(campaign.programme) : null,
    getCampaigns({ status: "active" }),
    getCampaignPaymentLink(slug),
  ]);
  if (!stats) notFound();

  const others = active.filter((c) => c.slug !== slug).slice(0, 3);
  // "Give in naira" only when the campaign has a BridgePay widget (in
  // development an outline marks where it would go).
  const showNaira =
    !stats.ended &&
    (parseBridgepay(campaign.bridgepayEmbed) !== null ||
      process.env.NODE_ENV !== "production");
  const accent = CAMPAIGN_ACCENTS[campaign.accent];
  const category = campaign.categories[0] ?? "Campaign";
  // Full-size photos for the lightbox.
  const sources = Object.fromEntries(
    campaign.gallery.flatMap((m) => {
      const source = sourceOf(m);
      return source ? [[m.slot, source]] : [];
    }),
  );
  const path = `/campaigns/${campaign.slug}`;

  return (
    <PageTransition>
      <main>
        <PageHero
          title={campaign.title}
          intro={campaign.summary}
          image={campaign.heroImage}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Give", href: "/give" },
            { label: campaign.title },
          ]}
        />

        <Section space="md">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:grid-rows-[auto_1fr] lg:gap-12 xl:gap-16">
            {/* Photo with the category tag and colour rule (as the original) */}
            <Reveal className="min-w-0 lg:col-start-1 lg:row-start-1">
              <div
                className="relative overflow-hidden border-b-[3px]"
                style={{ borderColor: accent.line }}
              >
                <MediaImage
                  media={{ ...campaign.heroImage, aspect: "3/2" }}
                  preload
                  sizes="(min-width: 1024px) 48rem, 100vw"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-[#1b1f2e]/80 to-transparent pt-16 pr-4">
                  <p
                    className="px-5 py-2 text-[0.6875rem] leading-none font-bold tracking-[0.18em] uppercase"
                    style={{ backgroundColor: accent.tag, color: accent.on }}
                  >
                    {category}
                  </p>
                  {campaign.gallery.length > 0 && (
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Camera aria-hidden="true" className="size-4" />
                      {campaign.gallery.length + 1} photos
                    </p>
                  )}
                </div>
                {stats.ended && (
                  <p className="absolute top-4 right-4 bg-ink px-3 py-1.5 text-xs font-bold tracking-wider text-white uppercase">
                    Ended
                  </p>
                )}
              </div>
            </Reveal>

            {/* Progress, donate, naira, share */}
            <aside
              id="donate"
              aria-label="Give to this campaign"
              className="flex scroll-mt-28 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
            >
              <Reveal
                delay={0.05}
                className="flex flex-col gap-8 bg-white p-7 shadow-[0_0_30px_rgb(0_0_0/0.08)] sm:p-8"
              >
                {campaign.showProgress && (
                  <Suspense
                    fallback={
                      <CampaignProgress
                        title={campaign.title}
                        schedule={stats}
                        totals={null}
                        accent={accent}
                      />
                    }
                  >
                    <LiveProgress
                      slug={campaign.slug}
                      title={campaign.title}
                      schedule={stats}
                      accent={accent}
                    />
                  </Suspense>
                )}
                {stats.ended ? (
                  <div className="flex flex-col gap-4 border-t border-line pt-6">
                    <p className="flex items-start gap-3 font-display text-lg font-bold text-pine">
                      <Clock3
                        aria-hidden="true"
                        className="mt-1 size-5 shrink-0 text-red"
                      />
                      This campaign has ended. Thank you to everyone who gave.
                    </p>
                    <p className="text-muted">
                      You can still help children through one of our live
                      campaigns.
                    </p>
                    <Button href="/give#causes" variant="donate" arrow>
                      See live campaigns
                    </Button>
                  </div>
                ) : (
                  <div className="border-t border-line pt-6">
                    <h2 className="mb-5 font-display text-xl font-extrabold text-pine">
                      Give by card
                    </h2>
                    <DonateForm
                      campaigns={[toDonateCampaign(campaign)]}
                      fee={donateFee()}
                      turnstileSiteKey={turnstileSiteKey()}
                    />
                  </div>
                )}
              </Reveal>

              {showNaira && (
                <Reveal
                  delay={0.1}
                  as="section"
                  aria-labelledby="naira-title"
                  className="flex flex-col gap-4 bg-mist p-7 sm:p-8"
                >
                  <div>
                    <h2
                      id="naira-title"
                      className="font-display text-xl font-extrabold text-pine"
                    >
                      Give in naira
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      From Nigeria? Give by bank transfer or USSD through
                      BridgePay.
                    </p>
                  </div>
                  <BridgepayWidget
                    embed={campaign.bridgepayEmbed}
                    matchStyle={campaign.bridgepayMatchStyle}
                    campaignTitle={campaign.title}
                  />
                </Reveal>
              )}

              <Reveal
                delay={0.15}
                as="section"
                aria-labelledby="share-title"
                className="flex flex-col gap-4 border border-line p-7 sm:p-8"
              >
                <h2
                  id="share-title"
                  className="font-display text-xl font-extrabold text-pine"
                >
                  Share this campaign
                </h2>
                <p className="-mt-2 text-sm text-muted">
                  Every share helps us reach more people.
                </p>
                <ShareLinks path={path} title={campaign.title} />
                <QrDialog
                  slug={campaign.slug}
                  title={campaign.title}
                  hasCardLink={!!cardLink && !stats.ended}
                />
              </Reveal>
            </aside>

            {/* Story, photos, programme */}
            <div className="flex min-w-0 flex-col gap-10 lg:col-start-1 lg:row-start-2">
              <Reveal>
                <Tagline>About this campaign</Tagline>
                <RichText value={campaign.body} className="mt-5" />
              </Reveal>

              {campaign.gallery.length > 0 && (
                <Reveal>
                  <h2 className="mb-5 font-display text-xl font-extrabold text-pine">
                    Photos
                  </h2>
                  <CampaignGallery
                    photos={campaign.gallery}
                    sources={sources}
                  />
                </Reveal>
              )}

              {programme && (
                <Reveal>
                  <Link
                    href={`/programs/${programme.slug}`}
                    className="group/prog flex flex-col overflow-hidden bg-pine text-white sm:flex-row"
                  >
                    <span className="overflow-hidden sm:w-56 sm:shrink-0">
                      <MediaImage
                        media={{
                          ...programme.heroImage,
                          alt: "",
                          aspect: "4/3",
                        }}
                        sizes="(min-width: 640px) 14rem, 100vw"
                        className="h-full"
                        imgClassName="transition-transform duration-700 ease-out-expo group-hover/prog:scale-105"
                      />
                    </span>
                    <span className="flex flex-col justify-center gap-2 p-6 sm:p-7">
                      <span className="text-sm font-semibold text-amber">
                        This campaign funds
                      </span>
                      <span className="font-display text-2xl font-extrabold">
                        {programme.title}
                      </span>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                        Learn about the program
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 transition-transform group-hover/prog:translate-x-1"
                        />
                      </span>
                    </span>
                  </Link>
                </Reveal>
              )}

              {campaign.showDonorWall && (
                <Suspense fallback={null}>
                  <LiveRecentDonors slug={campaign.slug} />
                </Suspense>
              )}
            </div>
          </div>
        </Section>

        {others.length > 0 && (
          <Section tone="mist" aria-labelledby="others-title">
            <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
              <div>
                <Reveal>
                  <Tagline>{give.causes.eyebrow}</Tagline>
                </Reveal>
                <Reveal delay={0.05}>
                  <h2
                    id="others-title"
                    className="mt-3 text-section font-extrabold tracking-tight text-pine"
                  >
                    {stats.ended
                      ? "Campaigns you can still support"
                      : "More causes to support"}
                  </h2>
                </Reveal>
              </div>
              <Button
                href="/give#causes"
                variant="primary"
                size="md"
                arrow
                className="self-start md:self-auto"
              >
                All campaigns
              </Button>
            </div>
            <Stagger
              as="ul"
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
            >
              {others.map((c) => (
                <StaggerItem as="li" key={c.slug}>
                  <LiveCampaignCard campaign={c} />
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        )}

        <CtaBand
          cta={{
            ...give.cta,
            primary: {
              label: "Start donating",
              href: stats.ended ? "/give#causes" : "#donate",
            },
          }}
          tone="violet"
        />
      </main>
    </PageTransition>
  );
}
