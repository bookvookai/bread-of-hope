import { CalendarClock, Clock, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { employmentLabel } from "@/components/cards/job-card";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { getJob, getJobs } from "@/lib/content/misc";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  const jobs = await getJobs({ openOnly: false });
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/careers/[slug]">): Promise<Metadata> {
  const job = await getJob((await params).slug);
  if (!job) return {};
  return {
    title: `${job.title} (careers)`,
    description: job.summary.slice(0, 160),
    alternates: { canonical: `/careers/${job.slug}` },
  };
}

export default async function JobPage({
  params,
}: PageProps<"/careers/[slug]">) {
  const job = await getJob((await params).slug);
  if (!job) notFound();
  const open = job.status === "open";
  const applyHref =
    job.applyMethod === "external" && job.applyTarget
      ? job.applyTarget
      : `mailto:${job.applyTarget ?? "hello@breadhopelife.org"}?subject=${encodeURIComponent(`Application: ${job.title}`)}`;

  const facts = [
    { icon: Clock, label: "Type", value: employmentLabel[job.employmentType] },
    { icon: MapPin, label: "Location", value: job.location },
    ...(job.closesAt
      ? [
          {
            icon: CalendarClock,
            label: "Closes",
            value: formatDate(job.closesAt),
          },
        ]
      : []),
  ];

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow="Careers"
          title={job.title}
          intro={job.summary}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Careers", href: "/careers" },
            { label: job.title },
          ]}
        />
        <Container className="grid gap-12 py-14 md:py-20 lg:grid-cols-[1fr_22rem] lg:items-start">
          <RichText value={job.body} className="max-w-prose" />
          <aside className="flex flex-col gap-6 rounded-card bg-mist p-7 lg:sticky lg:top-28">
            <dl className="flex flex-col gap-4">
              {facts.map(({ icon: FactIcon, label, value }) => (
                <div key={label}>
                  <dt className="flex items-center gap-2 text-sm text-muted">
                    <FactIcon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-red"
                    />
                    {label}
                  </dt>
                  <dd className="pl-7 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {open ? (
              <>
                <Button
                  href={applyHref}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  <Mail aria-hidden="true" className="size-5" />
                  Apply by email
                </Button>
                <p className="text-sm text-muted">
                  Send your CV and a short note about why this role matters to
                  you.
                </p>
              </>
            ) : (
              <p className="rounded-2xl bg-white p-4 text-sm font-semibold text-ink">
                This role is no longer open.
              </p>
            )}
          </aside>
        </Container>
      </main>
    </PageTransition>
  );
}
