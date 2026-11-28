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

test("paid checkout sends one order notice and rejects bad signatures", async () => {
  const stripe = stripeClient();
  const deliveries: GraphMailMessage[] = [];
  const claims: string[] = [];

  const deps = {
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
            line_items: {
              data: [{ description: "Cutting board", quantity: 1 }],
            },
          }),
        },
      },
    } as unknown as Stripe,
    webhookSecret,
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    claimSession: async (sessionId: string) => {
      claims.push(sessionId);
      return claims.length === 1;
    },
    logOrder: () => undefined,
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
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    claimSession: async () => true,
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