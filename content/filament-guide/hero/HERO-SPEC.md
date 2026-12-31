# STL Creations B2B hero render options

Prepared Dec 30, 2026 for stlouiscreations.com. These files are AI-generated concept renders from ChatGPT (model picker "6.2 Sol Medium"), not photos of real STL Creations orders. The source renders in `raw/` were left untouched.

## Files

All paths are under `/home/box/shared/stl-creations/2026-12-30-hero-filament-guide/hero/`.

| File | Size | Notes |
| --- | --- | --- |
| option-a-desktop.png | 2560 x 1440 | Corporate order, left studio extension |
| option-a-desktop.webp | 2560 x 1440 | Web export, quality 85 |
| option-a-mobile.png | 1080 x 1350 | 4:5 product crop |
| option-a-mobile.webp | 1080 x 1350 | Web export, quality 85 |
| option-b-desktop.png | 2560 x 1440 | Bulk and fundraiser risers, left studio extension |
| option-b-desktop.webp | 2560 x 1440 | Web export, quality 85 |
| option-b-mobile.png | 1080 x 1350 | 4:5 product crop |
| option-b-mobile.webp | 1080 x 1350 | Web export, quality 85 |
| option-c-desktop.png | 2560 x 1440 | Laser engraving, no extension |
| option-c-desktop.webp | 2560 x 1440 | Web export, quality 85 |
| option-c-mobile.png | 1080 x 1350 | 4:5 product crop, laser beam kept |
| option-c-mobile.webp | 1080 x 1350 | Web export, quality 85 |
| hero-options-board.html | source | Comparison board |
| hero-options-board.png | 2880 x 4536 | 1440 CSS px wide at 2x |
| raw/option-a-raw.png | 1672 x 941 | Untouched source |
| raw/option-b-raw.png | 1672 x 941 | Untouched source |
| raw/option-c-raw.png | 1672 x 941 | Untouched source |

## Upscaler

Real-ESRGAN x4plus (official RealESRGAN_x4plus.pth) run on CPU with PyTorch, tiled. Each 1672 x 941 source became 6688 x 3764.

`realesrgan-ncnn-vulkan` was downloaded but could not run on this box (no Vulkan GPU: vkCreateInstance failed). The Python Real-ESRGAN path was used instead. Final desktop and mobile files were then downscaled with Lanczos from that x4 image. No extra unsharp was applied.

## Negative space

The hero places the H1 and two CTAs on the left 40%.

Option A: the leftmost product in the source starts near 30% from the left. The canvas was extended on the left by 367 source pixels (1468 px at x4). The added area continues the sampled left-edge studio color of each row, including the soft vertical gradient, plus fine grain matched to the source. The product group shifts right, and the leftmost product lands at about 43% of the final width. The right edge was not cropped. Because the wider canvas is no longer 16:9, studio background was added above and below (split evenly). Then the result was fit to 2560 x 1440. Seam steps measured under 1 level and are not visible at normal size.

Option B: the bottom tier starts near 20% from the left. The canvas was extended on the left by 668 source pixels (2672 px at x4), continuing the near-white left edge. The leftmost product lands at about 43% of the final width. The right edge was not cropped. The bottom riser is already cut by the source bottom edge, so all of the vertical padding needed to restore 16:9 was added at the top. That keeps the cut at the bottom and avoids a white band under the cut platform. The tradeoff is extra white space above the risers, so the product group sits smaller and lower than in A. Fit to 2560 x 1440.

Option C: no extension. The left side is clean studio background. A soft cast shadow reaches the lower left, but it stays light and outside the main text area. The x4 image was downscaled directly to 2560 x 1440.

## Focal point and object-position

Desktop images are already 16:9 with the copy zone on the left. If the hero frame is also 16:9, use `object-fit: cover; object-position: center;`.

If a shorter or narrower desktop frame crops the sides, keep the products and let the left studio area crop first:

- Option A: `object-position: 72% center;`
- Option B: `object-position: 78% center;` The products sit lower, so if the frame crops vertically use `object-position: 78% 70%;`
- Option C: `object-position: 70% center;`

Mobile crops were taken from the high-resolution desktop sources (the extended x4 canvas for A and B, the x4 upscale for C), full height, 4:5, then resized to 1080 x 1350.

- Option A: recropped Dec 30 so the full set fits, including the blue phone stand, cable clip and both gift boxes. Crop starts at x 1030 of the 2560 desktop file, with 70 px of studio background added on the right and studio background added above (70%) and below (30%) to reach 4:5, then resized to 1080 x 1350. Products sit a little smaller than in the first crop.
- Option B: crop starts at 44.9% of the extended canvas width and ends at 89.9%. Keeps the keychains, coasters, patches, and tumbler rows. The right edge trims the outer patches and green printed parts.
- Option C: crop starts at 44.9% of the upscaled width and ends at 89.9%. Keeps the full cobalt tumbler, the laser head, and the beam. The right edge trims the box and holder.

On mobile, place the crop below the H1 and use `object-fit: cover; object-position: center;`.

## Alt text

- Option A: Corporate gift order on a bright white studio background, with cobalt and white engraved tumblers, stacked slate coasters, leatherette notebooks, cobalt 3D-printed desk pieces, and open white gift boxes.
- Option B: Bulk and fundraiser display on tiered white risers, with rows of cobalt, white, and stainless engraved tumblers, slate coasters, leatherette patches and keychains, blue and green 3D-printed parts, and shipping boxes.
- Option C: Laser head engraving a cobalt tumbler beside a leatherette portfolio, slate coasters, cobalt 3D-printed desk pieces, and a white gift box on a light studio background.

## Recommendation

Option A. It is the clearest corporate gift order, the left 40% is clean after the extension, the products stay large in the frame, and the bright studio look matches the light brand. The marks on the products are simple cube icons, not garbled text or fake logos.

Option B shows the most bulk volume, and its left extension is seamless, but restoring 16:9 adds a large empty band above the risers, so the products read smaller and lower. Option C has the cleanest left side and is the only one that shows the laser, but it is the thinnest on order volume, and the beam crosses the tumbler lid.
