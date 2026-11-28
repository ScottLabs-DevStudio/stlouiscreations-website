import assert from "node:assert/strict";
import test from "node:test";
import { validateCheckoutAllowlist } from "@/lib/checkout/allowlist";
import { products } from "@/lib/products";

test("rejects unknown and legacy Stripe price IDs before checkout", () => {
  const unknown = validateCheckoutAllowlist([
    { stripePriceId: "price_not_in_allowlist", quantity: 1 },
  ]);
  assert.equal(unknown.ok, false);

  const legacy = validateCheckoutAllowlist([
    { stripePriceId: "price_1TP0y2HYoNGH7WzgaOr1z94V", quantity: 1 },
  ]);
  assert.equal(legacy.ok, false);

  const draftBoard = products.find((p) => p.slug === "stllc-slt078");
  assert.ok(draftBoard);
  assert.equal(draftBoard?.status, "draft");
  const draft = validateCheckoutAllowlist([
    { stripePriceId: draftBoard!.stripePriceId, quantity: 1 },
  ]);
  assert.equal(draft.ok, false);
});

test("accepts active catalog Stripe price IDs for checkout", () => {
  const board = products.find((p) => p.slug === "stllc-slt075");
  assert.ok(board);

  const allowed = validateCheckoutAllowlist([
    { stripePriceId: board!.stripePriceId, quantity: 2 },
  ]);
  assert.equal(allowed.ok, true);
  if (allowed.ok) {
    assert.equal(allowed.items[0]?.quantity, 2);
  }
});