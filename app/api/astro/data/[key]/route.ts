import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/astro/guard";
import { isAstroKey } from "@/lib/astro/defaults";
import { readAstro, resetAstro, writeAstro } from "@/lib/astro/store";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ key: string }> };

async function keyOf(ctx: Ctx) {
  const { key } = await ctx.params;
  return isAstroKey(key) ? key : null;
}
const bad = () => NextResponse.json({ error: "Unknown data set" }, { status: 404 });
const fail = (e: unknown) => NextResponse.json({ error: "Storage error", detail: (e as Error).message }, { status: 500 });

/** GET → the stored value (settings object, or an array of rows) */
export async function GET(_req: Request, ctx: Ctx) {
  const denied = await requireAdmin(); if (denied) return denied;
  const key = await keyOf(ctx); if (!key) return bad();
  try { return NextResponse.json(await readAstro(key)); } catch (e) { return fail(e); }
}

/** PUT <value> → { value } (sanitised) */
export async function PUT(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(); if (denied) return denied;
  const key = await keyOf(ctx); if (!key) return bad();
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  try { return NextResponse.json({ ok: true, value: await writeAstro(key, body) }); } catch (e) { return fail(e); }
}

/** DELETE → reset to the built-in defaults → { value } */
export async function DELETE(_req: Request, ctx: Ctx) {
  const denied = await requireAdmin(); if (denied) return denied;
  const key = await keyOf(ctx); if (!key) return bad();
  try { return NextResponse.json({ ok: true, value: await resetAstro(key) }); } catch (e) { return fail(e); }
}
