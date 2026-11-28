import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import { runCheckout } from "@/lib/checkout/run-checkout";
import { CHECKOUT_UNAVAILABLE_MESSAGE } from "@/lib/checkout/checkout-unavailable";
import {
  CHECKOUT_GENERIC_FAILURE_MESSAGE,
  CHECKOUT_ITEM_UNAVAILABLE_MESSAGE,
  mapStripeCheckoutError,
} from "@/lib/checkout/stripe-checkout-errors";

function stripeInvalidRequest(
  overrides: Partial<Stripe.StripeRawError>,
): InstanceType<typeof Stripe.errors.StripeError> {
  return new Stripe.errors.StripeInvalidRequestError({
    type: "invalid_request_error",
    message: overrides.message ?? "Invalid request",
    ...overrides,
  } as Stripe.StripeRawError);
}

test("maps missing and inactive Stripe prices to the checkout unavailable message", () => {
  const missing = mapStripeCheckoutError(
    stripeInvalidRequest({
      code: "resource_missing",
      param: "price",
      message: "No such price: price_old",
    }),
  );
  assert.equal(missing.status, 503);
  assert.equal(missing.error, CHECKOUT_ITEM_UNAVAILABLE_MESSAGE);
  assert.equal(missing.log.checkoutFailure, "price_unavailable");

  const inactive = mapStripeCheckoutError(
    stripeInvalidRequest({
      message: "The price specified is inactive",
      param: "price",
    }),
  );
  assert.equal(inactive.error, CHECKOUT_ITEM_UNAVAILABLE_MESSAGE);

  const genericInvalid = mapStripeCheckoutError(
    stripeInvalidRequest({
      code: "parameter_unknown",
      message: "Unknown parameter",
    }),
  );
  assert.equal(genericInvalid.status, 500);
  assert.equal(genericInvalid.error, CHECKOUT_GENERIC_FAILURE_MESSAGE);
});

test("maps Stripe authentication errors to checkout unavailable", () => {
  const authError = new Stripe.errors.StripeAuthenticationError({
    type: "invalid_request_error",
    message: "Invalid API Key provided",
    statusCode: 401,
  } as Stripe.StripeRawError);

  const mapped = mapStripeCheckoutError(authError);
  assert.equal(mapped.status, 503);
  assert.equal(mapped.error, CHECKOUT_UNAVAILABLE_MESSAGE);
});

test("maps generic Stripe API errors to the generic checkout failure message", () => {
  const apiError = new Stripe.errors.StripeAPIError({
    type: "api_error",
    message: "Something went wrong",
  } as Stripe.StripeRawError);

  const mapped = mapStripeCheckoutError(apiError);
  assert.equal(mapped.status, 500);
  assert.equal(mapped.error, CHECKOUT_GENERIC_FAILURE_MESSAGE);
});

test("runCheckout surfaces Stripe price failures without throwing", async () => {
  const stripe = {
    checkout: {
      sessions: {
        create: async () => {
          throw stripeInvalidRequest({
            code: "resource_missing",
            param: "price",
            message: "No such price",
          });
        },
      },
    },
  } as unknown as Stripe;

  const result = await runCheckout(
    stripe,
    [{ stripePriceId: "price_from_catalog_only", quantity: 1 }],
    "https://www.stlouiscreations.com",
  );

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error, CHECKOUT_ITEM_UNAVAILABLE_MESSAGE);
    assert.equal(result.status, 503);
    assert.equal(result.log.stripeCode, "resource_missing");
  }
});