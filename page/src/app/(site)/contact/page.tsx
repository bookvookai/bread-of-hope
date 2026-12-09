import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { FormPlaceholder } from "@/components/sections/form-placeholder";
import { MapEmbed } from "@/components/sections/map-embed";
import { SocialIcon, platformLabel } from "@/components/ui/social-icon";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { cn } from "@/lib/utils";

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
      tone: "bg-red-strong text-white",
      items: contact.emails.map((e) => ({
        label: e.label,
        value: e.address,
        href: `mailto:${e.address}`,
      })),
    },
    {
      icon: Phone,
      title: "Phone",
      tone: "bg-amber text-ink",
      items: contact.phones.map((p) => ({
        label: p.label,
        value: p.number,
        href: tel(p.number),
      })),
    },
    {
      icon: MapPin,
      title: "Office",
      tone: "bg-teal-strong text-white",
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

        {/* The original's contact strip: three columns with coloured round
            icons, set over the foot of the banner. */}
        <Container className="relative z-10 -mt-10 md:-mt-14">
          <h2 className="sr-only">{page.intro.heading}</h2>
          <Reveal className="grid bg-white shadow-lift md:grid-cols-3 md:divide-x md:divide-line">
            {[cards[0], cards[2], cards[1]].map(
              ({ icon: CardIcon, title, items, tone }) => (
                <div
                  key={title}
                  className="group/info flex flex-col items-center gap-3 border-b border-line px-6 py-9 text-center last:border-0 md:border-b-0"
                >
                  <span
                    className={cn(
                      "mb-2 grid size-14 place-items-center rounded-full transition-transform duration-500 ease-spring group-hover/info:-translate-y-1 group-hover/info:rotate-[8deg]",
                      tone,
                    )}
                  >
                    <CardIcon aria-hidden="true" className="size-6" />
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-pine">
                    {title}
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {items.map((item) => (
                      <li key={item.value} className="flex flex-col">
                        <span className="text-xs text-muted">{item.label}</span>
                        <a
                          href={item.href}
                          {...(item.href.startsWith("http")
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="font-semibold break-words text-body underline-offset-4 hover:text-red-strong hover:underline"
                        >
                          {item.value}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )}
          </Reveal>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 pb-4">
            <span className="mr-2 font-display font-bold text-pine">
              Follow us
            </span>
            {socials.map((s) => (
              <a
                key={s.platform}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${platformLabel[s.platform]} (opens in a new tab)`}
                className="grid size-11 place-items-center rounded-full bg-mist text-pine transition-colors [--li-fg:var(--color-mist)] hover:bg-red-strong hover:text-white hover:[--li-fg:var(--color-red-strong)]"
              >
                <SocialIcon platform={s.platform} />
              </a>
            ))}
          </div>
        </Container>

        <Section tone="mist" className="mt-12 md:mt-16">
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
