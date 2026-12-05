import type { Person } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { cn, initials } from "@/lib/utils";

type PersonCardProps = {
  person: Pick<Person, "name" | "photo" | "roles">;
  invert?: boolean;
  className?: string;
};

export function PersonCard({
  person,
  invert = false,
  className,
}: PersonCardProps) {
  const role = person.roles.find((r) => r.current) ?? person.roles[0];
  return (
    <article className={cn("group flex flex-col gap-4", className)}>
      <div className="overflow-hidden rounded-card">
        <MediaImage
          media={{ ...person.photo, kind: "person", aspect: "4/5" }}
          placeholderLabel={initials(person.name)}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
      </div>
      <div>
        <h3
          className={cn(
            "font-display text-lg font-extrabold",
            invert && "text-white",
          )}
        >
          {person.name}
        </h3>
        {role && (
          <p
            className={cn(
              "text-sm font-medium",
              invert ? "text-amber" : "text-teal-strong",
            )}
          >
            {role.title}
          </p>
        )}
      </div>
    </article>
  );
}
