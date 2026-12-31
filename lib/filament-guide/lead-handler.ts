import type { FilamentLeadConfigResult } from "@/lib/filament-guide/config";
import {
  DEFAULT_LEAD_SOURCE,
  filamentLeadSchema,
  isFilledHoneypot,
} from "@/lib/filament-guide/lead-schema";
import { leadNotificationMessage } from "@/lib/filament-guide/notify";
import {
  checkRateLimit,
  clientIp,
  rateLimitKey,
  type RateLimitStore,
} from "@/lib/filament-guide/rate-limit";
import { createSignedDownloadPath } from "@/lib/filament-guide/signed-link";
import type { LeadRow } from "@/lib/filament-guide/supabase-store";
import {
  readLimitedBody,
  requestMediaType,
  requestOriginHeader,
  requestTargetOrigin,
} from "@/lib/http/request-guards";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";

export const MAX_LEAD_BODY_BYTES = 8 * 1024;
const MAX_USER_AGENT_LENGTH = 512;

/** What gets logged on failure: a stage and an optional machine code, never lead data. */
export type LeadFailure = {
  stage: "configuration" | "rate-limit" | "insert" | "notify";
  code?: string;
};

export type LeadServices = {
  rateLimitStore: RateLimitStore;
  insertLead(row: LeadRow): Promise<void>;
};

export type LeadHandlerDependencies = {
  readConfig(): FilamentLeadConfigResult;
  services(config: Extract<FilamentLeadConfigResult, { ok: true }>["config"]): LeadServices;
  sendNotification(message: GraphMailMessage): Promise<void>;
  now(): Date;
  reportFailure?(failure: LeadFailure): void;
};

const json = (body: unknown, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

const invalid = () => json({ error: "Please check the form and try again." }, 400);
const rejected = () => json({ error: "Submission rejected." }, 403);
const tooLarge = () => json({ error: "Please check the form and try again." }, 413);
const unavailable = () =>
  json(
    { error: "The guide is temporarily unavailable. Please try again later or email contact@stlouiscreations.com." },
    503,
  );

function failureCode(error: unknown) {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

/**
 * Builds the POST handler for `/api/filament-guide/lead`. Order: media type,
 * same-origin, body size, JSON, honeypot, schema, config, per-IP rate limit,
 * insert, best-effort notification, then a short-lived signed download path.
 */
export function createLeadPostHandler(deps: LeadHandlerDependencies) {
  return async function post(request: Request) {
    if (requestMediaType(request) !== "application/json") return invalid();

    const origin = requestOriginHeader(request);
    if (!origin || origin !== requestTargetOrigin(request)) return rejected();

    const body = await readLimitedBody(request, MAX_LEAD_BODY_BYTES);
    if (body.state === "too-large") return tooLarge();
    if (body.state === "invalid") return invalid();

    let payload: unknown;
    try {
      payload = JSON.parse(body.text);
    } catch {
      return invalid();
    }
    if (isFilledHoneypot(payload)) return rejected();

    const parsed = filamentLeadSchema.safeParse(payload);
    if (!parsed.success) return invalid();

    const configResult = deps.readConfig();
    if (!configResult.ok) {
      deps.reportFailure?.({ stage: "configuration", code: configResult.missing.join(",") });
      return unavailable();
    }
    const { config } = configResult;
    const services = deps.services(config);
    const now = deps.now();

    try {
      const limit = await checkRateLimit(
        services.rateLimitStore,
        rateLimitKey(config.signingSecret, clientIp(request)),
        now,
      );
      if (!limit.allowed) {
        return json(
          { error: "Too many requests. Please try again later." },
          429,
          { "Retry-After": String(limit.retryAfterSeconds) },
        );
      }
    } catch (error) {
      deps.reportFailure?.({ stage: "rate-limit", code: failureCode(error) });
      return unavailable();
    }

    const lead = { ...parsed.data, source: parsed.data.source ?? DEFAULT_LEAD_SOURCE };
    try {
      await services.insertLead({
        name: lead.name,
        email: lead.email,
        company: lead.company ?? null,
        need: lead.need,
        source: lead.source,
        user_agent: request.headers.get("user-agent")?.slice(0, MAX_USER_AGENT_LENGTH) || null,
      });
    } catch (error) {
      deps.reportFailure?.({ stage: "insert", code: failureCode(error) });
      return unavailable();
    }

    if (config.notify.enabled) {
      try {
        await deps.sendNotification(leadNotificationMessage(lead, config.notify.to));
      } catch (error) {
        deps.reportFailure?.({ stage: "notify", code: failureCode(error) });
      }
    }

    return json(
      { ok: true, downloadUrl: createSignedDownloadPath(config.signingSecret, now.getTime()) },
      200,
    );
  };
}
