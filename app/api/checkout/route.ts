import { NextRequest, NextResponse } from "next/server";
import { validateCheckoutAllowlist } from "@/lib/checkout/allowlist";
import { CHECKOUT_UNAVAILABLE_MESSAGE } from "@/lib/checkout/checkout-unavailable";
import { runCheckout } from "@/lib/checkout/run-checkout";
import { validateCheckoutItems } from "@/lib/checkout-validation";
import { resolveCheckoutRouteStripe } from "@/lib/checkout/route-test-deps";
import { getStripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validateCheckoutItems(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.message }, { status: 400 });
    }

    let allowlist;
    try {
      allowlist = await validateCheckoutAllowlist(validation.items);
    } catch (error) {
      console.error(
        "Checkout allowlist unavailable",
        error instanceof Error ? error.name : "unknown",
      );
      return NextResponse.json(
        { error: CHECKOUT_UNAVAILABLE_MESSAGE },
        { status: 503 },
      );
    }

    if (!allowlist.ok) {
      return NextResponse.json({ error: allowlist.message }, { status: 400 });
    }

    const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
    if (stripeSecret.length === 0) {
      return NextResponse.json(
        { error: CHECKOUT_UNAVAILABLE_MESSAGE },
        { status: 503 },
      );
    }

    const stripe = resolveCheckoutRouteStripe(getStripe);
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.stlouiscreations.com";

    const result = await runCheckout(stripe, allowlist.items, siteUrl);

    if (!result.ok) {
      console.error("Checkout session failed", result.log);
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ url: result.url });
  } catch (error) {
    console.error("Checkout error:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 },
    );
  }
}