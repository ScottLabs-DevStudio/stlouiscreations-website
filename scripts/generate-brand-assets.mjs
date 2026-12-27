/**
 * Builds every Concept 2 (Sculptural SC Cube) web asset from the masters in
 * public/brand/masters. Safe to rerun: each output is overwritten.
 *
 *   node scripts/generate-brand-assets.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = (path) => {
  const file = resolve(root, path);
  mkdirSync(dirname(file), { recursive: true });
  return file;
};

const MARK_MASTER = resolve(root, "public/brand/masters/concept-2-sc-cube-mark.png");
const LOCKUP_MASTER = resolve(root, "public/brand/masters/concept-2-sc-cube-lockup.png");
const HERO_MASTER = resolve(root, "public/brand/masters/hero-studio-daylight.jpg");
const WHITE = "#FFFFFF";
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

// The masters have transparent padding; trim it so the art fills its box.
const mark = await sharp(MARK_MASTER).trim().png().toBuffer();
const lockup = await sharp(LOCKUP_MASTER).trim().png().toBuffer();

const markAt = (height) => sharp(mark).resize({ height, kernel: "lanczos3" });
const lockupAt = async (height) => sharp(lockup).resize({ height, kernel: "lanczos3" }).png().toBuffer();

for (const height of [64, 128, 192]) {
  await markAt(height).webp({ quality: 90, alphaQuality: 100 }).toFile(out(`public/brand/sc-cube-${height}.webp`));
}
await markAt(128).png({ compressionLevel: 9 }).toFile(out("public/brand/sc-cube-128.png"));

// Organization logo for JSON-LD: the full lockup on white, so the dark wordmark
// stays legible wherever search engines show it.
await sharp({ create: { width: 512, height: 512, channels: 4, background: WHITE } })
  .composite([{ input: await lockupAt(448), gravity: "center" }])
  .png({ compressionLevel: 9 })
  .toFile(out("public/brand/sc-cube-logo-512.png"));

await sharp(HERO_MASTER).webp({ quality: 82 }).toFile(out("public/images/brand/hero-studio-daylight.webp"));

/**
 * At 16 and 32 px the brushed-metal shading blurs the S and C together and the
 * hairline laser seam vanishes, so small icons boost color and contrast and
 * redraw the seam about 0.75 px wide along the master's own seam path.
 */
async function smallIcon(size) {
  const { width, height } = await sharp(MARK_MASTER).metadata();
  const k = width / 1024;
  const point = (x, y) => `${Math.round(x * k)},${Math.round(y * k)}`;
  const seam = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <polyline points="${point(88, 768)} ${point(540, 512)} ${point(880, 292)}" fill="none"
    stroke="#FBBF24" stroke-width="${(1180 / size) * 0.75}" stroke-linecap="round"/>
</svg>`);
  const boosted = await sharp(MARK_MASTER)
    .modulate({ saturation: 1.35, brightness: 1.12 })
    .linear(1.2, -14)
    .composite([{ input: seam, blend: "atop" }])
    .png()
    .toBuffer();
  return sharp(boosted)
    .trim()
    .resize(size, size, { fit: "contain", background: CLEAR })
    .sharpen({ sigma: 0.5 })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const [icon16, icon32] = await Promise.all([smallIcon(16), smallIcon(32)]);
writeFileSync(out("app/icon.png"), icon32);
writeFileSync(out("public/favicon.ico"), pngIco([[16, icon16], [32, icon32]]));

// Apple touch icons are shown at 60 px and up, where the full cube reads; white
// keeps its dark slate faces visible.
await sharp({ create: { width: 180, height: 180, channels: 4, background: WHITE } })
  .composite([{ input: await markAt(148).png().toBuffer(), gravity: "center" }])
  .png({ compressionLevel: 9 })
  .toFile(out("app/apple-icon.png"));

const ogBackground = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFF6FF"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2563EB" stop-opacity=".14"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="600" cy="315" r="340" fill="url(#glow)"/>
</svg>`);
await sharp(ogBackground)
  .composite([{ input: await lockupAt(560), gravity: "center" }])
  .png({ compressionLevel: 9 })
  .toFile(out("public/og-image.png"));

/** Packs PNG images into an .ico container (PNG entries, supported by all current browsers). */
function pngIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  let offset = 6 + 16 * entries.length;
  const directory = entries.map(([size, png]) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...directory, ...entries.map(([, png]) => png)]);
}

console.log("Brand assets written.");
