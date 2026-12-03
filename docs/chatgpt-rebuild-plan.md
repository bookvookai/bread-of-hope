# Bread of Hope Website Rebuild Plan

**Project:** Bread of Hope Digital Transformation: Website Redesign &
CMS Migration\
**Prepared:** 2 December 2026\
**Proposed stack:** Next.js, TypeScript, Sanity CMS, Tailwind CSS,
Vercel\
**Planning status:** Preliminary proposal pending client discovery and
payment-provider confirmation

------------------------------------------------------------------------

## 1. Executive summary

Rebuild the existing WordPress website as a modern, maintainable Next.js
website backed by Sanity CMS.

The goal is not simply to reproduce the current website with a new
visual design. The rebuild should improve the organisation's digital
presence, make content management straightforward for staff, reduce
reliance on WordPress plugins, improve donation journeys, and establish
a platform that can grow with its programmes and campaigns.

Bread of Hope appears to be a US-registered nonprofit with operations
and programmes in Nigeria. Its legal and operating structure should be
confirmed with the organisation before finalising payment, currency,
tax-receipt, and legal-disclosure requirements.

**Recommended initial commercial proposal:** - Development fee:
**\$3,800** - Indicative naira equivalent: **₦5,700,000** - Timeline:
**5 weeks**, allowing up to **6 weeks** for content, payment-provider,
or approval delays.

The naira amount uses a planning conversion rate of **₦1,500 per
US\$1**, not a live bank or settlement quote. Recalculate the naira
amount when issuing the formal quotation.

------------------------------------------------------------------------

## 2. Existing website and audit notes

Website: https://breadhopelife.org/

The publicly visible site includes: - Homepage and organisation
introduction - About, mission, vision, and impact information -
Programmes and initiatives - Fundraising campaigns - Donation journeys -
Volunteer and community information - Team and supporter information -
Testimonials - News and articles - Contact information and forms - Photo
and video content

### Issues to investigate and address

The public website has shown content inconsistencies that should be
corrected during the rebuild, including: - Repeated or inconsistent
impact figures - Campaigns that may be duplicated or out of date - Old
campaigns remaining visible - Donation information that should be
checked against verified organisational details - Content that appears
to contain placeholder information

These are observations from the public website, not a diagnosis of the
WordPress installation. The WordPress admin, plugin list, hosting
configuration, payment dashboard, and transaction logs have not been
inspected. The exact cause of plugin failures therefore remains
unconfirmed.

### Existing payment processor: verification required

**Do not assume Stripe or PayPal is currently powering the live donation
form.**

Before implementation, inspect the live donation flow and, if possible,
the WordPress admin/plugin configuration and payment-provider account.
Record: - Provider name(s) - Whether checkout is hosted or embedded -
Supported currencies - One-time and recurring payment support - Webhook
configuration - Refund and failed-payment handling - Whether
campaign-specific donation tracking exists

The payment provider currently used by the live website remains
**unverified** in this plan until the checkout flow and/or administrator
configuration are inspected. Do not represent a provider as confirmed
based only on a logo or mention on a page.

------------------------------------------------------------------------

## 3. Proposed technology stack

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                Next.js App Router      Website, routing,
                                                  server rendering, SEO

  Language                TypeScript              Type safety across
                                                  application code

  CMS                     Sanity                  Structured content and
                                                  editorial management

  Styling                 Tailwind CSS            Responsive design
                                                  system

  Hosting                 Vercel or suitable      Deployment and hosting
                          production host         

  Payments                Existing provider,      Secure donation
                          Stripe, PayPal, and     processing
                          Bachs (pending          
                          verification)           

  Email                   Suitable transactional  Donation receipts and
                          email provider          form notifications
  -----------------------------------------------------------------------

Use Sanity Studio as the content administration interface. Do not build
a separate custom admin dashboard unless discovery identifies a genuine
requirement that Sanity cannot satisfy.

------------------------------------------------------------------------

## 4. Content model and CMS requirements

Create structured Sanity document types for:

  -----------------------------------------------------------------------
  Content type                        Editable information
  ----------------------------------- -----------------------------------
  Site settings                       Logo, navigation, footer, contact
                                      details, social links

  Pages                               Static and flexible content pages

  Programmes                          Name, description, images,
                                      outcomes, related campaigns

  Campaigns                           Goal, currency, deadline, status,
                                      imagery, donation link

  Blog posts                          Title, author, category, body,
                                      images, publication date

  Team members                        Name, role, biography, photograph

  Volunteers                          Profile, role, description,
                                      optional contact details

  Testimonials                        Quote, attribution, role, image,
                                      approval status

  Impact statistics                   Metric, value, label, date/context

  Partners                            Organisation name, logo, website,
                                      description

  Events                              Title, date, venue, description,
                                      status

  Galleries                           Photos, videos, captions,
                                      categories
  -----------------------------------------------------------------------

CMS capabilities: - Draft and published states - Editorial preview
before publishing - Role-based access for administrators and editors -
Image uploads, cropping, and focal points - SEO title, description, and
social sharing image - Reusable page sections - Scheduled publishing
where supported by the selected plan - Validation for required fields
and campaign dates

