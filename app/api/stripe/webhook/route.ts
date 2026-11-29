import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { handleStripeWebhookRequest } from "@/lib/stripe/webhook-handler";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");

  const result = await handleStripeWebhookRequest(rawBody, signature, {
    stripe: getStripe(),
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  });

  return NextResponse.json(result.body, { status: result.status });
}