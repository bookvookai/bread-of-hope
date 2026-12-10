import { Info } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { Button } from "@/components/ui/button";
import { getCampaign } from "@/lib/content/campaigns";
import { getDonationPages, getPage } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Donation not completed",
  robots: { index: false },
};

async function Actions({
  searchParams,
}: {
  searchParams: PageProps<"/donate/cancelled">["searchParams"];
}) {
  const raw = (await searchParams).campaign;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const campaign = slug ? await getCampaign(slug) : null;
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button
        href={campaign ? `/campaigns/${campaign.slug}#donate` : "/donate"}
        variant="donate"
      >
        Try again
      </Button>
      <Button href="/give" variant="outline">
        Other ways to give
      </Button>
    </div>
  );
}

/** Stripe's "back" link lands here. Nothing was charged. */
export default async function CancelledPage(
  props: PageProps<"/donate/cancelled">,
) {
  const [give, words] = await Promise.all([
    getPage("give"),
    getDonationPages(),
  ]);
  return (
    <PageTransition>
      <main>
        <PageHero
          title="Donation not completed"
          image={give.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Donate" }]}
        />
        <Section space="md">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-mist text-teal-strong">
              <Info aria-hidden="true" className="size-7" />
            </span>
            <h2 className="font-display text-2xl font-extrabold text-pine">
              {words.cancelled.heading}
            </h2>
            <p className="text-muted">{words.cancelled.body}</p>
            <Suspense fallback={null}>
              <Actions searchParams={props.searchParams} />
            </Suspense>
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
