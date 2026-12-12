/**
 * Stable identity for a "client" (one person who may have many consultations).
 * One client per mobile number (last 10 digits); if there is no usable mobile,
 * fall back to name + date of birth. Used by the Clients list, the Client
 * Profile page and /api/clients/profile, so keep it deterministic.
 */
export type ClientKeySource = {
  mobile?: string | null;
  patientName?: string | null;
  dob?: string | null;
};

const normName = (t: string) => (t || "").normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

export function clientKeyOf(r: ClientKeySource): string {
  const digits = String(r.mobile ?? "").replace(/\D/g, "").slice(-10);
  if (digits.length >= 10) return `m:${digits}`;
  return `n:${normName(String(r.patientName ?? ""))}|${String(r.dob ?? "").trim()}`;
}
