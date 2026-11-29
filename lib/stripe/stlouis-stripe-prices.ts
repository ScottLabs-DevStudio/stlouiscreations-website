/**
 * St. Louis Creations Stripe Price IDs (live mode). Lookup keys follow `stlc_<sku>`.
 * Checkout resolves prices by `priceId` only — no runtime Stripe price API calls.
 */
export type StLouisStripePriceRef = {
  priceId: string;
  lookupKey: string;
  sku: string;
};

export const ST_LOUIS_STRIPE_PRICES_BY_SLUG: Record<string, StLouisStripePriceRef> = {
  "stllc-slt075": {
    sku: "STLLC-SLT075",
    lookupKey: "stlc_STLLC-SLT075",
    priceId: "price_1Ugnm6HGKT8CyW9R8aghZMLH",
  },
  "stllc-slt076": {
    sku: "STLLC-SLT076",
    lookupKey: "stlc_STLLC-SLT076",
    priceId: "price_1UgnmSHGKT8CyW9RnzHZQX4n",
  },
  "stllc-slt081": {
    sku: "STLLC-SLT081",
    lookupKey: "stlc_STLLC-SLT081",
    priceId: "price_1UgnmTHGKT8CyW9RcEzka4LA",
  },
  "stllc-slt078": {
    sku: "STLLC-SLT078",
    lookupKey: "stlc_STLLC-SLT078",
    priceId: "price_1UgnmUHGKT8CyW9RAgw1b6IU",
  },
  "stllc-slt001": {
    sku: "STLLC-SLT001",
    lookupKey: "stlc_STLLC-SLT001",
    priceId: "price_1UgnmVHGKT8CyW9R6enNitpZ",
  },
  "stllc-slt077": {
    sku: "STLLC-SLT077",
    lookupKey: "stlc_STLLC-SLT077",
    priceId: "price_1UgnmWHGKT8CyW9RCTVJJsI5",
  },
  "slate-coaster-serving-board-set": {
    sku: "slate-coaster-serving-board-set",
    lookupKey: "stlc_slate-coaster-serving-board-set",
    priceId: "price_1UgnmXHGKT8CyW9RWZNCXXMO",
  },
  "stllc-slt061": {
    sku: "STLLC-SLT061",
    lookupKey: "stlc_STLLC-SLT061",
    priceId: "price_1UgnmYHGKT8CyW9Rxj1Gy1H7",
  },
  "stllc-slt071": {
    sku: "STLLC-SLT071",
    lookupKey: "stlc_STLLC-SLT071",
    priceId: "price_1UgnmZHGKT8CyW9RVVq4cMDk",
  },
  "stllc-slt030": {
    sku: "STLLC-SLT030",
    lookupKey: "stlc_STLLC-SLT030",
    priceId: "price_1UgnmaHGKT8CyW9R26igdh7e",
  },
  "stllc-slt042": {
    sku: "STLLC-SLT042",
    lookupKey: "stlc_STLLC-SLT042",
    priceId: "price_1UgnmbHGKT8CyW9RaGIBbGzO",
  },
  "stllc-slt078r": {
    sku: "STLLC-SLT078R",
    lookupKey: "stlc_STLLC-SLT078R",
    priceId: "price_1UgnmcHGKT8CyW9Rtg7yQ4oS",
  },
  "stllc-slt080": {
    sku: "STLLC-SLT080",
    lookupKey: "stlc_STLLC-SLT080",
    priceId: "price_1UgnmdHGKT8CyW9RqIlIgQhP",
  },
  "stllc-slt079": {
    sku: "STLLC-SLT079",
    lookupKey: "stlc_STLLC-SLT079",
    priceId: "price_1UgnmfHGKT8CyW9RKqk3pmbL",
  },
  "stllc-slt051": {
    sku: "STLLC-SLT051",
    lookupKey: "stlc_STLLC-SLT051",
    priceId: "price_1UgnmgHGKT8CyW9RPGg6N2mr",
  },
  "slate-coaster-square-round": {
    sku: "slate-coaster-square-round",
    lookupKey: "stlc_slate-coaster-square-round",
    priceId: "price_1UgnmhHGKT8CyW9RI5sc2qy4",
  },
};

export const ST_LOUIS_LIVE_PRICE_ID_PATTERN = /^price_1Ugnm.*HGKT8CyW9R/;

export function applyStLouisStripePrices<T extends { slug: string; stripePriceId: string }>(
  product: T,
): T & { stripeLookupKey?: string } {
  const stripe = ST_LOUIS_STRIPE_PRICES_BY_SLUG[product.slug];
  if (!stripe) {
    return product;
  }

  return {
    ...product,
    stripePriceId: stripe.priceId,
    stripeLookupKey: stripe.lookupKey,
  };
}