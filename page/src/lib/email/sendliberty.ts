import "server-only";

/**
 * Sendliberty transactional email (https://sendliberty.com/llms.txt): mail
 * goes out through the Gmail / Google Workspace account connected in the
 * Sendliberty dashboard.
 *
 * Server-only: SL_API_KEY must never reach the browser. Call these from
 * Server Actions, route handlers or scripts.
 *
 *   SL_API_KEY  key from https://sendliberty.com/dashboard/keys
 *   SL_FROM     the connected sender, e.g. "Bread of Hope <hello@gmail.com>"
 */

const BASE_URL = "https://sendliberty.com";

export const emailConfig = {
  apiKey: process.env.SL_API_KEY,
  from: process.env.SL_FROM,
};

export const emailConfigured = () => !!emailConfig.apiKey;

type Recipients = string | string[];

export type EmailAttachment = {
  filename: string;
  /** File contents, base64 encoded. */
  content: string;
  /** MIME type, e.g. "application/pdf". */
  type?: string;
};

type EnvelopeFields = {
  /** Defaults to SL_FROM, then to the key's sender scope. "Name <email>" works. */
  from?: string;
  /** At most 50 addresses (each of to, cc, bcc). */
  to: Recipients;
  replyTo?: string;
  cc?: Recipients;
  bcc?: Recipients;
  attachments?: EmailAttachment[];
};

/** Standard mode: subject plus HTML and/or plain text. */
type ContentFields =
  | { subject: string; html: string; text?: string }
  | { subject: string; text: string; html?: string };

/** Template mode: a template slug from the dashboard plus its {{variables}}. */
type TemplateFields = {
  template: string;
  data?: Record<string, unknown>;
};

export type SendEmailInput = EnvelopeFields & (ContentFields | TemplateFields);

export type SendEmailResult = {
  success: true;
  messageId: string;
  debug?: { health: string; warnings: number; issues: unknown[] };
};

export type BatchInput = {
  /** Defaults to SL_FROM. */
  from?: string;
  /** May use {{variables}}, filled per recipient. */
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  /** 1 to 5,000 recipients. */
  recipients: { email: string; variables?: Record<string, string> }[];
};

export type BatchResult = {
  success: true;
  batchId: string;
  total: number;
  status: string;
};

/** The docs don't fix the status shape; `status` is always present. */
export type BatchStatus = { status: string } & Record<string, unknown>;

export class SendLibertyError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Seconds to wait before retrying, on a 429. */
    readonly retryAfter?: number,
  ) {
    super(message);
    this.name = "SendLibertyError";
  }
}

type RequestOptions = {
  /** How many times to retry a 429 (default 2). */
  retries?: number;
  /** Give up instead of waiting longer than this for a 429 (default 15 s). */
  maxWaitMs?: number;
  /** Per-request timeout (default 20 s). */
  timeoutMs?: number;
};

/** Retry-After is either delta-seconds or an HTTP date. */
function retryAfterSeconds(header: string | null): number | undefined {
  if (!header) return undefined;
  const secs = Number(header);
  if (Number.isFinite(secs)) return Math.max(0, secs);
  const at = Date.parse(header);
  return Number.isNaN(at) ? undefined : Math.max(0, (at - Date.now()) / 1000);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function request<T>(
  method: "GET" | "POST",
  path: string,
  body: unknown,
  { retries = 2, maxWaitMs = 15_000, timeoutMs = 20_000 }: RequestOptions = {},
): Promise<T> {
  const apiKey = emailConfig.apiKey;
  if (!apiKey)
    throw new SendLibertyError(0, "SL_API_KEY is not set; email is disabled.");

  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (res.status === 429) {
      const wait = retryAfterSeconds(res.headers.get("retry-after")) ?? 1;
      if (attempt < retries && wait * 1000 <= maxWaitMs) {
        await sleep(wait * 1000);
        continue;
      }
      throw new SendLibertyError(429, "Sendliberty rate limit reached.", wait);
    }

    const json = (await res.json().catch(() => null)) as
      (T & { message?: string; error?: string }) | null;
    if (!res.ok)
      throw new SendLibertyError(
        res.status,
        json?.message ?? json?.error ?? `Sendliberty ${res.status}`,
      );
    return json as T;
  }
}

const withFrom = <I extends { from?: string }>(input: I) => ({
  ...input,
  ...(input.from || emailConfig.from
    ? { from: input.from ?? emailConfig.from }
    : {}),
});

/** POST /api/send: one message (HTML / text, or a template). */
export function sendEmail(input: SendEmailInput, options?: RequestOptions) {
  return request<SendEmailResult>(
    "POST",
    "/api/send",
    withFrom(input),
    options,
  );
}

/**
 * POST /api/batch (Pro plan): one message personalised for up to 5,000
 * recipients, queued by Sendliberty. Poll with getBatchStatus.
 */
export function sendBatch(input: BatchInput, options?: RequestOptions) {
  const payload = withFrom(input);
  if (!payload.from)
    throw new SendLibertyError(0, "Batch sends need `from` or SL_FROM.");
  return request<BatchResult>("POST", "/api/batch", payload, options);
}

/** GET /api/batch/{batchId}: progress of a queued batch. */
export function getBatchStatus(batchId: string, options?: RequestOptions) {
  return request<BatchStatus>(
    "GET",
    `/api/batch/${encodeURIComponent(batchId)}`,
    undefined,
    options,
  );
}

/** Escape text for an HTML email body. */
export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
