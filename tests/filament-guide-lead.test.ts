import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { readFilamentLeadConfig, readSigningSecret } from "@/lib/filament-guide/config";
import { createDownloadGetHandler, GUIDE_DOWNLOAD_FILENAME } from "@/lib/filament-guide/download-handler";
import { createLeadPostHandler, type LeadFailure, type LeadHandlerDependencies } from "@/lib/filament-guide/lead-handler";
import { filamentLeadSchema, isFilledHoneypot } from "@/lib/filament-guide/lead-schema";
import {
  checkRateLimit,
  clientIp,
  createMemoryRateLimitStore,
  LEAD_RATE_LIMIT,
  rateLimitKey,
} from "@/lib/filament-guide/rate-limit";
import {
  createSignedDownloadPath,
  DOWNLOAD_TTL_SECONDS,
  verifySignedDownload,
} from "@/lib/filament-guide/signed-link";
import { DOWNLOAD_PATH } from "@/lib/filament-guide/signed-link-path";
import { submitFilamentLead } from "@/lib/filament-guide/submit-lead";
import {
  createSupabaseRateLimitStore,
  RATE_LIMIT_FUNCTION,
  type LeadRow,
} from "@/lib/filament-guide/supabase-store";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";

const NOW = new Date("2026-12-31T15:00:00.000Z");
const SECRET = "test-signing-secret-0123456789abcdef";
const ORIGIN = "https://preview.example.vercel.app";

const lead = {
  name: "Dana Buyer",
  email: "dana@example.com",
  company: "Acme Schools",
  need: "Fundraiser keychains for spring",
};

const env = {
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-test",
  FILAMENT_GUIDE_SIGNING_SECRET: SECRET,
};

function leadRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}/api/filament-guide/lead`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: ORIGIN,
      "x-forwarded-proto": "https",
      "x-forwarded-host": new URL(ORIGIN).host,
      "x-real-ip": "203.0.113.7",
      "user-agent": "node-test",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function harness(overrides: { env?: Record<string, string | undefined>; insertError?: unknown; mailError?: unknown } = {}) {
  const inserted: LeadRow[] = [];
  const mailed: GraphMailMessage[] = [];
  const failures: LeadFailure[] = [];
  const store = createMemoryRateLimitStore();
  const deps: LeadHandlerDependencies = {
    readConfig: () => readFilamentLeadConfig(overrides.env ?? env),
    services: () => ({
      rateLimitStore: store,
      async insertLead(row) {
        if (overrides.insertError) throw overrides.insertError;
        inserted.push(row);
      },
    }),
    async sendNotification(message) {
      if (overrides.mailError) throw overrides.mailError;
      mailed.push(message);
    },
    now: () => NOW,
    reportFailure: (failure) => failures.push(failure),
  };
  return { post: createLeadPostHandler(deps), inserted, mailed, failures };
}

test("lead schema accepts a complete lead, an omitted company, and trims values", () => {
  assert.equal(filamentLeadSchema.safeParse(lead).success, true);
  const parsed = filamentLeadSchema.parse({ ...lead, company: "  ", name: "  Dana Buyer " });
  assert.equal(parsed.company, undefined);
  assert.equal(parsed.name, "Dana Buyer");
});

test("lead schema rejects missing need, bad email, oversized fields, and unknown keys", () => {
  assert.equal(filamentLeadSchema.safeParse({ ...lead, need: "" }).success, false);
  assert.equal(filamentLeadSchema.safeParse({ ...lead, email: "not-an-email" }).success, false);
  assert.equal(filamentLeadSchema.safeParse({ ...lead, need: "x".repeat(2001) }).success, false);
  assert.equal(filamentLeadSchema.safeParse({ ...lead, source: "bad source!" }).success, false);
  assert.equal(filamentLeadSchema.safeParse({ ...lead, admin: true }).success, false);
});

test("honeypot detection flags only a filled website field", () => {
  assert.equal(isFilledHoneypot({ ...lead, website: "https://spam.example" }), true);
  assert.equal(isFilledHoneypot({ ...lead, website: "" }), false);
  assert.equal(isFilledHoneypot(lead), false);
  assert.equal(isFilledHoneypot(null), false);
});

test("signed download links verify until expiry and reject tampering", () => {
  const path = createSignedDownloadPath(SECRET, NOW.getTime());
  assert.ok(path.startsWith(`${DOWNLOAD_PATH}?`));
  const params = new URL(path, ORIGIN).searchParams;
  assert.equal(Number(params.get("exp")), NOW.getTime() / 1000 + DOWNLOAD_TTL_SECONDS);

  assert.equal(verifySignedDownload(SECRET, params, NOW.getTime()), "valid");
  const lastValidMs = (NOW.getTime() / 1000 + DOWNLOAD_TTL_SECONDS - 1) * 1000;
  assert.equal(verifySignedDownload(SECRET, params, lastValidMs), "valid");
  assert.equal(verifySignedDownload(SECRET, params, lastValidMs + 1000), "expired");

  assert.equal(verifySignedDownload("another-secret-0123456789abcdefgh", params, NOW.getTime()), "invalid");
  const bumped = new URLSearchParams(params);
  bumped.set("exp", String(Number(params.get("exp")) + 3600));
  assert.equal(verifySignedDownload(SECRET, bumped, NOW.getTime()), "invalid", "extending exp breaks the signature");
  assert.equal(verifySignedDownload(SECRET, new URLSearchParams(), NOW.getTime()), "invalid");
});

test("a signature with an expiry beyond the TTL is rejected even if correctly signed", () => {
  const farFuture = createSignedDownloadPath(SECRET, NOW.getTime(), 24 * 3600);
  const params = new URL(farFuture, ORIGIN).searchParams;
  assert.equal(verifySignedDownload(SECRET, params, NOW.getTime(), 24 * 3600), "valid", "control: valid under its own TTL");
  assert.equal(verifySignedDownload(SECRET, params, NOW.getTime()), "invalid");
});

test("rate limit allows five attempts per hour per key and reopens after the window", async () => {
  const store = createMemoryRateLimitStore();
  for (let i = 0; i < LEAD_RATE_LIMIT.limit; i += 1) {
    assert.deepEqual(await checkRateLimit(store, "a", new Date(NOW.getTime() + i * 1000)), { allowed: true });
  }
  assert.deepEqual(await checkRateLimit(store, "a", new Date(NOW.getTime() + 10_000)), {
    allowed: false,
    retryAfterSeconds: 3600,
  });
  assert.deepEqual(await checkRateLimit(store, "b", NOW), { allowed: true }, "other keys are unaffected");
  const afterWindow = new Date(NOW.getTime() + LEAD_RATE_LIMIT.windowMs + 5_000);
  assert.deepEqual(await checkRateLimit(store, "a", afterWindow), { allowed: true });
});

test("concurrent attempts from one key cannot pass the same count", async () => {
  const store = createMemoryRateLimitStore();
  const results = await Promise.all(Array.from({ length: 20 }, () => checkRateLimit(store, "a", NOW)));
  assert.equal(results.filter((result) => result.allowed).length, LEAD_RATE_LIMIT.limit);
});

test("the Supabase rate limit is one atomic RPC and fails closed on errors", async () => {
  const calls: unknown[] = [];
  const client = (reply: { data: unknown; error: unknown }) =>
    ({
      rpc: async (name: string, args: unknown) => {
        calls.push([name, args]);
        return reply;
      },
    }) as unknown as SupabaseClient;

  const open = createSupabaseRateLimitStore(client({ data: true, error: null }));
  assert.deepEqual(await checkRateLimit(open, "k", NOW), { allowed: true });
  assert.deepEqual(calls, [[RATE_LIMIT_FUNCTION, { p_key_hash: "k", p_limit: 5, p_window_seconds: 3600 }]]);

  const full = createSupabaseRateLimitStore(client({ data: false, error: null }));
  assert.deepEqual(await checkRateLimit(full, "k", NOW), { allowed: false, retryAfterSeconds: 3600 });

  const broken = createSupabaseRateLimitStore(client({ data: null, error: { code: "42883" } }));
  await assert.rejects(checkRateLimit(broken, "k", NOW), /rate-limit|42883/);
});

test("rate limit keys hash the client IP and prefer x-real-ip", () => {
  const request = new Request(ORIGIN, { headers: { "x-forwarded-for": "198.51.100.1, 10.0.0.1" } });
  assert.equal(clientIp(request), "198.51.100.1");
  const both = new Request(ORIGIN, { headers: { "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" } });
  assert.equal(clientIp(both), "203.0.113.7");
  const key = rateLimitKey(SECRET, "203.0.113.7");
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.ok(!key.includes("203.0.113.7"));
});

test("config reports missing variable names, never values", () => {
  const result = readFilamentLeadConfig({ SUPABASE_SERVICE_ROLE_KEY: "secret-value", FILAMENT_GUIDE_SIGNING_SECRET: "short" });
  assert.deepEqual(result, { ok: false, missing: ["SUPABASE_URL", "FILAMENT_GUIDE_SIGNING_SECRET"] });
  assert.equal(readFilamentLeadConfig({ ...env, SUPABASE_URL: "http://insecure.example" }).ok, false);
  const ok = readFilamentLeadConfig(env);
  assert.ok(ok.ok);
  assert.deepEqual(ok.config.notify, { enabled: false, to: "contact@stlouiscreations.com" });
  assert.equal(readSigningSecret({}), undefined);
});

test("lead route stores the lead and returns a signed download path", async () => {
  const h = harness();
  const response = await h.post(leadRequest({ ...lead, website: "", source: "linkedin" }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const body = (await response.json()) as { ok: boolean; downloadUrl: string };
  assert.equal(body.ok, true);
  assert.equal(verifySignedDownload(SECRET, new URL(body.downloadUrl, ORIGIN).searchParams, NOW.getTime()), "valid");
  assert.deepEqual(h.inserted, [
    { name: lead.name, email: lead.email, company: lead.company, need: lead.need, source: "linkedin", user_agent: "node-test" },
  ]);
  assert.deepEqual(h.mailed, [], "notification is off unless LEAD_NOTIFY_ENABLED=true");
});

test("lead route defaults source and stores a missing company as null", async () => {
  const h = harness();
  const { company: _company, ...withoutCompany } = lead;
  assert.equal((await h.post(leadRequest(withoutCompany))).status, 200);
  assert.equal(h.inserted[0].company, null);
  assert.equal(h.inserted[0].source, "filament-guide-page");
});

test("lead route notifies John, never the lead, when the flag is on", async () => {
  const h = harness({ env: { ...env, LEAD_NOTIFY_ENABLED: "true", LEAD_NOTIFY_TO: "john@example.com" } });
  assert.equal((await h.post(leadRequest(lead))).status, 200);
  assert.equal(h.mailed.length, 1);
  assert.equal(h.mailed[0].to, "john@example.com");
  assert.equal(h.mailed[0].replyTo, lead.email);
  assert.ok(!JSON.stringify(h.mailed[0].to).includes(lead.email));
});

test("a failed notification still returns the download and logs no lead data", async () => {
  const h = harness({ env: { ...env, LEAD_NOTIFY_ENABLED: "true" }, mailError: Object.assign(new Error(lead.email), { code: "graph_send" }) });
  assert.equal((await h.post(leadRequest(lead))).status, 200);
  assert.deepEqual(h.failures, [{ stage: "notify", code: "graph_send" }]);
});

test("lead route rejects honeypot, cross-origin, bad JSON, invalid fields, and oversized bodies", async () => {
  const h = harness();
  assert.equal((await h.post(leadRequest({ ...lead, website: "spam" }))).status, 403);
  assert.equal((await h.post(leadRequest(lead, { origin: "https://evil.example" }))).status, 403);
  assert.equal((await h.post(leadRequest(lead, { origin: "" }))).status, 403);
  assert.equal((await h.post(leadRequest("{nope"))).status, 400);
  assert.equal((await h.post(leadRequest({ ...lead, email: "nope" }))).status, 400);
  assert.equal((await h.post(leadRequest(lead, { "content-type": "text/plain" }))).status, 400);
  assert.equal((await h.post(leadRequest({ ...lead, need: "x".repeat(9000) }))).status, 413);
  assert.deepEqual(h.inserted, []);
  assert.equal((await h.post(leadRequest(lead))).status, 200, "control: the same lead passes");
});

test("lead route rate limits the sixth submission from one IP within an hour", async () => {
  const h = harness();
  for (let i = 0; i < 5; i += 1) assert.equal((await h.post(leadRequest(lead))).status, 200);
  const limited = await h.post(leadRequest(lead));
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "3600");
  assert.equal(h.inserted.length, 5);
  assert.equal((await h.post(leadRequest(lead, { "x-real-ip": "198.51.100.9" }))).status, 200, "another IP is not limited");
});

test("lead route fails safely with 503 when Supabase env is missing", async () => {
  const h = harness({ env: {} });
  const response = await h.post(leadRequest(lead));
  assert.equal(response.status, 503);
  const text = await response.text();
  assert.match(text, /temporarily unavailable/);
  assert.ok(!text.includes(lead.email));
  assert.deepEqual(h.failures, [
    { stage: "configuration", code: "SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,FILAMENT_GUIDE_SIGNING_SECRET" },
  ]);
});

test("lead route returns 503 without lead data when the insert fails", async () => {
  const h = harness({ insertError: Object.assign(new Error(`duplicate ${lead.email}`), { code: "23505" }) });
  const response = await h.post(leadRequest(lead));
  assert.equal(response.status, 503);
  assert.ok(!(await response.text()).includes(lead.email));
  assert.deepEqual(h.failures, [{ stage: "insert", code: "23505" }]);
});

test("download route serves the PDF only for a valid, unexpired signature", async () => {
  const pdf = Buffer.from("%PDF-1.7 test");
  const get = createDownloadGetHandler({ signingSecret: () => SECRET, loadPdf: async () => pdf, now: () => NOW });
  const path = createSignedDownloadPath(SECRET, NOW.getTime());

  const ok = await get(new Request(new URL(path, ORIGIN)));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("content-type"), "application/pdf");
  assert.match(ok.headers.get("content-disposition") ?? "", new RegExp(GUIDE_DOWNLOAD_FILENAME));
  assert.match(ok.headers.get("cache-control") ?? "", /no-store/);
  assert.match(ok.headers.get("x-robots-tag") ?? "", /noindex/);
  assert.deepEqual(Buffer.from(await ok.arrayBuffer()), pdf);

  const later = createDownloadGetHandler({
    signingSecret: () => SECRET,
    loadPdf: async () => pdf,
    now: () => new Date(NOW.getTime() + (DOWNLOAD_TTL_SECONDS + 1) * 1000),
  });
  assert.equal((await later(new Request(new URL(path, ORIGIN)))).status, 410);
  assert.equal((await get(new Request(`${ORIGIN}${DOWNLOAD_PATH}`))).status, 403);
  const unsigned = createDownloadGetHandler({ signingSecret: () => undefined, loadPdf: async () => pdf, now: () => NOW });
  assert.equal((await unsigned(new Request(new URL(path, ORIGIN)))).status, 503);
});

test("browser submit helper accepts only same-site download paths and never throws", async () => {
  const reply = (status: number, body: unknown) => async () =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const good = `${DOWNLOAD_PATH}?exp=1&sig=abc`;
  assert.deepEqual(await submitFilamentLead(lead, reply(200, { ok: true, downloadUrl: good })), { ok: true, downloadUrl: good });
  assert.equal((await submitFilamentLead(lead, reply(200, { ok: true, downloadUrl: "https://evil.example/x.pdf" }))).ok, false);
  const limited = await submitFilamentLead(lead, reply(429, { error: "Too many requests. Please try again later." }));
  assert.deepEqual(limited, { ok: false, message: "Too many requests. Please try again later." });
  const offline = await submitFilamentLead(lead, async () => {
    throw new TypeError("network down");
  });
  assert.equal(offline.ok, false);
});

test("supabase migrations lock the rate-limit identity sequence like its tables", () => {
  const dir = join(process.cwd(), "supabase/migrations");
  const files = readdirSync(dir).filter((name) => name.endsWith(".sql")).sort();
  const base = files.indexOf("20261231000000_filament_guide_leads.sql");
  const followUp = files.find((name) => name.includes("rate_limit_sequence_revoke"));
  assert.ok(base >= 0 && followUp, "both migrations exist");
  assert.ok(files.indexOf(followUp) > base, "the revoke runs after the table is created");

  const sql = readFileSync(join(dir, followUp), "utf8");
  assert.match(sql, /pg_get_serial_sequence\('public\.filament_guide_rate_limit_events', 'id'\)/);
  assert.match(sql, /revoke all on sequence %s from anon, authenticated/);
  assert.doesNotMatch(sql, /\bgrant\b/i, "control: the follow-up grants nothing");

  const tables = readFileSync(join(dir, files[base]), "utf8");
  assert.match(tables, /revoke all on table public\.filament_guide_rate_limit_events from anon, authenticated/);
});
