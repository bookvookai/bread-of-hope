import { getCampaign, getCampaigns } from "@/lib/content/campaigns";
import { campaignQrSvg } from "@/lib/qr";

export async function generateStaticParams() {
  const campaigns = await getCampaigns({ status: ["active", "closed"] });
  return campaigns.map((c) => ({ slug: c.slug }));
}

/** Print-quality QR code (scales to any size) for a campaign page. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/campaigns/[slug]/qr.svg">,
) {
  const { slug } = await params;
  const campaign = await getCampaign(slug);
  if (!campaign || campaign.status === "draft")
    return new Response("Not found", { status: 404 });
  return new Response(await campaignQrSvg(slug), {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=86400",
    },
  });
}
