import { getCampaignPaymentLink } from "@/lib/content/campaigns";
import { linkQrSvg } from "@/lib/qr";

/** "Card only" QR: straight to the campaign's Stripe Payment Link. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/campaigns/[slug]/qr-card.svg">,
) {
  const link = await getCampaignPaymentLink((await params).slug);
  if (!link) return new Response("Not found", { status: 404 });
  return new Response(await linkQrSvg(link.url), {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
