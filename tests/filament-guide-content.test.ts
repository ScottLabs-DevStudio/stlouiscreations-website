import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { loadHeroCopy, loadLandingCopy, parseHeroCopy } from "@/lib/filament-guide/copy";
import { GUIDE_QUOTE_URL, loadFilamentGuide } from "@/lib/filament-guide/guide-content";
import { creditLines, creditsFor, loadImageSources, parseImageSources } from "@/lib/filament-guide/image-sources";
import {
  cardProperties,
  MATERIAL_TILES,
  SECTION_TILES,
  type CardTile,
} from "@/lib/filament-guide/material-visuals";
import photoManifest from "@/lib/filament-guide/photo-manifest.json";
import sharp from "sharp";
import { GUIDE_PDF_PATH } from "@/lib/filament-guide/paths";

const root = process.cwd();
const copyDir = resolve(root, "content/filament-guide/copy");
const readCopy = (name: string) => readFileSync(resolve(copyDir, name), "utf8");

const BANNED = [
  /digital fabrication/i,
  /gateway arch/i,
  /\bMOPA\b/i,
  /ebay\.com|amazon\.com/i,
  /hubspot/i,
  /\$\s?\d/,
  /\bpric(e|es|ing)\b/i,
  /minimum order|\bMOQ\b/i,
];

test("banned-term detector catches each banned term (control)", () => {
  for (const sample of ["digital fabrication", "the Gateway Arch", "MOPA laser", "amazon.com/x", "HubSpot form", "$25", "pricing", "minimum order"]) {
    assert.ok(BANNED.some((pattern) => pattern.test(sample)), sample);
  }
});

test("delivered copy files carry no banned claims, pricing, or minimums", () => {
  for (const name of ["hero.md", "landing.md", "filament-guide.md"]) {
    const text = readCopy(name);
    for (const pattern of BANNED) assert.doesNotMatch(text, pattern, `${name} matches ${pattern}`);
  }
});

test("fixture: hero.md parses to the approved H1, subhead, and three proof chips", () => {
  const hero = loadHeroCopy();
  assert.equal(hero.h1, "Corporate gifts, fundraiser products, and bulk runs");
  assert.ok(readCopy("hero.md").includes(hero.subhead), "subhead is byte-identical to hero.md");
  assert.deepEqual(hero.proofChips, ["Veteran-owned", "St. Louis Metro", "Proof approved before production"]);
});

test("hero parser rejects copy without three proof chips", () => {
  const broken = readCopy("hero.md").replace(/^- Veteran-owned\n/m, "");
  assert.notEqual(broken, readCopy("hero.md"), "control: the fixture edit applied");
  assert.throws(() => parseHeroCopy(broken));
});

test("fixture: landing.md parses to page metadata, form labels, and messages", () => {
  const landing = loadLandingCopy();
  assert.equal(landing.metaTitle, "The Business Buyer's Filament Guide | St. Louis Creations");
  assert.ok(landing.metaDescription.length <= 170);
  assert.deepEqual(
    [landing.fields.name.label, landing.fields.email.label, landing.fields.company.label, landing.fields.need.label],
    ["Name", "Email", "Company", "What do you need?"],
  );
  assert.equal(landing.submitLabel, "Get the free guide");
  const text = readCopy("landing.md");
  for (const value of [landing.h1, landing.intro, landing.privacyLine, landing.successMessage, ...landing.benefits]) {
    assert.ok(text.includes(value), `landing copy is byte-identical: ${value.slice(0, 40)}`);
  }
});

