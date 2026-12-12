import { SHODASHAVARGA, VARGA_NAMES, vargaPosition, type VargaCode } from "./varga";

/** Minimal natal data needed to draw any divisional chart. */
export interface KundaliIn {
  ascendant_lon: number;
  planets: { name: string; abbr: string; color?: string; lon: number }[];
}

export interface VargaPlanetRow {
  name: string;
  abbr: string;
  color: string;
  /** sign index 0–11 in this divisional chart */
  sign: number;
  /** house 1–12 counted from this chart's ascendant */
  house: number;
  /** degree inside the divisional sign, e.g. "12° 07'" */
  degree: string;
  /** natal nakshatra of the planet */
  nakshatra: string;
}

export interface VargaChartData {
  code: VargaCode;
  title: string;
  ascSign: number;
  asc: { degree: string; nakshatra: string };
  houses: { house: number; sign: number; planets: VargaPlanetRow[] }[];
  planets: VargaPlanetRow[];
}

const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];

const norm = (lon: number) => ((lon % 360) + 360) % 360;
const nakshatraOf = (lon: number) => NAKSHATRAS[Math.floor(norm(lon) / (360 / 27)) % 27];
const dm = (frac: number) => {
  const d = frac * 30;
  const deg = Math.floor(d);
  const min = Math.floor((d - deg) * 60);
  return `${deg}° ${String(min).padStart(2, "0")}'`;
};

export function buildVargaChart(k: KundaliIn, code: VargaCode): VargaChartData {
  if (!SHODASHAVARGA.includes(code)) throw new Error(`Unknown varga: ${code}`);
  const asc = vargaPosition(k.ascendant_lon, code);

  const planets: VargaPlanetRow[] = k.planets.map((p) => {
    const pos = vargaPosition(p.lon, code);
    return {
      name: p.name,
      abbr: p.abbr,
      color: p.color ?? "#1a1a1a",
      sign: pos.sign,
      house: ((pos.sign - asc.sign + 12) % 12) + 1,
      degree: dm(pos.frac),
      nakshatra: nakshatraOf(p.lon),
    };
  });

  const houses = Array.from({ length: 12 }, (_, i) => ({
    house: i + 1,
    sign: (asc.sign + i) % 12,
    planets: planets.filter((p) => p.house === i + 1),
  }));

  return {
    code,
    title: `${code} — ${VARGA_NAMES[code]}`,
    ascSign: asc.sign,
    asc: { degree: dm(asc.frac), nakshatra: nakshatraOf(k.ascendant_lon) },
    houses,
    planets,
  };
}
