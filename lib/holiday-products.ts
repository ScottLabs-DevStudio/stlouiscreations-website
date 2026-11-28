import { getProductBySlug, type Product } from "@/lib/products";

export type HolidayPurchaseMode = "cart" | "quote" | "preview";

export type HolidayCatalogEntry = {
  id: string;
  name: string;
  priceCents: number;
  enabled: boolean;
  purchaseMode: HolidayPurchaseMode;
  /** Live shop slug when the product already exists in the catalog. */
  liveShopSlug?: string;
  stripePriceId?: string;
  contactProduct?: string;
  summary: string;
  isNewSku: boolean;
};

export const HOLIDAY_CATALOG: HolidayCatalogEntry[] = [
  {
    id: "holiday-wood-ornament",
    name: "Personalized wood ornament",
    priceCents: 1600,
    enabled: false,
    purchaseMode: "preview",
    isNewSku: true,
    summary: "Laser-engraved wood holiday ornament (new SKU — proof required).",
  },
  {
    id: "holiday-cutting-board",
    name: "13¼″ × 7″ Acacia / slate cutting board",
    priceCents: 3496,
    enabled: true,
    purchaseMode: "cart",
    liveShopSlug: "stllc-slt075",
    isNewSku: false,
    summary: "Live personalized cutting board (stllc-slt075).",
  },
  {
    id: "holiday-coaster-set-4",
    name: "Slate coaster set (4)",
    priceCents: 1996,
    enabled: false,
    purchaseMode: "preview",
    liveShopSlug: "stllc-slt001",
    isNewSku: true,
    summary: "Bundle of four personalized slate coasters (stllc-slt001 base).",
  },
  {
    id: "holiday-3d-name-ornament",
    name: "3D-printed name ornament",
    priceCents: 1400,
    enabled: false,
    purchaseMode: "preview",
    isNewSku: true,
    summary: "Custom 3D-printed name ornament (new SKU).",
  },
  {
    id: "holiday-polar-tumbler-20oz",
    name: 'Engraved 20 oz Polar Camel tumbler',
    priceCents: 2975,
    enabled: true,
    purchaseMode: "quote",
    liveShopSlug:
      "polar-camel-ltm7201-stainless-steel-20oz-ringneck-tumbler-standard-lid",
    contactProduct: "holiday-polar-camel-20oz",
    isNewSku: false,
    summary: "Live drinkware line — engraved tumbler via quote (no flat checkout price).",
  },
  {
    id: "holiday-stl-tabletop",
    name: "3D St. Louis holiday tabletop piece",
    priceCents: 2900,
    enabled: false,
    purchaseMode: "preview",
    isNewSku: true,
    summary: "Original skyline-inspired tabletop decor (no licensed landmarks).",
  },
];

export function getHolidayCartProduct(entry: HolidayCatalogEntry): Product | null {
  if (!entry.enabled || entry.purchaseMode !== "cart") {
    return null;
  }

  if (entry.liveShopSlug) {
    const live = getProductBySlug(entry.liveShopSlug);
    if (live) {
      return live;
    }
  }

  if (!entry.stripePriceId) {
    return null;
  }

  return {
    slug: entry.id,
    name: entry.name,
    price: entry.priceCents,
    stripePriceId: entry.stripePriceId,
    images: [],
    description: entry.summary,
    details: [],
    category: "fundraiser",
    purchaseMode: "cart",
  };
}

export function holidayEntryShowsAddToCart(entry: HolidayCatalogEntry): boolean {
  return getHolidayCartProduct(entry) !== null;
}

export function resolveHolidayShopHref(entry: HolidayCatalogEntry): string | null {
  if (entry.liveShopSlug) {
    return `/shop/${entry.liveShopSlug}`;
  }
  return null;
}

export function resolveHolidayContactHref(entry: HolidayCatalogEntry): string {
  const product = entry.contactProduct ?? entry.id;
  return `/contact?product=${encodeURIComponent(product)}`;
}