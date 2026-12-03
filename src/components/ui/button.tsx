import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, Heart } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center gap-2 rounded-pill font-display font-bold whitespace-nowrap select-none",
    "transition-[background-color,color,box-shadow,transform] duration-200 ease-out-expo",
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary: "bg-red-strong text-white hover:bg-red-deep",
        donate:
          "bg-red-strong text-white shadow-glow-red hover:bg-red-deep hover:shadow-none",
        secondary: "bg-teal-strong text-white hover:bg-teal-deep",
        dark: "bg-pine text-white hover:bg-pine-deep",
        outline:
          "border-2 border-current text-ink hover:border-ink hover:bg-ink hover:text-white",
        light: "bg-white text-ink hover:bg-amber",
        "outline-light":
          "border-2 border-white/70 text-white hover:border-white hover:bg-white hover:text-ink",
        ghost: "text-teal-strong hover:bg-teal-soft",
        link: "rounded-none px-0! text-teal-strong underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-12 px-6 text-[0.9375rem]",
        lg: "h-14 px-8 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Shared = VariantProps<typeof buttonVariants> & {
  className?: string;
  children: React.ReactNode;
  /** Trailing arrow that nudges on hover. */
  arrow?: boolean;
};

type AsLink = Shared & { href: string } & Omit<
    React.ComponentProps<typeof Link>,
    "href" | "className" | "children"
  >;
type AsButton = Shared & { href?: undefined } & Omit<
    React.ComponentProps<"button">,
    "className" | "children"
  >;

/** Renders a Next `<Link>` when `href` is given, otherwise a `<button>`. */
export function Button(props: AsLink | AsButton) {
  const { variant, size, className, children, arrow, ...rest } = props;
  const classes = cn(buttonVariants({ variant, size }), className);
  const content = (
    <>
      {variant === "donate" && (
        <Heart
          aria-hidden="true"
          className="size-4 fill-current transition-transform duration-300 ease-spring group-hover/button:scale-125"
        />
      )}
      {children}
      {arrow && (
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-out-expo group-hover/button:translate-x-1"
        />
      )}
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...linkProps } = rest as AsLink;
    const external = /^https?:\/\//.test(href);
    return (
      <Link
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...linkProps}
      >
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as AsButton;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
