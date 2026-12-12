import type { Metadata } from "next";
import { AstroAdmin } from "../../../components/astro/AstroAdmin";

export const metadata: Metadata = {
  title: "Advanced Astrology Admin — Dr. Rahul Raj",
  robots: { index: false, follow: false },
};

export default async function AstroAdminPage() {
  return <AstroAdmin />;
}
