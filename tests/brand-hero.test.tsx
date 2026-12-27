import "./helpers/react-global";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import HomePage, { metadata as homeMetadata } from "@/app/page";
import { scCubeAssets } from "@/components/brand/BrandVisuals";
import { heroShowcaseImage } from "@/components/home/HeroSection";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { CartProvider } from "@/lib/cart-context";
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

test("hero shows the daylight studio showcase as a prioritized, sized image", async () => {
  assert.deepEqual(await size(publicFile(heroShowcaseImage.src)), {
    width: heroShowcaseImage.width,
    height: heroShowcaseImage.height,
    format: "webp",
  });
  const img = heroHtml.match(/<img[^>]*hero-studio-daylight[^>]*>/)?.[0];
  assert.ok(img, "hero renders the showcase image");
  assert.match(img, /width="1152"/);
  assert.match(img, /height="864"/);
  assert.match(img, /fetchPriority="high"|fetchpriority="high"/);
  assert.doesNotMatch(img, /loading="lazy"/);
  assert.match(img, /alt="Engraved tumblers/);
});

test("header and hero use the approved Phase 1 CTA wording and targets", () => {
  assert.deepEqual(linkTo(headerHtml, "Start a Quote"), ["/contact"]);
  assert.deepEqual(linkTo(heroHtml, "Start a Quote"), ["/contact"]);
  assert.deepEqual(linkTo(heroHtml, "Browse the Shop"), ["/shop"]);
  assert.deepEqual(linkTo(heroHtml, "Request a Bulk Quote"), []);
  assert.deepEqual(linkTo(heroHtml, "Browse Bulk Catalog"), []);
});

test("hero callouts and trust strip carry no numeric stats", () => {
  const text = heroHtml.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ");
  for (const label of [
    "Proof Before Production",
    "Corporate and Fundraiser Orders",
    "Bulk Orders",
    "St. Louis, MO",
    "Serving the St. Louis Metro",
  ]) {
    assert.ok(text.includes(label), `hero shows ${label}`);
  }
  const hasDigit = (s: string) => /\d/.test(s);
  assert.ok(hasDigit("8 material families"), "control: the digit check catches a stat");
  assert.ok(!hasDigit(text), "hero copy should not show numbers");
  const trust = heroHtml.match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? "";
  assert.equal((trust.match(/<li/g) ?? []).length, 3);
});
