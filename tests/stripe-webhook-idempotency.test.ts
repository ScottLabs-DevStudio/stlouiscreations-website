import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";
import { IdempotencyStoreError } from "@/lib/stripe/processed-events";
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
          line_items: { data: [{ description: "Board", quantity: 1 }] },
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
          line_items: { data: [] },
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