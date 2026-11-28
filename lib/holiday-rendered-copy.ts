import {
  formatHolidayCutoffLine,
  HOLIDAY_COPY,
  HOLIDAY_CORPORATE_RULES,
  HOLIDAY_CUTOFFS,
  HOLIDAY_FUNDRAISER_RULES,
  HOLIDAY_PAGE_HERO,
  type HolidayCutoffKey,
} from "@/lib/holiday-config";
import { HOLIDAY_CATALOG } from "@/lib/holiday-products";

/** Unicode em dash; tests compare against this, never a literal in test source. */
export const HOLIDAY_EM_DASH = "\u2014";

/** Every customer-facing holiday string wired from config and catalog. */
export function collectHolidayCustomerCopy(): string[] {
  const cutoffKeys = Object.keys(HOLIDAY_CUTOFFS) as HolidayCutoffKey[];

  return [
    HOLIDAY_PAGE_HERO.heading,
    HOLIDAY_PAGE_HERO.visualCaption,
    HOLIDAY_COPY.heroLead,
    HOLIDAY_COPY.heroSub,
    HOLIDAY_COPY.fundraiserIntro,
    HOLIDAY_COPY.corporateIntro,
    HOLIDAY_COPY.disabledProductNote,
    HOLIDAY_COPY.cutoffClosed,
    HOLIDAY_COPY.orderingBanner,
    HOLIDAY_FUNDRAISER_RULES.productName,
    HOLIDAY_CORPORATE_RULES.productName,
    ...cutoffKeys.map((key) => formatHolidayCutoffLine(key)),
    ...Object.values(HOLIDAY_CUTOFFS).flatMap((cutoff) => [
      cutoff.label,
      cutoff.pickupOrShipNote,
    ]),
    ...HOLIDAY_CATALOG.flatMap((entry) =>
      entry.summary.trim().length > 0 ? [entry.summary] : [],
    ),
  ];
}