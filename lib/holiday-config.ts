/** Central holiday push configuration (prices and dates unconfirmed, verify before launch). */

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
    pickupOrShipNote:
      "Orders placed by this cutoff ship in time for Christmas delivery (continental US).",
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
    pickupOrShipNote:
      "Deadline to start fundraiser or corporate bundle production.",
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

export function formatHolidayCutoffLine(key: HolidayCutoffKey): string {
  const cutoff = HOLIDAY_CUTOFFS[key];
  return `${cutoff.label}: ${cutoff.date} by ${cutoff.time} CT. ${cutoff.pickupOrShipNote}`;
}

export const HOLIDAY_FUNDRAISER_TIERS = [
  { minQty: 25, maxQty: 49, unitPriceCents: 900, label: "25–49 ornaments" },
  { minQty: 50, maxQty: 99, unitPriceCents: 800, label: "50–99 ornaments" },
  { minQty: 100, maxQty: null, unitPriceCents: 700, label: "100+ ornaments" },
] as const;

export const HOLIDAY_FUNDRAISER_RULES = {
  minimumQty: 25,
  productName: "Fundraisers for schools, churches, and teams",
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
  productName: "Corporate gifts",
  proofRequired: true,
  contactProduct: "holiday-corporate-gift-bundle",
} as const;

export const HOLIDAY_PAGE_HERO = {
  label: "Holiday Push",
  heading: "Holiday gifts from our Eureka studio",
  visualLabel: "Nov 30 – Dec 13",
  visualCaption:
    "Need it shipped? Order by Dec 11 at 2 PM CT. Local pickup runs through Dec 22.",
} as const;

export const HOLIDAY_COPY = {
  heroLead:
    "We're a veteran-owned studio in Eureka, in the St. Louis area.",
  heroSub:
    "We do laser engraving and 3D printing, and this page has what we're making for the holidays.",
  orderingBanner:
    "Need it shipped? Order by Dec 11 at 2 PM CT. Local pickup runs through Dec 22.",
  fundraiserIntro:
    "If your school, church, or team wants a holiday fundraiser, we can wholesale our personalized wood ornaments. You get one design, and the names can change from ornament to ornament. We will send a proof before we make the full order. If your group resells each ornament at $16, you keep $7 to $9 per ornament. Please order by Dec 4, 2 PM CT. Pickup is Dec 18, so groups can hand out orders before the holiday.",
  corporateIntro:
    "For a company order, we can make a bundle: a Polar Camel 20 oz engraved tumbler and four 4″ × 4″ slate coasters, with your logo on both. A logo proof is required before we run the full order. For a shipped order, please order by Dec 4, 2 PM CT. Local pickup runs through Dec 22.",
  disabledProductNote: "Coming soon.",
  cutoffClosed:
    "This ordering window has passed. Contact us for rush or pickup options.",
} as const;