"use client";

import { Download, QrCode } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";

/**
 * "Show QR code": the campaign page as a QR code for flyers, banners and
 * slides, with PNG (everyday) and SVG (print, any size) downloads.
 */
export function QrDialog({ slug, title }: { slug: string; title: string }) {
  const base = `/campaigns/${slug}`;
  const link =
    "inline-flex h-11 items-center justify-center gap-2 rounded-pill px-5 text-sm font-bold transition-colors";
  return (
    <Dialog
      size="sm"
      title="QR code"
      description={`Print it on flyers, banners or slides. Scanning it opens the “${title}” page, where people can give by card or in naira.`}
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
      {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG, no optimisation needed */}
      <img
        src={`${base}/qr.svg`}
        alt={`QR code linking to the ${title} campaign page`}
        width={320}
        height={320}
        className="mx-auto block size-64 border border-line sm:size-72"
      />
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a
          href={`${base}/qr.png`}
          download={`bread-of-hope-${slug}-qr.png`}
          className={`${link} bg-red-strong text-white hover:bg-red-deep`}
        >
          <Download aria-hidden="true" className="size-4" />
          Download PNG
        </a>
        <a
          href={`${base}/qr.svg`}
          download={`bread-of-hope-${slug}-qr.svg`}
          className={`${link} border border-line text-ink hover:bg-mist`}
        >
          <Download aria-hidden="true" className="size-4" />
          SVG for print
        </a>
      </div>
    </Dialog>
  );
}
