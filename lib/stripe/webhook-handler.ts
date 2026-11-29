import type Stripe from "stripe";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";
import { sendGraphMail, type GraphMailConfig } from "@/lib/microsoft-graph-mail";
import { listAllCheckoutSessionLineItems } from "@/lib/stripe/checkout-session-line-items";
import {
  claimCheckoutSessionForProcessing,
  completeCheckoutSessionProcessing,
  IdempotencyStoreError,
  releaseCheckoutSessionClaim,
  type SessionClaimResult,
} from "@/lib/stripe/processed-events";

export const ORDER_NOTICE_TO = "contact@stlouiscreations.com";

export type WebhookHandlerDeps = {
  stripe: Stripe;
  webhookSecret: string;
  graphConfig?: GraphMailConfig;
  deliverMail?: (message: GraphMailMessage) => Promise<void>;
  claimSession?: (sessionId: string) => Promise<SessionClaimResult>;
  completeSession?: (sessionId: string) => Promise<void>;
  releaseSession?: (sessionId: string) => Promise<void>;
  logOrder?: (payload: Record<string, unknown>) => void;
};

export type WebhookHandlerResult =
  | { status: 200; body: { received: true } }
  | { status: 400; body: { error: string } }
  | { status: 409; body: { error: string } }
  | { status: 500; body: { error: string } };

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type CheckoutShippingDetails = {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
};

function formatShippingAddress(
  shipping: CheckoutShippingDetails | null | undefined,
) {
  if (!shipping?.address) {
    return "Not provided";
  }

  const { line1, line2, city, state, postal_code, country } = shipping.address;
  return [
    shipping.name ? escapeHtml(shipping.name) : undefined,
    line1 ? escapeHtml(line1) : undefined,
    line2 ? escapeHtml(line2) : undefined,
    [city, state, postal_code]
      .filter(Boolean)
      .map((part) => escapeHtml(String(part)))
      .join(", "),
    country ? escapeHtml(country) : undefined,
  ]
    .filter(Boolean)
    .join("<br />");
}

export function buildOrderNoticeHtml(
  session: Stripe.Checkout.Session,
  lineItems: Stripe.LineItem[] = session.line_items?.data ?? [],
) {
  const customerName = session.customer_details?.name ?? "Not provided";
  const customerEmail = session.customer_details?.email ?? "Not provided";
  const sessionWithShipping = session as Stripe.Checkout.Session & {
    shipping_details?: CheckoutShippingDetails | null;
    collected_information?: {
      shipping_details?: CheckoutShippingDetails | null;
    } | null;
  };
  const shipping = formatShippingAddress(
    sessionWithShipping.shipping_details ??
      sessionWithShipping.collected_information?.shipping_details ??
      undefined,
  );

  const itemsHtml = lineItems
    .map((line) => {
      const description = line.description ?? line.price?.nickname ?? "Item";
      const qty = line.quantity ?? 1;
      return `<li>${escapeHtml(description)} × ${qty}</li>`;
    })
    .join("");

  return `
    <h2>New paid Stripe checkout</h2>
    <p><strong>Session:</strong> ${escapeHtml(session.id)}</p>
    <p><strong>Customer:</strong> ${escapeHtml(customerName)}</p>
    <p><strong>Email:</strong> ${escapeHtml(customerEmail)}</p>
    <p><strong>Shipping:</strong><br />${shipping}</p>
    <p><strong>Total:</strong> ${((session.amount_total ?? 0) / 100).toFixed(2)} ${(session.currency ?? "usd").toUpperCase()}</p>
    <ul>${itemsHtml || "<li>No line items expanded</li>"}</ul>
  `.trim();
}

