"use client";

import { Download, QrCode } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Kind = "page" | "card";

/**
 * "Show QR code" for flyers, banners and slides, with PNG (everyday) and SVG
 * (print, any size) downloads.
 *
 * - Campaign page (default): works for everyone: card, monthly and naira.
 * - Card only (once the campaign has a Stripe Payment Link): straight to
 *   Stripe's payment page, fastest at events. One-off gifts only.
 */
export function QrDialog({
  slug,
  title,
  hasCardLink = false,
}: {
  slug: string;
  title: string;
  hasCardLink?: boolean;
}) {
  const [kind, setKind] = useState<Kind>("page");
  const base = `/campaigns/${slug}/${kind === "page" ? "qr" : "qr-card"}`;
  const file = `bread-of-hope-${slug}-${kind === "page" ? "qr" : "card-qr"}`;
  const link =
    "inline-flex h-11 items-center justify-center gap-2 rounded-pill px-5 text-sm font-bold transition-colors";

  return (
    <Dialog
      size="sm"
      title="QR code"
      description={
        kind === "page"
          ? `Scanning it opens the “${title}” page, where people can give by card, monthly or in naira.`
          : `Scanning it opens Stripe’s secure payment page for “${title}”. Fastest at events; one-off card gifts only.`
      }
      trigger={
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-pill bg-mist px-4 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
        >
          <QrCode aria-hidden="true" className="size-4" />
          Show QR code
        </button>
      }
    >
      {hasCardLink && (
        <div
          role="radiogroup"
          aria-label="QR code type"
          className="mb-5 grid grid-cols-2 rounded-pill bg-mist p-1"
        >
          {(
            [
              ["page", "Campaign page"],
              ["card", "Card only"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                "h-9 rounded-pill text-sm font-bold transition-colors",
                kind === k
                  ? "bg-white text-pine shadow-card"
                  : "text-muted hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG, no optimisation needed */}
      <img
        key={kind}
        src={`${base}.svg`}
        alt={`QR code linking to the ${title} ${kind === "page" ? "campaign page" : "card payment page"}`}
        width={320}
        height={320}
        className="mx-auto block size-64 border border-line sm:size-72"
      />
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a
          href={`${base}.png`}
          download={`${file}.png`}
          className={`${link} bg-red-strong text-white hover:bg-red-deep`}
        >
          <Download aria-hidden="true" className="size-4" />
          Download PNG
        </a>
        <a
          href={`${base}.svg`}
          download={`${file}.svg`}
          className={`${link} border border-line text-ink hover:bg-mist`}
        >
          <Download aria-hidden="true" className="size-4" />
          SVG for print
        </a>
      </div>
    </Dialog>
  );
}
