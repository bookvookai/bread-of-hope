"use client";

import { useEffect } from "react";

/**
 * Sets `<html data-hydrated>` once React has hydrated. E2E tests wait for it
 * before clicking client-side controls, so slow CI machines don't click
 * buttons that aren't interactive yet.
 */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "";
  }, []);
  return null;
}
