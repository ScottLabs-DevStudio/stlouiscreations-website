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
      const existing = store.get(sessionId);

      if (!existing) {
        store.set(sessionId, {
          stripe_session_id: sessionId,
          status: "pending",
          updated_at: new Date(),
        });
        return [{ stripe_session_id: sessionId, status: "pending" }];
      }

      if (existing.status === "done") {
        return [];
      }

      const ageMs = Date.now() - existing.updated_at.getTime();
      if (ageMs >= PENDING_CLAIM_TTL_MINUTES * 60_000) {
        existing.updated_at = new Date();
        return [{ stripe_session_id: sessionId, status: "pending" }];
      }

      return [];
    }

    if (head.includes("select status")) {
      const sessionId = values[0] as string;
      const row = store.get(sessionId);
      return row ? [{ status: row.status }] : [];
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

test("vanished row after conflict re-acquires claim on retry", async () => {
  const store = new Map<string, StoredEvent>();
  let vanishedAfterConflict = false;
  const sessionId = "cs_vanished_row";

  const sql = async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const head = (strings[0] ?? "").toLowerCase();

    if (head.includes("insert into processed_stripe_events")) {
      const id = values[0] as string;
      if (!store.has(id)) {
        store.set(id, {
          stripe_session_id: id,
          status: "pending",
          updated_at: new Date(),
        });
        return [{ stripe_session_id: id, status: "pending" }];
      }
      vanishedAfterConflict = true;
      store.delete(id);
      return [];
    }

    if (head.includes("select status")) {
      const id = values[0] as string;
      if (vanishedAfterConflict) {
        assert.equal(store.has(id), false);
      }
      const row = store.get(id);
      return row ? [{ status: row.status }] : [];
    }

    throw new Error(`Unexpected SQL in mock: ${head.slice(0, 80)}`);
  };

  store.set(sessionId, {
    stripe_session_id: sessionId,
    status: "pending",
    updated_at: new Date(),
  });

  const claim = await claimCheckoutSessionForProcessing(
    sessionId,
    sql as unknown as ReturnType<typeof import("@/lib/db").getSql>,
  );
  assert.equal(claim.action, "process");
  assert.equal(vanishedAfterConflict, true);
  assert.equal(store.get(sessionId)?.status, "pending");
});