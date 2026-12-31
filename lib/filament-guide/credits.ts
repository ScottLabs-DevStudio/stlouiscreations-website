import { creditsFor, type ImageSource } from "@/lib/filament-guide/image-sources";
import {
  LANDING_IMAGE_FILES,
  LANDING_PHOTO,
  MATERIAL_TILES,
  PDF_COVER_PHOTO,
  PDF_IMAGE_FILES,
} from "@/lib/filament-guide/material-visuals";

export type Credit = { file: string; title: string; lines: string[] };

const titles: Record<string, string> = {
  [PDF_COVER_PHOTO]: "Cover photo",
  [LANDING_PHOTO]: "Filament shelves photo",
  ...Object.fromEntries(MATERIAL_TILES.flatMap((tile) => (tile.kind === "photo" ? [[tile.file, `${tile.name} photo`]] : []))),
};

function titled(files: readonly string[], sources: Map<string, ImageSource>): Credit[] {
  return creditsFor(files, sources).map((credit) => ({ ...credit, title: titles[credit.file] ?? credit.file }));
}

export const pdfCredits = (sources: Map<string, ImageSource>) => titled(PDF_IMAGE_FILES, sources);
export const landingCredits = (sources: Map<string, ImageSource>) => titled(LANDING_IMAGE_FILES, sources);
