import { createHmac } from "node:crypto";

export const LEAD_RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

/** Durable record of attempts per hashed client key. */
export interface RateLimitStore {
  /**
   * Atomically counts the attempts for `key` in the trailing window and, when
   * fewer than `limit`, records this one. Concurrent calls for one key must be
   * serialized so parallel requests cannot all pass the same count.
   */
  consume(key: string, now: Date, limit: number, windowMs: number): Promise<boolean>;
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
  if (await store.consume(key, now, limit, windowMs)) return { allowed: true };
  return { allowed: false, retryAfterSeconds: Math.ceil(windowMs / 1000) };
}

/**
 * Process-local store for tests and local development. On serverless hosts each
 * instance has its own map and loses it on cold start, so it is not a real limit
 * there; production uses the Supabase-backed store.
 */
export function createMemoryRateLimitStore(): RateLimitStore {
  const attempts = new Map<string, number[]>();
  return {
    // No await between the count and the record, so calls cannot interleave.
    async consume(key, now, limit, windowMs) {
      const kept = (attempts.get(key) ?? []).filter((at) => at >= now.getTime() - windowMs);
      const allowed = kept.length < limit;
      attempts.set(key, allowed ? [...kept, now.getTime()] : kept);
      return allowed;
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
