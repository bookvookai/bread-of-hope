"use client";

import { Heart, Lock } from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { useActionState, useId, useRef, useState } from "react";
import {
  createDonationCheckout,
  type DonateState,
} from "@/app/(site)/donate/actions";
import { cn, formatCurrency } from "@/lib/utils";

export type DonateCampaign = {
  slug: string;
  title: string;
  amounts: number[];
  minAmount: number;
  /** Largest single gift (Studio: campaign → Giving; at most $10,000). */
  maxAmount: number;
  presetAmount?: number;
  allowRecurring: boolean;
};

type DonateFormProps = {
  /** One campaign (campaign page) or several to choose from (/donate). */
  campaigns: DonateCampaign[];
  initialCampaign?: string;
  initialAmount?: number;
  initialFrequency?: "once" | "monthly";
  /** Fee the donor may cover (same numbers the server uses). */
  fee: { percent: number; fixedCents: number };
  turnstileSiteKey?: string;
  className?: string;
};

const money = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/**
 * The donate form (P7.1), in the original GiveWP form's look: the red "$"
 * amount box, square level buttons and the red Donate button.
 *
 * Built on: One-time | Monthly, a designation picker on /donate, "cover the
 * processing fee" with the total updating live, anonymous, company and
 * comment, the donation-policy agreement, Turnstile, and errors that are
 * announced and point at their field. Submits to a Server Action that
 * re-checks everything and opens Stripe's secure checkout.
 */
