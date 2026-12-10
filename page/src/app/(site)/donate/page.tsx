import { HandCoins, Landmark, ReceiptText, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DonateForm } from "@/components/donate/donate-form";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { getCampaignSchedule, getCampaigns } from "@/lib/content/campaigns";
import { getPage } from "@/lib/content/site";
import {
  donateFee,
  toDonateCampaign,
  turnstileSiteKey,
} from "@/lib/donations/form-props";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Give to Bread of Hope by card, Apple Pay, Google Pay or bank, one-time or monthly. Your tax-deductible gift feeds, educates and cares for children.",
  alternates: { canonical: "/donate" },
};

async function liveCampaigns() {
  const campaigns = await getCampaigns({ status: "active" });
  const stats = await Promise.all(
    campaigns.map((c) => getCampaignSchedule(c.slug)),
  );
  // Featured ("Where most needed") first.
  return campaigns
    .filter((_, i) => stats[i] && !stats[i]!.ended)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

/** Reads the prefill (?campaign, ?amount, ?frequency) from the home quick-donate. */
async function PrefilledForm({
  searchParams,
}: {
  searchParams: PageProps<"/donate">["searchParams"];
}) {
  const [params, campaigns] = await Promise.all([
    searchParams,
    liveCampaigns(),
  ]);
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const amount = Number(one(params.amount));
  return (
    <DonateForm
      campaigns={campaigns.map(toDonateCampaign)}
      initialCampaign={one(params.campaign)}
      initialAmount={Number.isFinite(amount) && amount > 0 ? amount : undefined}
      initialFrequency={
        one(params.frequency) === "monthly" ? "monthly" : "once"
      }
      fee={donateFee()}
      turnstileSiteKey={turnstileSiteKey()}
    />
  );
}

const reasons = [
  {
    icon: HandCoins,
    title: "100% to the children",
    text: "Every dollar you donate goes to serve the children we serve.",
  },
  {
    icon: ReceiptText,
    title: "Tax-deductible",
    text: "Bread of Hope Inc. is a 501(c)(3) nonprofit (EIN 88-0791190). You'll get a receipt by email.",
  },
  {
    icon: ShieldCheck,
    title: "Secure",
    text: "Payments are handled by Stripe. We never see or store your card details.",
  },
];

/**
 * /donate (P7.1): the full donate form with a designation picker, beside why
 * give and the other ways to give. Prefilled from the home page's
 * quick-donate.
 */
export default async function DonatePage(props: PageProps<"/donate">) {
  const give = await getPage("give");
  return (
    <PageTransition>
      <main>
        <PageHero
          title="Donate"
          intro={give.hero.intro}
          image={give.hero.image}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Give", href: "/give" },
            { label: "Donate" },
          ]}
        />
        <Section space="md">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,32rem)_1fr] lg:gap-16">
            <div className="bg-white p-7 shadow-[0_0_30px_rgb(0_0_0/0.08)] sm:p-9">
              <h2 className="mb-6 font-display text-2xl font-extrabold text-pine">
                Make a donation
              </h2>
              <Suspense
                fallback={<div className="h-[34rem] animate-pulse bg-mist" />}
              >
                <PrefilledForm searchParams={props.searchParams} />
              </Suspense>
            </div>
            <div className="flex flex-col gap-8 lg:pt-4">
              <ul className="flex flex-col gap-6">
                {reasons.map((r) => (
                  <li key={r.title} className="flex gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-red-soft text-red-strong">
                      <r.icon aria-hidden="true" className="size-5" />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-extrabold text-pine">
                        {r.title}
                      </span>
                      <span className="text-muted">{r.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-3 bg-mist p-7">
                <p className="flex items-center gap-2 font-display text-lg font-extrabold text-pine">
                  <Landmark aria-hidden="true" className="size-5 text-red" />
                  Other ways to give
                </p>
                <p className="text-muted">
                  Give in naira on any{" "}
                  <Link
                    href="/give#causes"
                    className="font-semibold text-teal-strong underline underline-offset-4"
                  >
                    campaign page
                  </Link>
                  , or give by cheque or bank transfer (
                  <Link
                    href="/give"
                    className="font-semibold text-teal-strong underline underline-offset-4"
                  >
                    details
                  </Link>
                  ). Already give monthly?{" "}
                  <Link
                    href="/donor"
                    className="font-semibold text-teal-strong underline underline-offset-4"
                  >
                    Manage your gift
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
