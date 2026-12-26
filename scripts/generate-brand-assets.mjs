/**
 * Builds every Concept 1 (Precision Hex Shield) web asset from the two masters
 * in public/brand/masters. Safe to rerun: each output is overwritten.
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

const LOGO_MASTER = resolve(root, "public/brand/masters/concept-1-precision-hex-shield.png");
const HERO_MASTER = resolve(root, "public/brand/masters/hero-studio-daylight.jpg");
const SLATE = "#0F172A";

// The master has transparent padding; trim it so the shield fills its box.
const shield = await sharp(LOGO_MASTER).trim().png().toBuffer();

async function shieldAt(height) {
  return sharp(shield).resize({ height, kernel: "lanczos3" });
}

for (const height of [64, 128, 192]) {
  await (await shieldAt(height)).webp({ quality: 90, alphaQuality: 100 }).toFile(out(`public/brand/hex-shield-${height}.webp`));
}
await (await shieldAt(128)).png({ compressionLevel: 9 }).toFile(out("public/brand/hex-shield-128.png"));
await (await shieldAt(512)).png({ compressionLevel: 9 }).toFile(out("public/brand/hex-shield-512.png"));

await sharp(HERO_MASTER).webp({ quality: 82 }).toFile(out("public/images/brand/hero-studio-daylight.webp"));

/**
 * At 16 and 32 px the shield's wordmark and bevels turn to noise, so small
 * icons use a flat redraw of the same hexagon, cobalt ring, and gold layers.
 */
const smallIconSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8FAFC"/><stop offset=".5" stop-color="#94A3B8"/><stop offset="1" stop-color="#E2E8F0"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <polygon points="32,1 59,16.5 59,47.5 32,63 5,47.5 5,16.5" fill="url(#rim)"/>
  <polygon points="32,6 54.5,19 54.5,45 32,58 9.5,45 9.5,19" fill="#1D4ED8"/>
  <polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="${SLATE}"/>
  <path d="M28 13h8v6l-4 5-4-5z" fill="#E2E8F0"/>
  <path d="M32 24v8" stroke="#FBBF24" stroke-width="2.4"/>
  <path d="M20 37l12-6 12 6-12 6z" fill="url(#gold)"/>
  <path d="M20 37v4l12 6v-4zM44 37v4l-12 6v-4z" fill="#CBD5E1"/>
  <path d="M20 42v4l12 6v-4zM44 42v4l-12 6v-4z" fill="#94A3B8"/>
</svg>`);

const smallIcon = (size) => sharp(smallIconSvg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
const [icon16, icon32] = await Promise.all([smallIcon(16), smallIcon(32)]);
writeFileSync(out("app/icon.png"), icon32);
writeFileSync(out("public/favicon.ico"), pngIco([[16, icon16], [32, icon32]]));

// Apple touch icons are shown at 60 px and up, where the full shield reads.
await sharp({ create: { width: 180, height: 180, channels: 4, background: SLATE } })
  .composite([{ input: await (await shieldAt(156)).png().toBuffer(), gravity: "center" }])
  .png({ compressionLevel: 9 })
  .toFile(out("app/apple-icon.png"));

const ogBackground = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFF6FF"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2563EB" stop-opacity=".16"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="600" cy="315" r="340" fill="url(#glow)"/>
</svg>`);
await sharp(ogBackground)
  .composite([{ input: await (await shieldAt(540)).png().toBuffer(), gravity: "center" }])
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
