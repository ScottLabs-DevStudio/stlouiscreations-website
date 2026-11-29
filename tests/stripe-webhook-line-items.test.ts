import assert from "node:assert/strict";
import test from "node:test";
import type Stripe from "stripe";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";
import { listAllCheckoutSessionLineItems } from "@/lib/stripe/checkout-session-line-items";
import { handleStripeWebhookRequest } from "@/lib/stripe/webhook-handler";

const webhookSecret = "whsec_test_secret";

test("listAllCheckoutSessionLineItems walks every Stripe list page", async () => {
  const pageOne = Array.from({ length: 2 }, (_, index) => ({
    id: `li_page1_${index}`,
    object: "item",
    description: `Item ${index + 1}`,
    quantity: 1,
  }));
  const pageTwo = [
    {
      id: "li_page2_0",
      object: "item",
      description: "Item 3",
      quantity: 1,
    },
  ];

  const stripe = {
    checkout: {
      sessions: {
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            for (const item of pageOne) {
              yield item as Stripe.LineItem;
            }
            for (const item of pageTwo) {
              yield item as Stripe.LineItem;
            }
          },
          has_more: true,
        }),
      },
    },
  } as unknown as Stripe;

  const items = await listAllCheckoutSessionLineItems(
    stripe,
    "cs_multipage",
  );
  assert.equal(items.length, 3);
  assert.deepEqual(
    items.map((item) => item.description),
    ["Item 1", "Item 2", "Item 3"],
  );
});

test("order notice email includes all paginated line items", async () => {
  const sessionId = "cs_multipage_notice";
  const deliveries: GraphMailMessage[] = [];

  const lineItems = [
    { description: "Alpha board", quantity: 1 },
    { description: "Beta coaster", quantity: 2 },
    { description: "Gamma ornament", quantity: 3 },
  ];

  const stripe = {
    webhooks: {
      constructEvent: (
        payload: string,
        _sig: string,
        _secret: string,
      ) => JSON.parse(payload),
    },
    checkout: {
      sessions: {
        retrieve: async () => ({
          id: sessionId,
          payment_status: "paid",
          amount_total: 3000,
          currency: "usd",
          customer_details: { email: "buyer@example.com", name: "Buyer" },
        }),
        listLineItems: () => ({
          async *[Symbol.asyncIterator]() {
            for (const item of lineItems) {
              yield item as Stripe.LineItem;
            }
          },
        }),
      },
    },
  } as unknown as Stripe;

  const rawBody = JSON.stringify({
    id: "evt_multipage",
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

  const deps = {
    stripe,
    webhookSecret,
    claimSession: async () => ({ action: "process" as const }),
    completeSession: async () => undefined,
    releaseSession: async () => undefined,
    deliverMail: async (message: GraphMailMessage) => {
      deliveries.push(message);
    },
    logOrder: () => undefined,
  };

  const result = await handleStripeWebhookRequest(
    rawBody,
    "sig_ok",
    deps,
  );
  assert.equal(result.status, 200);
  assert.equal(deliveries.length, 1);
  const html = deliveries[0]?.html ?? "";
  assert.match(html, /Alpha board/);
  assert.match(html, /Beta coaster/);
  assert.match(html, /Gamma ornament/);
});