// Copies delivered hero / Filament Guide assets into content/filament-guide.
// Usage: FILAMENT_ASSETS_DIR=/path/to/delivery npm run assets:sync
// The delivery folder mirrors this layout: copy/*.md, images/* (+ SOURCES.md), hero/*.
// Then run `npm run hero:build` and `npm run guide:pdf`.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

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
    copyFileSync(join(from, name), join(target, folder, name));
    console.log(`${folder}/${name}`);
    copied += 1;
  }
}
console.log(`Copied ${copied} file(s) into content/filament-guide.`);
