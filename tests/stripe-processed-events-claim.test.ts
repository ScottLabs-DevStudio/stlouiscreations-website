import assert from "node:assert/strict";
import test from "node:test";
import {
  PENDING_CLAIM_TTL_MINUTES,
  claimCheckoutSessionForProcessing,
} from "@/lib/stripe/processed-events";

type StoredEvent = {
  stripe_session_id: string;
  status: "pending" | "done";
  updated_at: Date;
};

function makeMockSql(store: Map<string, StoredEvent>) {
  const sql = async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const head = (strings[0] ?? "").toLowerCase();

    if (head.includes("insert into processed_stripe_events")) {
      const sessionId = values[0] as string;
      if (store.has(sessionId)) {
        return [];
      }
      store.set(sessionId, {
        stripe_session_id: sessionId,
        status: "pending",
        updated_at: new Date(),
      });
      return [{ stripe_session_id: sessionId }];
    }

    if (head.includes("select status")) {
      const sessionId = values[0] as string;
      const row = store.get(sessionId);
      return row ? [{ status: row.status }] : [];
    }

    if (head.includes("update processed_stripe_events") && head.includes("updated_at = now()")) {
      const sessionId = values[0] as string;
      const row = store.get(sessionId);
      if (!row || row.status !== "pending") {
        return [];
      }

      const ageMs = Date.now() - row.updated_at.getTime();
      if (ageMs < PENDING_CLAIM_TTL_MINUTES * 60_000) {
        return [];
      }

      row.updated_at = new Date();
      return [{ stripe_session_id: sessionId }];
    }

    throw new Error(`Unexpected SQL in mock: ${head.slice(0, 80)}`);
  };

  return sql as unknown as ReturnType<typeof import("@/lib/db").getSql>;
}

test("fresh pending claims return in_progress for Stripe retry", async () => {
  const store = new Map<string, StoredEvent>();
  const sql = makeMockSql(store);
  const sessionId = "cs_fresh_pending";

  const first = await claimCheckoutSessionForProcessing(sessionId, sql);
  assert.equal(first.action, "process");

  const second = await claimCheckoutSessionForProcessing(sessionId, sql);
  assert.equal(second.action, "in_progress");
});

test("stale pending claims are reclaimed for processing", async () => {
  const store = new Map<string, StoredEvent>();
  const sql = makeMockSql(store);
  const sessionId = "cs_stale_pending";
  const staleTime = new Date(Date.now() - (PENDING_CLAIM_TTL_MINUTES + 1) * 60_000);

  store.set(sessionId, {
    stripe_session_id: sessionId,
    status: "pending",
    updated_at: staleTime,
  });

  const claim = await claimCheckoutSessionForProcessing(sessionId, sql);
  assert.equal(claim.action, "process");
});