import assert from "node:assert/strict";
import test from "node:test";
import { getGaMeasurementId } from "@/lib/google-analytics";

const id = "G-ABC123XYZ9";

test("loads GA4 for production builds with a valid measurement ID", () => {
  assert.equal(getGaMeasurementId({ NODE_ENV: "production", NEXT_PUBLIC_GA_MEASUREMENT_ID: id }), id);
  assert.equal(
    getGaMeasurementId({
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      NEXT_PUBLIC_GA_MEASUREMENT_ID: ` ${id} `,
    }),
    id,
  );
});

test("never loads GA4 outside production", () => {
  for (const NODE_ENV of ["development", "test", undefined]) {
    assert.equal(getGaMeasurementId({ NODE_ENV, NEXT_PUBLIC_GA_MEASUREMENT_ID: id }), null);
  }
  for (const VERCEL_ENV of ["preview", "development"]) {
    assert.equal(
      getGaMeasurementId({ NODE_ENV: "production", VERCEL_ENV, NEXT_PUBLIC_GA_MEASUREMENT_ID: id }),
      null,
    );
  }
});

test("never loads GA4 without a well-formed measurement ID", () => {
  for (const value of [undefined, "", "  ", "UA-12345-1", "G-", "g-abc123", "G-ABC');alert(1)//"]) {
    assert.equal(
      getGaMeasurementId({ NODE_ENV: "production", NEXT_PUBLIC_GA_MEASUREMENT_ID: value }),
      null,
      `accepted ${String(value)}`,
    );
  }
});