export function DonateForm({
  campaigns,
  initialCampaign,
  initialAmount,
  initialFrequency = "once",
  fee,
  turnstileSiteKey,
  className,
}: DonateFormProps) {
  const id = useId();
  const amountInput = useRef<HTMLInputElement>(null);
  const [state, action, pending] = useActionState<DonateState, FormData>(
    createDonationCheckout,
    {},
  );
  const [slug, setSlug] = useState(
    campaigns.find((c) => c.slug === initialCampaign)?.slug ??
      campaigns[0]?.slug,
  );
  const campaign = campaigns.find((c) => c.slug === slug) ?? campaigns[0]!;
  const start =
    initialAmount ??
    (campaign.presetAmount && campaign.amounts.includes(campaign.presetAmount)
      ? campaign.presetAmount
      : (campaign.amounts[2] ?? campaign.amounts[0] ?? 25));
  const [text, setText] = useState(money(start));
  const [monthly, setMonthly] = useState(
    initialFrequency === "monthly" && campaign.allowRecurring,
  );
  const [coverFee, setCoverFee] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const value = Number(text.replace(/[^0-9.]/g, ""));
  const tooHigh = Number.isFinite(value) && value > campaign.maxAmount;
  const valid =
    text.trim() !== "" &&
    Number.isFinite(value) &&
    value >= campaign.minAmount &&
    !tooHigh;
  const cents = Math.round((valid ? value : 0) * 100);
  const total = coverFee
    ? Math.ceil((cents + fee.fixedCents) / (1 - fee.percent / 100))
    : cents;
  const selected = campaign.amounts.find((a) => a === value) ?? "custom";
  const isMonthly = monthly && campaign.allowRecurring;
  const err = state.fieldErrors ?? {};

  const chip =
    "flex h-10 cursor-pointer items-center justify-center rounded-[3px] px-3.5 font-display text-[0.8125rem] font-bold tracking-wide transition-[background-color,color,scale] duration-200 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-strong";

  return (
    <form
      action={action}
      noValidate
      className={cn("flex flex-col gap-6", className)}
      aria-describedby={state.error ? `${id}-error` : undefined}
    >
      {/* Designation */}
      {campaigns.length > 1 ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-campaign`} className="font-semibold text-ink">
            Give to
          </label>
          <select
            id={`${id}-campaign`}
            name="campaign"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            aria-invalid={!!err.campaign || undefined}
            aria-describedby={err.campaign ? `${id}-campaign-err` : undefined}
            className="h-12 w-full rounded-[3px] border border-line bg-white px-3 text-ink focus-visible:outline-2 focus-visible:outline-teal-strong"
          >
            {campaigns.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
          {err.campaign && (
            <p id={`${id}-campaign-err`} className="text-sm text-red-strong">
              {err.campaign}
            </p>
          )}
        </div>
      ) : (
        <>
          <input type="hidden" name="campaign" value={campaign.slug} />
          {err.campaign && (
            <p className="text-sm text-red-strong" role="alert">
              {err.campaign}
            </p>
          )}
        </>
      )}

      {/* Frequency */}
      {campaign.allowRecurring && (
        <fieldset>
          <legend className="sr-only">How often</legend>
          <div className="grid grid-cols-2 rounded-pill bg-mist p-1">
            {(
              [
                ["once", "One-time"],
                ["monthly", "Monthly"],
              ] as const
            ).map(([v, label]) => (
              <label
                key={v}
                className={cn(
                  "flex h-10 cursor-pointer items-center justify-center rounded-pill text-sm font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-teal-strong",
                  (v === "monthly") === isMonthly
                    ? "bg-white text-pine shadow-card"
                    : "text-muted hover:text-ink",
                )}
              >
                <input
                  type="radio"
                  name="frequency"
                  value={v}
                  checked={(v === "monthly") === isMonthly}
                  onChange={() => setMonthly(v === "monthly")}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {!campaign.allowRecurring && (
        <input type="hidden" name="frequency" value="once" />
      )}

      {/* Amount */}
      <div className="flex flex-col gap-3">
        <label htmlFor={`${id}-amount`} className="font-semibold text-ink">
          Amount (USD)
        </label>
        <div className="flex h-12 w-52 overflow-hidden rounded-[3px] border border-line bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-strong">
          <span
            aria-hidden="true"
            className="grid w-11 shrink-0 place-items-center bg-red-strong font-display text-lg font-bold text-white"
          >
            $
          </span>
          <input
            ref={amountInput}
            id={`${id}-amount`}
            name="amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => {
              if (Number.isFinite(value) && text.trim() !== "")
                setText(money(value));
            }}
            aria-invalid={!valid || !!err.amount || undefined}
            aria-describedby={`${id}-amount-hint`}
            className="min-w-0 flex-1 px-3 font-display text-lg text-ink outline-none"
          />
        </div>
        <fieldset>
          <legend className="sr-only">Choose an amount</legend>
          <div className="flex flex-wrap gap-2">
            {campaign.amounts.map((a) => (
              <label
                key={a}
                className={cn(
                  chip,
                  selected === a
                    ? "bg-red-strong text-white"
                    : "bg-mist text-ink hover:bg-line",
                )}
              >
                <input
                  type="radio"
                  name={`${id}-level`}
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
                  : "bg-mist text-ink hover:bg-line",
              )}
            >
              <input
                type="radio"
                name={`${id}-level`}
                checked={selected === "custom"}
                onChange={() => {
                  setText("");
                  requestAnimationFrame(() => amountInput.current?.focus());
                }}
                className="sr-only"
              />
              Custom
            </label>
          </div>
        </fieldset>
        <p
          id={`${id}-amount-hint`}
          className={cn(
            "text-sm",
            err.amount || (!valid && text.trim() !== "")
              ? "text-red-strong"
              : "text-muted",
          )}
        >
          {err.amount ??
            (valid || text.trim() === ""
              ? `Minimum gift ${formatCurrency(campaign.minAmount)}.`
              : tooHigh
                ? `For gifts over ${formatCurrency(campaign.maxAmount)}, please contact us and we’ll help.`
                : `Please enter at least ${formatCurrency(campaign.minAmount)}.`)}
        </p>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-3 text-sm text-body">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="coverFee"
            checked={coverFee}
            onChange={(e) => setCoverFee(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 cursor-pointer accent-red-strong"
          />
          <span>
            Cover the processing fee so 100% of my gift reaches the children
            {valid && (
              <span className="text-muted">
                {" "}
                (+
                {formatCurrency((grossUp(cents, fee) - cents) / 100, {
                  cents: true,
                })}
                )
              </span>
            )}
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="anonymous"
            className="mt-0.5 size-4 shrink-0 cursor-pointer accent-red-strong"
          />
          <span>Give anonymously (your name is never shown publicly)</span>
        </label>
        <button
          type="button"
          aria-expanded={showMore}
          aria-controls={`${id}-more`}
          onClick={() => setShowMore((v) => !v)}
          className="w-fit text-left font-semibold text-teal-strong underline-offset-4 hover:underline"
        >
          {showMore ? "Hide" : "Add"} a company name or a message
        </button>
        <div
          id={`${id}-more`}
          hidden={!showMore}
          className="flex flex-col gap-3"
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold text-ink">
              Company (if giving on its behalf)
            </span>
            <input
              name="company"
              maxLength={100}
              autoComplete="organization"
              className="h-11 rounded-[3px] border border-line bg-white px-3 text-ink focus-visible:outline-2 focus-visible:outline-teal-strong"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold text-ink">Message (optional)</span>
            <textarea
              name="comment"
              maxLength={500}
              rows={3}
              className="rounded-[3px] border border-line bg-white p-3 text-ink focus-visible:outline-2 focus-visible:outline-teal-strong"
            />
          </label>
        </div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="terms"
            required
            aria-invalid={!!err.terms || undefined}
            aria-describedby={err.terms ? `${id}-terms-err` : undefined}
            className="mt-0.5 size-4 shrink-0 cursor-pointer accent-red-strong"
          />
          <span>
            I agree to the{" "}
            <Link
              href="/donation-policy"
              target="_blank"
              className="font-semibold text-teal-strong underline underline-offset-4"
            >
              donation policy
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
            .
          </span>
        </label>
        {err.terms && (
          <p id={`${id}-terms-err`} className="text-sm text-red-strong">
            {err.terms}
          </p>
        )}
      </div>

      {turnstileSiteKey && (
        <>
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js"
            async
            defer
          />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        </>
      )}

      {state.error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="border-l-4 border-red-strong bg-red-soft p-4 text-sm text-ink"
        >
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          disabled={!valid || pending}
          className="group inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-[3px] bg-red-strong px-7 font-display text-sm font-bold tracking-[0.12em] text-white uppercase transition-colors hover:bg-red-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Heart
            aria-hidden="true"
            className="size-4 fill-current transition-transform duration-300 ease-spring group-hover:scale-125"
          />
          {pending
            ? "Opening secure checkout…"
            : valid
              ? `Donate ${formatCurrency(total / 100, { cents: total % 100 !== 0 })}${isMonthly ? " a month" : ""}`
              : "Enter an amount"}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
          <Lock aria-hidden="true" className="size-3.5" />
          Secure checkout by Stripe: card, Apple Pay, Google Pay or bank.
        </p>
      </div>
    </form>
  );
}

function grossUp(cents: number, fee: { percent: number; fixedCents: number }) {
  return Math.ceil((cents + fee.fixedCents) / (1 - fee.percent / 100));
}
