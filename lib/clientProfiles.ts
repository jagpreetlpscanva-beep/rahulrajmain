import { promises as fs } from "fs";
import path from "path";
import { getMongoClient, getDbName, hasMongo } from "./mongodb";

/**
 * Per-client notes, tags and family members, keyed by clientKeyOf().
 * MongoDB when configured, else a JSON file (same pattern as prescriptions.ts).
 */

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  gender: string;
  dob: string;
  tob: string;
  place: string;
  mobile: string;
  notes: string;
}

export interface ClientProfile {
  key: string;
  tags: string[];
  notes: string;
  family: FamilyMember[];
  updatedAt: string;
}

type Doc = { _id: string; items: ClientProfile[] };
const DOC_ID = "client-profiles";
const FILE = path.join(process.cwd(), "data", "client-profiles.json");

async function mongoColl() {
  const client = await getMongoClient();
  return client.db(getDbName()).collection<Doc>("content");
}

async function readAll(): Promise<ClientProfile[]> {
  try {
    if (hasMongo()) {
      const doc = await (await mongoColl()).findOne({ _id: DOC_ID });
      return doc?.items ?? [];
    }
    const parsed = JSON.parse(await fs.readFile(FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(items: ClientProfile[]): Promise<void> {
  if (hasMongo()) {
    await (await mongoColl()).updateOne({ _id: DOC_ID }, { $set: { items } }, { upsert: true });
    return;
  }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(items, null, 2), "utf8");
}

const empty = (key: string): ClientProfile => ({ key, tags: [], notes: "", family: [], updatedAt: "" });

/** Always returns a profile (blank if none saved yet). */
export async function getClientProfile(key: string): Promise<ClientProfile> {
  return (await readAll()).find((p) => p.key === key) ?? empty(key);
}

export async function saveClientProfile(p: ClientProfile): Promise<ClientProfile> {
  const all = await readAll();
  const saved: ClientProfile = { ...p, updatedAt: new Date().toISOString() };
  const i = all.findIndex((x) => x.key === p.key);
  if (i === -1) all.push(saved); else all[i] = saved;
  await writeAll(all);
  return saved;
}

/** { clientKey: tags[] } for every client that has at least one tag. */
export async function allClientTags(): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const p of await readAll()) if (p.tags?.length) out[p.key] = p.tags;
  return out;
}
