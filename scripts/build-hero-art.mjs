// Builds the homepage hero art from content/filament-guide/hero/.
//
// Drop in one file with "desktop" in its name and one with "mobile" (png, jpg,
// webp, avif, or tiff), plus an optional alt.txt, then run `npm run hero:build`.
// Missing renders produce a clearly marked placeholder. Output goes to
// public/images/hero/ and lib/hero/hero-art.json, which HeroSection reads, so
// swapping art needs no code change.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const sourceDir = resolve(root, "content/filament-guide/hero");
const outDir = resolve(root, "public/images/hero");
const manifestPath = resolve(root, "lib/hero/hero-art.json");

const MOBILE = { width: 1080, height: 1350 };
const PLACEHOLDER_DESKTOP = { width: 1600, height: 1200 };
const DESKTOP_WIDTHS = [640, 960, 1280, 1600];
const MOBILE_WIDTHS = [540, 810, 1080];
const DEFAULT_ALT = "Corporate gifts and fundraiser products made by St. Louis Creations";
const IMAGE_FILE = /\.(png|jpe?g|webp|avif|tiff?)$/i;

function placeholderSvg({ width, height }, label) {
  const stripe = Math.round(width / 24);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <pattern id="s" width="${stripe * 2}" height="${stripe * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="${stripe}" height="${stripe * 2}" fill="#FEF3C7"/>
      <rect x="${stripe}" width="${stripe}" height="${stripe * 2}" fill="#EFF6FF"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#s)"/>
  <rect x="6%" y="34%" width="88%" height="32%" rx="24" fill="#FFFFFF" stroke="#2563EB" stroke-width="6" stroke-dasharray="24 14"/>
  <text x="50%" y="47%" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="${Math.round(width / 13)}" fill="#1D4ED8">PLACEHOLDER</text>
  <text x="50%" y="58%" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="${Math.round(width / 34)}" fill="#92400E">${label}</text>
</svg>`);
}

async function findSource(files, keyword) {
  const match = files.find((file) => IMAGE_FILE.test(file) && file.toLowerCase().includes(keyword));
  return match ? join(sourceDir, match) : undefined;
}

async function writeVariants(name, input, { width, height }, widths) {
  const sizes = widths.filter((w) => w <= width);
  if (!sizes.includes(width)) sizes.push(width);
  const avif = [];
  const webp = [];
  for (const w of sizes) {
    const h = Math.round((w * height) / width);
    const resized = sharp(input).resize(w, h, { fit: "cover" });
    const base = `${name}-${w}`;
    await resized.clone().avif({ quality: 55, effort: 6 }).toFile(join(outDir, `${base}.avif`));
    await resized.clone().webp({ quality: 80 }).toFile(join(outDir, `${base}.webp`));
    avif.push({ src: `/images/hero/${base}.avif`, width: w });
    webp.push({ src: `/images/hero/${base}.webp`, width: w });
  }
  return { width, height, avif, webp };
}

const files = existsSync(sourceDir) ? await readdir(sourceDir) : [];
const desktopSource = await findSource(files, "desktop");
const mobileSource = await findSource(files, "mobile");

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await mkdir(resolve(root, "lib/hero"), { recursive: true });

let desktopInput;
let desktopSize;
if (desktopSource) {
  desktopInput = await sharp(desktopSource).rotate().toBuffer();
  const meta = await sharp(desktopInput).metadata();
  desktopSize = { width: Math.min(meta.width, 1600), height: Math.round((Math.min(meta.width, 1600) * meta.height) / meta.width) };
} else {
  desktopSize = PLACEHOLDER_DESKTOP;
  desktopInput = await sharp(placeholderSvg(desktopSize, "Hero render pending: desktop crop")).png().toBuffer();
}

const mobileInput = mobileSource
  ? await sharp(mobileSource).rotate().resize(MOBILE.width, MOBILE.height, { fit: "cover" }).toBuffer()
  : await sharp(placeholderSvg(MOBILE, "Hero render pending: mobile 1080x1350")).png().toBuffer();

const altFile = join(sourceDir, "alt.txt");
const alt = existsSync(altFile) ? (await readFile(altFile, "utf8")).trim() : DEFAULT_ALT;
const placeholder = !desktopSource || !mobileSource;

const manifest = {
  placeholder,
  alt: placeholder ? "Placeholder for the new hero render" : alt,
  desktop: await writeVariants("hero-desktop", desktopInput, desktopSize, DESKTOP_WIDTHS),
  mobile: await writeVariants("hero-mobile", mobileInput, MOBILE, MOBILE_WIDTHS),
};

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Hero art written (${placeholder ? "PLACEHOLDER" : "final"}): desktop ${desktopSize.width}x${desktopSize.height}, mobile ${MOBILE.width}x${MOBILE.height}`,
);
