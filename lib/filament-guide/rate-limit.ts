import { createHmac } from "node:crypto";

export const LEAD_RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

/** Durable record of attempts per hashed client key. */
export interface RateLimitStore {
  /** Number of attempts recorded for `key` at or after `since`. */
  countSince(key: string, since: Date): Promise<number>;
  /** Records one attempt for `key` at `at`. */
  record(key: string, at: Date): Promise<void>;
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

/**
 * Sliding-window limit: allows an attempt when fewer than `limit` attempts were
 * recorded in the trailing window, and records it. Rejected attempts are not
 * recorded. Store errors propagate so the caller can fail closed.
 */
export async function checkRateLimit(
  store: RateLimitStore,
  key: string,
  now: Date,
  { limit, windowMs }: { limit: number; windowMs: number } = LEAD_RATE_LIMIT,
): Promise<RateLimitResult> {
  const since = new Date(now.getTime() - windowMs);
  const count = await store.countSince(key, since);
  if (count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  await store.record(key, now);
  return { allowed: true };
}

/**
 * Process-local store for tests and local development. On serverless hosts each
 * instance has its own map and loses it on cold start, so it is not a real limit
 * there; production uses the Supabase-backed store.
 */
export function createMemoryRateLimitStore(): RateLimitStore {
  const attempts = new Map<string, number[]>();
  return {
    async countSince(key, since) {
      const kept = (attempts.get(key) ?? []).filter((at) => at >= since.getTime());
      attempts.set(key, kept);
      return kept.length;
    },
    async record(key, at) {
      attempts.set(key, [...(attempts.get(key) ?? []), at.getTime()]);
    },
  };
}

/** Client IP from the platform headers, or "unknown" when none is present. */
export function clientIp(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  return forwarded || "unknown";
}

/** Keyed hash of the client IP so the raw address is never stored. */
export function rateLimitKey(secret: string, ip: string) {
  return createHmac("sha256", secret).update(`filament-guide-rate:${ip}`).digest("hex");
}
