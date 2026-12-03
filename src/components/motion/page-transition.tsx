import { ViewTransition } from "react";

/**
 * Wrap each page's content (in page.tsx, not a layout — layouts persist, so
 * enter/exit never fire there). Cross-fades + slight rise between routes.
 * CSS lives in globals.css (`.page-fade`); reduced motion disables it.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}
