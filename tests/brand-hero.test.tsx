import "./helpers/react-global";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import HomePage, { metadata as homeMetadata } from "@/app/page";
import { scCubeAssets } from "@/components/brand/BrandVisuals";
import { heroArtManifest } from "@/components/home/HeroArt";
import { heroCopy } from "@/components/home/HeroSection";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { CartProvider } from "@/lib/cart-context";
import { productCategories } from "@/lib/constants";
import { getSiteJsonLd } from "@/lib/seo";

const root = process.cwd();
const publicFile = (url: string) => resolve(root, "public", url.replace(/^\//, ""));

const headerHtml = renderToStaticMarkup(
  <CartProvider>
    <Navbar />
  </CartProvider>
);
const footerHtml = renderToStaticMarkup(<Footer />);
const homeHtml = renderToStaticMarkup(<HomePage />);
const heroHtml = homeHtml.match(/<section[\s\S]*?<\/section>/)?.[0] ?? "";

async function size(path: string) {
  const { width, height, format } = await sharp(path).metadata();
  return { width, height, format };
}

/** Reads the width, height, and embedded PNG of each .ico directory entry. */
function icoEntries(file: Buffer) {
  assert.equal(file.readUInt16LE(2), 1, "ico type");
  return Array.from({ length: file.readUInt16LE(4) }, (_, i) => {
    const entry = 6 + 16 * i;
    const length = file.readUInt32LE(entry + 8);
    const offset = file.readUInt32LE(entry + 12);
    return {
      width: file.readUInt8(entry) || 256,
      height: file.readUInt8(entry + 1) || 256,
      png: file.subarray(offset, offset + length),
    };
  });
}

const linkTo = (html: string, label: string) =>
  Array.from(html.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g))
    .filter(([, , body]) => body.replace(/<[^>]+>/g, "").trim() === label)
    .map(([, href]) => href);

test("Concept 2 SC cube renditions exist at their declared sizes and formats", async () => {
  for (const asset of scCubeAssets.webp) {
    assert.deepEqual(await size(publicFile(asset.src)), { width: asset.width, height: asset.height, format: "webp" }, asset.src);
  }
  const { png } = scCubeAssets;
  assert.deepEqual(await size(publicFile(png.src)), { width: png.width, height: png.height, format: "png" });
  assert.deepEqual(await size(publicFile("/brand/sc-cube-logo-512.png")), { width: 512, height: 512, format: "png" });
});

/** Counts cobalt-blue and laser-gold pixels, the two colors that identify the SC cube. */
async function brandColorCounts(png: Buffer) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let cobalt = 0;
  let gold = 0;
  for (let i = 0; i < info.width * info.height * 4; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < 128) continue;
    if (b > 150 && b > r + 80 && b > g + 30) cobalt++;
    if (r > 180 && g > 110 && b < 110 && r > b + 90) gold++;
  }
  return { cobalt, gold };
}

test("favicons are small, square, and derived from the SC cube", async () => {
  assert.deepEqual(await size(resolve(root, "app/icon.png")), { width: 32, height: 32, format: "png" });
  assert.deepEqual(await size(resolve(root, "app/apple-icon.png")), { width: 180, height: 180, format: "png" });

  const entries = icoEntries(readFileSync(publicFile("/favicon.ico")));
  assert.deepEqual(entries.map((e) => [e.width, e.height]), [[16, 16], [32, 32]]);
  for (const entry of entries) {
    const meta = await sharp(entry.png).metadata();
    assert.deepEqual([meta.format, meta.width, meta.height], ["png", entry.width, entry.height]);
    const { cobalt, gold } = await brandColorCounts(entry.png);
    assert.ok(cobalt >= entry.width * entry.width * 0.15, `${entry.width}px icon is mostly cobalt (${cobalt})`);
    assert.ok(gold >= 2, `${entry.width}px icon keeps the gold seam (${gold})`);
  }
  assert.deepEqual(await brandColorCounts(readFileSync(resolve(root, "app/icon.png"))), await brandColorCounts(entries[1].png));
});

test("header and footer show the SC cube lockup with a PNG fallback", () => {
  for (const [name, html] of [["header", headerHtml], ["footer", footerHtml]]) {
    const picture = html.match(/<picture[\s\S]*?<\/picture>/)?.[0];
    assert.ok(picture, `${name} renders a <picture> mark`);
    for (const asset of scCubeAssets.webp) {
      assert.ok(picture.includes(`${asset.src} ${asset.width}w`), `${name} srcset has ${asset.src}`);
    }
    assert.match(picture, /type="image\/webp"/);
    assert.ok(picture.includes(`src="${scCubeAssets.png.src}"`), `${name} falls back to the PNG`);
    assert.ok(html.includes("St. Louis Creations</strong>"), `${name} renders the wordmark`);
  }
});

