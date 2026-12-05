import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

type BreadcrumbProps = {
  items: Crumb[];
  invert?: boolean;
  className?: string;
};

/** Breadcrumb trail. The last item is the current page. (JSON-LD is added in P9.) */
export function Breadcrumb({
  items,
  invert = false,
  className,
}: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol
        className={cn(
          "flex flex-wrap items-center gap-1.5 text-sm font-medium",
          invert ? "text-white/75" : "text-muted",
        )}
      >
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li
              key={`${item.label}-${i}`}
              className="flex items-center gap-1.5"
            >
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={cn(
                    "underline-offset-4 transition-colors hover:underline",
                    invert ? "hover:text-white" : "hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn(last && (invert ? "text-white" : "text-ink"))}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 opacity-60"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
