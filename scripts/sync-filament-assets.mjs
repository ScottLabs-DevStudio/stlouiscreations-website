// Copies delivered hero / Filament Guide assets into content/filament-guide.
// Usage: FILAMENT_ASSETS_DIR=/path/to/delivery npm run assets:sync
// The delivery folder mirrors this layout: copy/*.md, images/* (+ SOURCES.md), hero/*.
// Then run `npm run hero:build`, `npm run guide:photos` and `npm run guide:pdf`.
//
// Text files and hero renders are copied byte for byte. Filament photos are
// licensed (several CC BY-SA), so they are never cropped, filtered, or
// upscaled: each is only re-encoded as JPEG with EXIF orientation applied and
// its long edge capped at 2400 px, keeping the original framing.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";

const MASTER_LONG_EDGE = 2400;
const PHOTO = /\.(jpe?g|png|webp)$/i;
// Only Option D ships; skip the other options, the raw renders, and the bulky PNG twins of the WebP renders.
const SKIP_HERO = /^option-(?!d-)|\.png$|^raw$|board/i;

const source = process.env.FILAMENT_ASSETS_DIR;
if (!source || !existsSync(source)) {
  console.error("Set FILAMENT_ASSETS_DIR to the delivered asset folder.");
  process.exit(1);
}

const target = resolve(process.cwd(), "content/filament-guide");
let copied = 0;
for (const folder of ["copy", "images", "hero"]) {
  const from = join(source, folder);
  if (!existsSync(from)) continue;
  mkdirSync(join(target, folder), { recursive: true });
  for (const name of readdirSync(from)) {
    if (name.startsWith(".") || !statSync(join(from, name)).isFile()) continue;
    if (folder === "hero" && SKIP_HERO.test(name)) continue;
    const out = join(target, folder, name);
    if (folder === "images" && PHOTO.test(name)) {
      await sharp(join(from, name))
        .rotate()
        .resize({ width: MASTER_LONG_EDGE, height: MASTER_LONG_EDGE, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 90, mozjpeg: true })
        .toFile(out);
    } else {
      copyFileSync(join(from, name), out);
    }
    console.log(`${folder}/${name}`);
    copied += 1;
  }
}
console.log(`Copied ${copied} file(s) into content/filament-guide.`);
