import assert from "node:assert/strict";
import test from "node:test";
import {
  getAllowedCheckoutStripePriceIds,
  validateCheckoutAllowlist,
} from "@/lib/checkout/allowlist";
import { products } from "@/lib/products";

const originalDatabaseUrl = process.env.DATABASE_URL;

function withoutDatabaseUrl<T>(fn: () => Promise<T> | T) {
  return async () => {
    delete process.env.DATABASE_URL;
    try {
      return await fn();
    } finally {
      if (originalDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = originalDatabaseUrl;
      }
    }
  };
}

function withDatabaseUrl<T>(fn: () => Promise<T> | T) {
  return async () => {
    process.env.DATABASE_URL = "postgres://mock/local";
    try {
      return await fn();
    } finally {
      if (originalDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = originalDatabaseUrl;
      }
    }
  };
}

test(
  "rejects unknown and legacy Stripe price IDs before checkout",
  withoutDatabaseUrl(async () => {
    const unknown = await validateCheckoutAllowlist([
      { stripePriceId: "price_not_in_allowlist", quantity: 1 },
    ]);
    assert.equal(unknown.ok, false);

    const legacy = await validateCheckoutAllowlist([
      { stripePriceId: "price_1TP0y2HYoNGH7WzgaOr1z94V", quantity: 1 },
    ]);
    assert.equal(legacy.ok, false);

    const draftBoard = products.find((p) => p.slug === "stllc-slt078");
    assert.ok(draftBoard);
    assert.equal(draftBoard?.status, "draft");
    const draft = await validateCheckoutAllowlist([
      { stripePriceId: draftBoard!.stripePriceId, quantity: 1 },
    ]);
    assert.equal(draft.ok, false);
  }),
);

test(
  "accepts active catalog Stripe price IDs for checkout (local fallback)",
  withoutDatabaseUrl(async () => {
    const board = products.find((p) => p.slug === "stllc-slt075");
    assert.ok(board);

    const allowed = await validateCheckoutAllowlist([
      { stripePriceId: board!.stripePriceId, quantity: 2 },
    ]);
    assert.equal(allowed.ok, true);
    if (allowed.ok) {
      assert.equal(allowed.items[0]?.quantity, 2);
    }
  }),
);

test(
  "uses database catalog price IDs when DATABASE_URL is configured",
  withDatabaseUrl(async () => {
    const dbOnlyPrice = "price_db_catalog_only_abc";
    const allowed = await getAllowedCheckoutStripePriceIds({
      fetchDatabasePriceIds: async () => new Set([dbOnlyPrice]),
    });
    assert.equal(allowed.has(dbOnlyPrice), true);

    const localOnlyActive = products.find((p) => p.slug === "stllc-slt076");
    assert.ok(localOnlyActive);
    assert.equal(localOnlyActive?.status, "active");

    const accepted = await validateCheckoutAllowlist(
      [{ stripePriceId: dbOnlyPrice, quantity: 1 }],
      {
        fetchDatabasePriceIds: async () => new Set([dbOnlyPrice]),
      },
    );
    assert.equal(accepted.ok, true);

    const rejected = await validateCheckoutAllowlist(
      [{ stripePriceId: localOnlyActive!.stripePriceId, quantity: 1 }],
      {
        fetchDatabasePriceIds: async () => new Set([dbOnlyPrice]),
      },
    );
    assert.equal(rejected.ok, false);
  }),
);