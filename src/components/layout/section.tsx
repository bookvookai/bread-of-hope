import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Container } from "./container";

export const sectionVariants = cva("relative isolate", {
  variants: {
    tone: {
      white: "bg-white text-body",
      mist: "bg-mist text-body",
      pine: "bg-pine text-white/85 [&_:is(h1,h2,h3,h4)]:text-white",
      ink: "bg-ink text-white/80 [&_:is(h1,h2,h3,h4)]:text-white",
      red: "bg-red-strong text-white [&_:is(h1,h2,h3,h4)]:text-white",
      violet: "bg-violet-strong text-white [&_:is(h1,h2,h3,h4)]:text-white",
      amber: "bg-amber text-ink",
    },
    space: {
      none: "",
      sm: "py-12 md:py-16",
      md: "py-16 md:py-24",
      lg: "py-20 md:py-32",
    },
  },
  defaultVariants: { tone: "white", space: "md" },
});

export type SectionTone = NonNullable<
  VariantProps<typeof sectionVariants>["tone"]
>;

type SectionProps = Omit<React.ComponentProps<"section">, "children"> &
  VariantProps<typeof sectionVariants> & {
    children: React.ReactNode;
    /** Wrap children in the page container (default true). */
    contained?: boolean;
    containerClassName?: string;
  };

/**
 * Page section with a background tone. Sets `data-tone` so nested components
 * (focus rings, headings, buttons) can adapt to dark backgrounds.
 */
export function Section({
  tone = "white",
  space,
  contained = true,
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      data-tone={tone}
      className={cn(sectionVariants({ tone, space }), className)}
      {...props}
    >
      {contained ? (
        <Container className={containerClassName}>{children}</Container>
      ) : (
        children
      )}
    </section>
  );
}

export const isDarkTone = (tone: SectionTone | null | undefined) =>
  tone === "pine" || tone === "ink" || tone === "red" || tone === "violet";
