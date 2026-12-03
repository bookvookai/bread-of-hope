"use client";

import { ArrowRight, Check } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

// Light client-side check only (keeps zod out of every page's bundle);
// the Server Action in P5 validates properly.
const looksLikeEmail = (value: unknown) =>
  typeof value === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/**
 * Newsletter sign-up UI. Phase 5 wires it to a Server Action + the chosen
 * provider (D6). Until then it validates and tells the visitor honestly that
 * sign-ups open soon, with an email fallback.
 */
export function NewsletterForm({ fallbackEmail }: { fallbackEmail: string }) {
  const id = useId();
  const [status, setStatus] = useState<
    "idle" | "invalid" | "pending-integration"
  >("idle");

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const value = new FormData(e.currentTarget).get("email");
        setStatus(looksLikeEmail(value) ? "pending-integration" : "invalid");
      }}
      className="flex w-full flex-col gap-3"
    >
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email address"
          aria-invalid={status === "invalid" || undefined}
          aria-describedby={`${id}-status`}
          className={cn(
            "h-14 min-w-0 flex-1 rounded-pill border-2 bg-white/10 px-6 text-white transition-colors outline-none placeholder:text-white/60 focus:border-amber focus:bg-white/15",
            status === "invalid" ? "border-amber" : "border-white/25",
          )}
        />
        <button
          type="submit"
          className="group inline-flex h-14 items-center justify-center gap-2 rounded-pill bg-amber px-7 font-display font-bold text-ink transition-colors hover:bg-white"
        >
          Subscribe
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
      <p
        id={`${id}-status`}
        role="status"
        className="min-h-6 text-sm text-white/80"
      >
        {status === "invalid" && "Please enter a valid email address."}
        {status === "pending-integration" && (
          <span className="inline-flex items-center gap-2">
            <Check aria-hidden="true" className="size-4 text-amber" />
            Thank you! Newsletter sign-ups open soon. Until then, email{" "}
            <a
              href={`mailto:${fallbackEmail}?subject=Newsletter`}
              className="font-semibold text-amber underline underline-offset-4"
            >
              {fallbackEmail}
            </a>
            .
          </span>
        )}
      </p>
    </form>
  );
}