async function processPaidCheckoutSession(
  session: Stripe.Checkout.Session,
  deps: WebhookHandlerDeps,
): Promise<WebhookHandlerResult> {
  let claim: SessionClaimResult;
  try {
    claim = await (deps.claimSession ?? claimCheckoutSessionForProcessing)(
      session.id,
    );
  } catch (error) {
    if (error instanceof IdempotencyStoreError) {
      console.error(error.message);
      return {
        status: 500,
        body: { error: "Order idempotency store is unavailable." },
      };
    }
    console.error("Stripe webhook claim failed", error);
    return { status: 500, body: { error: "Failed to process webhook event." } };
  }

  if (claim.action === "already_done") {
    return { status: 200, body: { received: true } };
  }

  if (claim.action === "in_progress") {
    return {
      status: 409,
      body: { error: "Checkout session is already being processed." },
    };
  }

  const expanded = await deps.stripe.checkout.sessions.retrieve(session.id);
  const lineItemData = await listAllCheckoutSessionLineItems(
    deps.stripe,
    session.id,
  );
  const lineItemCount = lineItemData.length;
  (deps.logOrder ?? console.log).call(console, {
    event: "stripe_checkout_paid",
    sessionId: expanded.id,
    amountTotal: expanded.amount_total,
    currency: expanded.currency,
    lineItemCount,
  });

  const customerEmail =
    expanded.customer_details?.email ?? "noreply@stlouiscreations.com";

  const message: GraphMailMessage = {
    to: ORDER_NOTICE_TO,
    replyTo: customerEmail,
    subject: `Paid order: Stripe session ${expanded.id}`,
    html: buildOrderNoticeHtml(expanded, lineItemData),
  };

  const deliver =
    deps.deliverMail ??
    (async (mail: GraphMailMessage) => {
      await sendGraphMail(mail, {
        tenantId: deps.graphConfig?.tenantId ?? process.env.MS_TENANT_ID,
        clientId: deps.graphConfig?.clientId ?? process.env.MS_CLIENT_ID,
        clientSecret:
          deps.graphConfig?.clientSecret ?? process.env.MS_CLIENT_SECRET,
        fromEmail: deps.graphConfig?.fromEmail ?? process.env.MS_FROM_EMAIL,
      });
    });

  try {
    await deliver(message);
    await (deps.completeSession ?? completeCheckoutSessionProcessing)(
      session.id,
    );
  } catch (error) {
    console.error("Stripe webhook order notice failed", error);
    try {
      await (deps.releaseSession ?? releaseCheckoutSessionClaim)(session.id);
    } catch (releaseError) {
      if (releaseError instanceof IdempotencyStoreError) {
        console.error(releaseError.message);
      } else {
        console.error("Stripe webhook claim release failed", releaseError);
      }
    }

    return {
      status: 500,
      body: { error: "Failed to send order notice." },
    };
  }

  return { status: 200, body: { received: true } };
}

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session,
  deps: WebhookHandlerDeps,
): Promise<WebhookHandlerResult> {
  if (session.payment_status !== "paid") {
    return { status: 200, body: { received: true } };
  }

  return processPaidCheckoutSession(session, deps);
}

function handleAsyncPaymentFailed(
  session: Stripe.Checkout.Session,
  deps: WebhookHandlerDeps,
): WebhookHandlerResult {
  (deps.logOrder ?? console.log).call(console, {
    event: "stripe_checkout_async_payment_failed",
    sessionId: session.id,
  });
  return { status: 200, body: { received: true } };
}

/** Verifies and dispatches a Stripe webhook payload. */
export async function handleStripeWebhookRequest(
  rawBody: string,
  signatureHeader: string | null,
  deps: WebhookHandlerDeps,
): Promise<WebhookHandlerResult> {
  if (!signatureHeader) {
    return { status: 400, body: { error: "Missing Stripe signature." } };
  }

  if (!deps.webhookSecret.trim()) {
    return { status: 500, body: { error: "Webhook secret is not configured." } };
  }

  let event: Stripe.Event;
  try {
    event = deps.stripe.webhooks.constructEvent(
      rawBody,
      signatureHeader,
      deps.webhookSecret,
    );
  } catch {
    return { status: 400, body: { error: "Invalid Stripe signature." } };
  }

  const session = event.data.object as Stripe.Checkout.Session;

  if (event.type === "checkout.session.completed") {
    return handleCheckoutSessionCompleted(session, deps);
  }

  if (event.type === "checkout.session.async_payment_succeeded") {
    return processPaidCheckoutSession(session, deps);
  }

  if (event.type === "checkout.session.async_payment_failed") {
    return handleAsyncPaymentFailed(session, deps);
  }

  return { status: 200, body: { received: true } };
}
