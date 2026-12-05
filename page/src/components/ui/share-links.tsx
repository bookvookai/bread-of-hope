import { Mail } from "lucide-react";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CopyLinkButton } from "./copy-link-button";
import { SocialIcon } from "./social-icon";

type ShareLinksProps = {
  /** Site-relative path, e.g. "/news/my-post". */
  path: string;
  title: string;
  className?: string;
};

/** Share to Facebook, X, LinkedIn, WhatsApp, email, or copy the link. */
export function ShareLinks({ path, title, className }: ShareLinksProps) {
  const url = `${siteUrl}${path}`;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const targets = [
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      icon: <SocialIcon platform="facebook" />,
    },
    {
      label: "X",
      href: `https://x.com/intent/post?url=${u}&text=${t}`,
      icon: <SocialIcon platform="x" />,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      icon: <SocialIcon platform="linkedin" />,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="size-4"
        >
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
        </svg>
      ),
    },
    {
      label: "Email",
      href: `mailto:?subject=${t}&body=${u}`,
      icon: <Mail aria-hidden="true" className="size-4" />,
    },
  ];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="mr-1 font-display text-sm font-bold text-ink">
        Share
      </span>
      {targets.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target={s.href.startsWith("mailto:") ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={`Share on ${s.label}${s.href.startsWith("mailto:") ? "" : " (opens in a new tab)"}`}
          className="grid size-10 place-items-center rounded-pill bg-mist text-ink transition-colors [--li-fg:var(--color-mist)] hover:bg-ink hover:text-white hover:[--li-fg:var(--color-ink)]"
        >
          {s.icon}
        </a>
      ))}
      <CopyLinkButton url={url} />
    </div>
  );
}
