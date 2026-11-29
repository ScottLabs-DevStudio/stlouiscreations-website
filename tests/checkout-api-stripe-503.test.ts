import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import Stripe from "stripe";
import { setCheckoutAllowlistTestDeps } from "@/lib/checkout/allowlist";
import { CHECKOUT_UNAVAILABLE_MESSAGE } from "@/lib/checkout/checkout-unavailable";
import { CHECKOUT_ITEM_UNAVAILABLE_MESSAGE } from "@/lib/checkout/stripe-checkout-errors";

const originalStripeKey = process.env.STRIPE_SECRET_KEY;
const originalDatabaseUrl = process.env.DATABASE_URL;

/** Live cutting board price id (always on local checkout allowlist). */
const ALLOWED_PRICE_ID = "price_1Ugnm6HGKT8CyW9R8aghZMLH";

function checkoutPost(body: unknown) {
  return import("@/app/api/checkout/route").then(({ POST }) =>
    POST(
      new NextRequest("http://localhost/api/checkout", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "content-type": "application/json" },
      }),
    ),
  );
}

function prepareAllowlist() {
  delete process.env.DATABASE_URL;
  setCheckoutAllowlistTestDeps(undefined);
}

test("POST /api/checkout returns 503 when STRIPE_SECRET_KEY is missing", async () => {
  prepareAllowlist();
  delete process.env.STRIPE_SECRET_KEY;

  const { setCheckoutRouteTestDeps } = await import("@/lib/checkout/route-test-deps");
  setCheckoutRouteTestDeps(undefined);

  try {
    const response = await checkoutPost({
      items: [{ stripePriceId: ALLOWED_PRICE_ID, quantity: 1 }],
    });

    assert.equal(response.status, 503);
    const body = (await response.json()) as { error?: string };
    assert.equal(body.error, CHECKOUT_UNAVAILABLE_MESSAGE);
  } finally {
    setCheckoutAllowlistTestDeps(undefined);
    if (originalStripeKey === undefined) {
      delete process.env.STRIPE_SECRET_KEY;
    } else {
      process.env.STRIPE_SECRET_KEY = originalStripeKey;
    }
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  }
});

test("POST /api/checkout returns 503 on Stripe authentication failure", async () => {
  process.env.STRIPE_SECRET_KEY = "sk_test_mock";
  prepareAllowlist();

  const authError = new Stripe.errors.StripeAuthenticationError({
    type: "invalid_request_error",
    message: "Invalid API Key provided",
    statusCode: 401,
  } as Stripe.StripeRawError);

  const stripe = {
    checkout: {
      sessions: {
        create: async () => {
          throw authError;
        },
      },
    },
  } as unknown as Stripe;

  const { setCheckoutRouteTestDeps } = await import("@/lib/checkout/route-test-deps");
  setCheckoutRouteTestDeps({ getStripe: () => stripe });

  try {
    const response = await checkoutPost({
      items: [{ stripePriceId: ALLOWED_PRICE_ID, quantity: 1 }],
    });

    assert.equal(response.status, 503);
    const body = (await response.json()) as { error?: string };
    assert.equal(body.error, CHECKOUT_UNAVAILABLE_MESSAGE);
  } finally {
    setCheckoutRouteTestDeps(undefined);
    setCheckoutAllowlistTestDeps(undefined);
    if (originalStripeKey === undefined) {
      delete process.env.STRIPE_SECRET_KEY;
    } else {
      process.env.STRIPE_SECRET_KEY = originalStripeKey;
    }
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  }
});

test("POST /api/checkout returns 503 when Stripe reports a missing price", async () => {
  process.env.STRIPE_SECRET_KEY = "sk_test_mock";
  prepareAllowlist();

  const priceError = new Stripe.errors.StripeInvalidRequestError({
    type: "invalid_request_error",
    code: "resource_missing",
    param: "price",
    message: "No such price: price_from_preview",
  } as Stripe.StripeRawError);

  const stripe = {
    checkout: {
      sessions: {
        create: async () => {
          throw priceError;
        },
      },
    },
  } as unknown as Stripe;

  const { setCheckoutRouteTestDeps } = await import("@/lib/checkout/route-test-deps");
  setCheckoutRouteTestDeps({ getStripe: () => stripe });

  try {
    const response = await checkoutPost({
      items: [{ stripePriceId: ALLOWED_PRICE_ID, quantity: 1 }],
    });

    assert.equal(response.status, 503);
    const body = (await response.json()) as { error?: string };
    assert.equal(body.error, CHECKOUT_ITEM_UNAVAILABLE_MESSAGE);
  } finally {
    setCheckoutRouteTestDeps(undefined);
    setCheckoutAllowlistTestDeps(undefined);
    if (originalStripeKey === undefined) {
      delete process.env.STRIPE_SECRET_KEY;
    } else {
      process.env.STRIPE_SECRET_KEY = originalStripeKey;
    }
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  }
});