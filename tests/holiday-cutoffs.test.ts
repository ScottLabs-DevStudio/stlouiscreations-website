import assert from "node:assert/strict";
import test from "node:test";
import {
  getHolidayCutoffStates,
  HOLIDAY_PAGE_REVALIDATE_SECONDS,
  isCutoffClosed,
  isHolidayCampaignActive,
} from "@/lib/holiday-cutoffs";

test("cutoff states flip closed after the configured instant", () => {
  const beforeShip = new Date("2026-12-11T19:59:00.000Z");
  const afterShip = new Date("2026-12-11T20:01:00.000Z");

  assert.equal(isCutoffClosed("shippedOrders", beforeShip), false);
  assert.equal(isCutoffClosed("shippedOrders", afterShip), true);

  const states = getHolidayCutoffStates(afterShip);
  const shipped = states.find((entry) => entry.key === "shippedOrders");
  assert.ok(shipped?.closed);
});

test("holiday page revalidates hourly so cutoff state can refresh", () => {
  assert.equal(HOLIDAY_PAGE_REVALIDATE_SECONDS, 3600);
});

test("campaign active only inside the holiday window", () => {
  assert.equal(isHolidayCampaignActive(new Date("2026-11-29T12:00:00.000Z")), false);
  assert.equal(isHolidayCampaignActive(new Date("2026-12-01T12:00:00.000Z")), true);
  assert.equal(isHolidayCampaignActive(new Date("2026-12-14T12:00:00.000Z")), false);
});