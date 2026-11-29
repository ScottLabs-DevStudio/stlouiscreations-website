import type { CheckoutLineItem } from "@/lib/checkout-validation";
import { fetchActiveCartStripePriceIdsFromDatabase } from "@/lib/catalog/checkout-prices";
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

function collectHolidayAllowlistPrices(allowed: Set<string>) {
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
}

function collectLocalAllowlistPrices(allowed: Set<string>) {
  for (const product of products) {
    if (!isActiveCartProduct(product)) {
      continue;
    }
    allowed.add(product.stripePriceId.trim());
  }
}

export type CheckoutAllowlistDeps = {
  /** Test hook: when DATABASE_URL is set, use instead of live Neon query. */
  fetchDatabasePriceIds?: () => Promise<ReadonlySet<string>>;
};

let checkoutAllowlistTestDeps: CheckoutAllowlistDeps | undefined;

/** @internal tests only */
export function setCheckoutAllowlistTestDeps(
  deps: CheckoutAllowlistDeps | undefined,
) {
  checkoutAllowlistTestDeps = deps;
}

function databaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/** Stripe Price IDs permitted for server-side checkout (catalog allowlist). */
export async function getAllowedCheckoutStripePriceIds(
  deps?: CheckoutAllowlistDeps,
): Promise<ReadonlySet<string>> {
  const allowed = new Set<string>();
  collectHolidayAllowlistPrices(allowed);

  if (databaseConfigured()) {
    const dbPrices = deps?.fetchDatabasePriceIds
      ? await deps.fetchDatabasePriceIds()
      : await fetchActiveCartStripePriceIdsFromDatabase();
    for (const priceId of Array.from(dbPrices)) {
      allowed.add(priceId);
    }
    return allowed;
  }

  collectLocalAllowlistPrices(allowed);
  return allowed;
}

export type CheckoutAllowlistResult =
  | { ok: true; items: CheckoutLineItem[] }
  | { ok: false; message: string };

export async function validateCheckoutAllowlist(
  items: CheckoutLineItem[],
  deps?: CheckoutAllowlistDeps,
): Promise<CheckoutAllowlistResult> {
  const allowed = await getAllowedCheckoutStripePriceIds(
    deps ?? checkoutAllowlistTestDeps,
  );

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