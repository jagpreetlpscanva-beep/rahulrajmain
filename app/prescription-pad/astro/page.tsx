import type { Metadata } from "next";
import { AstroModules } from "../../components/astro/AstroModules";

export const metadata: Metadata = {
  title: "Advanced Astrology — Dr. Rahul Raj",
  robots: { index: false, follow: false },
};

export default async function AstroPage() {
  return <AstroModules />;
}
