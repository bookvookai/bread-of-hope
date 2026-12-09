import type { z } from "zod";
import type { legalPage } from "../schema";
import { a, h2, p, rich, ul } from "../rich";

/**
 * NEW pages (none exist on the live site). Working drafts written in plain
 * language so the layout can be reviewed; every page stays `draft: true`
 * (banner shown, kept out of search) until Bread of Hope or its legal counsel
 * supplies or approves the final wording.
 */
const contact = p(
  "Questions about this page? Email ",
  a("hello@breadhopelife.org", "mailto:hello@breadhopelife.org"),
  ", call +1 (937) 999-7439, or write to Bread of Hope, 70 Birch Alley, Suite 240, Beavercreek, OH 45440, United States.",
);

export const legalPages: z.input<typeof legalPage>[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    lastUpdated: "2026-12-03",
    draft: true,
    body: rich(
      p(
        "This policy explains what information Bread of Hope collects when you visit breadhopelife.org, give, volunteer or contact us, and how we look after it.",
      ),
      h2("Who we are"),
      p(
        "Bread of Hope Inc. (BOH-USA) is a 501(c)(3) not-for-profit organization based in Beavercreek, Ohio (EIN 88-0791190), working with partners in Nigeria and across Africa. We are responsible for the information described here.",
      ),
      h2("Information we collect"),
      ul(
        "Details you give us: your name, email, phone number and message when you use a form, sign up to the newsletter or apply to volunteer or work with us.",
        "Donation details: the amount, date, campaign and your contact details. Card and bank details are handled by our payment providers and never stored by us.",
        "Basic usage data: pages visited and the type of device and browser, collected without identifying you.",
      ),
      h2("How we use your information"),
      ul(
        "To process gifts and send receipts.",
        "To reply to messages and volunteer or job applications.",
        "To send news and updates you asked for (you can unsubscribe at any time).",
        "To understand how the site is used and improve it.",
      ),
      h2("Donations and payment processing"),
      p(
        "Gifts in US dollars and other currencies are processed by Stripe. Gifts in naira are processed by BridgePay. Each provider handles your payment details under its own privacy policy and security standards; we receive only what we need to record and acknowledge your gift.",
      ),
      h2("Cookies and analytics"),
      p(
        "We keep cookies to a minimum. We use privacy-friendly analytics that do not track you across other websites. Payment pages may set cookies the payment provider needs to keep your payment secure.",
      ),
      h2("Sharing your information"),
      p(
        "We never sell or rent your information. We share it only with the service providers that help us run the site, take payments and send email, or when the law requires it.",
      ),
      h2("Data retention"),
      p(
        "We keep donation records for as long as tax and accounting rules require, and other information only for as long as we need it for the purpose it was given.",
      ),
      h2("Your rights and choices"),
      p(
        "You can ask to see, correct or delete the information we hold about you, or to stop receiving emails from us. Contact us using the details below and we will respond within 30 days.",
      ),
      h2("Children's privacy"),
      p(
        "This website is not directed at children under 13 and we do not knowingly collect their information online. Photos and stories of the children we serve are shared only with the consent of a parent, guardian or partner organization.",
      ),
      h2("Contact us"),
      contact,
    ),
  },
  {
    slug: "terms",
    title: "Terms of Use",
    lastUpdated: "2026-12-03",
    draft: true,
    body: rich(
      p(
        "These terms apply to your use of breadhopelife.org. Please read them before using the site.",
      ),
      h2("Acceptance of these terms"),
      p(
        "By using this website you agree to these terms. If you do not agree, please do not use the site.",
      ),
      h2("Use of this website"),
      p(
        "You may use the site for personal, non-commercial purposes. Please do not misuse it, try to gain unauthorized access to it, or submit false or harmful information through its forms.",
      ),
      h2("Intellectual property"),
      p(
        "The text, photos, videos, logos and other content on this site belong to Bread of Hope or are used with permission. You may share our pages and stories with a link back to us, but please ask before reusing our photos or logo.",
      ),
      h2("Third-party links"),
      p(
        "The site links to other websites, including our payment providers, partners and social media. We are not responsible for their content or practices.",
      ),
      h2("Disclaimers and limitation of liability"),
      p(
        "We work to keep the information on this site accurate and up to date, but it is provided as is, without warranties. To the extent the law allows, Bread of Hope is not liable for any loss arising from your use of the site.",
      ),
      h2("Changes to these terms"),
      p(
        "We may update these terms from time to time. The date at the top of this page shows when they last changed.",
      ),
      h2("Governing law"),
      p("These terms are governed by the laws of the State of Ohio, USA."),
      h2("Contact us"),
      contact,
    ),
  },
  {
    slug: "donation-policy",
    title: "Donation Policy",
    lastUpdated: "2026-12-03",
    draft: true,
    body: rich(
      p(
        "Thank you for giving to Bread of Hope. This policy explains how your gift is handled, receipted and used.",
      ),
      h2("Tax deductibility"),
      p(
        "Bread of Hope Inc. is a 501(c)(3) not-for-profit organization recognized by the IRS (EIN 88-0791190). Gifts from US taxpayers are tax-deductible to the extent allowed by law. No goods or services are provided in exchange for donations.",
      ),
      h2("How donations are used"),
      p(
        "Gifts fund our programs: feeding, education, healthcare, skills training and outreach for children in underserved communities in Nigeria, across Africa and in Ohio, and the costs of running them.",
      ),
      h2("Designated (restricted) gifts"),
      p(
        "When you give to a specific campaign or program, we use your gift for that purpose. If a campaign is fully funded or can no longer go ahead, we will use the gift where it is most needed in a similar program.",
      ),
      h2("Recurring donations and cancellations"),
      p(
        "Monthly gifts continue until you cancel. You can change or cancel a monthly gift at any time by contacting us, and the change takes effect before the next payment.",
      ),
      h2("Refunds"),
      p(
        "If you made a mistake with your gift, contact us within 30 days and we will refund it. Refunds are returned to the original payment method.",
      ),
      h2("Receipts"),
      p(
        "You will receive an email receipt for every gift. US donors can use it for their tax records. Please keep it, as we cannot reissue receipts for gifts more than three years old.",
      ),
      h2("Donor privacy"),
      p(
        "We never sell or share donor information. Your name is shown publicly only if you choose to, and you can always give anonymously. See our ",
        a("Privacy Policy", "/privacy"),
        " for details.",
      ),
      h2("Contact us"),
      contact,
    ),
  },
];
