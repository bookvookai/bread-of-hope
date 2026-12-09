import {
  Banknote,
  BookOpen,
  Building2,
  CalendarHeart,
  Globe,
  GraduationCap,
  HandHeart,
  HandHelping,
  Handshake,
  Heart,
  HeartPulse,
  Home,
  HouseHeart,
  Landmark,
  Laptop,
  Leaf,
  Lightbulb,
  Mail,
  MapPin,
  Megaphone,
  PiggyBank,
  School,
  Smile,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Users,
  Utensils,
  Wrench,
  Zap,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

/**
 * Icons that content can reference by name (e.g. impact stats, focus areas).
 * Curated so we don't ship the whole icon set. Add here when content needs more.
 */
const registry = {
  banknote: Banknote,
  "book-open": BookOpen,
  building: Building2,
  "calendar-heart": CalendarHeart,
  globe: Globe,
  "graduation-cap": GraduationCap,
  "hand-heart": HandHeart,
  "hand-helping": HandHelping,
  handshake: Handshake,
  heart: Heart,
  "heart-pulse": HeartPulse,
  home: Home,
  "house-heart": HouseHeart,
  landmark: Landmark,
  laptop: Laptop,
  leaf: Leaf,
  lightbulb: Lightbulb,
  mail: Mail,
  "map-pin": MapPin,
  megaphone: Megaphone,
  "piggy-bank": PiggyBank,
  school: School,
  smile: Smile,
  sparkles: Sparkles,
  sprout: Sprout,
  stethoscope: Stethoscope,
  sun: Sun,
  users: Users,
  utensils: Utensils,
  wrench: Wrench,
  zap: Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof registry;
export const iconNames = Object.keys(registry) as IconName[];

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = registry[name as IconName] ?? Sparkles;
  return <Cmp aria-hidden="true" {...props} />;
}
