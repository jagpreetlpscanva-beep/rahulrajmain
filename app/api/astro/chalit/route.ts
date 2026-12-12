import { NextResponse } from "next/server";
import { requireAuth, readJson } from "@/lib/astro/guard";
import { chalitBody } from "@/lib/astro/chalit";
import { getSettings } from "@/lib/astro/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireAuth(); if (denied) return denied;
  const body = await readJson(req);
  try {
    const out = chalitBody(body, await getSettings());
    if ("error" in out) return NextResponse.json({ error: out.error, message: out.error }, { status: 400 });
    return NextResponse.json({ ok: true, ...out });
  } catch (e) {
    console.error("[api/astro/chalit]", e);
    return NextResponse.json({ error: "Could not calculate", detail: (e as Error).message }, { status: 500 });
  }
}
