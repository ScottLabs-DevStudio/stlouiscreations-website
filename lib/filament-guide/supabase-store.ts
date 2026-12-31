import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { RateLimitStore } from "@/lib/filament-guide/rate-limit";

export const LEADS_TABLE = "filament_guide_leads";
export const RATE_LIMIT_TABLE = "filament_guide_rate_limit_events";
export const RATE_LIMIT_FUNCTION = "filament_guide_consume_rate_limit";

export type LeadRow = {
  name: string;
  email: string;
  company: string | null;
  need: string;
  source: string;
  user_agent: string | null;
};

/** Error carrying only a Postgres/PostgREST code, never row data. */
export class LeadStoreError extends Error {
  constructor(
    public readonly stage: "insert" | "rate-limit",
    public readonly code?: string,
  ) {
    super(`Filament guide store failed during ${stage}.`);
    this.name = "LeadStoreError";
  }
}

function safeCode(value: unknown) {
  return typeof value === "string" && /^[A-Za-z0-9_.-]{1,40}$/.test(value) ? value : undefined;
}

/** Server-only client using the service role key; it bypasses RLS, so never import it in client code. */
export function createServiceClient(url: string, serviceRoleKey: string) {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Inserts one lead. Rejects with `LeadStoreError` on any PostgREST error. */
export async function insertLead(client: SupabaseClient, row: LeadRow) {
  const { error } = await client.from(LEADS_TABLE).insert(row);
  if (error) throw new LeadStoreError("insert", safeCode(error.code));
}

/**
 * Rate-limit attempts stored as hashed keys in Supabase. The check and insert
 * run in one database function under a per-key advisory lock, so concurrent
 * requests from one client cannot overshoot the limit. Windows use the
 * database clock.
 */
export function createSupabaseRateLimitStore(client: SupabaseClient): RateLimitStore {
  return {
    async consume(key, _now, limit, windowMs) {
      const { data, error } = await client.rpc(RATE_LIMIT_FUNCTION, {
        p_key_hash: key,
        p_limit: limit,
        p_window_seconds: Math.ceil(windowMs / 1000),
      });
      if (error || typeof data !== "boolean") throw new LeadStoreError("rate-limit", safeCode(error?.code));
      return data;
    },
  };
}
