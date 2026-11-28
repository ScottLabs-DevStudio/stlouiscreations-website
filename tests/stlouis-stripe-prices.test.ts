import assert from "node:assert/strict";
import test from "node:test";
import {
  ST_LOUIS_LIVE_PRICE_ID_PATTERN,
  ST_LOUIS_STRIPE_PRICES_BY_SLUG,
} from "@/lib/stripe/stlouis-stripe-prices";
import { products } from "@/lib/products";

test("maps all 16 slate SKUs from the St. Louis Creations price sheet", () => {
  assert.equal(Object.keys(ST_LOUIS_STRIPE_PRICES_BY_SLUG).length, 16);
  assert.match(
    ST_LOUIS_STRIPE_PRICES_BY_SLUG["stllc-slt075"]!.priceId,
    ST_LOUIS_LIVE_PRICE_ID_PATTERN,
  );
});

test("active cart products use St. Louis Creations live price id suffix", () => {
  for (const product of products) {
    if (product.status !== "active") {
      continue;
    }
    if (product.purchaseMode === "quote") {
      continue;
    }
    if (["quote", "free", ""].includes(product.stripePriceId)) {
      continue;
    }
    assert.match(
      product.stripePriceId,
      ST_LOUIS_LIVE_PRICE_ID_PATTERN,
      `unexpected Stripe price for ${product.slug}`,
    );
  }
});