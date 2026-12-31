// Builds web renditions of the licensed Filament Guide photos: `npm run guide:photos`.
//
// Several photos are CC BY-SA, so renditions keep the exact framing: no crop,
// filter, or overlay, and never wider than the source (no upscaling). Output
// goes to public/images/filament-guide/ and lib/filament-guide/photo-manifest.json.
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const sourceDir = resolve(root, "content/filament-guide/images");
const outDir = resolve(root, "public/images/filament-guide");
const manifestPath = resolve(root, "lib/filament-guide/photo-manifest.json");
const WIDTHS = [480, 960, 1440];
// hero-1 is the PDF cover only; the landing page never shows it.
const PDF_ONLY = new Set(["hero-1.jpg"]);

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const manifest = {};
for (const file of (await readdir(sourceDir)).filter((name) => name.endsWith(".jpg") && !PDF_ONLY.has(name)).sort()) {
  const input = join(sourceDir, file);
  const { width, height } = await sharp(input).metadata();
  const sizes = WIDTHS.filter((w) => w < width);
  sizes.push(Math.min(width, WIDTHS.at(-1)));
  const name = file.replace(/\.jpg$/, "");
  const avif = [];
  const webp = [];
  for (const w of [...new Set(sizes)]) {
    const resized = sharp(input).resize({ width: w, withoutEnlargement: true });
    await resized.clone().avif({ quality: 55, effort: 6 }).toFile(join(outDir, `${name}-${w}.avif`));
    await resized.clone().webp({ quality: 80 }).toFile(join(outDir, `${name}-${w}.webp`));
    avif.push({ src: `/images/filament-guide/${name}-${w}.avif`, width: w });
    webp.push({ src: `/images/filament-guide/${name}-${w}.webp`, width: w });
  }
  manifest[file] = { width, height, avif, webp };
}

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Guide photos written: ${Object.keys(manifest).join(", ")}`);
