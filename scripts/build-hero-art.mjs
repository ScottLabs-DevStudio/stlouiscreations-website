// Builds the homepage hero art from content/filament-guide/hero/.
//
// hero.json names the desktop (16:9) and mobile (4:5) renders, which may be
// different options, and holds each crop's alt text and object-position, as
// set in HERO-SPEC.md. Run `npm run hero:build` after replacing either render. Output
// goes to public/images/hero/ and lib/hero/hero-art.json, which HeroArt reads,
// so swapping art needs no code change. Renditions keep the delivered framing:
// they are only resized (never upscaled) and re-encoded as AVIF and WebP.
// `partsCard` is a 16:10 region of the desktop render, written at its source
// size for the homepage 3D printed parts card.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const sourceDir = resolve(root, "content/filament-guide/hero");
const outDir = resolve(root, "public/images/hero");
const manifestPath = resolve(root, "lib/hero/hero-art.json");

const DESKTOP_WIDTHS = [1280, 1920, 2560];
const MOBILE_WIDTHS = [540, 810, 1080];

const spec = JSON.parse(await readFile(join(sourceDir, "hero.json"), "utf8"));
for (const key of ["desktop", "mobile", "desktopAlt", "mobileAlt", "desktopObjectPosition", "mobileObjectPosition"]) {
  if (typeof spec[key] !== "string" || !spec[key].trim()) throw new Error(`hero.json is missing "${key}"`);
}

async function writeVariants(name, file, widths, expectedRatio) {
  const input = await readFile(join(sourceDir, file));
  const { width, height } = await sharp(input).metadata();
  if (Math.abs(width / height - expectedRatio) > 0.01) {
    throw new Error(`${file} is ${width}x${height}; expected aspect ratio ${expectedRatio.toFixed(3)}`);
  }
  const sizes = widths.filter((w) => w <= width);
  const avif = [];
  const webp = [];
  for (const w of sizes) {
    const resized = sharp(input).resize({ width: w, withoutEnlargement: true });
    const base = `${name}-${w}`;
    await resized.clone().avif({ quality: 55, effort: 6 }).toFile(join(outDir, `${base}.avif`));
    await resized.clone().webp({ quality: 80 }).toFile(join(outDir, `${base}.webp`));
    avif.push({ src: `/images/hero/${base}.avif`, width: w });
    webp.push({ src: `/images/hero/${base}.webp`, width: w });
  }
  return { width, height, avif, webp };
}

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const card = spec.partsCard;
if (!card || Math.abs(card.width / card.height - 16 / 10) > 0.01) throw new Error("hero.json partsCard must be a 16:10 region");
const partsCardSrc = "/images/hero/parts-card.webp";
await sharp(join(sourceDir, spec.desktop))
  .extract({ left: card.left, top: card.top, width: card.width, height: card.height })
  .webp({ quality: 80 })
  .toFile(join(outDir, "parts-card.webp"));

const manifest = {
  desktop: {
    ...(await writeVariants("hero-desktop", spec.desktop, DESKTOP_WIDTHS, 16 / 9)),
    objectPosition: spec.desktopObjectPosition,
    alt: spec.desktopAlt.trim(),
    source: spec.desktop,
  },
  mobile: {
    ...(await writeVariants("hero-mobile", spec.mobile, MOBILE_WIDTHS, 4 / 5)),
    objectPosition: spec.mobileObjectPosition,
    alt: spec.mobileAlt.trim(),
    source: spec.mobile,
  },
  partsCard: { src: partsCardSrc, width: card.width, height: card.height, source: spec.desktop },
};

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Hero art written: desktop ${manifest.desktop.width}x${manifest.desktop.height}, mobile ${manifest.mobile.width}x${manifest.mobile.height}`,
);
