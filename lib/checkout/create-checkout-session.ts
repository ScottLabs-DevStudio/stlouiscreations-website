import type Stripe from "stripe";
import type { CheckoutLineItem } from "@/lib/checkout-validation";

export async function createCheckoutSession(
  stripe: Stripe,
  items: CheckoutLineItem[],
  siteUrl: string,
): Promise<string | null> {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: items.map((item) => ({
      price: item.stripePriceId,
      quantity: item.quantity,
    })),
    success_url: `${siteUrl}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/shop/cancel`,
    shipping_address_collection: {
      allowed_countries: ["US"],
    },
  });

  return session.url;
}