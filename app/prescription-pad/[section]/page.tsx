import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SectionPage } from "../../components/astro/SectionPage";

// kept here (not imported from the client component) so the server can read it
const SECTION_KEYS = ["chart", "yog", "ashtakvarg", "dasha", "dosha", "kp", "muhurat", "jaimini", "booking", "calendar", "client-hub", "earnings", "plans"];

export const metadata: Metadata = { title: "Astro Tools — Dr. Rahul Raj", robots: { index: false, follow: false } };

export default async function AstroSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!SECTION_KEYS.includes(section)) notFound();
  return <SectionPage section={section} />;
}
