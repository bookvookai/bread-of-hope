import { BridgepayFrame } from "@/components/campaign/bridgepay-frame";
import {
  bridgepayEmbedUrl,
  bridgepayTheme,
  parseBridgepay,
} from "@/lib/bridgepay";

/**
 * "Give in naira": BridgePay's widget (campaign, naira raised, contributors,
 * days left and its own Donate button, which opens BridgePay in a new tab).
 * Built from the embed code
 * staff paste into the campaign; hidden when there is none or it can't be
 * read. In development an outline shows where it will appear.
 */
export function BridgepayWidget({
  embed,
  matchStyle,
  campaignTitle,
}: {
  embed: string | undefined;
  /** Add Bread of Hope's styling to the widget (on by default). */
  matchStyle: boolean;
  campaignTitle: string;
}) {
  const link = parseBridgepay(embed);

  if (!link) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-1 border-2 border-dashed border-line p-6 text-center text-sm text-muted">
        <p className="font-semibold text-pine">BridgePay widget goes here</p>
        <p>
          {embed
            ? "The pasted embed code isn’t a BridgePay link we recognise."
            : "Paste the campaign’s embed code from the BridgePay Business app."}
        </p>
        <p className="text-xs">(Only shown in development.)</p>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <BridgepayFrame
        src={bridgepayEmbedUrl(link, matchStyle ? bridgepayTheme : undefined)}
        origin={link.origin}
        title={`Give in naira to ${campaignTitle} through BridgePay`}
      />
    </div>
  );
}