test("fixture: filament-guide.md parses to ten filaments, a full comparison table, and a quote CTA", () => {
  const guide = loadFilamentGuide();
  assert.equal(guide.sections.length, 10);
  assert.deepEqual(guide.sections.map((section) => section.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const section of guide.sections) assert.ok(section.fields.length >= 3, `${section.name} has its fields`);
  assert.equal(guide.comparison.rows.length, 10);
  for (const row of guide.comparison.rows) assert.equal(row.length, guide.comparison.header.length);
  assert.equal(guide.quoteLabel, "Get a Quote");
  assert.equal(GUIDE_QUOTE_URL, "https://www.stlouiscreations.com/contact?utm_source=filament-guide");
});

const SOURCES_FIXTURE = `# Sources

| File | Subject | Source page URL | Direct image URL | License or terms URL | Required attribution text | Pixel size |
| --- | --- | --- | --- | --- | --- | --- |
| pla.jpg | PLA | https://commons.wikimedia.org/wiki/File:A.jpg | https://upload.wikimedia.org/a.jpg | https://creativecommons.org/licenses/by/2.0 | "A" by B, CC BY 2.0, via Wikimedia Commons | 10 x 10 |
| hero-1.jpg | Hero | https://commons.wikimedia.org/wiki/File:H.jpg | https://upload.wikimedia.org/h.jpg | https://creativecommons.org/licenses/by-sa/2.0 | "H" by K, CC BY-SA 2.0, via Wikimedia Commons. SHARE-ALIKE. | 10 x 10 |
`;

test("credit lines keep the SOURCES.md attribution, source, and license verbatim", () => {
  const sources = parseImageSources(SOURCES_FIXTURE);
  assert.deepEqual(creditLines(sources.get("pla.jpg")!), [
    '"A" by B, CC BY 2.0, via Wikimedia Commons',
    "Source: https://commons.wikimedia.org/wiki/File:A.jpg",
    "License: https://creativecommons.org/licenses/by/2.0",
  ]);
  const hero = creditLines(sources.get("hero-1.jpg")!);
  assert.equal(hero.length, 4);
  assert.match(hero[3], /^Changes: converted from a two-frame MPO file to a single-frame JPEG/);
});

test("a photo without a SOURCES.md row fails instead of shipping uncredited", () => {
  const sources = parseImageSources(SOURCES_FIXTURE);
  assert.throws(() => creditsFor(["pla.jpg", "abs.jpg"], sources), /no credit for abs\.jpg/);
  assert.throws(() => parseImageSources("# Sources\n\nNo table."), /no file table/);
});

test("every guide section has visuals and every tile photo has a real credit", () => {
  const guide = loadFilamentGuide();
  assert.deepEqual(Object.keys(SECTION_TILES).sort(), guide.sections.map((section) => section.slug).sort());
  const sources = loadImageSources();
  for (const tile of MATERIAL_TILES) {
    if (tile.kind === "photo") assert.ok(sources.has(tile.file), `${tile.file} is in SOURCES.md`);
  }
  assert.ok(sources.has("hero-1.jpg") && sources.has("hero-2.jpg"));
});

test("material cards cover the unphotographed materials with table values verbatim", () => {
  const { comparison } = loadFilamentGuide();
  const cards = MATERIAL_TILES.filter((tile): tile is CardTile => tile.kind === "card");
  for (const name of ["Matte PLA", "TPU", "ASA", "Nylon (PA)", "PC", "PETG-CF and PA-CF", "PVA and HIPS"]) {
    assert.ok(cards.some((card) => card.name === name), `${name} has a card`);
  }
  for (const card of cards) {
    const properties = cardProperties(card, comparison);
    assert.ok(properties.length >= 2 && properties.length <= 3, `${card.name} shows 2-3 properties`);
    const row = comparison.rows.find((candidate) => candidate[0] === card.tableRow)!;
    for (const property of properties) assert.ok(row.includes(property.value));
  }
  const tpu = cards.find((card) => card.key === "tpu")!;
  assert.deepEqual(cardProperties(tpu, comparison)[0], { key: "flex", label: "Flexibility", value: "High" });
});

test("web photo renditions keep the source framing and never upscale", async () => {
  const dir = resolve(root, "content/filament-guide/images");
  for (const [file, entry] of Object.entries(photoManifest)) {
    const source = await sharp(resolve(dir, file)).metadata();
    assert.equal(entry.width, source.width, `${file} width`);
    assert.equal(entry.height, source.height, `${file} height`);
    for (const rendition of [...entry.avif, ...entry.webp]) {
      assert.ok(rendition.width <= entry.width, `${rendition.src} is not upscaled`);
      const out = await sharp(resolve(root, "public", rendition.src.slice(1))).metadata();
      assert.equal(out.width, rendition.width);
      assert.ok(Math.abs(out.height! / out.width! - entry.height / entry.width) < 0.01, `${rendition.src} is uncropped`);
    }
  }
  assert.ok(!("hero-1.jpg" in photoManifest), "hero-1 is the PDF cover only");
});

test("the generated guide PDF is committed outside public/ with the quote link and no pricing", () => {
  assert.ok(!GUIDE_PDF_PATH.startsWith("public/"), "the PDF is not publicly linkable");
  const pdf = readFileSync(resolve(root, GUIDE_PDF_PATH));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.includes(`/URI (${GUIDE_QUOTE_URL})`), "Get a Quote links to the live quote route");
  assert.ok(!existsSync(resolve(root, "public/filament-guide.pdf")));
});
