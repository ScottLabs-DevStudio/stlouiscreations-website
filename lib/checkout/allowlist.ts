import type { CheckoutLineItem } from "@/lib/checkout-validation";
import { HOLIDAY_CATALOG, getHolidayCartProduct } from "@/lib/holiday-products";
import { products, type Product } from "@/lib/products";

const DISALLOWED_PRICE_TOKENS = new Set(["quote", "free", ""]);

function isActiveCartProduct(product: Product): boolean {
  if (product.status === "draft") {
    return false;
  }
  if (product.purchaseMode === "quote") {
    return false;
  }

  const priceId = product.stripePriceId?.trim() ?? "";
  if (DISALLOWED_PRICE_TOKENS.has(priceId)) {
    return false;
  }

  return priceId.length > 0;
}

/** Stripe Price IDs permitted for server-side checkout (catalog allowlist). */
export function getAllowedCheckoutStripePriceIds(): ReadonlySet<string> {
  const allowed = new Set<string>();

  for (const product of products) {
    if (!isActiveCartProduct(product)) {
      continue;
    }
    allowed.add(product.stripePriceId.trim());
  }

  for (const entry of HOLIDAY_CATALOG) {
    if (!entry.enabled) {
      continue;
    }
    const holidayProduct = getHolidayCartProduct(entry);
    if (!holidayProduct) {
      continue;
    }
    allowed.add(holidayProduct.stripePriceId.trim());
  }

  return allowed;
}

export type CheckoutAllowlistResult =
  | { ok: true; items: CheckoutLineItem[] }
  | { ok: false; message: string };

export function validateCheckoutAllowlist(
  items: CheckoutLineItem[],
): CheckoutAllowlistResult {
  const allowed = getAllowedCheckoutStripePriceIds();

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]!;
    if (!allowed.has(item.stripePriceId)) {
      return {
        ok: false,
        message: `Item ${index + 1} is not available for online checkout.`,
      };
    }
  }

  return { ok: true, items };
}