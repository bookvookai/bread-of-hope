import type { Metadata } from "next";
import {
  LegalDocument,
  legalMetadata,
} from "@/components/sections/legal-document";

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata("privacy");
}

export default function Page() {
  return <LegalDocument slug="privacy" />;
}
