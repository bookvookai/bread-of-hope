import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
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

// Full defaults (OG image, icons, per-page descriptions) land in P1.7.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bread of Hope | Feeding the body, soul, and spirit",
    template: "%s | Bread of Hope",
  },
  description:
    "Bread of Hope is a 501(c)(3) nonprofit bringing hope to children across the globe through food, education, healthcare and mission.",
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
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
