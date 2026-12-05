import { PersonCard } from "@/components/cards/person-card";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import type { Person } from "@/content/schema";

/** Grid of people cards (2 → 3 → 4 columns). */
export function TeamGrid({
  people,
  invert = false,
}: {
  people: Person[];
  invert?: boolean;
}) {
  return (
    <Stagger
      as="ul"
      className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4"
    >
      {people.map((p) => (
        <StaggerItem as="li" key={p.slug}>
          <PersonCard person={p} invert={invert} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
