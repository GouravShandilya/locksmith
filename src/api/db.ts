import { buildSeed, type Database } from "./seed";

const KEY = "locksmith-db-v1";
let cache: Database | null = null;

export function getDb(): Database {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      cache = JSON.parse(raw) as Database;
      return cache;
    }
  } catch {
    // corrupted storage, fall through and reseed
  }
  cache = buildSeed();
  persist();
  return cache;
}

export function persist() {
  if (!cache) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // storage full or blocked, the in-memory copy still works for this session
  }
}

export function resetDb() {
  cache = buildSeed();
  persist();
}

let counter = Date.now();
export const newId = (prefix: string) => `${prefix}-${(counter++).toString(36)}`;

// fake network latency so loading states are actually visible
export const wait = (ms = 250) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms + Math.random() * 200));

export class ApiError extends Error {}
