import { createHash } from "node:crypto";

interface Bucket {
  count: number;
  resetAt: number;
}

interface RateLimitGlobal {
  __trickRateLimitStore?: Map<string, Bucket>;
}

const globalForRateLimit = globalThis as unknown as RateLimitGlobal;

function getStore(): Map<string, Bucket> {
  if (!globalForRateLimit.__trickRateLimitStore) {
    globalForRateLimit.__trickRateLimitStore = new Map<string, Bucket>();
  }
  return globalForRateLimit.__trickRateLimitStore;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  namespace: string,
  identifier: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const store = getStore();
  const hashedId = createHash("sha256").update(identifier).digest("hex").slice(0, 24);
  const key = `${namespace}:${hashedId}`;

  if (store.size > 5000) {
    for (const [entryKey, bucket] of store.entries()) {
      if (bucket.resetAt <= now) {
        store.delete(entryKey);
      }
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function getClientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headers.get("x-real-ip")?.trim();
  const userAgent = headers.get("user-agent")?.slice(0, 64) ?? "";
  return `${forwarded || realIp || "local"}:${userAgent}`;
}
