import { NextResponse } from "next/server";
import { requireAuth, readJson } from "@/lib/astro/guard";
import { kpBody } from "@/lib/astro/kp";
import { getKpEvents, getSettings } from "@/lib/astro/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireAuth(); if (denied) return denied;
  const body = await readJson(req);
  try {
    const [settings, rules] = await Promise.all([getSettings(), getKpEvents()]);
    const out = kpBody(body, settings, rules);
    if ("error" in out) return NextResponse.json({ error: out.error, message: out.error }, { status: 400 });
    return NextResponse.json({ ok: true, ...out });
  } catch (e) {
    console.error("[api/astro/kp]", e);
    return NextResponse.json({ error: "Could not calculate", detail: (e as Error).message }, { status: 500 });
  }
}
