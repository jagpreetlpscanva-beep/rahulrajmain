import * as A from "astronomy-engine";
import { ayanamsa } from "@/lib/vedic";

const HI_RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
const DAY = 86400000;

export interface SadeSatiPhase { label: string; sign: string; start: string; end: string }
export interface SadeSatiPeriod {
  kind: "sade" | "dhaiya";
  label: string;
  start: string; // ISO date
  end: string;
  status: "past" | "current" | "future";
  phases: SadeSatiPhase[];
}
export interface SadeSatiInfo {
  moonSign: string;
  state: "sade" | "dhaiya" | "none";
  headline: string; // one-line Hindi summary
  current: SadeSatiPeriod | null;
  next: SadeSatiPeriod | null;
  periods: SadeSatiPeriod[];
}

/** Saturn's sidereal (Lahiri) sign index 0..11 at `date`. */
function saturnSign(date: Date): number {
  const v = A.GeoVector(A.Body.Saturn, date, true);
  const trop = A.Ecliptic(v).elon;
  const sid = (((trop - ayanamsa(date)) % 360) + 360) % 360;
  return Math.floor(sid / 30) % 12;
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Find the day Saturn's sign flips between t0 (sign a) and t1 (sign b). */
function refine(t0: number, t1: number, a: number): number {
  while (t1 - t0 > DAY) {
    const mid = Math.floor((t0 + t1) / 2);
    if (saturnSign(new Date(mid)) === a) t0 = mid; else t1 = mid;
  }
  return t1;
}

interface Seg { sign: number; start: number; end: number }

/** Saturn's sign segments (retrograde re-entries appear as separate segments). */
function saturnSegments(from: number, to: number): Seg[] {
  const STEP = 5 * DAY;
  const segs: Seg[] = [];
  let t = from;
  let cur = saturnSign(new Date(t));
  let segStart = from;
  while (t < to) {
    const nt = Math.min(t + STEP, to);
    const s = saturnSign(new Date(nt));
    if (s !== cur) {
      const edge = refine(t, nt, cur);
      segs.push({ sign: cur, start: segStart, end: edge });
      segStart = edge;
      cur = s;
    }
    t = nt;
  }
  segs.push({ sign: cur, start: segStart, end: to });
  return segs;
}

/** Group segments of the given signs into zones (gap > 2 years = a new cycle). */
function zonesFor(segs: Seg[], signs: number[]): Seg[][] {
  const zones: Seg[][] = [];
  for (const s of segs) {
    if (!signs.includes(s.sign)) continue;
    const last = zones[zones.length - 1];
    if (last && s.start - last[last.length - 1].end < 2 * 365 * DAY) last.push(s);
    else zones.push([s]);
  }
  return zones;
}

function phasesOf(zone: Seg[], names: Record<number, string>): SadeSatiPhase[] {
  const out: SadeSatiPhase[] = [];
  for (const sign of Object.keys(names).map(Number)) {
    const m = zone.filter((s) => s.sign === sign);
    if (!m.length) continue;
    out.push({ label: names[sign], sign: HI_RASHI[sign], start: iso(m[0].start), end: iso(m[m.length - 1].end) });
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * Sade Sati + Dhaiya timeline for a native, computed from the natal Moon sign and
 * Saturn's real sidereal transit (birth → birth + 100 years).
 */
export function computeSadeSati(moonRashi: number, birthMs: number, nowMs = Date.now()): SadeSatiInfo {
  const from = Math.min(birthMs, nowMs) - 365 * DAY;
  const to = Math.max(birthMs + 100 * 365 * DAY, nowMs + 40 * 365 * DAY);
  const segs = saturnSegments(from, to);

  const m = moonRashi;
  const s12 = (m + 11) % 12, s2 = (m + 1) % 12, s4 = (m + 3) % 12, s8 = (m + 7) % 12;
  const periods: SadeSatiPeriod[] = [];
  const status = (st: number, en: number): SadeSatiPeriod["status"] => (nowMs >= st && nowMs <= en ? "current" : en < nowMs ? "past" : "future");

  for (const z of zonesFor(segs, [s12, m, s2])) {
    const st = z[0].start, en = z[z.length - 1].end;
    periods.push({
      kind: "sade", label: "साढ़ेसाती", start: iso(st), end: iso(en), status: status(st, en),
      phases: phasesOf(z, { [s12]: "प्रथम चरण (12वाँ — उदय)", [m]: "द्वितीय चरण (चंद्र राशि पर — शिखर)", [s2]: "तृतीय चरण (2रा — अस्त)" }),
    });
  }
  for (const [sign, label] of [[s4, "ढैया — कण्टक शनि (4था)"], [s8, "ढैया — अष्टम शनि (8वाँ)"]] as [number, string][]) {
    for (const z of zonesFor(segs, [sign])) {
      const st = z[0].start, en = z[z.length - 1].end;
      periods.push({ kind: "dhaiya", label, start: iso(st), end: iso(en), status: status(st, en), phases: [] });
    }
  }
  periods.sort((a, b) => a.start.localeCompare(b.start));
  // drop periods that ended before birth (irrelevant)
  const born = iso(birthMs);
  const life = periods.filter((p) => p.end >= born);

  const current = life.find((p) => p.status === "current") ?? null;
  const next = life.find((p) => p.status === "future") ?? null;
  const fmt = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

  let headline: string;
  let state: SadeSatiInfo["state"] = "none";
  if (current) {
    state = current.kind;
    const ph = current.kind === "sade" ? current.phases.find((p) => nowMs >= Date.parse(p.start) && nowMs <= Date.parse(p.end) + DAY) : null;
    headline = `${current.label} चल रही है${ph ? ` — ${ph.label}` : ""} (${fmt(current.start)} से ${fmt(current.end)} तक)`;
  } else if (next) {
    headline = `अभी नहीं चल रही · अगली: ${next.label} — ${fmt(next.start)} से ${fmt(next.end)} तक`;
  } else {
    headline = "साढ़ेसाती / ढैया अभी नहीं चल रही";
  }
  return { moonSign: HI_RASHI[m], state, headline, current, next, periods: life };
}
