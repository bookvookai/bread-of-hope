/**
 * Shared by the Turnstile widget (browser) and the siteverify check (server):
 * the action the donate widget is rendered with, which the server requires
 * back in the siteverify result.
 */
export const TURNSTILE_ACTION = "donate";

/** The action the enquiry forms (contact, volunteer, partner) use. */
export const TURNSTILE_ENQUIRY_ACTION = "enquiry";

/** Turnstile tokens are at most 2048 characters. */
export const TURNSTILE_TOKEN_MAX = 2048;
