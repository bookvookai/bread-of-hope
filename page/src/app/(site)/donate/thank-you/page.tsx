import { CalendarHeart, HeartHandshake, Mail } from "lucide-react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { Button } from "@/components/ui/button";
import { ShareLinks } from "@/components/ui/share-links";
import { getCampaign } from "@/lib/content/campaigns";
import { getPage } from "@/lib/content/site";
import { stripeConfigured } from "@/lib/donations/config";
import { getStripe } from "@/lib/donations/stripe";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

type Summary = {
  amount: number;
  monthly: boolean;
  campaign: { slug: string; title: string } | null;
  email?: string;
  paid: boolean;
};

/**
 * Reads the Checkout Session server-side, for display only. This page never
 * records anything: the Stripe webhook is the only writer.
 */
async function summary(sessionId: string | undefined): Promise<Summary | null> {
  if (
    !sessionId ||
    !/^cs_[A-Za-z0-9_]+$/.test(sessionId) ||
    !stripeConfigured()
  )
    return null;
  // Request-time only: the Stripe client reads the clock, which must not be
  // baked into the prebuilt page.
  await io();
  try {
    const s = await getStripe().checkout.sessions.retrieve(sessionId);
    const slug = s.metadata?.campaign_slug;
    const campaign = slug ? await getCampaign(slug) : null;
    return {
      amount: (s.amount_total ?? 0) / 100,
      monthly: s.mode === "subscription",
      campaign: campaign
        ? { slug: campaign.slug, title: campaign.title }
        : null,
      email: s.customer_details?.email ?? undefined,
      paid: s.payment_status !== "unpaid",
    };
  } catch {
    return null;
  }
}

async function Message({
  searchParams,
}: {
  searchParams: PageProps<"/donate/thank-you">["searchParams"];
}) {
  const raw = (await searchParams).session_id;
  const s = await summary(Array.isArray(raw) ? raw[0] : raw);
  const path = s?.campaign ? `/campaigns/${s.campaign.slug}` : "/give";

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-red-soft text-red-strong">
        <HeartHandshake aria-hidden="true" className="size-8" />
      </span>
      <h2 className="text-section font-extrabold tracking-tight text-pine">
        {s
          ? `Thank you for your ${s.monthly ? "monthly " : ""}gift of ${formatCurrency(s.amount, { cents: s.amount % 1 !== 0 })}${s.monthly ? " a month" : ""}.`
          : "Thank you for your gift."}
      </h2>
      <p className="text-lg text-muted">
        {s?.campaign ? (
          <>
            You’re helping{" "}
            <strong className="text-ink">{s.campaign.title}</strong>. When we
            serve a child, we don’t just satisfy their hunger. We give them
            hope.
          </>
        ) : (
          "When we serve a child, we don’t just satisfy their hunger. We give them hope."
        )}
      </p>
      {s && !s.paid && (
        <p className="w-full border-l-4 border-amber bg-amber-soft p-4 text-left text-sm text-ink">
          Your bank payment is on its way. Bank transfers take a few days to
          clear; we’ll email your receipt once it does.
        </p>
      )}
      <ul className="flex flex-col gap-2 text-left text-sm text-body">
        <li className="flex items-start gap-2">
          <Mail aria-hidden="true" className="mt-0.5 size-4 text-red" />
          {s?.email
            ? `A receipt is on its way to ${s.email}.`
            : "A receipt is on its way to your email."}
        </li>
        {s?.monthly && (
          <li className="flex items-start gap-2">
            <CalendarHeart
              aria-hidden="true"
              className="mt-0.5 size-4 text-red"
            />
            You can change or cancel your monthly gift anytime from the donor
            page.
          </li>
        )}
      </ul>
      <div className="flex w-full flex-col items-center gap-3 border-t border-line pt-6">
        <p className="font-display font-bold text-pine">
          Tell a friend. Every share helps.
        </p>
        <ShareLinks
          path={path}
          title={s?.campaign?.title ?? "Give hope with Bread of Hope"}
        />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {s?.campaign && (
          <Button href={path} variant="outline">
            Back to the campaign
          </Button>
        )}
        <Button href="/" variant="dark" arrow>
          Back to home
        </Button>
      </div>
    </div>
  );
}

export default async function ThankYouPage(
  props: PageProps<"/donate/thank-you">,
) {
  const give = await getPage("give");
  return (
    <PageTransition>
      <main>
        <PageHero
          title="Thank you"
          intro="Your generosity gives children hope."
          image={give.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Thank you" }]}
        />
        <Section space="md">
          <Suspense
            fallback={
              <div className="mx-auto h-96 max-w-2xl animate-pulse bg-mist" />
            }
          >
            <Message searchParams={props.searchParams} />
          </Suspense>
        </Section>
      </main>
    </PageTransition>
  );
}
