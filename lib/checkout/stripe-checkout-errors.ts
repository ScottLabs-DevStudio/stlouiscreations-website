import Stripe from "stripe";
import { CHECKOUT_UNAVAILABLE_MESSAGE } from "@/lib/checkout/checkout-unavailable";

export const CHECKOUT_ITEM_UNAVAILABLE_MESSAGE =
  "This item is temporarily unavailable for online checkout. Call or email us.";

export const CHECKOUT_GENERIC_FAILURE_MESSAGE =
  "We could not start checkout right now. Please call or email us.";

export type CheckoutStripeFailure = {
  status: number;
  error: string;
  log: Record<string, unknown>;
};

function stripeErrorLog(
  error: InstanceType<typeof Stripe.errors.StripeError>,
): Record<string, unknown> {
  return {
    stripeType: error.type,
    stripeCode: error.code,
    stripeParam: "param" in error ? error.param : undefined,
    stripeStatusCode: error.statusCode,
  };
}

function isUnavailablePriceError(
  error: InstanceType<typeof Stripe.errors.StripeError>,
): boolean {
  const param = "param" in error ? error.param : undefined;
  if (error.code === "resource_missing" && param === "price") {
    return true;
  }

  const message = (error.message ?? "").toLowerCase();
  if (message.includes("no such price")) {
    return true;
  }

  if (message.includes("price") && message.includes("inactive")) {
    return true;
  }

  return false;
}

/** Maps Stripe session-creation failures to safe API responses (no secrets in logs). */
export function mapStripeCheckoutError(error: unknown): CheckoutStripeFailure {
  if (error instanceof Stripe.errors.StripeAuthenticationError) {
    return {
      status: 503,
      error: CHECKOUT_UNAVAILABLE_MESSAGE,
      log: {
        stripeType: error.type,
        stripeCode: error.code,
        stripeStatusCode: error.statusCode,
        checkoutFailure: "stripe_auth",
      },
    };
  }

  if (error instanceof Stripe.errors.StripeInvalidRequestError) {
    const log = stripeErrorLog(error);

    if (isUnavailablePriceError(error)) {
      return {
        status: 503,
        error: CHECKOUT_ITEM_UNAVAILABLE_MESSAGE,
        log: { ...log, checkoutFailure: "price_unavailable" },
      };
    }

    return {
      status: 500,
      error: CHECKOUT_GENERIC_FAILURE_MESSAGE,
      log: { ...log, checkoutFailure: "stripe_invalid_request" },
    };
  }

  if (error instanceof Stripe.errors.StripeError) {
    const statusCode = "statusCode" in error ? error.statusCode : undefined;
    if (statusCode === 401 || statusCode === 403) {
      return {
        status: 503,
        error: CHECKOUT_UNAVAILABLE_MESSAGE,
        log: {
          stripeType: error.type,
          stripeCode: error.code,
          stripeStatusCode: statusCode,
          checkoutFailure: "stripe_auth",
        },
      };
    }

    return {
      status: 500,
      error: CHECKOUT_GENERIC_FAILURE_MESSAGE,
      log: {
        stripeType: error.type,
        stripeCode: error.code,
        stripeStatusCode: statusCode,
        checkoutFailure: "stripe_error",
      },
    };
  }

  return {
    status: 500,
    error: CHECKOUT_GENERIC_FAILURE_MESSAGE,
    log: { checkoutFailure: "unknown" },
  };
}