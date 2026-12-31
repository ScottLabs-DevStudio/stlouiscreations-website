import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { RateLimitStore } from "@/lib/filament-guide/rate-limit";

export const LEADS_TABLE = "filament_guide_leads";
export const RATE_LIMIT_TABLE = "filament_guide_rate_limit_events";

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

/** Rate-limit attempts stored as hashed keys in Supabase. */
export function createSupabaseRateLimitStore(client: SupabaseClient): RateLimitStore {
  return {
    async countSince(key, since) {
      const { count, error } = await client
        .from(RATE_LIMIT_TABLE)
        .select("id", { count: "exact", head: true })
        .eq("key_hash", key)
        .gte("created_at", since.toISOString());
      if (error || count === null) throw new LeadStoreError("rate-limit", safeCode(error?.code));
      return count;
    },
    async record(key, at) {
      const { error } = await client
        .from(RATE_LIMIT_TABLE)
        .insert({ key_hash: key, created_at: at.toISOString() });
      if (error) throw new LeadStoreError("rate-limit", safeCode(error.code));
    },
  };
}
