import { getSql } from "@/lib/db";

type SqlClient = ReturnType<typeof getSql>;

/** Pending claims older than this may be reclaimed by a retrying webhook delivery. */
export const PENDING_CLAIM_TTL_MINUTES = 10;

export type SessionClaimResult =
  | { action: "process" }
  | { action: "already_done" }
  | { action: "in_progress" };

export type IdempotencyStoreFailure =
  | "missing_database_url"
  | "schema_unavailable"
  | "query_failed";

export class IdempotencyStoreError extends Error {
  constructor(public readonly reason: IdempotencyStoreFailure) {
    super(`stripe_webhook_idempotency_unavailable:${reason}`);
    this.name = "IdempotencyStoreError";
  }
}

function resolveSql(sql?: SqlClient): SqlClient {
  if (sql) {
    return sql;
  }

  if (!process.env.DATABASE_URL?.trim()) {
    throw new IdempotencyStoreError("missing_database_url");
  }

  return getSql();
}

function isSchemaUnavailableError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const message =
    "message" in error && typeof error.message === "string"
      ? error.message.toLowerCase()
      : "";

  return (
    message.includes("processed_stripe_events") &&
    (message.includes("does not exist") || message.includes("relation"))
  );
}

type ClaimRow = { stripe_session_id: string; status: string };

async function tryAcquireCheckoutSessionClaim(
  client: SqlClient,
  sessionId: string,
): Promise<ClaimRow[]> {
  return (await client`
    insert into processed_stripe_events (stripe_session_id, status, updated_at)
    values (${sessionId}, 'pending', now())
    on conflict (stripe_session_id) do update
    set updated_at = now()
    where processed_stripe_events.status = 'pending'
      and processed_stripe_events.updated_at < now() - (${PENDING_CLAIM_TTL_MINUTES} * interval '1 minute')
    returning stripe_session_id, status
  `) as ClaimRow[];
}

async function readCheckoutSessionClaimStatus(
  client: SqlClient,
  sessionId: string,
): Promise<string | null> {
  const existing = (await client`
    select status
    from processed_stripe_events
    where stripe_session_id = ${sessionId}
    limit 1
  `) as { status: string }[];

  return existing[0]?.status ?? null;
}

function classifyUnacquiredClaim(status: string | null): SessionClaimResult {
  if (status === "done") {
    return { action: "already_done" };
  }
  if (status === "pending") {
    return { action: "in_progress" };
  }
  return { action: "in_progress" };
}

/**
 * Inserts or reclaims a pending claim atomically before order processing.
 */
export async function claimCheckoutSessionForProcessing(
  sessionId: string,
  sql?: SqlClient,
): Promise<SessionClaimResult> {
  const client = resolveSql(sql);

  try {
    const acquired = await tryAcquireCheckoutSessionClaim(client, sessionId);
    if (acquired.length > 0) {
      return { action: "process" };
    }

    let status = await readCheckoutSessionClaimStatus(client, sessionId);
    if (status === null) {
      const retry = await tryAcquireCheckoutSessionClaim(client, sessionId);
      if (retry.length > 0) {
        return { action: "process" };
      }
      status = await readCheckoutSessionClaimStatus(client, sessionId);
    }

    return classifyUnacquiredClaim(status);
  } catch (error) {
    if (isSchemaUnavailableError(error)) {
      throw new IdempotencyStoreError("schema_unavailable");
    }
    throw new IdempotencyStoreError("query_failed");
  }
}

/** Marks a pending session claim complete after notification delivery succeeds. */
export async function completeCheckoutSessionProcessing(
  sessionId: string,
  sql?: SqlClient,
): Promise<void> {
  const client = resolveSql(sql);

  try {
    await client`
      update processed_stripe_events
      set
        status = 'done',
        processed_at = now(),
        updated_at = now()
      where stripe_session_id = ${sessionId}
        and status = 'pending'
    `;
  } catch (error) {
    if (isSchemaUnavailableError(error)) {
      throw new IdempotencyStoreError("schema_unavailable");
    }
    throw new IdempotencyStoreError("query_failed");
  }
}

/** Releases a pending claim so Stripe may retry notification delivery. */
export async function releaseCheckoutSessionClaim(
  sessionId: string,
  sql?: SqlClient,
): Promise<void> {
  const client = resolveSql(sql);

  try {
    await client`
      delete from processed_stripe_events
      where stripe_session_id = ${sessionId}
        and status = 'pending'
    `;
  } catch (error) {
    if (isSchemaUnavailableError(error)) {
      throw new IdempotencyStoreError("schema_unavailable");
    }
    throw new IdempotencyStoreError("query_failed");
  }
}