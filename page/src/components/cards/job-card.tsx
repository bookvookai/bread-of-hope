import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import type { Job } from "@/content/schema";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const employmentLabel: Record<Job["employmentType"], string> = {
  "full-time": "Full time",
  "part-time": "Part time",
  remote: "Remote",
  flexible: "Flexible",
  internship: "Internship",
};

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
        "group relative flex h-full flex-col gap-4 rounded-card border border-line bg-white p-7 transition-[border-color,box-shadow] duration-300 hover:border-transparent hover:shadow-lift",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <Badge tone="red" size="md">
          <Clock aria-hidden="true" className="size-3.5" />
          {employmentLabel[job.employmentType]}
        </Badge>
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-pill bg-mist text-ink transition-[background-color,color,rotate] duration-300 ease-out-expo group-hover:rotate-45 group-hover:bg-red-strong group-hover:text-white"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </div>
      <h3 className="font-display text-xl font-extrabold">
        <Link
          href={`/careers/${job.slug}`}
          className="after:absolute after:inset-0"
        >
          {job.title}
        </Link>
      </h3>
      <p className="flex items-start gap-1.5 text-sm text-muted">
        <MapPin
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-red"
        />
        {job.location}
      </p>
      <p className="line-clamp-3 text-muted">{job.summary}</p>
    </article>
  );
}
