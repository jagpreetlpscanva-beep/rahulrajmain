import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/astro/guard";
import { cleanLkAgeMap, cleanLkRules, type LkAgeRow, type LkRule } from "@/lib/astro/defaults";
import { csvObjects, toCsv } from "@/lib/astro/csv";
import { readAstro, writeAstro } from "@/lib/astro/store";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ key: string }> };

const AGE_COLS = ["age", "lagnaHouse", "status", "source"];
const RULE_COLS = ["id", "planet", "house", "phal", "upay", "parhez", "source", "status", "enabled"];
const kind = async (ctx: Ctx) => { const { key } = await ctx.params; return key === "lkAgeMap" || key === "lkRules" ? key : null; };

/** GET → CSV download */
export async function GET(_req: Request, ctx: Ctx) {
  const denied = await requireAdmin(); if (denied) return denied;
  const key = await kind(ctx); if (!key) return NextResponse.json({ error: "Unknown data set" }, { status: 404 });
  const rows = await readAstro<Record<string, unknown>[]>(key);
  return new NextResponse("﻿" + toCsv(key === "lkAgeMap" ? AGE_COLS : RULE_COLS, rows), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${key}.csv"` },
  });
}

/** POST ?mode=merge|replace  (body = CSV text) → { imported, total } */
export async function POST(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(); if (denied) return denied;
  const key = await kind(ctx); if (!key) return NextResponse.json({ error: "Unknown data set" }, { status: 404 });
  const replace = new URL(req.url).searchParams.get("mode") === "replace";
  const objs = csvObjects(await req.text());
  if (!objs.length) return NextResponse.json({ error: "The CSV has no data rows." }, { status: 400 });
  try {
    if (key === "lkAgeMap") {
      const incoming = cleanLkAgeMap(objs.map((o) => ({ ...o, age: Number(o.age), lagnaHouse: Number(o.lagnaHouse) })));
      if (!incoming.length) return NextResponse.json({ error: "No valid rows. Expected columns: age,lagnaHouse,status,source." }, { status: 400 });
      const base = replace ? [] : await readAstro<LkAgeRow[]>(key);
      const merged = new Map(base.map((r) => [r.age, r]));
      incoming.forEach((r) => merged.set(r.age, r));
      const saved = await writeAstro<LkAgeRow[]>(key, [...merged.values()]);
      return NextResponse.json({ ok: true, imported: incoming.length, total: saved.length });
    }
    const incoming = cleanLkRules(objs.map((o) => ({ ...o, house: Number(o.house || 0), enabled: !/^(false|0|no)$/i.test(o.enabled ?? "true") })));
    if (!incoming.length) return NextResponse.json({ error: "No valid rows. Expected columns: id,planet,house,phal,upay,parhez,source,status,enabled." }, { status: 400 });
    const base = replace ? [] : await readAstro<LkRule[]>(key);
    const merged = new Map(base.map((r) => [r.id, r]));
    incoming.forEach((r) => merged.set(r.id, r));
    const saved = await writeAstro<LkRule[]>(key, [...merged.values()]);
    return NextResponse.json({ ok: true, imported: incoming.length, total: saved.length });
  } catch (e) {
    return NextResponse.json({ error: "Storage error", detail: (e as Error).message }, { status: 500 });
  }
}
