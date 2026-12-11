"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useActionState, useId } from "react";
import {
  sendEnquiry,
  type EnquiryField,
  type EnquiryKind,
  type EnquiryState,
} from "@/app/(site)/contact/actions";
import { Turnstile } from "@/components/donate/turnstile";
import { TURNSTILE_ENQUIRY_ACTION } from "@/lib/donations/turnstile";
import { cn } from "@/lib/utils";

type EnquiryFormProps = {
  kind: EnquiryKind;
  /** Shown as the "prefer email?" route and in the thank-you. */
  fallbackEmail: string;
  turnstileSiteKey?: string;
  className?: string;
};

type FieldDef = {
  name: EnquiryField;
  label: string;
  required?: boolean;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  maxLength: number;
};

const COMMON: FieldDef[] = [
  {
    name: "name",
    label: "Your name",
    required: true,
    autoComplete: "name",
    maxLength: 100,
  },
  {
    name: "email",
    label: "Email address",
    required: true,
    type: "email",
    autoComplete: "email",
    maxLength: 254,
  },
  {
    name: "phone",
    label: "Phone (optional)",
    type: "tel",
    autoComplete: "tel",
    maxLength: 40,
  },
];

const EXTRA: Record<EnquiryKind, FieldDef[]> = {
  contact: [{ name: "subject", label: "Subject (optional)", maxLength: 150 }],
  volunteer: [
    {
      name: "location",
      label: "Where are you based?",
      autoComplete: "address-level2",
      maxLength: 120,
    },
  ],
  partner: [
    {
      name: "organisation",
      label: "Organisation",
      autoComplete: "organization",
      maxLength: 150,
    },
  ],
};

const MESSAGE_LABEL: Record<EnquiryKind, string> = {
  contact: "Your message",
  volunteer: "How would you like to help?",
  partner: "Tell us about the partnership you have in mind",
};

const SUBMIT_LABEL: Record<EnquiryKind, string> = {
  contact: "Send message",
  volunteer: "Send application",
  partner: "Send enquiry",
};

const field =
  "w-full rounded-[3px] border border-line bg-white px-3 text-ink focus-visible:outline-2 focus-visible:outline-teal-strong aria-invalid:border-red-strong";

/**
 * The contact, volunteer and partnership forms (P5). Submits to a Server
 * Action that validates, checks Turnstile and emails the team through
 * Sendliberty with the visitor as Reply-To.
 */
export function EnquiryForm({
  kind,
  fallbackEmail,
  turnstileSiteKey,
  className,
}: EnquiryFormProps) {
  const id = useId();
  const [state, action, pending] = useActionState<EnquiryState, FormData>(
    sendEnquiry,
    {},
  );
  const err = state.fieldErrors ?? {};
  const v = state.values ?? {};

  const card = cn(
    "flex flex-col gap-6 rounded-card bg-white p-7 shadow-card sm:p-9",
    className,
  );

  if (state.ok)
    return (
      <div className={card} role="status">
        <CheckCircle2 aria-hidden="true" className="size-10 text-teal-strong" />
        <h3 className="font-display text-xl font-extrabold text-pine">
          Thank you, your message is on its way.
        </h3>
        <p className="text-muted">
          A member of the team will reply by email. If it’s urgent, write to{" "}
          <a
            href={`mailto:${fallbackEmail}`}
            className="font-semibold break-words text-teal-strong underline-offset-4 hover:underline"
          >
            {fallbackEmail}
          </a>
          .
        </p>
      </div>
    );

  const input = (f: FieldDef) => (
    <div key={f.name} className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-${f.name}`} className="font-semibold text-ink">
        {f.label}
      </label>
      <input
        id={`${id}-${f.name}`}
        name={f.name}
        type={f.type ?? "text"}
        required={f.required}
        maxLength={f.maxLength}
        autoComplete={f.autoComplete}
        defaultValue={v[f.name]}
        aria-invalid={!!err[f.name] || undefined}
        aria-describedby={err[f.name] ? `${id}-${f.name}-err` : undefined}
        className={cn(field, "h-12")}
      />
      {err[f.name] && (
        <p id={`${id}-${f.name}-err`} className="text-sm text-red-strong">
          {err[f.name]}
        </p>
      )}
    </div>
  );

  return (
    <form
      action={action}
      noValidate
      className={card}
      aria-describedby={state.error ? `${id}-error` : undefined}
    >
      <input type="hidden" name="kind" value={kind} />
      {/* Honeypot: off-screen and out of the tab order. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] size-px overflow-hidden"
      >
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {[...COMMON, ...EXTRA[kind]].map(input)}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className="font-semibold text-ink">
          {MESSAGE_LABEL[kind]}
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={5}
          maxLength={5000}
          defaultValue={v.message}
          aria-invalid={!!err.message || undefined}
          aria-describedby={err.message ? `${id}-message-err` : undefined}
          className={cn(field, "p-3")}
        />
        {err.message && (
          <p id={`${id}-message-err`} className="text-sm text-red-strong">
            {err.message}
          </p>
        )}
      </div>

      {turnstileSiteKey && (
        <Turnstile
          siteKey={turnstileSiteKey}
          resetKey={state}
          theme="light"
          action={TURNSTILE_ENQUIRY_ACTION}
        />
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
          disabled={pending}
          className="group inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-[3px] bg-red-strong px-7 font-display text-sm font-bold tracking-[0.12em] whitespace-nowrap text-white uppercase transition-colors hover:bg-red-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
          {pending ? "Sending…" : SUBMIT_LABEL[kind]}
        </button>
        <p className="text-center text-sm text-muted">
          Prefer email?{" "}
          <a
            href={`mailto:${fallbackEmail}`}
            className="font-semibold break-words text-teal-strong underline-offset-4 hover:underline"
          >
            {fallbackEmail}
          </a>
        </p>
      </div>
    </form>
  );
}
