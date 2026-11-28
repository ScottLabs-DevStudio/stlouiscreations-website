/**
 * Central holiday push configuration (prices and dates unconfirmed — verify before launch).
 * Stripe Price IDs for holiday SKUs belong on `lib/holiday-products.ts` entries (or live
 * `lib/products.ts` slugs) only — pending replacement with St. Louis Creations account prices.
 */

export const HOLIDAY_CAMPAIGN = {
  label: "Holiday 2026",
  start: "2026-11-30",
  end: "2026-12-13",
} as const;

export const HOLIDAY_CUTOFFS = {
  shippedOrders: {
    id: "shipped-orders",
    label: "Shipped orders",
    date: "2026-12-11",
    time: "14:00",
    utcOffset: "-06:00",
    pickupOrShipNote: "Orders placed by this cutoff ship in time for Christmas delivery (continental US).",
  },
  localPickup: {
    id: "local-pickup",
    label: "Local pickup",
    date: "2026-12-22",
    time: "23:59",
    utcOffset: "-06:00",
    pickupOrShipNote: "Last day for in-studio pickup before the holiday.",
  },
  fundraiserCorporate: {
    id: "fundraiser-corporate",
    label: "Fundraiser & corporate programs",
    date: "2026-12-04",
    time: "14:00",
    utcOffset: "-06:00",
    pickupOrShipNote: "Deadline to start fundraiser or corporate bundle production.",
  },
  fundraiserPickup: {
    id: "fundraiser-pickup",
    label: "Fundraiser pickup",
    date: "2026-12-18",
    time: "23:59",
    utcOffset: "-06:00",
    pickupOrShipNote: "Target date for fundraiser order pickup.",
  },
} as const;

export type HolidayCutoffKey = keyof typeof HOLIDAY_CUTOFFS;

export const HOLIDAY_FUNDRAISER_TIERS = [
  { minQty: 25, maxQty: 49, unitPriceCents: 900, label: "25–49 ornaments" },
  { minQty: 50, maxQty: 99, unitPriceCents: 800, label: "50–99 ornaments" },
  { minQty: 100, maxQty: null, unitPriceCents: 700, label: "100+ ornaments" },
] as const;

export const HOLIDAY_FUNDRAISER_RULES = {
  minimumQty: 25,
  productName: "Personalized wood ornament (wholesale)",
  proofRequired: true,
  contactProduct: "holiday-fundraiser-wood-ornaments",
} as const;

export const HOLIDAY_CORPORATE_TIERS = [
  {
    minQty: 10,
    maxQty: 24,
    bundlePriceCents: 4500,
    label: "10–24 bundles",
  },
  {
    minQty: 25,
    maxQty: 49,
    bundlePriceCents: 4000,
    label: "25–49 bundles",
  },
  { minQty: 50, maxQty: null, bundlePriceCents: 3600, label: "50+ bundles" },
] as const;

export const HOLIDAY_CORPORATE_RULES = {
  productName: "Engraved Polar Camel tumbler + 4 logo slate coasters",
  proofRequired: true,
  contactProduct: "holiday-corporate-gift-bundle",
} as const;

export const HOLIDAY_COPY = {
  heroLead:
    "TODO: Final hero copy for the Nov 30–Dec 13 holiday push.",
  heroSub:
    "TODO: Confirm shipping windows, pickup messaging, and featured gift hierarchy.",
  fundraiserIntro:
    "TODO: Fundraiser wood ornament program details and artwork guidelines.",
  corporateIntro:
    "TODO: Corporate bundle story, logo requirements, and fulfillment timeline.",
  disabledProductNote:
    "Coming soon — pricing is listed for planning; checkout opens after SKUs are confirmed.",
  cutoffClosed:
    "This ordering window has passed. Contact us for rush or pickup options.",
} as const;