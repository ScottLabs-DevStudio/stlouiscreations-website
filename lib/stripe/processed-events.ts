import { getSql } from "@/lib/db";

type SqlClient = ReturnType<typeof getSql>;

/**
 * Records a checkout session as processed. Returns true when this call claimed
 * the session (first delivery); false when the session was already recorded.
 */
export async function claimProcessedCheckoutSession(
  sessionId: string,
  sql: SqlClient = getSql(),
): Promise<boolean> {
  const rows = (await sql`
    insert into processed_stripe_events (stripe_session_id)
    values (${sessionId})
    on conflict (stripe_session_id) do nothing
    returning stripe_session_id
  `) as { stripe_session_id: string }[];

  return rows.length > 0;
}