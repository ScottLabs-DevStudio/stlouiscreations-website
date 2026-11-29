import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";
import { handleStripeWebhookRequest } from "@/lib/stripe/webhook-handler";

const webhookSecret = "whsec_test_secret";

function stripeClient() {
  return new Stripe("sk_test_mock", {
    apiVersion: "2026-03-25.dahlia",
  });
}

function signedPayload(
  stripe: Stripe,
  payload: Record<string, unknown>,
  secret = webhookSecret,
) {
  const rawBody = JSON.stringify(payload);
  const header = stripe.webhooks.generateTestHeaderString({
    payload: rawBody,
    secret,
  } as Parameters<typeof stripe.webhooks.generateTestHeaderString>[0]);
  return { rawBody, header };
}

function paidSessionEvent(sessionId = "cs_test_paid") {
  return {
    id: "evt_test_paid",
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: "paid",
        amount_total: 3496,
        currency: "usd",
        customer_details: {
          name: "Taylor Example",
          email: "taylor@example.com",
        },
      },
    },
  };
}

function paidDeps(stripe: Stripe) {
  let claimed = false;

  return {
    stripe: {
      ...stripe,
      checkout: {
        sessions: {
          retrieve: async () => ({
            id: "cs_test_paid",
            payment_status: "paid",
            amount_total: 3496,
            currency: "usd",
            customer_details: {
              name: "Taylor Example",
              email: "taylor@example.com",
            },
          }),
          listLineItems: () => ({
            async *[Symbol.asyncIterator]() {
              yield {
                description: "Cutting board",
                quantity: 1,
              } as import("stripe").Stripe.LineItem;
            },
          }),
        },
      },
    } as unknown as Stripe,
    webhookSecret,
    claimSession: async () => {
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
    deliverMail: async () => undefined,
    logOrder: () => undefined,
  };
}

test("paid checkout sends one order notice and rejects bad signatures", async () => {
  const stripe = stripeClient();
  const deliveries: GraphMailMessage[] = [];

  const deps = {
    ...paidDeps(stripe),
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
  };

  const event = paidSessionEvent();
  const { rawBody, header } = signedPayload(stripe, event);

  const first = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(first.status, 200);
  assert.equal(deliveries.length, 1);
  assert.equal(deliveries[0]?.to, "contact@stlouiscreations.com");

  const replay = await handleStripeWebhookRequest(rawBody, header, deps);
  assert.equal(replay.status, 200);
  assert.equal(deliveries.length, 1);

  const bad = await handleStripeWebhookRequest(rawBody, "bad_sig", deps);
  assert.equal(bad.status, 400);
});

test("unpaid sessions and unrelated events are no-ops", async () => {
  const stripe = stripeClient();
  const deliveries: GraphMailMessage[] = [];

  const deps = {
    stripe,
    webhookSecret,
    claimSession: async () => ({ action: "process" as const }),
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
  };

  const unpaid = {
    id: "evt_unpaid",
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_unpaid",
        object: "checkout.session",
        payment_status: "unpaid",
      },
    },
  };

  const unpaidSigned = signedPayload(stripe, unpaid);
  const unpaidResult = await handleStripeWebhookRequest(
    unpaidSigned.rawBody,
    unpaidSigned.header,
    deps,
  );
  assert.equal(unpaidResult.status, 200);
  assert.equal(deliveries.length, 0);

  const other = {
    id: "evt_other",
    object: "event",
    type: "customer.created",
    data: { object: { id: "cus_123" } },
  };
  const otherSigned = signedPayload(stripe, other);
  const otherResult = await handleStripeWebhookRequest(
    otherSigned.rawBody,
    otherSigned.header,
    deps,
  );
  assert.equal(otherResult.status, 200);
  assert.equal(deliveries.length, 0);
});