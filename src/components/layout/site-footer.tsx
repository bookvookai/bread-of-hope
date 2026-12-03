import { Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SocialIcon, platformLabel } from "@/components/ui/social-icon";
import { getSiteSettings } from "@/lib/content/site";
import { Container } from "./container";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const { contact, socials, legal, newsletter } = settings;

  return (
    <footer data-tone="pine" className="mt-auto bg-pine-deep text-white/75">
      {/* Newsletter + donate band */}
      <div id="newsletter" className="scroll-mt-24 bg-pine">
        <Container className="grid gap-10 py-14 md:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div className="flex flex-col gap-3">
            <p className="font-display text-eyebrow font-bold text-amber uppercase">
              Stay in touch
            </p>
            <h2 className="text-h3 font-extrabold text-white">
              {newsletter.heading}
            </h2>
            <p className="max-w-lg text-white/75">{newsletter.body}</p>
          </div>
          <NewsletterForm
            fallbackEmail={
              contact.emails[0]?.address ?? "hello@breadhopelife.org"
            }
          />
        </Container>
      </div>

      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,1fr)] lg:gap-8">
        <div className="flex flex-col gap-6 md:col-span-2 lg:col-span-1">
          <Logo variant="dark" />
          <p className="max-w-xs">{settings.footerBlurb}</p>
          <div>
            <Button href={settings.primaryCta.href} variant="donate">
              {settings.primaryCta.label}
            </Button>
          </div>
        </div>

        {settings.footerColumns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-5 font-display text-base font-bold text-white">
              {col.title}
            </h2>
            <ul className="flex flex-col gap-3">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link
                    href={l.href}
                    className="transition-colors hover:text-amber"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <Container>
        <div className="grid gap-6 border-t border-white/10 py-8 text-sm md:grid-cols-[1fr_auto] md:items-center">
          <address className="flex flex-col gap-3 not-italic sm:flex-row sm:flex-wrap sm:gap-x-8">
            <span className="flex items-center gap-2">
              <MapPin
                aria-hidden="true"
                className="size-4 shrink-0 text-amber"
              />
              {[
                ...contact.address.lines,
                contact.address.city,
                `${contact.address.region} ${contact.address.postalCode}`,
              ].join(", ")}
            </span>
            {contact.emails.map((e) => (
              <a
                key={e.address}
                href={`mailto:${e.address}`}
                className="flex items-center gap-2 hover:text-amber"
              >
                <Mail
                  aria-hidden="true"
                  className="size-4 shrink-0 text-amber"
                />
                {e.address}
              </a>
            ))}
            {contact.phones.map((p) => (
              <a
                key={p.number}
                href={`tel:${p.number.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 hover:text-amber"
              >
                <Phone
                  aria-hidden="true"
                  className="size-4 shrink-0 text-amber"
                />
                {p.number}
                <span className="sr-only"> ({p.label})</span>
              </a>
            ))}
          </address>
          <ul className="flex items-center gap-2">
            {socials.map((s) => (
              <li key={s.platform}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${platformLabel[s.platform]} (opens in a new tab)`}
                  className="grid size-10 place-items-center rounded-pill bg-white/10 text-white transition-colors [--li-fg:var(--color-pine-deep)] hover:bg-amber hover:text-ink hover:[--li-fg:var(--color-amber)]"
                >
                  <SocialIcon platform={s.platform} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/70 md:flex-row md:items-center md:justify-between">
          <p>
            {legal.statement} Tax ID (EIN): {legal.ein}. Foreign registration:{" "}
            {legal.foreignRegistration}.
          </p>
          <p className="shrink-0">
            © <CurrentYear /> {settings.orgName} All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
