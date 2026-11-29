import type Stripe from "stripe";

/** Loads every checkout line item (all Stripe list pages). */
export async function listAllCheckoutSessionLineItems(
  stripe: Stripe,
  sessionId: string,
): Promise<Stripe.LineItem[]> {
  const lineItems: Stripe.LineItem[] = [];

  for await (const lineItem of stripe.checkout.sessions.listLineItems(
    sessionId,
    { limit: 100 },
  )) {
    lineItems.push(lineItem);
  }

  return lineItems;
}