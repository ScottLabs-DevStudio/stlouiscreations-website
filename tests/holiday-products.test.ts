import assert from "node:assert/strict";
import test from "node:test";
import {
  HOLIDAY_CATALOG,
  getHolidayCartProduct,
  holidayEntryShowsAddToCart,
} from "@/lib/holiday-products";
import { ST_LOUIS_LIVE_PRICE_ID_PATTERN } from "@/lib/stripe/stlouis-stripe-prices";

test("disabled holiday SKUs never expose add-to-cart", () => {
  const disabled = HOLIDAY_CATALOG.filter((entry) => !entry.enabled);
  assert.ok(disabled.length >= 4);

  for (const entry of disabled) {
    assert.equal(holidayEntryShowsAddToCart(entry), false);
    assert.equal(getHolidayCartProduct(entry), null);
  }
});

test("live cutting board holiday entry resolves to a cart product", () => {
  const board = HOLIDAY_CATALOG.find((entry) => entry.id === "holiday-cutting-board");
  assert.ok(board);
  assert.equal(holidayEntryShowsAddToCart(board!), true);
  const product = getHolidayCartProduct(board!);
  assert.ok(product);
  assert.equal(product?.slug, "stllc-slt075");
  assert.match(product?.stripePriceId ?? "", ST_LOUIS_LIVE_PRICE_ID_PATTERN);
});