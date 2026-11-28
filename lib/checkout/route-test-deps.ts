import type Stripe from "stripe";

export type CheckoutRouteTestDeps = {
  getStripe?: () => Stripe;
};

let checkoutRouteTestDeps: CheckoutRouteTestDeps | undefined;

/** Test hook: inject a mocked Stripe client for checkout POST integration tests. */
export function setCheckoutRouteTestDeps(deps: CheckoutRouteTestDeps | undefined) {
  checkoutRouteTestDeps = deps;
}

export function resolveCheckoutRouteStripe(fallback: () => Stripe): Stripe {
  return checkoutRouteTestDeps?.getStripe?.() ?? fallback();
}