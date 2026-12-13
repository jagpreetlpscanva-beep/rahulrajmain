import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";

/**
 * Pad routes (chart / yog / dasha / dosha / ashtakvarg / kp / client profile).
 * The prescription-pad login was removed by the owner, and /api/prescriptions is open,
 * so these must NOT demand the admin cookie. Otherwise every astro tool / client page
 * gets a 401 and the UI bounces to /rx-login (and then to the dashboard).
 */
export async function requireAuth(): Promise<NextResponse | null> {
  return null;
}

/** Admin-only routes (astro settings / CSV editing). 401 if the admin session cookie is missing/invalid, else null. */
export async function requireAdmin(): Promise<NextResponse | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!verifyToken(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

/** Safe JSON body reader — always returns a plain object (empty on bad/missing JSON). */
export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
