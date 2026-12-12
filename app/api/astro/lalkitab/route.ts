import { NextResponse } from "next/server";
import { requireAuth, readJson } from "@/lib/astro/guard";
import { lalkitabBody } from "@/lib/astro/lalkitab";
import { getLkAgeMap, getLkRules, getSettings } from "@/lib/astro/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireAuth(); if (denied) return denied;
  const body = await readJson(req);
  try {
    const [settings, ageMap, rules] = await Promise.all([getSettings(), getLkAgeMap(), getLkRules()]);
    const out = lalkitabBody(body, settings, ageMap, rules);
    if ("error" in out) return NextResponse.json({ error: out.error, message: out.error }, { status: 400 });
    return NextResponse.json({ ok: true, ...out });
  } catch (e) {
    console.error("[api/astro/lalkitab]", e);
    return NextResponse.json({ error: "Could not calculate", detail: (e as Error).message }, { status: 500 });
  }
}
