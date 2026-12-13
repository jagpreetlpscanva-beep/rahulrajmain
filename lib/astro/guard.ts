import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";

/** Pad routes (chart/yog/dasha/dosha/ashtakvarg/kp/client profile). Pad login was removed, so these stay open like /api/prescriptions. */
export async function requireAuth(): Promise<NextResponse | null> {
  return null;
}

/** Admin-only routes (astro settings / CSV editing). */
export async function requireAdmin(): Promise<NextResponse | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!verifyToken(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
