// Regenerates the gated Filament Guide PDF: `npm run guide:pdf`.
//
// Inputs:
//   content/filament-guide/copy/filament-guide.md  approved guide copy
//   content/filament-guide/images/*.jpg            licensed photos (see lib/filament-guide/material-visuals.ts)
//   content/filament-guide/images/SOURCES.md       credits; every photo used must have a row
// Output: private/filament-guide/st-louis-creations-filament-guide.pdf
//
// Photos are only resized and re-encoded (never cropped, filtered, or upscaled)
// because most are CC BY-SA.
import React from "react";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { renderToFile } from "@react-pdf/renderer";
import sharp from "sharp";
import { siteConfig } from "@/lib/constants";
import { GUIDE_QUOTE_URL, loadFilamentGuide } from "@/lib/filament-guide/guide-content";
import { pdfCredits } from "@/lib/filament-guide/credits";
import { CREDITS_NOTE, imageSourcesPath, loadImageSources } from "@/lib/filament-guide/image-sources";
import { PDF_COVER_PHOTO, PDF_IMAGE_FILES } from "@/lib/filament-guide/material-visuals";
import { GUIDE_PDF_PATH } from "@/lib/filament-guide/paths";
import { FilamentGuideDocument, type GuideImage } from "./template";

const root = process.cwd();
const FORBIDDEN = /\$\s?\d|\bpric(e|es|ing)\b|minimum order|\bMOQ\b|hubspot|\bMOPA\b|gateway arch|digital fabrication/i;

async function jpeg(path: string): Promise<GuideImage> {
  const data = await sharp(path)
    .rotate()
    .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return { data, format: "jpg" };
}

async function main() {
  const guide = loadFilamentGuide();
  const guideText = readFileSync(resolve(root, "content/filament-guide/copy/filament-guide.md"), "utf8");
  if (FORBIDDEN.test(guideText)) {
    throw new Error(`Guide copy contains a forbidden term: ${FORBIDDEN.exec(guideText)?.[0]}`);
  }

  const sources = loadImageSources();
  const credits = pdfCredits(sources);
  const photos: Record<string, GuideImage> = {};
  for (const file of PDF_IMAGE_FILES) {
    photos[file] = await jpeg(resolve(dirname(imageSourcesPath), file));
  }
  const cover = sources.get(PDF_COVER_PHOTO);
  if (!cover) throw new Error(`SOURCES.md has no credit for ${PDF_COVER_PHOTO}`);

  const logo: GuideImage = {
    data: await sharp(resolve(root, "public/brand/masters/concept-2-sc-cube-mark.png"))
      .resize({ height: 220 })
      .png()
      .toBuffer(),
    format: "png",
  };

  const output = resolve(root, GUIDE_PDF_PATH);
  mkdirSync(dirname(output), { recursive: true });
  await renderToFile(
    <FilamentGuideDocument
      guide={guide}
      quoteUrl={GUIDE_QUOTE_URL}
      siteUrl={siteConfig.url}
      brandName={siteConfig.name}
      descriptor={siteConfig.descriptor}
      logo={logo}
      photos={photos}
      coverPhoto={{ file: PDF_COVER_PHOTO, credit: `Cover photo: ${cover.attribution} Full credit on the last page.` }}
      credits={credits}
      creditsNote={CREDITS_NOTE}
    />,
    output,
  );

  console.log(`Wrote ${GUIDE_PDF_PATH} with ${PDF_IMAGE_FILES.length} credited photos`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
