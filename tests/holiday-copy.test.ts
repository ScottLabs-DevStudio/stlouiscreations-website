import assert from "node:assert/strict";
import test from "node:test";
import {
  collectHolidayCustomerCopy,
  HOLIDAY_EM_DASH,
} from "@/lib/holiday-rendered-copy";

test("rendered holiday customer copy has no TODO placeholders or em dashes", () => {
  const emDash = HOLIDAY_EM_DASH;
  const strings = collectHolidayCustomerCopy();

  assert.ok(strings.length > 0);

  for (const text of strings) {
    assert.ok(
      !text.includes("TODO"),
      `holiday copy must not include TODO: ${text.slice(0, 80)}`,
    );
    assert.ok(
      !text.includes(emDash),
      `holiday copy must not include an em dash: ${text.slice(0, 80)}`,
    );
  }
});