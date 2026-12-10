import { CreditCard, Mail, ReceiptText, RefreshCw } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { Button } from "@/components/ui/button";
import { getDonationPages, getPage, getSiteSettings } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Manage your giving",
  description:
    "Change or cancel a monthly gift, update your details or get your receipts.",
  alternates: { canonical: "/donor" },
};

/** Icons for "what we can help with" (Studio: Donation pages), in order. */
const CAN_ICONS = [RefreshCw, CreditCard, ReceiptText];

/**
 * Managing a monthly gift (P7.7). There are no donor sign-ins: donors email
 * Bread of Hope, and staff change or cancel the subscription in Stripe.
 */
export default async function DonorPage() {
  const [give, settings, words] = await Promise.all([
    getPage("give"),
    getSiteSettings(),
    getDonationPages(),
  ]);
  const can = words.donor.canDo.map((text, i) => ({
    text,
    icon: CAN_ICONS[i] ?? RefreshCw,
  }));
  const email = settings.contact.emails[0]?.address;
  const mailto = email
    ? `mailto:${email}?subject=${encodeURIComponent("My monthly gift")}`
    : "/contact";

  return (
    <PageTransition>
      <main>
        <PageHero
          title="Manage your giving"
          intro={words.donor.intro}
          image={give.hero.image}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Give", href: "/give" },
            { label: "Manage your giving" },
          ]}
        />
        <Section space="md">
          <div className="mx-auto flex max-w-2xl flex-col gap-8">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-pine">
                {words.donor.heading}
              </h2>
              <p className="mt-3 text-muted">{words.donor.body}</p>
            </div>
            <ul className="flex flex-col gap-3">
              {can.map((c) => (
                <li key={c.text} className="flex items-start gap-3">
                  <c.icon
                    aria-hidden="true"
                    className="mt-0.5 size-5 text-red"
                  />
                  {c.text}
                </li>
              ))}
            </ul>
            <div className="flex flex-col items-start gap-2">
              <Button href={mailto} variant="primary">
                <Mail aria-hidden="true" className="size-4" />
                {email ? "Email us" : "Contact us"}
              </Button>
              {email && <p className="text-sm text-muted">{email}</p>}
            </div>
            <p className="text-sm text-muted">{words.donor.offlineNote}</p>
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
