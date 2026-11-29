import type Stripe from "stripe";
import type { CheckoutLineItem } from "@/lib/checkout-validation";
import { createCheckoutSession } from "@/lib/checkout/create-checkout-session";
import { mapStripeCheckoutError } from "@/lib/checkout/stripe-checkout-errors";

export type CheckoutRunResult =
  | { ok: true; url: string }
  | { ok: false; status: number; error: string; log: Record<string, unknown> };

export async function runCheckout(
  stripe: Stripe,
  items: CheckoutLineItem[],
  siteUrl: string,
): Promise<CheckoutRunResult> {
  try {
    const url = await createCheckoutSession(stripe, items, siteUrl);
    if (!url) {
      return {
        ok: false,
        status: 500,
        error: "Failed to create checkout session.",
        log: { checkoutFailure: "missing_session_url" },
      };
    }
    return { ok: true, url };
  } catch (error) {
    const mapped = mapStripeCheckoutError(error);
    return {
      ok: false,
      status: mapped.status,
      error: mapped.error,
      log: mapped.log,
    };
  }
}