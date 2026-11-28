import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { createCheckoutSession } from "@/lib/checkout/create-checkout-session";
import { validateCheckoutItems } from "@/lib/checkout-validation";

test("checkout route validation rejects invalid bodies", async () => {
  const invalid = validateCheckoutItems({ items: [] });
  assert.equal(invalid.ok, false);

  const { POST } = await import("@/app/api/checkout/route");
  const response = await POST(
    new NextRequest("http://localhost/api/checkout", {
      method: "POST",
      body: JSON.stringify({ items: [{ stripePriceId: "", quantity: 1 }] }),
      headers: { "content-type": "application/json" },
    }),
  );
  assert.equal(response.status, 400);
});

test("createCheckoutSession maps line items for Stripe", async () => {
  let captured:
    | {
        line_items: { price: string; quantity: number }[];
        success_url: string;
      }
    | undefined;

  const stripe = {
    checkout: {
      sessions: {
        create: async (input: {
          line_items: { price: string; quantity: number }[];
          success_url: string;
        }) => {
          captured = input;
          return { url: "https://checkout.stripe.test/c/sess_unit" };
        },
      },
    },
  } as unknown as import("stripe").default;

  const validation = validateCheckoutItems({
    items: [{ stripePriceId: "price_test", quantity: 2 }],
  });
  assert.equal(validation.ok, true);
  if (!validation.ok) {
    throw new Error("expected valid items");
  }

  const url = await createCheckoutSession(
    stripe,
    validation.items,
    "https://www.stlouiscreations.com",
  );

  assert.equal(url, "https://checkout.stripe.test/c/sess_unit");
  assert.deepEqual(captured?.line_items, [
    { price: "price_test", quantity: 2 },
  ]);
  assert.match(captured?.success_url ?? "", /shop\/success/);
});
