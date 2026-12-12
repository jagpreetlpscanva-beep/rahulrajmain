import type { Metadata } from "next";
import { ClientProfile } from "../../../components/prescription/ClientProfile";

export const metadata: Metadata = { title: "Client Profile — Dr. Rahul Raj", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const key = (Array.isArray(sp.key) ? sp.key[0] : sp.key) ?? "";
  return <ClientProfile clientKey={key} />;
}
