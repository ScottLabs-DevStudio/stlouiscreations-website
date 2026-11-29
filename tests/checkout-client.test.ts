import assert from "node:assert/strict";
import test from "node:test";
import type { CartItem } from "@/lib/cart-context";
import {
  buildCheckoutPayload,
  requestCheckoutSession,
} from "@/lib/checkout-client";

function cartItem(
  overrides: Partial<CartItem["product"]> & Pick<CartItem["product"], "slug">,
  quantity = 1,
): CartItem {
  return {
    quantity,
    product: {
      name: "Test",
      price: 100,
      images: [],
      description: "Test",
      stripePriceId: "price_test",
      ...overrides,
    },
  };
}

test("buildCheckoutPayload skips quote and missing price ids", () => {
  const payload = buildCheckoutPayload([
    cartItem({ slug: "ok", stripePriceId: "price_a" }, 2),
    cartItem({ slug: "quote", purchaseMode: "quote", stripePriceId: "price_b" }),
    cartItem({ slug: "empty", stripePriceId: "  " }),
  ]);

  assert.deepEqual(payload, [
    { stripePriceId: "price_a", quantity: 2 },
  ]);
});

test("requestCheckoutSession redirects on success and surfaces API errors", async () => {
  let postedBody = "";
  const fetchImpl: typeof fetch = async (input, init) => {
    postedBody = String(init?.body ?? "");
    return new Response(JSON.stringify({ url: "https://checkout.stripe.test/c/pay_123" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  const items = [cartItem({ slug: "ok", stripePriceId: "price_live" }, 3)];
  const ok = await requestCheckoutSession(items, fetchImpl);

  assert.deepEqual(ok, {
    ok: true,
    url: "https://checkout.stripe.test/c/pay_123",
  });
  assert.deepEqual(JSON.parse(postedBody), {
    items: [{ stripePriceId: "price_live", quantity: 3 }],
  });

  const unavailableFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        error: "Checkout is temporarily unavailable. Please try again.",
      }),
      { status: 503 },
    );

  const unavailable = await requestCheckoutSession(items, unavailableFetch);
  assert.equal(unavailable.ok, false);
  if (!unavailable.ok) {
    assert.match(unavailable.message, /temporarily unavailable/i);
  }

  const badFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ error: "Cart invalid" }), { status: 400 });

  const bad = await requestCheckoutSession(items, badFetch);
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.equal(bad.message, "Cart invalid");
  }

  const missingUrlFetch: typeof fetch = async () =>
    new Response(JSON.stringify({}), { status: 200 });

  const missing = await requestCheckoutSession(items, missingUrlFetch);
  assert.equal(missing.ok, false);

  const networkFetch: typeof fetch = async () => {
    throw new TypeError("fetch failed");
  };

  const network = await requestCheckoutSession(items, networkFetch);
  assert.equal(network.ok, false);
  if (!network.ok) {
    assert.match(network.message, /could not reach checkout/i);
  }
});