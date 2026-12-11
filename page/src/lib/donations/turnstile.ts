/**
 * Shared by the Turnstile widget (browser) and the siteverify check (server):
 * the action the donate widget is rendered with, which the server requires
 * back in the siteverify result.
 */
export const TURNSTILE_ACTION = "donate";

/** Turnstile tokens are at most 2048 characters. */
export const TURNSTILE_TOKEN_MAX = 2048;
