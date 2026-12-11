"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getSiteSettings } from "@/lib/content/site";
import { rateLimited, verifyTurnstile } from "@/lib/donations/guard";
import {
  TURNSTILE_ENQUIRY_ACTION,
  TURNSTILE_TOKEN_MAX,
} from "@/lib/donations/turnstile";
import {
  emailConfigured,
  escapeHtml,
  SendLibertyError,
  sendEmail,
} from "@/lib/email/sendliberty";

export type EnquiryKind = "contact" | "volunteer" | "partner";

export type EnquiryField =
  | "name"
  | "email"
  | "phone"
  | "organisation"
  | "location"
  | "subject"
  | "message";

export type EnquiryState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<EnquiryField, string>>;
  /** What was typed, so nothing is lost when the form comes back with errors. */
  values?: Partial<Record<EnquiryField, string>>;
};

/** One line, no control characters (these end up in the subject). */
const line = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim())
    .pipe(z.string().max(max));

const input = z.object({
  kind: z.enum(["contact", "volunteer", "partner"]),
  name: line(100).pipe(z.string().min(2, "Please tell us your name.")),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Please enter a valid email address.")),
  phone: line(40).optional(),
  organisation: line(150).optional(),
  location: line(120).optional(),
  subject: line(150).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please write a little more (at least 10 characters).")
    .max(5000, "Please keep your message under 5,000 characters."),
  /** Honeypot: hidden from people, filled in by bots. */
  website: z.string().max(0).optional(),
  "cf-turnstile-response": z.string().max(TURNSTILE_TOKEN_MAX).optional(),
});

const LABEL: Record<EnquiryKind, string> = {
  contact: "Enquiry",
  volunteer: "Volunteer application",
  partner: "Partnership enquiry",
};

/**
 * Where an enquiry is delivered: CONTACT_FORM_TO if set (comma separated),
 * else the matching address in the Studio's site settings (volunteer@…,
 * partner@…), else the first one listed.
 */
async function recipients(kind: EnquiryKind) {
  const override = (process.env.CONTACT_FORM_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (override.length) return override;
  const { emails } = (await getSiteSettings()).contact;
  const prefix = kind === "partner" ? "partner" : kind;
  const match = emails.find((e) => e.address.toLowerCase().startsWith(prefix));
  const to = (match ?? emails[0])?.address;
  return to ? [to] : [];
}

async function fallbackAddress() {
  return (await getSiteSettings()).contact.emails[0]?.address;
}

/**
 * Send a contact, volunteer or partnership enquiry to the team by email
 * (Sendliberty). The visitor's address is the Reply-To, so staff can answer
 * straight from their inbox. Guarded like the donate form: per-IP rate limit,
 * Turnstile and a honeypot.
 */
export async function sendEnquiry(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const raw = Object.fromEntries(formData) as Record<string, unknown>;
  const values = Object.fromEntries(
    (
      [
        "name",
        "email",
        "phone",
        "organisation",
        "location",
        "subject",
        "message",
      ] as const
    ).map((k) => [k, typeof raw[k] === "string" ? raw[k] : ""]),
  ) as EnquiryState["values"];

  const parsed = input.safeParse(raw);
  if (!parsed.success) {
    // A filled honeypot gets a quiet "thanks" and nothing is sent.
    if (parsed.error.issues.some((i) => i.path[0] === "website"))
      return { ok: true };
    const fieldErrors: EnquiryState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as EnquiryField;
      if (typeof key === "string" && !fieldErrors[key])
        fieldErrors[key] = issue.message.startsWith("Too big")
          ? "That's too long."
          : issue.message;
    }
    return { fieldErrors, values };
  }
  const data = parsed.data;

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown";
  if (rateLimited(`enquiry:${ip}`))
    return {
      values,
      error:
        "Too many messages from your connection. Please wait a few minutes and try again.",
    };
  if (
    !(await verifyTurnstile(
      data["cf-turnstile-response"] ?? null,
      ip,
      TURNSTILE_ENQUIRY_ACTION,
    ))
  )
    return {
      values,
      error: "We couldn't verify you're human. Please try again.",
    };

  const fallback = await fallbackAddress();
  const emailUs = fallback ? ` Please email us at ${fallback}.` : "";
  const to = await recipients(data.kind);
  if (!emailConfigured() || !to.length) {
    console.warn("[enquiry] email is not configured (SL_API_KEY / recipients)");
    return {
      values,
      error: `Our online form isn't connected yet.${emailUs}`,
    };
  }

  const label = LABEL[data.kind];
  const rows: [string, string | undefined][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Organisation", data.organisation],
    ["Based in", data.location],
    ["Subject", data.subject],
  ];
  const filled = rows.filter((r): r is [string, string] => !!r[1]);
  const subject = `[Website] ${label} from ${data.name}${
    data.subject ? `: ${data.subject}` : ""
  }`.slice(0, 200);

  const text = [
    `${label} from the website`,
    "",
    ...filled.map(([k, v]) => `${k}: ${v}`),
    "",
    data.message,
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2a2a">
<h2 style="margin:0 0 16px;font-size:18px">${escapeHtml(label)} from the website</h2>
<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px">
${filled
  .map(
    ([k, v]) =>
      `<tr><td style="padding:4px 16px 4px 0;color:#5b6b6b;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
  )
  .join("\n")}
</table>
<div style="white-space:pre-wrap;border-left:3px solid #c8102e;padding:4px 0 4px 14px">${escapeHtml(data.message)}</div>
<p style="margin:24px 0 0;color:#5b6b6b;font-size:13px">Reply to this email to answer ${escapeHtml(data.name)} directly.</p>
</div>`;

  try {
    await sendEmail(
      { to, replyTo: data.email, subject, html, text },
      // A visitor is waiting on the page: don't sit out a long rate limit.
      { maxWaitMs: 5_000, timeoutMs: 15_000 },
    );
  } catch (e) {
    const status = e instanceof SendLibertyError ? e.status : undefined;
    console.error("[enquiry] send failed", {
      status,
      message: e instanceof Error ? e.message : String(e),
    });
    return {
      values,
      error:
        status === 429
          ? `We're receiving a lot of messages right now. Please try again in a minute${fallback ? `, or email us at ${fallback}` : ""}.`
          : `Sorry, your message couldn't be sent.${emailUs}`,
    };
  }
  return { ok: true };
}
