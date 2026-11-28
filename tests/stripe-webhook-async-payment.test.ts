import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";
import { handleStripeWebhookRequest } from "@/lib/stripe/webhook-handler";

const webhookSecret = "whsec_test_secret";
const sessionId = "cs_async_ach";

function stripeClient() {
  return new Stripe("sk_test_mock", {
    apiVersion: "2026-03-25.dahlia",
  });
}

function signedPayload(
  stripe: Stripe,
  payload: Record<string, unknown>,
) {
  const rawBody = JSON.stringify(payload);
  const header = stripe.webhooks.generateTestHeaderString({
    payload: rawBody,
    secret: webhookSecret,
  } as Parameters<typeof stripe.webhooks.generateTestHeaderString>[0]);
  return { rawBody, header };
}

function sessionSnapshot() {
  return {
    id: sessionId,
    object: "checkout.session",
    payment_status: "paid",
    amount_total: 4999,
    currency: "usd",
    customer_details: {
      name: "Async Buyer",
      email: "async-buyer@example.com",
    },
  };
}

function stripeWithSession() {
  const stripe = stripeClient();
  return {
    ...stripe,
    checkout: {
      sessions: {
        retrieve: async () => sessionSnapshot(),
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            yield {
              description: "Delayed-pay item",
              quantity: 1,
            } as Stripe.LineItem;
          },
        }),
      },
    },
  } as unknown as Stripe;
}

test("async delayed payment: completed unpaid, then succeeded, then idempotent", async () => {
  const stripe = stripeClient();
  const deliveries: GraphMailMessage[] = [];
  let claimCalls = 0;
  let claimed = false;

  const deps = {
    stripe: stripeWithSession(),
    webhookSecret,
    claimSession: async () => {
      claimCalls += 1;
      if (claimed) {
        return { action: "already_done" as const };
      }
      return { action: "process" as const };
    },
    completeSession: async () => {
      claimed = true;
    },
    releaseSession: async () => {
      claimed = false;
    },
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    logOrder: () => undefined,
  };

  const completedUnpaid = signedPayload(stripe, {
    id: "evt_completed_unpaid",
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: "unpaid",
      },
    },
  });
  const unpaidResult = await handleStripeWebhookRequest(
    completedUnpaid.rawBody,
    completedUnpaid.header,
    deps,
  );
  assert.equal(unpaidResult.status, 200);
  assert.equal(deliveries.length, 0);
  assert.equal(claimCalls, 0);

  const asyncSucceeded = signedPayload(stripe, {
    id: "evt_async_succeeded",
    object: "event",
    type: "checkout.session.async_payment_succeeded",
    data: { object: sessionSnapshot() },
  });
  const successResult = await handleStripeWebhookRequest(
    asyncSucceeded.rawBody,
    asyncSucceeded.header,
    deps,
  );
  assert.equal(successResult.status, 200);
  assert.equal(deliveries.length, 1);
  assert.equal(claimCalls, 1);

  const replay = await handleStripeWebhookRequest(
    asyncSucceeded.rawBody,
    asyncSucceeded.header,
    deps,
  );
  assert.equal(replay.status, 200);
  assert.equal(deliveries.length, 1);
  assert.equal(claimCalls, 2);
});

test("async payment failed sends no order notice", async () => {
  const stripe = stripeClient();
  const deliveries: GraphMailMessage[] = [];
  const logs: Record<string, unknown>[] = [];

  const deps = {
    stripe: stripeWithSession(),
    webhookSecret,
    claimSession: async () => {
      throw new Error("claim should not run for async_payment_failed");
    },
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    logOrder: (payload: Record<string, unknown>) => {
      logs.push(payload);
    },
  };

  const asyncFailed = signedPayload(stripe, {
    id: "evt_async_failed",
    object: "event",
    type: "checkout.session.async_payment_failed",
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: "unpaid",
      },
    },
  });

  const result = await handleStripeWebhookRequest(
    asyncFailed.rawBody,
    asyncFailed.header,
    deps,
  );
  assert.equal(result.status, 200);
  assert.equal(deliveries.length, 0);
  assert.equal(logs.length, 1);
  assert.equal(logs[0]?.event, "stripe_checkout_async_payment_failed");
  assert.equal(logs[0]?.sessionId, sessionId);
  assert.equal(logs[0]?.email, undefined);
});