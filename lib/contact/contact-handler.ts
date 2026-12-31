import { contactLinks, siteConfig } from "@/lib/constants";
import {
  quoteRequestSchema,
  quoteRequestSubject,
  renderQuoteRequestHtml,
} from "@/lib/contact/quote-request";
import {
  GraphMailError,
  type GraphMailMessage,
} from "@/lib/microsoft-graph-mail";
import {
  readLimitedBody,
  requestMediaType,
  requestOriginHeader,
  requestTargetOrigin,
} from "@/lib/http/request-guards";

export const MAX_CONTACT_BODY_BYTES = 32 * 1024;

export type ContactFailure = {
  stage: "configuration" | "token" | "send" | "unknown";
  status?: number;
  code?: string;
};

type ContactHandlerDependencies = {
  deliver(message: GraphMailMessage): Promise<void>;
  reportFailure?(failure: ContactFailure): void;
};

const invalidResponse = () =>
  Response.json({ error: "Invalid submission." }, { status: 400 });
const rejectedResponse = () =>
  Response.json({ error: "Submission rejected." }, { status: 403 });
const tooLargeResponse = () =>
  Response.json({ error: "Invalid submission." }, { status: 413 });
const unavailableResponse = () =>
  Response.json({ error: "Contact service unavailable." }, { status: 503 });

function isFilledHoneypot(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return false;
  }
  const website = (payload as Record<string, unknown>).website;
  return typeof website === "string" && website.trim().length > 0;
}

function hasSameOrigin(request: Request) {
  const origin = requestOriginHeader(request);
  if (!origin) return false;

  const canonicalOrigin = new URL(siteConfig.url).origin;
  return origin === canonicalOrigin && requestTargetOrigin(request) === canonicalOrigin;
}

export function createContactPostHandler(dependencies: ContactHandlerDependencies) {
  return async function post(request: Request) {
    if (requestMediaType(request) !== "application/json") return invalidResponse();

    if (!hasSameOrigin(request)) return rejectedResponse();

    const body = await readLimitedBody(request, MAX_CONTACT_BODY_BYTES);
    if (body.state === "too-large") return tooLargeResponse();
    if (body.state === "invalid") return invalidResponse();
    const rawBody = body.text;

    let payload: unknown;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return invalidResponse();
    }
    if (isFilledHoneypot(payload)) return rejectedResponse();

    const parsed = quoteRequestSchema.safeParse(payload);
    if (!parsed.success) return invalidResponse();

    try {
      await dependencies.deliver({
        to: contactLinks.email,
        replyTo: parsed.data.email,
        subject: quoteRequestSubject(parsed.data.productType),
        html: renderQuoteRequestHtml(parsed.data),
      });
      return Response.json({ ok: true });
    } catch (error) {
      dependencies.reportFailure?.(
        error instanceof GraphMailError
          ? { stage: error.stage, status: error.status, code: error.code }
          : { stage: "unknown" },
      );
      return unavailableResponse();
    }
  };
}
