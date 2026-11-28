import type { CartItem } from "@/lib/cart-context";
import { clampCheckoutQuantity } from "@/lib/checkout-quantity";
import type { CheckoutLineItem } from "@/lib/checkout-validation";

export type CheckoutClientResult =
  | { ok: true; url: string }
  | { ok: false; message: string };

/** Builds Stripe checkout line items from cart rows that can be purchased. */
export function buildCheckoutPayload(items: CartItem[]): CheckoutLineItem[] {
  return items
    .filter(
      (item) =>
        item.product.purchaseMode !== "quote" &&
        typeof item.product.stripePriceId === "string" &&
        item.product.stripePriceId.trim().length > 0,
    )
    .map((item) => ({
      stripePriceId: item.product.stripePriceId.trim(),
      quantity: clampCheckoutQuantity(item.quantity),
    }));
}

/** POSTs cart items to /api/checkout and returns the redirect URL or an error message. */
export async function requestCheckoutSession(
  items: CartItem[],
  fetchImpl: typeof fetch = fetch,
): Promise<CheckoutClientResult> {
  const payload = buildCheckoutPayload(items);

  if (payload.length === 0) {
    return {
      ok: false,
      message: "No checkout-ready items in the cart.",
    };
  }

  let response: Response;
  try {
    response = await fetchImpl("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: payload }),
    });
  } catch {
    return {
      ok: false,
      message: "Could not reach checkout. Check your connection and try again.",
    };
  }

  let data: { url?: string; error?: string } = {};
  try {
    data = (await response.json()) as { url?: string; error?: string };
  } catch {
  }

  if (!response.ok) {
    return {
      ok: false,
      message:
        typeof data.error === "string" && data.error.length > 0
          ? data.error
          : `Checkout failed (${response.status}).`,
    };
  }

  if (typeof data.url !== "string" || data.url.trim().length === 0) {
    return { ok: false, message: "Checkout did not return a redirect URL." };
  }

  return { ok: true, url: data.url };
}