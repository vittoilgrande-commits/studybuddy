import "server-only";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

const globalRateLimit = globalThis as typeof globalThis & {
  __studybuddyRateLimitBuckets?: Map<string, RateLimitBucket>;
};

const buckets = globalRateLimit.__studybuddyRateLimitBuckets ?? new Map<string, RateLimitBucket>();
globalRateLimit.__studybuddyRateLimitBuckets = buckets;

export function checkRateLimit(scope: string, actorId: string, options: RateLimitOptions) {
  const now = Date.now();
  const key = `${scope}:${actorId}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  if (current.count >= options.limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { ok: true, retryAfterSeconds: 0 };
}
