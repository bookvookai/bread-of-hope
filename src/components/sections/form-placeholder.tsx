import { Clock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FormPlaceholderProps = {
  /** Who the form is for, e.g. "volunteer application". */
  purpose: string;
  email: string;
  subject: string;
  className?: string;
};

/**
 * Stand-in for a form that arrives in Phase 5. Honest about it, and gives a
 * working email route so no enquiry is lost in the meantime.
 */
export function FormPlaceholder({
  purpose,
  email,
  subject,
  className,
}: FormPlaceholderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 rounded-card bg-white p-7 shadow-card sm:p-9",
        className,
      )}
    >
      <span className="inline-flex w-fit items-center gap-2 rounded-pill bg-amber-soft px-3 py-1 text-sm font-semibold text-ink">
        <Clock aria-hidden="true" className="size-4 text-red-strong" />
        Online {purpose} form coming soon
      </span>
      <p className="text-lead text-muted">
        Until then, email us and a member of the team will reply. Please include
        your name, where you are based and how you would like to help.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <Button
          href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}
          variant="primary"
          size="lg"
        >
          <Mail aria-hidden="true" className="size-5" />
          Email us
        </Button>
        <a
          href={`mailto:${email}`}
          className="font-semibold break-all text-teal-strong underline-offset-4 hover:underline"
        >
          {email}
        </a>
      </div>
    </div>
  );
}
