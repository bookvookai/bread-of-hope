"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccordionItemData = {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
};

type AccordionProps = {
  items: AccordionItemData[];
  /** Allow several panels open at once. */
  multiple?: boolean;
  /** Heading level of each trigger, to fit the page outline. */
  headingLevel?: "h2" | "h3" | "h4";
  invert?: boolean;
  className?: string;
};

/** FAQ-style accordion on Base UI (keyboard + ARIA handled), animated height. */
export function Accordion({
  items,
  multiple = false,
  headingLevel = "h3",
  invert = false,
  className,
}: AccordionProps) {
  const Heading = headingLevel;
  return (
    <BaseAccordion.Root
      multiple={multiple}
      className={cn(
        "flex w-full flex-col divide-y",
        invert ? "divide-white/15" : "divide-line",
        className,
      )}
    >
      {items.map((item) => (
        <BaseAccordion.Item key={item.id} value={item.id}>
          <BaseAccordion.Header render={<Heading />}>
            <BaseAccordion.Trigger
              className={cn(
                "group flex w-full items-center justify-between gap-6 py-5 text-left font-display text-lg font-bold transition-colors",
                invert
                  ? "text-white hover:text-amber"
                  : "text-ink hover:text-teal-strong",
              )}
            >
              {item.title}
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-pill transition-[background-color,rotate] duration-300 ease-out-expo group-data-panel-open:rotate-45",
                  invert
                    ? "bg-white/10 group-data-panel-open:bg-amber group-data-panel-open:text-ink"
                    : "bg-mist group-data-panel-open:bg-red-strong group-data-panel-open:text-white",
                )}
              >
                <Plus aria-hidden="true" className="size-4" />
              </span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out-expo data-ending-style:h-0 data-starting-style:h-0">
            <div
              className={cn(
                "pr-14 pb-6",
                invert ? "text-white/80" : "text-muted",
              )}
            >
              {item.content}
            </div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