A staff member should be able to create a campaign, upload images, enter
a target and deadline, and publish it without a code change.

------------------------------------------------------------------------

## 5. Proposed sitemap

1.  Home
2.  About Us
    -   Our Story
    -   Mission and Vision
    -   Our Team
    -   Our Impact
3.  Our Work
    -   Programmes
    -   Programme Details
    -   Impact Stories
4.  Get Involved
    -   Volunteer
    -   Partner With Us
    -   Become a Supporter
5.  Campaigns
    -   Active Campaigns
    -   Campaign Details
6.  News & Stories
    -   Articles
    -   Article Details
7.  Gallery
    -   Photos
    -   Videos
8.  Contact
9.  Donate

Use reusable templates for programme, campaign, and article detail pages
rather than building every page independently.

------------------------------------------------------------------------

## 6. Donation and payment architecture

Sanity should manage campaign content and metadata. It should not store
payment card details or be treated as the payment ledger.

Recommended flow:

1.  Visitor selects a campaign and donation amount.
2.  Next.js validates the donation request and creates a checkout
    session with the selected provider.
3.  The provider securely processes payment.
4.  A verified webhook confirms the transaction.
5.  The application records the verified donation in a suitable database
    or payment-provider reporting system.
6.  Campaign totals are updated from verified payment records.
7.  The donor receives an appropriate confirmation or receipt.

### Payment providers to evaluate

  -----------------------------------------------------------------------
  Provider                Status                  Required action
  ----------------------- ----------------------- -----------------------
  Current live provider   Unknown / unverified    Inspect the live
                                                  checkout and WordPress
                                                  configuration

  Stripe                  Conditional option      Confirm the
                                                  organisation's legal
                                                  entity, country
                                                  eligibility, bank
                                                  account, and required
                                                  documents

  PayPal                  Conditional option      Confirm account
                                                  ownership, country
                                                  eligibility,
                                                  currencies, and
                                                  nonprofit features

  Bachs                   Pending confirmation    Confirm the exact
                                                  provider/product name,
                                                  supported country,
                                                  nonprofit onboarding
                                                  requirements,
                                                  currencies, API
                                                  documentation,
                                                  webhooks, refunds, and
                                                  recurring-payment
                                                  support
  -----------------------------------------------------------------------

**Bachs is included as a pending payment-provider option at the client's
request.** Its identity, capabilities, and integration requirements have
not yet been verified. Do not commit to an integration estimate until
the exact provider and technical documentation are supplied.

The client is to confirm whether it has the necessary documentation and
an eligible legal entity/bank setup to open a Stripe account. Do not
assume that Nigerian operations alone establish Stripe account
eligibility. The organisation's US registration may be relevant, but the
actual account owner, entity, bank details, and compliance requirements
must be checked with Stripe.

### Donation features in scope, subject to provider capability

-   One-time donations
-   Monthly recurring donations
-   Preset and custom amounts
-   Campaign-specific donation links
-   Donor details
-   Secure hosted checkout or provider-approved embedded checkout
-   Verified webhooks
-   Donation confirmation emails
-   Campaign fundraising progress
-   Basic donation records and reporting

### Important payment safeguards

-   Never store raw card details.
-   Verify webhook signatures.
-   Make webhook processing idempotent.
-   Do not mark a donation as paid based only on a browser redirect.
-   Support failed, pending, refunded, and disputed payment states where
    the provider exposes them.
-   Clarify donation currencies and campaign currency conversion rules.
-   Confirm receipt wording and tax treatment with the organisation.

------------------------------------------------------------------------

## 7. Design direction

Build a warm, trustworthy, people-focused nonprofit experience.

Design principles: - Strong photography and authentic programme
storytelling - Clear typography and accessible contrast - Restrained
motion and purposeful interaction - Mobile-first responsive layouts -
Clear donation calls to action - Visible impact evidence without
unsupported claims - Consistent reusable components - Accessible
navigation, forms, and donation controls

Avoid excessive animation or decorative effects that compete with the
organisation's mission.

------------------------------------------------------------------------

## 8. Delivery timeline

Estimated duration: **5 weeks**, with a contingency allowance up to **6
weeks**.

### Week 1 --- Discovery and design

-   Confirm scope, stakeholders, and target audiences
-   Inspect existing WordPress setup and donation flow
-   Confirm provider and account ownership
-   Review existing pages, assets, and content
-   Agree sitemap and user journeys
-   Establish visual direction and responsive UI designs

### Week 2 --- Foundation and CMS

-   Set up Next.js and TypeScript
-   Configure Sanity project and Studio
-   Implement content schemas
-   Configure media handling and previews
-   Build global layout, navigation, and design-system components

### Week 3 --- Website implementation

-   Homepage
-   About and organisation pages
-   Programme and campaign pages
-   Team and volunteer pages
-   Blog and article templates
-   Gallery and contact pages
-   Responsive behaviour

### Week 4 --- Payments, migration, and SEO

-   Integrate the confirmed payment provider(s)
-   Implement secure checkout and webhooks
-   Implement donation confirmation flow
-   Migrate approved content and media
-   Configure metadata, sitemap, canonical URLs, and redirects
-   Configure editorial preview and publishing workflow

