import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { FormPlaceholder } from "@/components/sections/form-placeholder";
import { MapEmbed } from "@/components/sections/map-embed";
import { SocialIcon, platformLabel } from "@/components/ui/social-icon";
import { getPage, getSiteSettings } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("contact");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const [page, settings] = await Promise.all([
    getPage("contact"),
    getSiteSettings(),
  ]);
  const { contact, socials } = settings;
  const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

  const cards = [
    {
      icon: Mail,
      title: "Email",
      items: contact.emails.map((e) => ({
        label: e.label,
        value: e.address,
        href: `mailto:${e.address}`,
      })),
    },
    {
      icon: Phone,
      title: "Phone",
      items: contact.phones.map((p) => ({
        label: p.label,
        value: p.number,
        href: tel(p.number),
      })),
    },
    {
      icon: MapPin,
      title: "Office",
      items: [
        {
          label: "United States",
          value: [
            ...contact.address.lines,
            `${contact.address.city}, ${contact.address.region} ${contact.address.postalCode}`,
          ].join(", "),
          href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.mapQuery)}`,
        },
      ],
    },
  ];

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        />

        <Section>
          <SectionHeading
            eyebrow={page.intro.eyebrow}
            title={page.intro.heading}
            intro={page.intro.body}
          />
          <div className="grid gap-5 md:grid-cols-3">
            {cards.map(({ icon: CardIcon, title, items }, i) => (
              <Reveal
                key={title}
                delay={i * 0.08}
                className="flex flex-col gap-5 rounded-card bg-mist p-7"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-red-strong text-white">
                  <CardIcon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="font-display text-xl font-extrabold">{title}</h3>
                <ul className="flex flex-col gap-4">
                  {items.map((item) => (
                    <li key={item.value} className="flex flex-col">
                      <span className="text-sm text-muted">{item.label}</span>
                      <a
                        href={item.href}
                        {...(item.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="font-semibold break-words text-ink underline-offset-4 hover:text-teal-strong hover:underline"
                      >
                        {item.value}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <span className="mr-2 font-display font-bold text-ink">
              Follow us
            </span>
            {socials.map((s) => (
              <a
                key={s.platform}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-pill bg-mist px-4 text-sm font-semibold text-ink transition-colors [--li-fg:var(--color-mist)] hover:bg-ink hover:text-white hover:[--li-fg:var(--color-ink)]"
              >
                <SocialIcon platform={s.platform} />
                {platformLabel[s.platform]}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        </Section>

        <Section tone="mist">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow={page.form.eyebrow}
                title={page.form.heading}
                intro={page.form.body}
              />
              <FormPlaceholder
                purpose="contact"
                email={contact.emails[0]?.address ?? "hello@breadhopelife.org"}
                subject="Enquiry from the website"
              />
            </div>
            <div className="flex flex-col gap-5">
              <h2 className="font-display text-xl font-extrabold">
                {page.map.heading}
              </h2>
              <MapEmbed
                query={contact.mapQuery}
                title={page.map.heading}
                consentNote={page.map.consentNote}
              />
            </div>
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