test("the retired arch logo, Concept 1 shield, and old logo files are gone", () => {
  const archMarkPath = "a10 10 0 0 1 20 0";
  assert.ok(headerHtml.includes("<picture"), "control: header markup rendered");
  for (const [name, html] of [["header", headerHtml], ["footer", footerHtml], ["hero", heroHtml]]) {
    assert.ok(!html.includes(archMarkPath), `${name} still draws the arch mark`);
    assert.ok(!/\barch/i.test(html), `${name} mentions an arch`);
  }
  for (const retired of ["/brand/logo.png", "/brand/logo-original.png", "/images/brand/hero-fabrication-studio.png"]) {
    assert.ok(!existsSync(publicFile(retired)), `${retired} should be deleted`);
  }
  const brandFiles = [
    ...readdirSync(publicFile("/brand")),
    ...readdirSync(publicFile("/brand/masters")),
  ];
  assert.ok(brandFiles.includes("sc-cube-128.png"), "control: brand folder listed");
  assert.deepEqual(brandFiles.filter((file) => /hex-shield|concept-1/i.test(file)), []);
  for (const html of [headerHtml, footerHtml]) {
    assert.ok(!html.includes("hex-shield"), "lockup still points at Concept 1");
  }
});

test("JSON-LD logo and Open Graph image point at the new brand files", async () => {
  const graph = getSiteJsonLd()["@graph"] as Array<Record<string, unknown>>;
  const logos = graph.map((node) => node.logo).filter(Boolean);
  assert.deepEqual(logos, ["https://www.stlouiscreations.com/brand/sc-cube-logo-512.png"]);
  assert.ok(existsSync(publicFile("/brand/sc-cube-logo-512.png")));

  const [ogImage] = (homeMetadata.openGraph?.images ?? []) as Array<{ url: string; width: number; height: number }>;
  assert.deepEqual(await size(publicFile(ogImage.url)), { width: ogImage.width, height: ogImage.height, format: "png" });
});

/** Mean absolute difference of two images as 16x20 greyscale thumbnails, 0-255. */
async function thumbDistance(a: string | Buffer, b: string | Buffer) {
  const thumb = (input: string | Buffer) => sharp(input).resize(16, 20, { fit: "fill" }).greyscale().raw().toBuffer();
  const [x, y] = await Promise.all([thumb(a), thumb(b)]);
  return x.reduce((sum, value, i) => sum + Math.abs(value - y[i]), 0) / x.length;
}

test("every rendition comes from its own Option D master, not the other crop", async () => {
  const master = (crop: "desktop" | "mobile") => resolve(root, "content/filament-guide/hero", heroArtManifest[crop].source);
  for (const [crop, other] of [["mobile", "desktop"], ["desktop", "mobile"]] as const) {
    for (const variant of [...heroArtManifest[crop].avif, ...heroArtManifest[crop].webp]) {
      assert.ok((await thumbDistance(publicFile(variant.src), master(crop))) < 10, `${variant.src} matches ${heroArtManifest[crop].source}`);
      assert.ok((await thumbDistance(publicFile(variant.src), master(other))) > 40, `control: ${variant.src} differs from the ${other} render`);
    }
  }
  assert.ok(heroArtManifest.mobile.avif.some((variant) => variant.src === "/images/hero/hero-mobile-540.avif"));
});

test("the 3D printed parts card is a 16:10 crop of the Option D desktop render", async () => {
  const { partsCard } = heroArtManifest;
  const card = productCategories.find((category) => category.image === partsCard.src);
  assert.equal(card?.title, "3D Printed Parts & Prototypes");
  assert.equal(card?.href, "/contact");
  assert.equal(partsCard.source, "option-d-desktop.webp");
  assert.notEqual(card?.image, "/brand/masters/source-family-3d-printing-finished-parts.png");
  const meta = await size(publicFile(partsCard.src));
  assert.deepEqual([meta.format, meta.width, meta.height], ["webp", partsCard.width, partsCard.height]);
  assert.equal(partsCard.width / partsCard.height, 16 / 10);
  const spec = JSON.parse(readFileSync(resolve(root, "content/filament-guide/hero/hero.json"), "utf8")).partsCard;
  const region = await sharp(resolve(root, "content/filament-guide/hero", partsCard.source)).extract(spec).png().toBuffer();
  assert.ok((await thumbDistance(publicFile(partsCard.src), region)) < 10, "card matches its declared region");
  const mobileMaster = resolve(root, "content/filament-guide/hero", heroArtManifest.mobile.source);
  assert.ok((await thumbDistance(publicFile(partsCard.src), mobileMaster)) > 40, "control: card differs from an unrelated render");
  assert.equal(productCategories.some((category) => category.title === "Wood, Slate & Display Pieces"), false);
});

