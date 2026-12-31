/**
 * Last real content change per page group, as `YYYY-MM-DD` (UTC). The sitemap
 * reads these for `lastmod`, so bump an entry only when that page's visible
 * content changes. Never derive them from the build clock.
 */
export const contentLastModified = {
  home: "2026-12-31",
  services: "2026-07-16",
  materials: "2026-06-03",
  materialDetail: "2026-06-03",
  catalogs: "2026-06-03",
  fundraisers: "2026-06-03",
  fundraiserWaterBottles: "2026-06-03",
  shop: "2026-07-05",
  productCatalog: "2026-11-28",
  about: "2026-06-03",
  contact: "2026-07-16",
  filamentGuide: "2026-12-31",
  topics: "2026-06-03",
  topicHubs: "2026-06-03",
  terms: "2026-12-21",
  privacyPolicy: "2026-12-21",
  refundPolicy: "2026-12-21",
  shipping: "2026-12-21",
} as const satisfies Record<string, string>;

export type ContentDateKey = keyof typeof contentLastModified;

/** Parses a `YYYY-MM-DD` content date as UTC midnight. Throws on a malformed date. */
export function contentDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Invalid content date: ${value}`);
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid content date: ${value}`);
  }

  return date;
}

export function lastModifiedFor(key: ContentDateKey): Date {
  return contentDate(contentLastModified[key]);
}
