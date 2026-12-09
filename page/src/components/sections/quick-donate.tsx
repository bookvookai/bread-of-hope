"use client";

import { Heart } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn, formatCurrency } from "@/lib/utils";

type QuickDonateProps = {
  campaignSlug: string;
  campaignTitle: string;
  amounts: number[];
  minAmount: number;
  allowRecurring: boolean;
  /** Pre-selected amount (the original pre-selects $100). */
  defaultAmount?: number;
  /** Panel colour: dark (home "Hope Giver") or light (campaign page). */
  tone?: "dark" | "light";
  /**
   * Until Phase 7: send the donor to this checkout (the campaign's current
   * GiveWP form) instead of /donate. The amount is not carried over.
   */
  checkoutHref?: string;
  className?: string;
};

const money = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/**
 * The original "Make a Donation" form (GiveWP multi-level, Paroti style) for a
 * dark panel: a "$" amount box, square level buttons ($10.00 … $250.00,
 * Custom amount) and a red DONATE button.
 *
 * Built on, not replaced:
 * - Real radio buttons for the levels (arrow keys, screen readers); the amount
 *   box and the levels stay in sync both ways.
 * - The button says what will happen ("Donate $100") and is disabled below
 *   the campaign minimum, with the reason shown.
 * - Optional "Make it monthly" (only when the campaign allows recurring).
 * - Hands off to /donate with the choice pre-filled (Stripe Checkout in Phase 7).
 */
export function QuickDonate({
  campaignSlug,
  campaignTitle,
  amounts,
  minAmount,
  allowRecurring,
  defaultAmount,
  tone = "dark",
  checkoutHref,
  className,
}: QuickDonateProps) {
  const light = tone === "light";
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const initial =
    defaultAmount && amounts.includes(defaultAmount)
      ? defaultAmount
      : (amounts[1] ?? amounts[0] ?? 25);
  const [text, setText] = useState(money(initial));
  const [monthly, setMonthly] = useState(false);

  const value = Number(text.replace(/[^0-9.]/g, ""));
  const valid =
    text.trim() !== "" && Number.isFinite(value) && value >= minAmount;
  const level = amounts.find((a) => a === value);
  const selected: number | "custom" = level ?? "custom";
  const frequency = monthly ? "monthly" : "once";
  const href =
    checkoutHref ??
    `/donate?${new URLSearchParams({
      campaign: campaignSlug,
      amount: String(valid ? value : ""),
      frequency,
    }).toString()}`;

  const chip =
    "flex h-9 cursor-pointer items-center justify-center rounded-[3px] px-3.5 font-display text-[0.8125rem] font-bold tracking-wide transition-[background-color,color,scale] duration-200 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-amber";

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {/* Amount box: red "$" + editable amount */}
      <div>
        <label htmlFor={`${id}-amount`} className="sr-only">
          Donation amount in US dollars
        </label>
        <div
          className={cn(
            "flex h-11 w-48 overflow-hidden rounded-[3px] bg-white focus-within:outline-2 focus-within:outline-offset-2",
            light
              ? "border border-line focus-within:outline-teal-strong"
              : "focus-within:outline-amber",
          )}
        >
          <span
            aria-hidden="true"
            className="grid w-10 shrink-0 place-items-center bg-red-strong font-display text-lg font-bold text-white"
          >
            $
          </span>
          <input
            ref={input}
            id={`${id}-amount`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => {
              if (Number.isFinite(value) && text.trim() !== "")
                setText(money(value));
            }}
            aria-describedby={`${id}-hint`}
            aria-invalid={!valid || undefined}
            className="min-w-0 flex-1 px-3 font-display text-lg text-ink outline-none"
          />
        </div>
      </div>

      {/* Levels */}
      <fieldset>
        <legend className="sr-only">Choose an amount</legend>
        <div className="flex flex-wrap gap-2.5">
          {amounts.map((a) => (
            <label
              key={a}
              className={cn(
                chip,
                selected === a
                  ? "bg-red-strong text-white"
                  : light
                    ? "bg-mist text-ink hover:bg-line"
                    : "bg-mist text-ink hover:bg-white",
              )}
            >
              <input
                type="radio"
                name={`${id}-level`}
                value={a}
                checked={selected === a}
                onChange={() => setText(money(a))}
                className="sr-only"
              />
              ${money(a)}
            </label>
          ))}
          <label
            className={cn(
              chip,
              "uppercase",
              selected === "custom"
                ? "bg-red-strong text-white"
                : light
                  ? "bg-mist text-ink hover:bg-line"
                  : "bg-mist text-ink hover:bg-white",
            )}
          >
            <input
              type="radio"
              name={`${id}-level`}
              value="custom"
              checked={selected === "custom"}
              onChange={() => {
                setText("");
                // Let the radio settle, then hand focus to the amount box.
                requestAnimationFrame(() => input.current?.focus());
              }}
              className="sr-only"
            />
            Custom amount
          </label>
        </div>
      </fieldset>

      {allowRecurring && (
        <label
          className={cn(
            "inline-flex w-fit cursor-pointer items-center gap-2.5 text-sm font-medium select-none",
            light ? "text-body" : "text-white/85",
          )}
        >
          <input
            type="checkbox"
            checked={monthly}
            onChange={(e) => setMonthly(e.target.checked)}
            className="size-4 cursor-pointer accent-red-strong"
          />
          Make it monthly
        </label>
      )}

      <p
        id={`${id}-hint`}
        className={cn(
          "text-sm",
          valid ? "sr-only" : light ? "text-red-strong" : "text-amber",
        )}
      >
        Minimum donation is {formatCurrency(minAmount)}.
      </p>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href={valid ? href : undefined}
          aria-disabled={!valid || undefined}
          onClick={(e) => {
            if (!valid) e.preventDefault();
          }}
          className={cn(
            "group inline-flex h-12 items-center justify-center gap-2.5 rounded-[3px] bg-red-strong px-7 font-display text-sm font-bold tracking-[0.12em] text-white uppercase transition-colors hover:bg-red-deep",
            !valid && "pointer-events-none opacity-50",
          )}
        >
          <Heart
            aria-hidden="true"
            className="size-4 fill-current transition-transform duration-300 ease-spring group-hover:scale-125"
          />
          {valid
            ? `Donate ${formatCurrency(value)}${monthly ? " a month" : ""}`
            : "Enter an amount"}
        </a>
        <p className={cn("text-xs", light ? "text-muted" : "text-white/70")}>
          Giving to{" "}
          <span
            className={cn("font-semibold", light ? "text-ink" : "text-white")}
          >
            {campaignTitle}
          </span>
          .{" "}
          {checkoutHref
            ? "You’ll choose your amount again on our secure donation form."
            : "Secure checkout."}
        </p>
      </div>
    </div>
  );
}