test("hero art renditions exist at their declared formats and aspect ratios", async () => {
  for (const crop of ["desktop", "mobile"] as const) {
    const { width, height, avif, webp } = heroArtManifest[crop];
    for (const [format, variants] of [["heif", avif], ["webp", webp]] as const) {
      assert.ok(variants.length >= 2, `${crop} ${format} has responsive widths`);
      for (const variant of variants) {
        const meta = await size(publicFile(variant.src));
        assert.equal(meta.format, format, variant.src);
        assert.equal(meta.width, variant.width, variant.src);
        assert.ok(Math.abs(meta.height! - (variant.width * height) / width) <= 1, `${variant.src} keeps the ${crop} crop`);
      }
    }
  }
  assert.deepEqual([heroArtManifest.mobile.width, heroArtManifest.mobile.height], [1080, 1350]);
});

test("hero art is an art-directed, sized, high-priority picture per crop with preloads", () => {
  const pictures = heroHtml.match(/<picture[\s\S]*?<\/picture>/g) ?? [];
  assert.equal(pictures.length, 2, "one <picture> per crop, so each keeps its own alt");
  const crops = [
    { crop: heroArtManifest.mobile, media: "(max-width: 1279px)", other: "(min-width: 1280px)", size: [1080, 1350], hidden: /\bxl:hidden\b/ },
    { crop: heroArtManifest.desktop, media: "(min-width: 1280px)", other: "(max-width: 1279px)", size: [2560, 1440], hidden: /\bhidden xl:block\b/ },
  ];
  pictures.forEach((picture, i) => {
    const { crop, media, other, size, hidden } = crops[i];
    const sources = picture.match(/<source[^>]*>/g) ?? [];
    assert.equal(sources.length, 3);
    assert.ok(sources[0].includes(`media="${other}"`) && /srcSet="data:image\/gif/.test(sources[0]), "the other breakpoint loads nothing");
    const real = sources.filter((tag) => tag.includes(`media="${media}"`));
    assert.equal(real.length, 2, `${media} sources are media-gated`);
    assert.match(real[0], /type="image\/avif"/, "AVIF is offered before WebP");
    for (const tag of real) {
      assert.match(tag, new RegExp(`width="${size[0]}"`));
      assert.match(tag, new RegExp(`height="${size[1]}"`));
    }
    const img = picture.match(/<img[^>]*>/)?.[0] ?? "";
    assert.match(img, new RegExp(`width="${size[0]}"[^>]*height="${size[1]}"`), "the <img> reports its crop's size");
    assert.ok(img.includes(`alt="${crop.alt}"`), "alt text for this crop");
    assert.ok(img.includes(`data-hero-art="${crop.source}"`));
    assert.ok(img.includes(`object-position:${crop.objectPosition}`));
    assert.match(img, /fetchPriority="high"|fetchpriority="high"/);
    assert.doesNotMatch(img, /loading="lazy"/);
    assert.match(img, hidden);
  });
  assert.equal(heroArtManifest.mobile.source, "option-d-mobile.webp", "mobile uses Option D");
  assert.equal(heroArtManifest.desktop.source, "option-d-desktop.webp", "desktop uses Option D");
  assert.equal(heroArtManifest.desktop.objectPosition, "74% center", "desktop keeps the products in frame (HERO-SPEC D)");
  assert.equal(heroArtManifest.mobile.objectPosition, "center");
  assert.match(heroArtManifest.mobile.alt, /^Metal 3D printer nozzle laying cobalt filament/);
  assert.match(heroArtManifest.desktop.alt, /^Production batch of cobalt 3D-printed brackets and gears/);
  for (const crop of [heroArtManifest.mobile, heroArtManifest.desktop]) assert.doesNotMatch(crop.alt, /laser/i);
  assert.notEqual(heroArtManifest.mobile.alt, heroArtManifest.desktop.alt);

  const preloads = heroHtml.match(/<link[^>]*rel="preload"[^>]*>/g) ?? [];
  assert.equal(preloads.length, 2);
  for (const link of preloads) assert.match(link, /as="image"/);
  assert.ok(preloads.some((link) => link.includes("hero-mobile-")), "mobile crop is preloaded");
  assert.ok(preloads.some((link) => link.includes("hero-desktop-")), "desktop crop is preloaded");
});

test("header and hero use the approved Phase 1 CTA wording and targets", () => {
  assert.deepEqual(linkTo(headerHtml, "Start a Quote"), ["/contact"]);
  assert.deepEqual(linkTo(heroHtml, "Start a Quote"), ["/contact"]);
  assert.deepEqual(linkTo(heroHtml, "Browse the Shop"), ["/shop"]);
  assert.deepEqual(linkTo(heroHtml, "Request a Bulk Quote"), []);
  assert.deepEqual(linkTo(heroHtml, "Browse Bulk Catalog"), []);
});

test("hero renders the approved hero.md copy and carries no numeric stats", () => {
  const text = heroHtml.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.equal(heroCopy.h1, "3D printing and laser engraving for business");
  assert.deepEqual(heroCopy.proofChips, ["Veteran-owned", "St. Louis Metro", "Proof approved before production"]);
  for (const label of [heroCopy.h1, heroCopy.subhead, ...heroCopy.proofChips, "St. Louis, MO"]) {
    assert.ok(text.includes(label), `hero shows ${label}`);
  }
  const hasDigit = (s: string) => /\d/.test(s.replace(/\b3D\b/g, ""));
  assert.ok(hasDigit("8 material families"), "control: the digit check catches a stat");
  assert.ok(hasDigit("3D printing for 500 clients"), "control: the 3D exemption still catches a stat");
  assert.ok(text.includes("3D printing"), "control: the hero names 3D printing");
  assert.ok(!hasDigit(text), "hero copy should not show numbers");
  const trust = heroHtml.match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? "";
  assert.equal((trust.match(/<li/g) ?? []).length, 3);
  for (const chip of heroCopy.proofChips) assert.ok(trust.includes(chip), `proof chip ${chip}`);
});

test("below xl the hero reads H1, subhead, chips, CTAs, then the render", () => {
  const position = (pattern: RegExp, label: string) => {
    const index = heroHtml.search(pattern);
    assert.ok(index >= 0, `${label} renders`);
    return index;
  };
  const order = [
    position(/<h1/, "H1"),
    position(new RegExp(heroCopy.subhead.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), "subhead"),
    position(/<ul class="order-1 /, "chips"),
    position(/<div class="order-2 /, "CTAs"),
    position(/<picture/, "render"),
  ];
  assert.deepEqual(order, order.toSorted((a, b) => a - b), "DOM order matches the mobile reading order");
  assert.match(heroHtml, /<ul class="order-1 [^"]*xl:order-2/, "chips follow the CTAs at xl");
  assert.match(heroHtml, /<div class="order-2 [^"]*xl:order-1/, "CTAs lead at xl");
  assert.match(heroHtml, /<\/picture><\/div><\/div><\/div><\/section>$/, "the render closes the hero, with no caption after it");
});

test("the hero carries no AI-render caption", () => {
  assert.ok(heroHtml.includes("<picture"), "control: the hero render is present");
  assert.doesNotMatch(homeHtml, /AI-generated|concept render|not a photo of a real/i);
  assert.equal("disclosure" in heroArtManifest, false, "the manifest has no caption copy");
  const spec = JSON.parse(readFileSync(resolve(root, "content/filament-guide/hero/hero.json"), "utf8"));
  assert.equal("disclosure" in spec, false, "hero.json has no caption copy");
});

test("home links the free filament guide from the materials section, and llms.txt lists it", () => {
  const materials = homeHtml.match(/3D Printing and Engraving Materials[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(materials, /<a[^>]*href="\/filament-guide"[^>]*>Free Filament Guide<\/a>/);
  assert.match(materials, /<a[^>]*href="\/filament-guide"[^>]*>the Filament Guide<\/a>/, "the paragraph links the guide");
  assert.match(materials, /a range of filaments/);
  for (const filament of ["PLA", "PETG", "ABS", "ASA", "TPU", "Nylon"]) {
    assert.ok(!new RegExp(`\\b${filament}\\b`).test(materials), `materials copy names no specific filament (${filament})`);
  }
  assert.doesNotMatch(homeHtml, /Materials We Engrave/, "control: the old heading is gone");
  assert.doesNotMatch(heroHtml, /href="\/filament-guide"/, "the hero stays uncluttered");
  const llms = readFileSync(resolve(root, "public/llms.txt"), "utf8");
  assert.match(llms, /\]\(https:\/\/www\.stlouiscreations\.com\/filament-guide\): /);
});
