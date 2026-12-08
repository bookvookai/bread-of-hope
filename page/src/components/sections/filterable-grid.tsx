"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string; count: number };
export type FilterItem = { id: string; tags: string[]; node: React.ReactNode };

type FilterableGridProps = {
  /** Accessible name for the filter group, e.g. "Filter programmes by category". */
  label: string;
  options: FilterOption[];
  items: FilterItem[];
  /** Page path the chips link to, e.g. "/programs". */
  basePath: string;
  /** Query param name; chips are links like `?category=food` (shareable, work without JS). */
  param?: string;
  allLabel?: string;
  emptyText: string;
  pageSize?: number;
  className?: string;
  gridClassName?: string;
  /**
   * "chips": rounded pills (News). "tabs": the original Programs filter, a
   * centred row of plain words with a superscript count and a red underline.
   */
  variant?: "chips" | "tabs";
  /**
   * Filters live elsewhere (e.g. the blog sidebar links to `?category=`).
   * The chips are hidden; an active filter shows as a "Showing … · Show all" line.
   */
  hideFilters?: boolean;
};

/**
 * Category chips + grid (items fade/scale in via CSS when the filter changes). Filtering reads `?category=` on the client
 * (inside Suspense, so the page itself stays static); the server-rendered
 * fallback shows everything, so content is never hidden without JS.
 */
export function FilterableGrid(props: FilterableGridProps) {
  return (
    <Suspense fallback={<GridView {...props} active={null} page={1} />}>
      <ActiveGrid {...props} />
    </Suspense>
  );
}

function ActiveGrid(props: FilterableGridProps) {
  const params = useSearchParams();
  const param = props.param ?? "category";
  const value = params.get(param);
  const active =
    value && props.options.some((o) => o.value === value) ? value : null;
  const page = Math.max(1, Number(params.get("page")) || 1);
  return <GridView {...props} active={active} page={page} ready />;
}

function GridView({
  label,
  options,
  items,
  param = "category",
  allLabel = "All",
  emptyText,
  pageSize,
  active,
  page,
  ready = false,
  basePath,
  className,
  gridClassName,
  variant = "chips",
  hideFilters = false,
}: FilterableGridProps & {
  active: string | null;
  page: number;
  /** True once the URL-aware version has replaced the static fallback. */
  ready?: boolean;
}) {
  const filtered = active
    ? items.filter((i) => i.tags.includes(active))
    : items;
  const pages = pageSize
    ? Math.max(1, Math.ceil(filtered.length / pageSize))
    : 1;
  const current = Math.min(page, pages);
  const visible = pageSize
    ? filtered.slice((current - 1) * pageSize, current * pageSize)
    : filtered;
  const href = (value: string | null, p = 1) => {
    const q = new URLSearchParams();
    if (value) q.set(param, value);
    if (p > 1) q.set("page", String(p));
    const qs = q.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const chip = (value: string | null, text: string, count: number) => {
    const isActive = active === value;
    if (variant === "tabs")
      return (
        <li key={value ?? "all"}>
          <Link
            href={href(value)}
            scroll={false}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "group/tab relative inline-flex items-start py-2 font-display text-[0.9375rem] font-semibold transition-colors",
              isActive ? "text-pine" : "text-muted hover:text-pine",
            )}
          >
            {text}
            <span className="ml-0.5 text-[0.6875rem] leading-none font-bold text-red-strong">
              {count}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 bottom-0 h-0.5 origin-left bg-red transition-transform duration-300 ease-out-expo",
                isActive
                  ? "scale-x-100"
                  : "scale-x-0 group-hover/tab:scale-x-100 group-hover/tab:opacity-40",
              )}
            />
          </Link>
        </li>
      );
    return (
      <li key={value ?? "all"}>
        <Link
          href={href(value)}
          scroll={false}
          aria-current={isActive ? "true" : undefined}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-pill border-2 px-5 font-display text-sm font-bold transition-colors",
            isActive
              ? "border-ink bg-ink text-white"
              : "border-mist-strong bg-white text-ink hover:border-ink",
          )}
        >
          {text}
          <span
            className={cn(
              "text-xs font-semibold",
              isActive ? "text-amber" : "text-muted",
            )}
          >
            {count}
          </span>
        </Link>
      </li>
    );
  };

  return (
    <div className={className} data-filter-ready={ready || undefined}>
      {hideFilters ? (
        active && (
          <p className="mb-8 flex flex-wrap items-center gap-3 text-muted">
            Showing{" "}
            <span className="font-bold text-pine">
              {options.find((o) => o.value === active)?.label}
            </span>
            <Link
              href={href(null)}
              scroll={false}
              className="font-semibold text-red-strong underline-offset-4 hover:underline"
            >
              Show all
            </Link>
          </p>
        )
      ) : (
        <nav aria-label={label} className="mb-10">
          <ul
            className={cn(
              "flex flex-wrap",
              variant === "tabs" ? "justify-center gap-x-7 gap-y-1" : "gap-2",
            )}
          >
            {chip(null, allLabel, items.length)}
            {options
              .filter((o) => o.count > 0)
              .map((o) => chip(o.value, o.label, o.count))}
          </ul>
        </nav>
      )}

      <p role="status" className="sr-only">
        {filtered.length} {filtered.length === 1 ? "result" : "results"}
        {active ? ` in ${options.find((o) => o.value === active)?.label}` : ""}
      </p>

      {visible.length ? (
        <ul
          className={cn(
            "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
            gridClassName,
          )}
        >
          {visible.map((item) => (
            // CSS fade/scale-in when items appear after a filter change (no animation library).
            <li
              key={item.id}
              className="animate-[grid-in_450ms_var(--ease-out-expo)_both]"
            >
              {item.node}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card bg-mist p-8 text-lead text-muted">
          {emptyText}
        </p>
      )}

      {pages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-12 flex items-center justify-center gap-2"
        >
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={href(active, n)}
              aria-current={n === current ? "page" : undefined}
              className={cn(
                "grid size-11 place-items-center rounded-pill font-display font-bold transition-colors",
                n === current
                  ? "bg-ink text-white"
                  : "bg-mist text-ink hover:bg-mist-strong",
              )}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
