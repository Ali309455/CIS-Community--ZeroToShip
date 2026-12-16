// Server only. A short-lived cache for read-heavy public lists, so repeat visits
// do not each pay for several round trips to the database.

let version = 0;
const entries = new Map<string, { at: number; version: number; value: Promise<unknown> }>();

/** Called after any write, so the next read sees fresh data. */
export function bumpData() {
  version++;
}

export function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = entries.get(key);
  if (hit && hit.version === version && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>;
  const value = load();
  entries.set(key, { at: Date.now(), version, value });
  // A failed load must not be remembered.
  value.catch(() => {
    if (entries.get(key)?.value === value) entries.delete(key);
  });
  if (entries.size > 200) entries.delete(entries.keys().next().value as string);
  return value;
}
