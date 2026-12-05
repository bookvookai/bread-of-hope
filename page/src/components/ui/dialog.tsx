"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type DialogProps = {
  /** The element that opens the dialog (e.g. a <Button>). Receives trigger props via Base UI `render`. */
  trigger: React.ReactElement<Record<string, unknown>>;
  title: string;
  /** Visually hide the title (it is still announced). */
  hideTitle?: boolean;
  description?: React.ReactNode;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "video";
  /** Dark popup (used for video). */
  tone?: "light" | "dark";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const sizes = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  video: "max-w-5xl",
} as const;

/**
 * Accessible modal built on Base UI Dialog (focus trap, scroll lock, Esc,
 * focus return). Styling is ours; open/close uses Base UI's
 * data-starting-style / data-ending-style CSS transitions.
 */
export function Dialog({
  trigger,
  title,
  hideTitle = false,
  description,
  children,
  size = "md",
  tone = "light",
  open,
  onOpenChange,
}: DialogProps) {
  const dark = tone === "dark";
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Trigger render={trigger} />
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          className={cn(
            "fixed inset-0 z-50 min-h-dvh backdrop-blur-sm transition-opacity duration-300 ease-out-expo",
            "data-ending-style:opacity-0 data-starting-style:opacity-0",
            dark ? "bg-ink/85" : "bg-pine-deep/60",
          )}
        />
        <BaseDialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 sm:p-6">
          <BaseDialog.Popup
            className={cn(
              "relative w-full transition-[opacity,scale,translate] duration-300 ease-out-expo outline-none",
              "data-ending-style:translate-y-3 data-ending-style:scale-[0.97] data-ending-style:opacity-0",
              "data-starting-style:translate-y-3 data-starting-style:scale-[0.97] data-starting-style:opacity-0",
              sizes[size],
              dark
                ? "text-white"
                : "rounded-card bg-white p-6 text-body shadow-lift sm:p-8",
            )}
          >
            <BaseDialog.Title
              className={cn(
                "mb-2 pr-12 font-display text-h3 font-extrabold",
                dark ? "text-white" : "text-ink",
                hideTitle && "sr-only",
              )}
            >
              {title}
            </BaseDialog.Title>
            {description && (
              <BaseDialog.Description
                className={cn("mb-6", dark ? "text-white/75" : "text-muted")}
              >
                {description}
              </BaseDialog.Description>
            )}
            {children}
            <BaseDialog.Close
              aria-label="Close"
              className={cn(
                "absolute grid size-10 place-items-center rounded-pill transition-colors",
                dark
                  ? "-top-12 right-0 bg-white/10 text-white hover:bg-white/20"
                  : "top-4 right-4 bg-mist text-ink hover:bg-mist-strong",
              )}
            >
              <X aria-hidden="true" className="size-5" />
            </BaseDialog.Close>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
