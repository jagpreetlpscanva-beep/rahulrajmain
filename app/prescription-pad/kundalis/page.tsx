import type { Metadata } from "next";
import { SavedKundalis } from "../../components/prescription/SavedKundalis";

export const metadata: Metadata = {
  title: "Saved Kundalis — Dr. Rahul Raj",
  robots: { index: false, follow: false },
};

export default async function Page() {
  return <SavedKundalis />;
}
