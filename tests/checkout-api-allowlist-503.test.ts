import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { setCheckoutAllowlistTestDeps } from "@/lib/checkout/allowlist";

const originalDatabaseUrl = process.env.DATABASE_URL;

test("POST /api/checkout returns 503 when the database allowlist query fails", async () => {
  process.env.DATABASE_URL = "postgres://mock/local";
  setCheckoutAllowlistTestDeps({
    fetchDatabasePriceIds: async () => {
      throw new Error("connection refused");
    },
  });

  try {
    const { POST } = await import("@/app/api/checkout/route");
    const response = await POST(
      new NextRequest("http://localhost/api/checkout", {
        method: "POST",
        body: JSON.stringify({
          items: [{ stripePriceId: "price_live_example", quantity: 1 }],
        }),
        headers: { "content-type": "application/json" },
      }),
    );

    assert.equal(response.status, 503);
    const body = (await response.json()) as { error?: string };
    assert.match(body.error ?? "", /temporarily unavailable/i);
  } finally {
    setCheckoutAllowlistTestDeps(undefined);
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  }
});