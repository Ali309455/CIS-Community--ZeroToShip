interface Bucket {
  count: number;
  resetAt: number;
}

interface RateLimitStore {
  __peerbuildAssistantRateLimit?: Map<string, Bucket>;
}

const bucketStore = (globalThis as RateLimitStore).__peerbuildAssistantRateLimit ?? new Map<string, Bucket>();
(globalThis as RateLimitStore).__peerbuildAssistantRateLimit = bucketStore;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function prune(now: number) {
  for (const [key, bucket] of bucketStore) {
    if (bucket.resetAt <= now) bucketStore.delete(key);
  }
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  if (bucketStore.size > 2000) {
    prune(now);
    if (bucketStore.size > 5000) bucketStore.clear();
  }

  const existing = bucketStore.get(key);
  if (!existing || existing.resetAt <= now) {
    bucketStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - existing.count), retryAfterSeconds: 0 };
}