### Week 5 --- QA, launch, and handover

-   Responsive and cross-browser testing
-   Accessibility and performance checks
-   Test successful, failed, pending, and refunded payment cases where
    supported
-   Validate migrated content and redirects
-   Client review and final fixes
-   Production deployment
-   CMS training and handover documentation

### Schedule dependencies

The five-week estimate assumes timely access to: - WordPress
administrator and hosting access - Existing payment-provider dashboard
or administrator - Brand assets and original media - Approved copy and
campaign information - Payment-provider onboarding and API credentials -
Client feedback and approvals

If payment onboarding, content approval, or Bachs documentation is
delayed, the schedule may extend. The website build and CMS work can
proceed while provider onboarding is pending, but the payment
integration and launch acceptance criteria must be agreed.

------------------------------------------------------------------------

## 9. Proposed budget

### Recommended package

**US\$3,800**\
**₦5,700,000** at the planning rate of ₦1,500 per US\$1.

  Workstream                                    USD              NGN
  ----------------------------------- ------------- ----------------
  Discovery and UI/UX design                  \$500         ₦750,000
  Next.js frontend development              \$1,000       ₦1,500,000
  Sanity CMS and schemas                      \$650         ₦975,000
  Donation integration                        \$650         ₦975,000
  Content migration and SEO                   \$400         ₦600,000
  Testing, deployment, and training           \$400         ₦600,000
  Project management and handover             \$200         ₦300,000
  **Total**                             **\$3,800**   **₦5,700,000**

The naira figures are indicative, based on a planning exchange rate of
₦1,500/USD. Confirm the exchange rate and payment currency at quotation
time. If the client pays in USD, the USD project fee is the controlling
amount unless otherwise agreed.

### Alternative packages

  ---------------------------------------------------------------------------------
  Package                          USD        NGN at ₦1,500/USD Scope
  --------------- -------------------- ------------------------ -------------------
  Essential                    \$2,500               ₦3,750,000 Website, CMS, basic
                                                                donation-provider
                                                                integration

  Recommended                  \$3,800               ₦5,700,000 Full redesign, CMS,
                                                                campaigns, donation
                                                                integration,
                                                                migration

  Extended            \$5,000--\$6,000   ₦7,500,000--₦9,000,000 Recommended scope
                                                                plus expanded
                                                                reporting and
                                                                additional
                                                                integrations
  ---------------------------------------------------------------------------------

The Essential package requires a reduced scope and should not be
interpreted as the complete recommended deliverable.

### Payment milestones

  Milestone                                 Percentage           USD              NGN
  --------------------------------------- ------------ ------------- ----------------
  Project commencement                             40%       \$1,520       ₦2,280,000
  Design approval and core development             30%       \$1,140       ₦1,710,000
  Testing, final approval, and handover            30%       \$1,140       ₦1,710,000
  **Total**                                   **100%**   **\$3,800**   **₦5,700,000**

### Exclusions and assumptions

Unless separately agreed, the project fee excludes: - Payment-provider
transaction fees - Paid hosting or CMS upgrades - Domain purchase or
renewal - Paid email services - Third-party subscriptions - Provider
onboarding or legal/compliance costs - Extensive copywriting,
translation, or new photography - Custom donor CRM or accounting
integrations - Custom functionality not described in the agreed scope

The budget assumes the existing brand identity and most existing content
can be reused. Significant content creation or a substantially more
complex donation system may require a revised quote.

------------------------------------------------------------------------

## 10. Pre-project confirmation checklist

-   [ ] Confirm the organisation's legal entity and country of
    registration.
-   [ ] Confirm the organisation's operating and donation currencies.
-   [ ] Inspect and identify the current live donation payment
    processor.
-   [ ] Obtain access to the WordPress administrator and hosting.
-   [ ] Confirm whether existing Stripe and PayPal accounts will be
    retained.
-   [ ] Confirm whether the organisation has the documents and eligible
    entity/bank setup required for Stripe.
-   [ ] Confirm the exact Bachs provider/product and obtain its API
    documentation.
-   [ ] Confirm Bachs country support, currencies, recurring payments,
    webhooks, refunds, and onboarding requirements.
-   [ ] Decide which content and historical campaigns should be
    migrated.
-   [ ] Confirm CMS users and editorial permissions.
-   [ ] Approve sitemap, visual direction, budget, and milestones.
-   [ ] Confirm the launch date and stakeholder review turnaround.

------------------------------------------------------------------------

## 11. Final recommendation

Proceed with the Next.js + Sanity rebuild.

Use a five-week delivery plan with a sixth-week contingency. Quote the
recommended scope at **US\$3,800**, or an indicative **₦5,700,000**
using the planning conversion rate stated above.

Keep the existing donation provider as an investigation item until
verified. Evaluate Stripe, PayPal, and Bachs as possible options, but
only commit to providers after account eligibility, documentation, API
capability, and payment flows are confirmed.

The strongest outcome is a maintainable nonprofit website with a
genuinely usable CMS and a secure, provider-independent donation
architecture.
