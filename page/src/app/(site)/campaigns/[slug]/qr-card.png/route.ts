import { getCampaignPaymentLink } from "@/lib/content/campaigns";
import { linkQrPng } from "@/lib/qr";

/** "Card only" QR (PNG): straight to the campaign's Stripe Payment Link. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/campaigns/[slug]/qr-card.png">,
) {
  const link = await getCampaignPaymentLink((await params).slug);
  if (!link) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await linkQrPng(link.url)), {
    headers: {
      "content-type": "image/png",
      "cache-control": "public, max-age=3600",
    },
  });
}
