import { getCampaign, getCampaigns } from "@/lib/content/campaigns";
import { campaignQrPng } from "@/lib/qr";

export async function generateStaticParams() {
  const campaigns = await getCampaigns({ status: ["active", "closed"] });
  return campaigns.map((c) => ({ slug: c.slug }));
}

/** 1200px PNG QR code for a campaign page (social posts, slides, WhatsApp). */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/campaigns/[slug]/qr.png">,
) {
  const { slug } = await params;
  const campaign = await getCampaign(slug);
  if (!campaign || campaign.status === "draft")
    return new Response("Not found", { status: 404 });
  const png = await campaignQrPng(slug);
  return new Response(new Uint8Array(png), {
    headers: {
      "content-type": "image/png",
      "cache-control": "public, max-age=86400",
    },
  });
}
