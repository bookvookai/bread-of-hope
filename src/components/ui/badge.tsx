import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        teal: "bg-teal-soft text-teal-deep",
        red: "bg-red-soft text-red-deep",
        amber: "bg-amber-soft text-ink",
        violet: "bg-violet-soft text-violet-strong",
        neutral: "bg-mist text-muted",
        solid: "bg-ink text-white",
        glass: "bg-ink/55 text-white ring-1 ring-white/20 backdrop-blur-md",
      },
      size: {
        sm: "h-6 px-2.5 text-xs",
        md: "h-7 px-3 text-[0.8125rem]",
      },
    },
    defaultVariants: { tone: "teal", size: "sm" },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants>;

export function Badge({ tone, size, className, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone, size }), className)} {...props} />
  );
}
