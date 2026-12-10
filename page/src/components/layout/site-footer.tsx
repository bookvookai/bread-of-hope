import { Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SocialIcon, platformLabel } from "@/components/ui/social-icon";
import { getSiteSettings } from "@/lib/content/site";
import { Container } from "./container";
import { Logo } from "./logo";
import { Tagline } from "./tagline";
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
      {/* Newsletter band (the original's "Subscribe to our newsletter" row).
          Switched on in Studio: Site settings. */}
      {newsletter.show && (
        <div id="newsletter" className="scroll-mt-24 bg-pine">
          <Container className="grid gap-6 py-10 md:py-12 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-center lg:gap-12">
            <div>
              <Tagline invert className="text-sm text-white/85">
                Subscribe to our newsletter
              </Tagline>
              <h2 className="mt-2 text-2xl leading-tight font-extrabold text-white md:text-[1.75rem]">
                {newsletter.heading}
              </h2>
              <p className="mt-2 max-w-lg text-[0.9375rem] text-white/75">
                {newsletter.body}
              </p>
            </div>
            <NewsletterForm
              fallbackEmail={
                contact.emails[0]?.address ?? "hello@breadhopelife.org"
              }
            />
          </Container>
        </div>
      )}

      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 text-[0.9375rem] md:py-14 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-8">
        <div className="col-span-2 flex flex-col gap-5 lg:col-span-1">
          <Logo variant="dark" className="[&_img]:h-12 md:[&_img]:h-13" />
          <p className="max-w-xs leading-relaxed">{settings.footerBlurb}</p>
          <div>
            <Button
              href={settings.primaryCta.href}
              variant="donate"
              size="sm"
              className="h-10 px-5"
            >
              {settings.primaryCta.label}
            </Button>
          </div>
        </div>

        {settings.footerColumns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-4 font-display text-base font-bold text-white">
              {col.title}
              <span
                aria-hidden="true"
                className="mt-2 block h-0.5 w-8 bg-red"
              />
            </h2>
            <ul className="flex flex-col gap-2">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link
                    href={l.href}
                    className="inline-block transition-[color,translate] duration-200 hover:translate-x-1 hover:text-amber"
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
        <div className="grid gap-5 border-t border-white/10 py-6 text-sm md:grid-cols-[1fr_auto] md:items-center">
          <address className="flex flex-col gap-2.5 not-italic sm:flex-row sm:flex-wrap sm:gap-x-7">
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
                  className="grid size-9 place-items-center rounded-pill bg-white/10 text-white transition-colors [--li-fg:var(--color-pine-deep)] hover:bg-amber hover:text-ink hover:[--li-fg:var(--color-amber)]"
                >
                  <SocialIcon platform={s.platform} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-5 text-xs text-white/70 md:flex-row md:items-center md:justify-between">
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
