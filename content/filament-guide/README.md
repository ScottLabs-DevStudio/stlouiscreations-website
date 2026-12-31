# Hero and Filament Guide assets

Drop delivered files here, then rebuild. No code changes are needed.

| Folder | Contents | Used by |
| --- | --- | --- |
| `copy/` | `hero.md`, `landing.md`, `filament-guide.md` (approved copy, kept byte-identical) | Home hero, `/filament-guide`, the PDF |
| `hero/` | One file with `desktop` in its name and one with `mobile` in its name (any format sharp reads). Optional `alt.txt` with the alt text. | `npm run hero:build` |
| `images/` | One photo per filament named for its slug (`pla.jpg`) or number (`01.jpg`, `01-anything.jpg`), plus `SOURCES.md` naming every image file with its credit | `npm run guide:pdf` |

Filament slugs: `pla`, `petg`, `tpu`, `abs`, `asa`, `nylon-pa`, `pc`, `pla-plus-tough-pla`, `petg-cf-and-pa-cf-carbon-fiber`, `pva-and-hips-support-materials`.

Steps:

1. `FILAMENT_ASSETS_DIR=/path/to/delivery npm run assets:sync` (or copy files in by hand).
2. `npm run hero:build` writes `public/images/hero/*` (AVIF and WebP; desktop at the source aspect ratio, mobile cropped to 1080x1350) and `lib/hero/hero-art.json`.
3. `npm run guide:pdf` writes `private/filament-guide/st-louis-creations-filament-guide.pdf`. It fails if an image has no `SOURCES.md` entry or the guide copy mentions pricing or minimums.

Until assets arrive, both scripts output clearly marked placeholders: a striped "PLACEHOLDER" hero, "IMAGE PLACEHOLDER" boxes in the PDF, a "CREDITS PLACEHOLDER" page, and a DRAFT notice on the cover.
