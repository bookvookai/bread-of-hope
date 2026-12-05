import type { z } from "zod";
import type { legalPage } from "../schema";
import { rich, p, h2 } from "../rich";

const placeholder = p(
  "Placeholder — final text to be supplied by Bread of Hope / legal counsel. This page is a draft and is not legal advice.",
);

/** NEW pages (none exist on the live site). Draft placeholders only. */
export const legalPages: z.input<typeof legalPage>[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    lastUpdated: "2026-12-03",
    draft: true,
    body: rich(
      placeholder,
      h2("Who we are"),
      h2("Information we collect"),
      h2("How we use your information"),
      h2("Donations and payment processing"),
      h2("Cookies and analytics"),
      h2("Sharing your information"),
      h2("Data retention"),
      h2("Your rights and choices"),
      h2("Children's privacy"),
      h2("Contact us"),
    ),
  },
  {
    slug: "terms",
    title: "Terms of Use",
    lastUpdated: "2026-12-03",
    draft: true,
    body: rich(
      placeholder,
      h2("Acceptance of these terms"),
      h2("Use of this website"),
      h2("Intellectual property"),
      h2("Third-party links"),
      h2("Disclaimers and limitation of liability"),
      h2("Changes to these terms"),
      h2("Governing law"),
      h2("Contact us"),
    ),
  },
  {
    slug: "donation-policy",
    title: "Donation Policy",
    lastUpdated: "2026-12-03",
    draft: true,
    body: rich(
      placeholder,
      h2("Tax deductibility"),
      h2("How donations are used"),
      h2("Designated (restricted) gifts"),
      h2("Recurring donations and cancellations"),
      h2("Refunds"),
      h2("Receipts"),
      h2("Donor privacy"),
      h2("Contact us"),
    ),
  },
];
