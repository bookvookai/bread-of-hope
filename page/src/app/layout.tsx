import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { HydrationMarker } from "@/components/hydration-marker";
import { CustomCursor } from "@/components/layout/custom-cursor";
import { PageScrollbar } from "@/components/layout/page-scrollbar";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { siteUrl } from "@/lib/site";
import { sanityConfigured } from "@/sanity/env";
import { SanityLive } from "@/sanity/lib/live";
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

// Reey (the original theme's script face), subset to the "Watch Video" glyphs.
const reey = localFont({
  src: "../assets/fonts/reey-watch-video.woff2",
  variable: "--font-reey",
  display: "swap",
  preload: false,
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

/** Runs before first paint: hide the native scrollbar only where ours will show (no layout shift). */
const scrollbarBootstrap = `try{if(matchMedia("(any-pointer: fine) and (forced-colors: none)").matches)document.documentElement.classList.add("has-page-scrollbar")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The bootstrap script below adds a class before hydration.
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${reey.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scrollbarBootstrap }} />
        {/* Without JS, scroll-reveal content must still be visible. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;translate:none!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        {children}
        <RevealObserver />
        <HydrationMarker />
        <PageScrollbar />
        <CustomCursor />
        {/* Published Studio changes reach open pages within seconds. */}
        {sanityConfigured && <SanityLive />}
      </body>
    </html>
  );
}
