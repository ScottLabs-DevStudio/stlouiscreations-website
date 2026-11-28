import {
  HOLIDAY_CAMPAIGN,
  HOLIDAY_CUTOFFS,
  type HolidayCutoffKey,
} from "@/lib/holiday-config";

/** ISR window so cutoff UI updates without a full redeploy. */
export const HOLIDAY_PAGE_REVALIDATE_SECONDS = 3600;

export type CutoffSnapshot = {
  key: HolidayCutoffKey;
  closed: boolean;
  closesAt: Date;
  label: string;
};

function parseCutoffInstant(
  date: string,
  time: string,
  utcOffset: string,
): Date {
  return new Date(`${date}T${time}:00${utcOffset}`);
}

/** Returns whether the campaign window is active for the provided clock. */
export function isHolidayCampaignActive(now: Date = new Date()): boolean {
  const start = parseCutoffInstant(
    HOLIDAY_CAMPAIGN.start,
    "00:00",
    "-06:00",
  );
  const end = parseCutoffInstant(HOLIDAY_CAMPAIGN.end, "23:59", "-06:00");
  return now >= start && now <= end;
}

/** Evaluates each configured cutoff against an injectable clock (for tests). */
export function getHolidayCutoffStates(
  now: Date = new Date(),
): CutoffSnapshot[] {
  return (Object.keys(HOLIDAY_CUTOFFS) as HolidayCutoffKey[]).map((key) => {
    const cutoff = HOLIDAY_CUTOFFS[key];
    const closesAt = parseCutoffInstant(
      cutoff.date,
      cutoff.time,
      cutoff.utcOffset,
    );

    return {
      key,
      label: cutoff.label,
      closesAt,
      closed: now > closesAt,
    };
  });
}

export function isCutoffClosed(
  key: HolidayCutoffKey,
  now: Date = new Date(),
): boolean {
  return getHolidayCutoffStates(now).find((entry) => entry.key === key)?.closed ?? false;
}