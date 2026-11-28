import assert from "node:assert/strict";
import test from "node:test";
import type Stripe from "stripe";
import { buildOrderNoticeHtml } from "@/lib/stripe/webhook-handler";

test("order notice HTML escapes customer-supplied fields", () => {
  const session = {
    id: "cs_xss_test",
    amount_total: 1500,
    currency: "usd",
    customer_details: {
      name: '<script>alert("name")</script>',
      email: "evil@example.com",
    },
    shipping_details: {
      name: '<img onerror="alert(1)">',
      address: {
        line1: "<b>123 Main</b>",
        line2: '"><script>',
        city: "St. Louis",
        state: "MO",
        postal_code: "63101",
        country: "US",
      },
    },
    line_items: {
      data: [
        {
          description: '<script>alert("item")</script>',
          quantity: 2,
          price: { nickname: null },
        },
      ],
    },
  } as unknown as Stripe.Checkout.Session;

  const html = buildOrderNoticeHtml(session);

  assert.doesNotMatch(html, /<script/i);
  assert.match(html, /&lt;script&gt;alert\(&quot;name&quot;\)&lt;\/script&gt;/);
  assert.match(html, /&lt;script&gt;alert\(&quot;item&quot;\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img onerror=/);
  assert.match(html, /&lt;b&gt;123 Main&lt;\/b&gt;/);
});