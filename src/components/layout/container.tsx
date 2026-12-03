import { cn } from "@/lib/utils";

type ContainerProps = React.ComponentProps<"div"> & {
  /** "site" = 1280px page width; "prose" = ~672px reading width. */
  width?: "site" | "prose" | "full";
};

export function Container({
  width = "site",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        width === "site" && "container-site",
        width === "prose" && "mx-auto w-full max-w-prose px-4 sm:px-6",
        width === "full" && "w-full",
        className,
      )}
      {...props}
    />
  );
}
