import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";
import {
  IdempotencyStoreError,
  claimCheckoutSessionForProcessing,
} from "@/lib/stripe/processed-events";
import { handleStripeWebhookRequest } from "@/lib/stripe/webhook-handler";

const webhookSecret = "whsec_test_secret";

function stripeClient() {
  return new Stripe("sk_test_mock", {
    apiVersion: "2026-03-25.dahlia",
  });
}

function signedPaidEvent(sessionId: string) {
  const stripe = stripeClient();
  const rawBody = JSON.stringify({
    id: "evt_paid",
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: "paid",
      },
    },
  });

  const header = stripe.webhooks.generateTestHeaderString({
    payload: rawBody,
    secret: webhookSecret,
  } as Parameters<typeof stripe.webhooks.generateTestHeaderString>[0]);

  return { rawBody, header };
}

test("mail failure releases claim so retry can notify once", async () => {
  const sessionId = "cs_mail_retry";
  const deliveries: GraphMailMessage[] = [];
  let state: "open" | "done" = "open";
  let mailAttempts = 0;

  const stripe = {
    ...stripeClient(),
    checkout: {
      sessions: {
        retrieve: async () => ({
          id: sessionId,
          payment_status: "paid",
          amount_total: 1000,
          currency: "usd",
          customer_details: { email: "buyer@example.com", name: "Buyer" },
        }),
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            yield { description: "Board", quantity: 1 } as Stripe.LineItem;
          },
        }),
      },
    },
  } as unknown as Stripe;

  const deps = {
    stripe,
    webhookSecret,
    claimSession: async () => {
      if (state === "done") {
        return { action: "already_done" } as const;
      }
      return { action: "process" } as const;
    },
    completeSession: async () => {
      state = "done";
    },
    releaseSession: async () => {
      state = "open";
    },
    deliverMail: async (message: GraphMailMessage) => {
      mailAttempts += 1;
      if (mailAttempts === 1) {
        throw new Error("mail down");
      }
      deliveries.push(message);
    },
    logOrder: () => undefined,
  };

  const { rawBody, header } = signedPaidEvent(sessionId);
  const first = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(first.status, 500);

  const second = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(second.status, 200);
  assert.equal(deliveries.length, 1);
});

test("stale pending reclaim delivers exactly one order notice", async () => {
  const sessionId = "cs_stale_webhook";
  const deliveries: GraphMailMessage[] = [];
  type StoredEvent = {
    stripe_session_id: string;
    status: "pending" | "done";
    updated_at: Date;
  };
  const store = new Map<string, StoredEvent>([
    [
      sessionId,
      {
        stripe_session_id: sessionId,
        status: "pending",
        updated_at: new Date(Date.now() - 11 * 60_000),
      },
    ],
  ]);

  const sql = (async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const head = (strings[0] ?? "").toLowerCase();
    if (head.includes("insert into processed_stripe_events")) {
      const id = values[0] as string;
      const existing = store.get(id);
      if (!existing) {
        store.set(id, {
          stripe_session_id: id,
          status: "pending",
          updated_at: new Date(),
        });
        return [{ stripe_session_id: id, status: "pending" }];
      }
      if (existing.status === "done") return [];
      existing.updated_at = new Date();
      return [{ stripe_session_id: id, status: "pending" }];
    }
    if (head.includes("select status")) {
      const id = values[0] as string;
      const row = store.get(id);
      return row ? [{ status: row.status }] : [];
    }
  }) as unknown as Parameters<typeof claimCheckoutSessionForProcessing>[1];

  const stripe = {
    ...stripeClient(),
    checkout: {
      sessions: {
        retrieve: async () => ({
          id: sessionId,
          payment_status: "paid",
          amount_total: 800,
          currency: "usd",
          customer_details: { email: "stale@example.com", name: "Stale" },
        }),
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            yield { description: "Board", quantity: 1 } as Stripe.LineItem;
          },
        }),
      },
    },
  } as unknown as Stripe;

  const deps = {
    stripe,
    webhookSecret,
    claimSession: (id: string) => claimCheckoutSessionForProcessing(id, sql),
    completeSession: async () => {
      const row = store.get(sessionId);
      if (row) row.status = "done";
    },
    releaseSession: async () => {
      store.delete(sessionId);
    },
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    logOrder: () => undefined,
  };

  const { rawBody, header } = signedPaidEvent(sessionId);
  const result = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(result.status, 200);
  assert.equal(deliveries.length, 1);
});

test("fresh in-progress claim returns 409 so Stripe retries", async () => {
  const sessionId = "cs_in_progress";
  const stripe = {
    ...stripeClient(),
    checkout: {
      sessions: {
        retrieve: async () => ({
          id: sessionId,
          payment_status: "paid",
          amount_total: 500,
          currency: "usd",
          customer_details: { email: "buyer@example.com" },
        }),
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            yield* [];
          },
        }),
      },
    },
  } as unknown as Stripe;

  const deps = {
    stripe,
    webhookSecret,
    claimSession: async () => ({ action: "in_progress" as const }),
    deliverMail: async () => undefined,
    logOrder: () => undefined,
  };

  const { rawBody, header } = signedPaidEvent(sessionId);
  const result = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(result.status, 409);
});

test("duplicate successful completion does not double-send", async () => {
  const sessionId = "cs_done_once";
  const deliveries: GraphMailMessage[] = [];
  let completeCalls = 0;

  const stripe = {
    ...stripeClient(),
    checkout: {
      sessions: {
        retrieve: async () => ({
          id: sessionId,
          payment_status: "paid",
          amount_total: 500,
          currency: "usd",
          customer_details: { email: "buyer@example.com" },
        }),
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            yield* [];
          },
        }),
      },
    },
  } as unknown as Stripe;

  let claimed = false;
  const deps = {
    stripe,
    webhookSecret,
    claimSession: async () =>
      claimed ? { action: "already_done" as const } : { action: "process" as const },
    completeSession: async () => {
      claimed = true;
      completeCalls += 1;
    },
    releaseSession: async () => undefined,
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    logOrder: () => undefined,
  };

  const { rawBody, header } = signedPaidEvent(sessionId);
  await handleStripeWebhookRequest(rawBody, header, deps);
  await handleStripeWebhookRequest(rawBody, header, deps);

  assert.equal(deliveries.length, 1);
  assert.equal(completeCalls, 1);
});

test("missing idempotency store returns 500 for Stripe retry", async () => {
  const stripe = stripeClient();
  const deps = {
    stripe,
    webhookSecret,
    claimSession: async () => {
      throw new IdempotencyStoreError("missing_database_url");
    },
  };

  const { rawBody, header } = signedPaidEvent("cs_db_missing");
  const result = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(result.status, 500);
});