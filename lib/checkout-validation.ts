import {
  CHECKOUT_MAX_QUANTITY,
  isCheckoutQuantityAllowed,
} from "@/lib/checkout-quantity";

export interface CheckoutLineItem {
  stripePriceId: string;
  quantity: number;
}

export type CheckoutValidationResult =
  | { ok: true; items: CheckoutLineItem[] }
  | { ok: false; message: string };

function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && isCheckoutQuantityAllowed(value);
}

function isStripePriceId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Validates checkout POST body items before Stripe session creation. */
export function validateCheckoutItems(
  body: unknown,
): CheckoutValidationResult {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const items = (body as { items?: unknown }).items;

  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, message: "At least one cart item is required." };
  }

  const normalized: CheckoutLineItem[] = [];

  for (let index = 0; index < items.length; index += 1) {
    const raw = items[index];
    if (!raw || typeof raw !== "object") {
      return {
        ok: false,
        message: `Item ${index + 1} must be an object with stripePriceId and quantity.`,
      };
    }

    const stripePriceId = (raw as { stripePriceId?: unknown }).stripePriceId;
    const quantity = (raw as { quantity?: unknown }).quantity;

    if (!isStripePriceId(stripePriceId)) {
      return {
        ok: false,
        message: `Item ${index + 1} requires a non-empty stripePriceId string.`,
      };
    }

    if (!isPositiveInt(quantity)) {
      return {
        ok: false,
        message: `Item ${index + 1} quantity must be an integer from 1 to ${CHECKOUT_MAX_QUANTITY}.`,
      };
    }

    normalized.push({ stripePriceId: stripePriceId.trim(), quantity });
  }

  return { ok: true, items: normalized };
}