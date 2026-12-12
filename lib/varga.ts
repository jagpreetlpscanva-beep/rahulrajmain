/**
 * Shodashavarga (16 divisional charts) — classical Parashari rules (BPHS).
 * All functions take a SIDEREAL longitude in degrees (0–360) and return the
 * sign index (0 = Mesha … 11 = Meena) in the requested divisional chart.
 */

export const SHODASHAVARGA = [
  "D1", "D2", "D3", "D4", "D7", "D9", "D10", "D12",
  "D16", "D20", "D24", "D27", "D30", "D40", "D45", "D60",
] as const;

export type VargaCode = (typeof SHODASHAVARGA)[number];

export const VARGA_NAMES: Record<VargaCode, string> = {
  D1: "Rashi",
  D2: "Hora",
  D3: "Drekkana",
  D4: "Chaturthamsa",
  D7: "Saptamsa",
  D9: "Navamsa",
  D10: "Dasamsa",
  D12: "Dwadasamsa",
  D16: "Shodasamsa",
  D20: "Vimsamsa",
  D24: "Siddhamsa",
  D27: "Bhamsa",
  D30: "Trimsamsa",
  D40: "Khavedamsa",
  D45: "Akshavedamsa",
  D60: "Shashtyamsa",
};

export type VargaPos = { sign: number; frac: number }; // frac: 0..1 position inside the divisional sign

const norm = (lon: number) => ((lon % 360) + 360) % 360;
const EPS = 1e-9;

/** Equal divisions: which part (0..n-1) and how far through it (0..1). */
function split(deg: number, n: number) {
  const size = 30 / n;
  const part = Math.min(n - 1, Math.floor(deg / size + EPS));
  return { part, frac: Math.min(0.999999, Math.max(0, (deg - part * size) / size)) };
}

const isOddSign = (sign: number) => sign % 2 === 0; // Mesha(0) is the 1st = odd sign
const modality = (sign: number) => sign % 3; // 0 movable, 1 fixed, 2 dual
const element = (sign: number) => sign % 4; // 0 fire, 1 earth, 2 air, 3 water

export function vargaPosition(lon: number, code: VargaCode): VargaPos {
  const L = norm(lon);
  const sign = Math.floor(L / 30) % 12;
  const deg = L - sign * 30;

  const eq = (n: number, start: number): VargaPos => {
    const { part, frac } = split(deg, n);
    return { sign: (start + part) % 12, frac };
  };

  switch (code) {
    case "D1":
      return { sign, frac: deg / 30 };
    case "D2": {
      // Parashari Hora: odd sign → Sun (Simha) first half, Chandra (Karka) second; even sign reversed
      const first = deg < 15;
      const s = isOddSign(sign) ? (first ? 4 : 3) : (first ? 3 : 4);
      return { sign: s, frac: (first ? deg : deg - 15) / 15 };
    }
    case "D3": {
      const { part, frac } = split(deg, 3);
      return { sign: (sign + part * 4) % 12, frac };
    }
    case "D4": {
      const { part, frac } = split(deg, 4);
      return { sign: (sign + part * 3) % 12, frac };
    }
    case "D7":
      return eq(7, isOddSign(sign) ? sign : (sign + 6) % 12);
    case "D9":
      return eq(9, [0, 9, 6, 3][element(sign)]);
    case "D10":
      return eq(10, isOddSign(sign) ? sign : (sign + 8) % 12);
    case "D12":
      return eq(12, sign);
    case "D16":
      return eq(16, [0, 4, 8][modality(sign)]);
    case "D20":
      return eq(20, [0, 8, 4][modality(sign)]);
    case "D24":
      return eq(24, isOddSign(sign) ? 4 : 3);
    case "D27":
      return eq(27, [0, 3, 6, 9][element(sign)]);
    case "D30": {
      // Unequal: [upper limit, sign]
      const odd: [number, number][] = [[5, 0], [10, 10], [18, 8], [25, 2], [30, 6]]; // Mars, Saturn, Jupiter, Mercury, Venus
      const even: [number, number][] = [[5, 1], [12, 5], [20, 11], [25, 9], [30, 7]]; // Venus, Mercury, Jupiter, Saturn, Mars
      const table = isOddSign(sign) ? odd : even;
      let lo = 0;
      for (const [hi, s] of table) {
        if (deg < hi - EPS || hi === 30) return { sign: s, frac: Math.min(0.999999, (deg - lo) / (hi - lo)) };
        lo = hi;
      }
      return { sign, frac: 0 };
    }
    case "D40":
      return eq(40, isOddSign(sign) ? 0 : 6);
    case "D45":
      return eq(45, [0, 4, 8][modality(sign)]);
    case "D60": {
      const { part, frac } = split(deg, 60);
      return { sign: (sign + part) % 12, frac };
    }
  }
}

export const vargaSign = (lon: number, code: VargaCode): number => vargaPosition(lon, code).sign;

/** Longitude (0–360) of a point inside its divisional chart: sign × 30 + scaled degree. */
export function vargaLongitude(lon: number, code: VargaCode): number {
  const { sign, frac } = vargaPosition(lon, code);
  return sign * 30 + frac * 30;
}
