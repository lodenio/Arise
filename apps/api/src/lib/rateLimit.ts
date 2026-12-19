export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
}

/**
 * Sliding-window in-memory rate limiter for brute-force protection on auth routes.
 * Includes bounded key eviction to prevent unbounded memory growth.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests, maxTrackedKeys = 10_000 } = options;
  const buckets = new Map<string, number[]>();

  function pruneExpired(nowMs: number) {
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((ts) => nowMs - ts < windowMs);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  }

  return {
    check(key: string, nowMs: number = Date.now()): RateLimitResult {
      if (buckets.size >= maxTrackedKeys) {
        pruneExpired(nowMs);
      }

      const existing = buckets.get(key) ?? [];
      const active = existing.filter((ts) => nowMs - ts < windowMs);

      if (active.length >= maxRequests) {
        const oldestActive = active[0] ?? nowMs;
        const retryAfterMs = Math.max(1000, windowMs - (nowMs - oldestActive));
        buckets.set(key, active);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      active.push(nowMs);
      buckets.set(key, active);

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - active.length),
        retryAfterSeconds: 0,
      };
    },

    reset() {
      buckets.clear();
    },
  };
}

/** Extracts best-effort client identifier for rate limiting. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
