import { ArrowRight, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import type { Job } from "@/content/schema";
import { cn } from "@/lib/utils";

export const employmentLabel: Record<Job["employmentType"], string> = {
  "full-time": "Full time",
  "part-time": "Part time",
  remote: "Remote",
  flexible: "Flexible",
  internship: "Internship",
};

/**
 * The original careers card: a white card with the role, a teal job-type tag
 * in the corner, organisation and place, the description and a red "Apply
 * now". Built on: the whole card links to the role page, and on hover it
 * lifts, the title turns red and the button's arrow nudges on.
 */
export function JobCard({
  job,
  className,
}: {
  job: Pick<Job, "slug" | "title" | "employmentType" | "location" | "summary">;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col bg-white p-7 shadow-card transition-[translate,box-shadow] duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lift md:p-8",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-display text-xl leading-snug font-extrabold text-pine transition-colors duration-200 group-hover:text-red-strong">
          <Link
            href={`/careers/${job.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-teal-strong"
          >
            {job.title}
          </Link>
        </h3>
        <span className="shrink-0 bg-teal-strong px-2.5 py-1 text-[0.6875rem] font-bold tracking-wider text-white uppercase">
          {employmentLabel[job.employmentType]}
        </span>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span className="flex items-center gap-1.5">
          <Building2 aria-hidden="true" className="size-4 text-red" />
          Bread of Hope
        </span>
        <span className="flex items-start gap-1.5">
          <MapPin
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-red"
          />
          {job.location}
        </span>
      </p>
      <p className="mt-5 mb-7 line-clamp-5 text-muted">{job.summary}</p>
      <span
        aria-hidden="true"
        className="mt-auto inline-flex h-11 w-fit items-center gap-2 bg-red-strong px-5 font-display text-sm font-bold tracking-wide text-white uppercase transition-colors duration-300 group-hover:bg-red-deep"
      >
        Apply now
        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </article>
  );
}
