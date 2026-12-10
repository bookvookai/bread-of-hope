import QRCode from "qrcode";
import { siteUrl } from "@/lib/site";

/**
 * QR codes for print (flyers, banners, slides). They always point at the
 * campaign page, which works for every donor: card, monthly and naira
 * (BridgePay). UTM tags show scans separately in analytics.
 */
export const campaignQrTarget = (slug: string) =>
  `${siteUrl}/campaigns/${slug}?utm_source=qr&utm_medium=print&utm_campaign=${slug}`;

const options = {
  errorCorrectionLevel: "Q" as const,
  margin: 2,
  // Pine on white: dark enough for every scanner, still on-brand.
  color: { dark: "#144047ff", light: "#ffffffff" },
};

export const campaignQrSvg = (slug: string) =>
  QRCode.toString(campaignQrTarget(slug), { ...options, type: "svg" });

export const campaignQrPng = (slug: string) =>
  QRCode.toBuffer(campaignQrTarget(slug), {
    ...options,
    type: "png",
    width: 1200,
  });

/** QR straight to a Stripe Payment Link ("card only, fastest"). */
export const linkQrSvg = (url: string) =>
  QRCode.toString(url, { ...options, type: "svg" });

export const linkQrPng = (url: string) =>
  QRCode.toBuffer(url, { ...options, type: "png", width: 1200 });
