import assert from "node:assert/strict";
import test from "node:test";
import { CHECKOUT_MAX_QUANTITY } from "@/lib/checkout-quantity";
import { validateCheckoutItems } from "@/lib/checkout-validation";

test("accepts valid checkout items", () => {
  const result = validateCheckoutItems({
    items: [
      { stripePriceId: "price_123", quantity: 2 },
      { stripePriceId: " price_456 ", quantity: CHECKOUT_MAX_QUANTITY },
    ],
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.items, [
      { stripePriceId: "price_123", quantity: 2 },
      { stripePriceId: "price_456", quantity: CHECKOUT_MAX_QUANTITY },
    ]);
  }
});

test("rejects empty and invalid checkout payloads", () => {
  const cases: { body: unknown; snippet: string }[] = [
    { body: null, snippet: "JSON object" },
    { body: { items: [] }, snippet: "At least one" },
    { body: { items: [{}] }, snippet: "stripePriceId" },
    { body: { items: [{ stripePriceId: "price_ok", quantity: 0 }] }, snippet: "1 to 25" },
    {
      body: {
        items: [
          { stripePriceId: "price_ok", quantity: CHECKOUT_MAX_QUANTITY + 1 },
        ],
      },
      snippet: "1 to 25",
    },
    { body: { items: [{ stripePriceId: "", quantity: 1 }] }, snippet: "stripePriceId" },
  ];

  for (const { body, snippet } of cases) {
    const result = validateCheckoutItems(body);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.message, new RegExp(snippet, "i"));
    }
  }
});