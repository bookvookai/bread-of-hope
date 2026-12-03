"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

/** Copies a URL to the clipboard and confirms (announced to screen readers). */
export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            window.prompt("Copy this link:", url);
          }
        }}
        aria-label="Copy link"
        className="grid size-10 place-items-center rounded-pill bg-mist text-ink transition-colors hover:bg-ink hover:text-white"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-4 text-teal-strong" />
        ) : (
          <Link2 aria-hidden="true" className="size-4" />
        )}
      </button>
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </>
  );
}
