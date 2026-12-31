import type { FilamentGuide } from "@/lib/filament-guide/guide-content";

/**
 * One visual system for the guide PDF and /filament-guide: licensed photos
 * (shown uncropped, object-fit contain, on a #F8FAFC panel) and designed
 * material cards for materials with no licensed photo. Cards are drawn in
 * code: an Option A swatch, the material name, and property icons whose
 * values are the guide's own comparison-table text.
 */

export type PropertyKey = "strength" | "flex" | "heat" | "outdoor";

/** Comparison-table column each property reads from. */
export const PROPERTY_COLUMNS: Record<PropertyKey, string> = {
  strength: "Strength",
  flex: "Flexibility",
  heat: "Heat resistance",
  outdoor: "Outdoor/UV",
};

/** 24x24 stroke icons shared by the web and PDF renderers. */
export const PROPERTY_ICONS: Record<PropertyKey, string> = {
  strength: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z",
  flex: "M3 9c2.5-3 5.5-3 8 0s5.5 3 8 0M3 16c2.5-3 5.5-3 8 0s5.5 3 8 0",
  heat: "M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1.5 1 2 2.5 2 4 1-1.5 1.5-4 1-8z",
  outdoor:
    "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
};

/** Option A palette. */
export const PALETTE = {
  primary: "#2563EB",
  primaryHover: "#1D4ED8",
  gold: "#F59E0B",
  goldPill: "#FEF3C7",
  goldInk: "#92400E",
  tint: "#EFF6FF",
  surface: "#F8FAFC",
  text: "#0F172A",
  muted: "#475569",
  border: "#E2E8F0",
  success: "#047857",
} as const;

export type PhotoTile = { kind: "photo"; key: string; name: string; file: string };
export type CardTile = {
  kind: "card";
  key: string;
  name: string;
  /** Comparison-table row (first cell) the property values come from. */
  tableRow: string;
  swatch: string;
  ring: string;
  properties: PropertyKey[];
};
export type MaterialTile = PhotoTile | CardTile;

const photo = (key: string, name: string): PhotoTile => ({ kind: "photo", key, name, file: `${key}.jpg` });
const card = (key: string, name: string, tableRow: string, swatch: string, ring: string, properties: PropertyKey[]): CardTile => ({
  kind: "card",
  key,
  name,
  tableRow,
  swatch,
  ring,
  properties,
});

export const MATERIAL_TILES: readonly MaterialTile[] = [
  photo("pla", "PLA"),
  photo("silk-pla", "Silk PLA"),
  card("matte-pla", "Matte PLA", "PLA", PALETTE.muted, PALETTE.text, ["strength", "flex", "heat"]),
  photo("petg", "PETG"),
  card("tpu", "TPU", "TPU", PALETTE.success, PALETTE.text, ["flex", "strength", "outdoor"]),
  photo("abs", "ABS"),
  card("asa", "ASA", "ASA", PALETTE.gold, PALETTE.goldInk, ["outdoor", "heat", "strength"]),
  card("nylon-pa", "Nylon (PA)", "Nylon (PA)", PALETTE.goldInk, PALETTE.text, ["strength", "flex", "heat"]),
  card("pc", "PC", "PC", PALETTE.primary, PALETTE.primaryHover, ["strength", "heat", "outdoor"]),
  card("pla-plus", "PLA+/Tough PLA", "PLA+/Tough PLA", PALETTE.primaryHover, PALETTE.text, ["strength", "flex", "heat"]),
  card("carbon-fiber", "PETG-CF and PA-CF", "PETG-CF and PA-CF", PALETTE.text, PALETTE.muted, ["strength", "flex", "heat"]),
  card("pva-hips", "PVA and HIPS", "PVA and HIPS", PALETTE.goldPill, PALETTE.goldInk, ["strength", "heat"]),
];

const tile = (key: string) => {
  const found = MATERIAL_TILES.find((candidate) => candidate.key === key);
  if (!found) throw new Error(`Unknown material tile ${key}`);
  return found;
};

/** Tiles shown on each guide section page, keyed by section slug. */
export const SECTION_TILES: Record<string, readonly MaterialTile[]> = {
  pla: [tile("pla"), tile("silk-pla"), tile("matte-pla")],
  petg: [tile("petg")],
  tpu: [tile("tpu")],
  abs: [tile("abs")],
  asa: [tile("asa")],
  "nylon-pa": [tile("nylon-pa")],
  pc: [tile("pc")],
  "pla-plus-tough-pla": [tile("pla-plus")],
  "petg-cf-and-pa-cf-carbon-fiber": [tile("carbon-fiber")],
  "pva-and-hips-support-materials": [tile("pva-hips")],
};

/** Spool scenes: hero-1 on the PDF cover, hero-2 on the landing page. */
export const PDF_COVER_PHOTO = "hero-1.jpg";
export const LANDING_PHOTO = "hero-2.jpg";

const tilePhotos = MATERIAL_TILES.flatMap((candidate) => (candidate.kind === "photo" ? [candidate.file] : []));

/** Every image file each surface shows; its credits page must list exactly these. */
export const PDF_IMAGE_FILES: readonly string[] = [PDF_COVER_PHOTO, ...tilePhotos];
export const LANDING_IMAGE_FILES: readonly string[] = [LANDING_PHOTO, ...tilePhotos];

export type CardProperty = { key: PropertyKey; label: string; value: string };

/** A card's property values, copied verbatim from the guide's comparison table. */
export function cardProperties(cardTile: CardTile, comparison: FilamentGuide["comparison"]): CardProperty[] {
  const row = comparison.rows.find((candidate) => candidate[0] === cardTile.tableRow);
  if (!row) throw new Error(`Comparison table has no row "${cardTile.tableRow}"`);
  return cardTile.properties.map((key) => {
    const label = PROPERTY_COLUMNS[key];
    const index = comparison.header.indexOf(label);
    if (index < 0) throw new Error(`Comparison table has no "${label}" column`);
    return { key, label, value: row[index] };
  });
}
