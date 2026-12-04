import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { Marquee } from "@/components/motion/marquee";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { FormPlaceholder } from "@/components/sections/form-placeholder";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getPartners } from "@/lib/content/people";
import { getPage, getSiteSettings } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("partner");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/get-involved/partner" },
  };
}

export default async function PartnerPage() {
  const [page, settings, partners] = await Promise.all([
    getPage("partner"),
    getSiteSettings(),
    getPartners(),
  ]);

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Get involved" },
            { label: "Partner" },
          ]}
          actions={
            <Button href="#start" variant="donate">
              Start a partnership
            </Button>
          }
        />

        <Section>
          <SectionHeading
            eyebrow={page.intro.eyebrow}
            title={page.intro.heading}
            intro={page.intro.body}
          />
          <h3 className="sr-only">{page.partnerTypes.heading}</h3>
          <Stagger as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {page.partnerTypes.items.map((item) => (
              <StaggerItem
                as="li"
                key={item.title}
                className="flex flex-col gap-4 rounded-card bg-mist p-7"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-pine text-amber">
                  <Icon name={item.icon} className="size-6" />
                </span>
                <h4 className="font-display text-lg font-extrabold text-ink">
                  {item.title}
                </h4>
                <p className="text-muted">{item.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>

        <Section tone="amber">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="flex flex-col gap-6">
              <p className="font-display text-eyebrow font-bold text-ink uppercase">
                {page.products.eyebrow}
              </p>
              <h2 className="text-h2 font-extrabold">
                {page.products.heading}
              </h2>
              <p className="text-lead">{page.products.body}</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {page.products.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 rounded-2xl bg-white/70 p-4 font-medium text-ink"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-5 shrink-0 text-red-strong"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <Reveal direction="left">
              <MediaImage
                media={page.products.image}
                className="rounded-card shadow-lift"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </Reveal>
          </div>
        </Section>

        {partners.length > 0 && (
          <Section space="sm">
            <p className="mb-8 text-center font-display text-eyebrow font-bold text-muted uppercase">
              {page.supporters.heading}
            </p>
            <Marquee
              label={page.supporters.heading}
              fade="white"
              duration={32}
              gap="1.5rem"
            >
              {partners.map((p) => (
                <div
                  key={p.slug}
                  className="w-48 overflow-hidden rounded-2xl border border-line"
                >
                  <MediaImage
                    media={p.logo}
                    placeholderLabel={p.name}
                    sizes="192px"
                  />
                </div>
              ))}
            </Marquee>
          </Section>
        )}

        <Section tone="mist" id="start" className="scroll-mt-24">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <SectionHeading
              eyebrow={page.form.eyebrow}
              title={page.form.heading}
              intro={page.form.body}
            />
            <FormPlaceholder
              purpose="partnership"
              email={
                settings.contact.emails[0]?.address ?? "hello@breadhopelife.org"
              }
              subject="Partnership enquiry"
            />
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
