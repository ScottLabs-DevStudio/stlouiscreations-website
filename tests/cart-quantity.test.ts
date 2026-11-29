import assert from "node:assert/strict";
import test from "node:test";
import { buildCheckoutPayload } from "@/lib/checkout-client";
import type { CartItem } from "@/lib/cart-context";
import {
  CHECKOUT_MAX_QUANTITY,
  clampCheckoutQuantity,
} from "@/lib/checkout-quantity";
import { validateCheckoutItems } from "@/lib/checkout-validation";

function cartItem(quantity: number): CartItem {
  return {
    quantity,
    product: {
      slug: "stllc-slt075",
      name: "Board",
      price: 3496,
      stripePriceId: "price_live_board",
      images: [],
      description: "Test",
    },
  };
}

test("clampCheckoutQuantity caps cart quantities at the shared checkout max", () => {
  assert.equal(clampCheckoutQuantity(24), 24);
  assert.equal(clampCheckoutQuantity(25), CHECKOUT_MAX_QUANTITY);
  assert.equal(clampCheckoutQuantity(26), CHECKOUT_MAX_QUANTITY);
  assert.equal(clampCheckoutQuantity(99), CHECKOUT_MAX_QUANTITY);
});

test("buildCheckoutPayload clamps over-max cart rows before POST", () => {
  const payload = buildCheckoutPayload([cartItem(30)]);
  assert.equal(payload.length, 1);
  assert.equal(payload[0]?.quantity, CHECKOUT_MAX_QUANTITY);
});

test("validateCheckoutItems accepts max quantity and rejects max plus one", () => {
  const atMax = validateCheckoutItems({
    items: [{ stripePriceId: "price_test", quantity: CHECKOUT_MAX_QUANTITY }],
  });
  assert.equal(atMax.ok, true);

  const overMax = validateCheckoutItems({
    items: [
      { stripePriceId: "price_test", quantity: CHECKOUT_MAX_QUANTITY + 1 },
    ],
  });
  assert.equal(overMax.ok, false);
  if (!overMax.ok) {
    assert.match(overMax.message, /1 to 25/);
  }
});