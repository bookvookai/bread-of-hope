import {
  BookOpen,
  CalendarHeart,
  Globe,
  GraduationCap,
  HandHeart,
  HandHelping,
  Handshake,
  Heart,
  HeartPulse,
  Home,
  Lightbulb,
  Megaphone,
  School,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Users,
  Utensils,
  Wrench,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

/**
 * Icons that content can reference by name (e.g. impact stats, focus areas).
 * Curated so we don't ship the whole icon set. Add here when content needs more.
 */
const registry = {
  "book-open": BookOpen,
  "calendar-heart": CalendarHeart,
  globe: Globe,
  "graduation-cap": GraduationCap,
  "hand-heart": HandHeart,
  "hand-helping": HandHelping,
  handshake: Handshake,
  heart: Heart,
  "heart-pulse": HeartPulse,
  home: Home,
  lightbulb: Lightbulb,
  megaphone: Megaphone,
  school: School,
  sparkles: Sparkles,
  sprout: Sprout,
  stethoscope: Stethoscope,
  sun: Sun,
  users: Users,
  utensils: Utensils,
  wrench: Wrench,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof registry;
export const iconNames = Object.keys(registry) as IconName[];

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = registry[name as IconName] ?? Sparkles;
  return <Cmp aria-hidden="true" {...props} />;
}
