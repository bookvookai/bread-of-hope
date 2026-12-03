import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialIcon, platformLabel } from "@/components/ui/social-icon";
import { getSiteSettings } from "@/lib/content/site";
import { Container } from "./container";
import { DesktopNav } from "./desktop-nav";
import { HeaderBar } from "./header-bar";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

/** Global header: utility bar (scrolls away) + sticky main bar. */
export async function SiteHeader() {
  const settings = await getSiteSettings();
  const { contact, socials } = settings;
  const email = contact.emails[0];
  const phone = contact.phones[0];
  const address = [
    contact.address.lines.join(" "),
    contact.address.city,
    `${contact.address.region} ${contact.address.postalCode}`,
  ].join(", ");

  const socialLinks = (tone: "light" | "dark") => (
    <ul className="flex items-center gap-1">
      {socials.map((s) => (
        <li key={s.platform}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${platformLabel[s.platform]} (opens in a new tab)`}
            className={
              tone === "dark"
                ? "grid size-8 place-items-center rounded-pill text-white/80 transition-colors [--li-fg:var(--color-pine-deep)] hover:bg-white/10 hover:text-white"
                : "grid size-10 place-items-center rounded-pill bg-mist text-ink transition-colors [--li-fg:var(--color-mist)] hover:bg-ink hover:text-white hover:[--li-fg:var(--color-ink)]"
            }
          >
            <SocialIcon platform={s.platform} className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-pill bg-ink px-5 py-3 font-display font-bold text-white transition-transform focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      {/* Utility bar */}
      <div data-tone="pine" className="bg-pine-deep text-sm text-white/80">
        <Container className="flex h-10 items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-6">
            <span className="hidden items-center gap-2 truncate md:flex">
              <MapPin
                aria-hidden="true"
                className="size-4 shrink-0 text-amber"
              />
              {address}
            </span>
            {phone && (
              <a
                href={`tel:${phone.number.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 hover:text-white md:hidden"
              >
                <Phone aria-hidden="true" className="size-4 text-amber" />
                {phone.number}
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email.address}`}
                className="hidden items-center gap-2 hover:text-white sm:flex"
              >
                <Mail aria-hidden="true" className="size-4 text-amber" />
                {email.address}
              </a>
            )}
          </div>
          {socialLinks("dark")}
        </Container>
      </div>

      <HeaderBar>
        <Container className="flex h-18 items-center justify-between gap-4 transition-[height] duration-300 group-data-scrolled/header:h-16 lg:h-20">
          <Logo />
          <DesktopNav items={settings.mainNav} />
          <div className="flex items-center gap-2">
            <Button
              href={settings.primaryCta.href}
              variant="donate"
              className="h-10 px-4 text-sm sm:h-12 sm:px-6 sm:text-[0.9375rem]"
            >
              {settings.primaryCta.label}
            </Button>
            <MobileNav
              items={settings.mainNav}
              cta={settings.primaryCta}
              footer={
                <div className="flex flex-col gap-4 text-sm text-muted">
                  {email && (
                    <a
                      href={`mailto:${email.address}`}
                      className="flex items-center gap-2 font-medium text-ink"
                    >
                      <Mail aria-hidden="true" className="size-4 text-red" />
                      {email.address}
                    </a>
                  )}
                  {phone && (
                    <a
                      href={`tel:${phone.number.replace(/[^\d+]/g, "")}`}
                      className="flex items-center gap-2 font-medium text-ink"
                    >
                      <Phone aria-hidden="true" className="size-4 text-red" />
                      {phone.number}
                    </a>
                  )}
                  {socialLinks("light")}
                </div>
              }
            />
          </div>
        </Container>
      </HeaderBar>
    </>
  );
}
