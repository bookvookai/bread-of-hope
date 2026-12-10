import { CreditCard, Mail, ReceiptText, RefreshCw } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { Button } from "@/components/ui/button";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { donationsConfig } from "@/lib/donations/config";

export const metadata: Metadata = {
  title: "Manage your giving",
  description:
    "Change or cancel a monthly gift, update your card and download receipts.",
  alternates: { canonical: "/donor" },
};

const can = [
  {
    icon: RefreshCw,
    text: "Change the amount of a monthly gift, or cancel it",
  },
  { icon: CreditCard, text: "Update your card or bank details" },
  { icon: ReceiptText, text: "See your giving history and download receipts" },
];

/**
 * Donor self-service (P7.7). Decided 2026-12-09 (Stripe receipts for now):
 * we send donors to Stripe's customer portal login, which emails them a
 * sign-in link. No accounts or passwords on our side.
 */
export default async function DonorPage() {
  const [give, settings] = await Promise.all([
    getPage("give"),
    getSiteSettings(),
  ]);
  const portal = donationsConfig.portalLoginUrl;
  const email = settings.contact.emails[0]?.address;

  return (
    <PageTransition>
      <main>
        <PageHero
          title="Manage your giving"
          intro="Thank you for giving to Bread of Hope."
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
                Sign in with your email
              </h2>
              <p className="mt-3 text-muted">
                Enter the email you used when you gave. Our payment partner,
                Stripe, will send you a secure sign-in link. From there you can:
              </p>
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
            {portal ? (
              <Button href={portal} variant="donate" className="self-start">
                Go to my giving account
              </Button>
            ) : (
              <p className="border-l-4 border-amber bg-amber-soft p-4 text-ink">
                Online account access is being set up.{" "}
                {email && (
                  <>
                    In the meantime, email{" "}
                    <a
                      href={`mailto:${email}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      {email}
                    </a>{" "}
                    and we’ll help right away.
                  </>
                )}
              </p>
            )}
            <p className="flex items-start gap-2 text-sm text-muted">
              <Mail aria-hidden="true" className="mt-0.5 size-4" />
              Gave by cheque, bank transfer or in naira? Those gifts aren’t
              managed here.{" "}
              {email
                ? `Email ${email} for a receipt.`
                : "Contact us for a receipt."}
            </p>
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
