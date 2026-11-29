import { getSql } from "@/lib/db";

type SqlClient = ReturnType<typeof getSql>;

interface StripePriceRow {
  stripe_price_id: string;
}

/**
 * Active cart-checkout Stripe price IDs from `product_catalog` (same filters as shop listing).
 */
export async function fetchActiveCartStripePriceIdsFromDatabase(
  sql?: SqlClient,
): Promise<ReadonlySet<string>> {
  const client = sql ?? getSql();
  const rows = (await client.query(
    `select stripe_price_id
     from product_catalog
     where status = 'active'
       and quote_required = false
       and stripe_price_id is not null
       and btrim(stripe_price_id) <> ''
       and lower(btrim(stripe_price_id)) not in ('quote', 'free')`,
    [],
  )) as StripePriceRow[];

  return new Set(rows.map((row) => row.stripe_price_id.trim()));
}