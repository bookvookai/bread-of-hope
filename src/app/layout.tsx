import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { HydrationMarker } from "@/components/hydration-marker";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "Bread of Hope is a 501(c)(3) nonprofit bringing hope to children across the globe through food, education, healthcare and mission.";

/**
 * Site-wide metadata defaults. Pages override title/description (and, from
 * P9, their own OG images). Icons and the default OG image come from the
 * file conventions in this folder (icon.svg, apple-icon.tsx, opengraph-image.tsx).
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Bread of Hope",
  title: {
    default: "Bread of Hope | Feeding the body, soul, and spirit",
    template: "%s | Bread of Hope",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Bread of Hope",
    locale: "en_US",
    title: "Bread of Hope | Feeding the body, soul, and spirit",
    description,
  },
  twitter: {
    card: "summary_large_image",
    site: "@breadofhopefdn",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#144047",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <head>
        {/* Without JS, scroll-reveal content must still be visible. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;translate:none!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        {children}
        <RevealObserver />
        <HydrationMarker />
      </body>
    </html>
  );
}
