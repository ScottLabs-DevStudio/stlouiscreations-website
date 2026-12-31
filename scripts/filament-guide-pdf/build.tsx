// Regenerates the gated Filament Guide PDF: `npm run guide:pdf`.
//
// Inputs (drop-in, no code changes):
//   content/filament-guide/copy/filament-guide.md  approved guide copy
//   content/filament-guide/images/<slug>.(jpg|png|webp|avif)  one photo per filament
//   content/filament-guide/images/SOURCES.md       credits; must name every image file
// Output: private/filament-guide/st-louis-creations-filament-guide.pdf
import React from "react";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { renderToFile } from "@react-pdf/renderer";
import sharp from "sharp";
import { siteConfig } from "@/lib/constants";
import {
  GUIDE_QUOTE_URL,
  guideImageDir,
  guideSourcesPath,
  imageForSection,
  listGuideImages,
  loadFilamentGuide,
  parseCredits,
  uncreditedImages,
} from "@/lib/filament-guide/guide-content";
import { GUIDE_PDF_PATH } from "@/lib/filament-guide/paths";
import { FilamentGuideDocument, type GuideImage } from "./template";

const root = process.cwd();
const FORBIDDEN = /\$\s?\d|\bpric(e|es|ing)\b|minimum order|\bMOQ\b|hubspot|\bMOPA\b|gateway arch|digital fabrication/i;

async function jpeg(path: string, width: number): Promise<GuideImage> {
  const data = await sharp(path).rotate().resize({ width, withoutEnlargement: true }).flatten({ background: "#FFFFFF" }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return { data, format: "jpg" };
}

async function main() {
  const guide = loadFilamentGuide();
  const guideText = readFileSync(resolve(root, "content/filament-guide/copy/filament-guide.md"), "utf8");
  if (FORBIDDEN.test(guideText)) {
    throw new Error(`Guide copy contains a forbidden term: ${FORBIDDEN.exec(guideText)?.[0]}`);
  }

  const files = listGuideImages();
  const sources = existsSync(guideSourcesPath) ? readFileSync(guideSourcesPath, "utf8") : undefined;
  if (files.length) {
    const missing = uncreditedImages(files, sources);
    if (missing.length) {
      throw new Error(`Every image needs a SOURCES.md entry. Missing: ${missing.join(", ")}`);
    }
  }

  const images: Record<string, GuideImage | undefined> = {};
  const unmatched: string[] = [];
  for (const section of guide.sections) {
    const file = imageForSection(section, files);
    if (file) images[section.slug] = await jpeg(join(guideImageDir, file), 1400);
    else unmatched.push(section.slug);
  }

  const placeholderParts = [
    unmatched.length ? `${unmatched.length} of ${guide.sections.length} filament photos` : "",
    sources ? "" : "image credits",
  ].filter(Boolean);
  const draft = placeholderParts.length
    ? `DRAFT: ${placeholderParts.join(" and ")} are placeholders pending final assets.`
    : undefined;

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
      images={images}
      credits={sources ? parseCredits(sources) : undefined}
      draft={draft}
    />,
    output,
  );

  console.log(`Wrote ${GUIDE_PDF_PATH}${draft ? ` (${draft})` : ""}`);
  if (unmatched.length) console.log(`Placeholder photos for: ${unmatched.join(", ")}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
