import { NextResponse } from "next/server";

// Advanced Astro API is temporarily disabled (lib/astro engine files are not in the repo yet).
export const dynamic = "force-dynamic";
const off = () => NextResponse.json({ error: "Advanced Astro is temporarily disabled" }, { status: 503 });
export const GET = off, POST = off, PUT = off, DELETE = off;
