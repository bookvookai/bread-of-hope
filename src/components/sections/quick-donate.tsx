"use client";

import { Heart } from "lucide-react";
import { useId, useState } from "react";
import { cn, formatCurrency } from "@/lib/utils";

type QuickDonateProps = {
  campaignSlug: string;
  campaignTitle: string;
  amounts: number[];
  minAmount: number;
  allowRecurring: boolean;
  className?: string;
};

/**
 * Amount picker that hands off to /donate with the choice pre-filled.
 * Phase 7 turns /donate into Stripe Checkout; this component stays the same.
 * Native radio inputs keep it accessible (arrow keys, labels, form semantics).
 */
export function QuickDonate({
  campaignSlug,
  campaignTitle,
  amounts,
  minAmount,
  allowRecurring,
  className,
}: QuickDonateProps) {
  const id = useId();
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  const [amount, setAmount] = useState<number | "custom">(
    amounts[1] ?? amounts[0] ?? 25,
  );
  const [custom, setCustom] = useState("");

  const value = amount === "custom" ? Number(custom) : amount;
  const valid = Number.isFinite(value) && value >= minAmount;
  const params = new URLSearchParams({
    campaign: campaignSlug,
    amount: String(valid ? value : ""),
    frequency,
  });
  const href = `/donate?${params.toString()}`;

  const segment = (key: "once" | "monthly", label: string) => (
    <label
      className={cn(
        "flex h-11 flex-1 cursor-pointer items-center justify-center rounded-pill font-display text-sm font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-strong",
        frequency === key
          ? "bg-ink text-white"
          : "text-ink hover:bg-mist-strong",
      )}
    >
      <input
        type="radio"
        name={`${id}-frequency`}
        value={key}
        checked={frequency === key}
        onChange={() => setFrequency(key)}
        className="sr-only"
      />
      {label}
    </label>
  );

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {allowRecurring && (
        <fieldset>
          <legend className="sr-only">How often?</legend>
          <div className="flex gap-1 rounded-pill bg-mist p-1">
            {segment("once", "One-time")}
            {segment("monthly", "Monthly")}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-3 font-display text-sm font-bold text-ink">
          Choose an amount <span className="font-normal text-muted">(USD)</span>
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {amounts.map((a) => (
            <label
              key={a}
              className={cn(
                "flex h-12 cursor-pointer items-center justify-center rounded-2xl border-2 font-display font-bold transition-[background-color,border-color,color,scale] duration-200 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-strong",
                amount === a
                  ? "border-red-strong bg-red-strong text-white"
                  : "border-mist-strong bg-white text-ink hover:border-ink",
              )}
            >
              <input
                type="radio"
                name={`${id}-amount`}
                value={a}
                checked={amount === a}
                onChange={() => setAmount(a)}
                className="sr-only"
              />
              {formatCurrency(a)}
            </label>
          ))}
          <label
            className={cn(
              "flex h-12 cursor-pointer items-center justify-center rounded-2xl border-2 font-display text-sm font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-strong",
              amount === "custom"
                ? "border-red-strong bg-red-soft text-red-deep"
                : "border-mist-strong bg-white text-ink hover:border-ink",
            )}
          >
            <input
              type="radio"
              name={`${id}-amount`}
              value="custom"
              checked={amount === "custom"}
              onChange={() => setAmount("custom")}
              className="sr-only"
            />
            Other
          </label>
        </div>
        {amount === "custom" && (
          <div className="mt-3">
            <label htmlFor={`${id}-custom`} className="sr-only">
              Custom amount in US dollars
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-5 -translate-y-1/2 font-display font-bold text-muted"
              >
                $
              </span>
              <input
                id={`${id}-custom`}
                type="number"
                inputMode="decimal"
                min={minAmount}
                step="1"
                autoFocus
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                aria-describedby={`${id}-hint`}
                aria-invalid={custom !== "" && !valid ? true : undefined}
                className="h-12 w-full rounded-2xl border-2 border-mist-strong bg-white pr-4 pl-9 font-display font-bold text-ink outline-none focus:border-ink aria-invalid:border-red-strong"
              />
            </div>
            <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
              Minimum {formatCurrency(minAmount)}.
            </p>
          </div>
        )}
      </fieldset>

      <a
        href={valid ? href : undefined}
        aria-disabled={!valid || undefined}
        onClick={(e) => {
          if (!valid) e.preventDefault();
        }}
        className={cn(
          "group inline-flex h-14 items-center justify-center gap-2 rounded-pill bg-red-strong px-8 font-display font-bold text-white shadow-glow-red transition-colors hover:bg-red-deep",
          !valid && "pointer-events-none opacity-50",
        )}
      >
        <Heart
          aria-hidden="true"
          className="size-4 fill-current transition-transform duration-300 ease-spring group-hover:scale-125"
        />
        {valid
          ? `Give ${formatCurrency(value)}${frequency === "monthly" ? " a month" : ""}`
          : "Enter an amount"}
      </a>
      <p className="text-center text-xs text-muted">
        Giving to{" "}
        <span className="font-semibold text-ink">{campaignTitle}</span>. Secure
        checkout.
      </p>
    </div>
  );
}
