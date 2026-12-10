import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  pageCount: number;
  /** Link for a page number, e.g. (n) => `/gallery?page=${n}#photos`. */
  href: (page: number) => string;
  label: string;
  className?: string;
};

/** Page numbers to show: always first and last, the current one and its neighbours. */
function pageList(page: number, count: number): (number | "gap")[] {
  const wanted = new Set([1, count, page - 1, page, page + 1]);
  const pages = [...wanted]
    .filter((n) => n >= 1 && n <= count)
    .sort((a, b) => a - b);
  return pages.flatMap((n, i) =>
    i > 0 && n - pages[i - 1]! > 1 ? (["gap", n] as const) : [n],
  );
}

const item =
  "grid h-11 min-w-11 place-items-center rounded-pill px-3 font-display text-sm font-bold transition-colors";

/** Numbered page links with previous / next. Renders nothing for a single page. */
export function Pagination({
  page,
  pageCount,
  href,
  label,
  className,
}: PaginationProps) {
  if (pageCount <= 1) return null;
  const arrow = (to: number, dir: "prev" | "next") => {
    const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
    const text = dir === "prev" ? "Previous page" : "Next page";
    const disabled = to < 1 || to > pageCount;
    return disabled ? (
      <span aria-hidden="true" className={cn(item, "text-muted/50")}>
        <Icon className="size-5" />
      </span>
    ) : (
      <Link
        href={href(to)}
        rel={dir}
        aria-label={text}
        className={cn(item, "text-ink hover:bg-mist")}
      >
        <Icon aria-hidden="true" className="size-5" />
      </Link>
    );
  };

  return (
    <nav aria-label={label} className={cn("flex justify-center", className)}>
      <ul className="flex flex-wrap items-center gap-1.5">
        <li>{arrow(page - 1, "prev")}</li>
        {pageList(page, pageCount).map((n, i) =>
          n === "gap" ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={href(n)}
                aria-current={n === page ? "page" : undefined}
                aria-label={`Page ${n}`}
                className={cn(
                  item,
                  n === page ? "bg-pine text-white" : "text-ink hover:bg-mist",
                )}
              >
                {n}
              </Link>
            </li>
          ),
        )}
        <li>{arrow(page + 1, "next")}</li>
      </ul>
    </nav>
  );
}
