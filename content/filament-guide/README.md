# Hero and Filament Guide assets

| Folder | Contents | Used by |
| --- | --- | --- |
| `copy/` | `hero.md`, `landing.md`, `filament-guide.md` (approved copy, kept byte-identical) | Home hero, `/filament-guide`, the PDF |
| `hero/` | `option-d-desktop.webp` (2560x1440), `option-d-mobile.webp` (1080x1350), `HERO-SPEC.md`, and `hero.json` (file names, alt text, and object positions taken from the spec, plus the `partsCard` region of the desktop render used for the homepage 3D printed parts card) | `npm run hero:build` |
| `images/` | Licensed photos (`pla`, `silk-pla`, `petg`, `abs`, `hero-1`, `hero-2`) and `SOURCES.md` with one table row per file | `npm run guide:photos`, `npm run guide:pdf`, `/filament-guide` |

Steps:

1. `FILAMENT_ASSETS_DIR=/path/to/delivery npm run assets:sync` copies the copy and spec files byte for byte and re-encodes photos as JPEG at the same framing (long edge capped at 2400 px, never upscaled).
2. `npm run hero:build` writes `public/images/hero/*` (AVIF and WebP at the delivered framing) and `lib/hero/hero-art.json`.
3. `npm run guide:photos` writes `public/images/filament-guide/*` (AVIF and WebP, never wider than the source) and `lib/filament-guide/photo-manifest.json`.
4. `npm run guide:pdf` writes `private/filament-guide/st-louis-creations-filament-guide.pdf`.

Photo rules: most photos are CC BY-SA, so they are never cropped, filtered, overlaid, or upscaled. They are shown whole with `object-fit: contain` on a `#F8FAFC` panel. Materials without a licensed photo get a material card drawn in code (palette swatch, name, and property icons whose values come from the guide's comparison table). Which tile goes where lives in `lib/filament-guide/material-visuals.ts`.

Credits: the PDF's last page and the `#image-credits` section of `/filament-guide` print the `SOURCES.md` attribution text, source page URL, and license URL for exactly the photos each one shows (`tests/filament-guide-credits.test.tsx` checks this). `hero-1.jpg` also notes its MPO-to-JPEG conversion. The PDF prints the Hebrew title of the Silk PLA photo with the bundled Noto Sans Hebrew font (`scripts/filament-guide-pdf/fonts/`, SIL OFL 1.1).
