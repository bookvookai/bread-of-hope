"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";
import { TURNSTILE_ACTION } from "@/lib/donations/turnstile";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type TurnstileProps = {
  siteKey: string;
  /**
   * Changes after every submission that leaves the form on screen (the
   * action's result). Tokens are single-use, so the widget is reset then and
   * the visitor gets a fresh one for the retry.
   */
  resetKey: unknown;
  theme?: "light" | "dark" | "auto";
  /** Must match the action the Server Action verifies. */
  action?: string;
};

/**
 * Cloudflare Turnstile inside a form. Rendered explicitly (not by the
 * `cf-turnstile` class) so it also appears after client-side navigation and
 * can be reset; the token goes in the form as `cf-turnstile-response`, and
 * the Server Action verifies it (lib/donations/guard.ts).
 */
export function Turnstile({
  siteKey,
  resetKey,
  theme = "auto",
  action = TURNSTILE_ACTION,
}: TurnstileProps) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const render = useCallback(() => {
    if (!box.current || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(box.current, {
      sitekey: siteKey,
      action,
      theme,
    });
  }, [siteKey, theme, action]);

  // The script may already be loaded (another form, earlier page).
  useEffect(() => {
    render();
    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [render]);

  const lastReset = useRef(resetKey);
  useEffect(() => {
    if (lastReset.current === resetKey) return;
    lastReset.current = resetKey;
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={render}
      />
      <div ref={box} />
    </>
  );
}
