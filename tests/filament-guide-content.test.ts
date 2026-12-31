import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { loadHeroCopy, loadLandingCopy, parseHeroCopy } from "@/lib/filament-guide/copy";
import {
  GUIDE_QUOTE_URL,
  imageForSection,
  loadFilamentGuide,
  parseCredits,
  uncreditedImages,
} from "@/lib/filament-guide/guide-content";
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

test("section images match by exact slug or number, never by slug prefix", () => {
  const [pla] = loadFilamentGuide().sections;
  assert.equal(pla.slug, "pla");
  assert.equal(imageForSection(pla, ["pla-plus-tough-pla.jpg", "pla.webp"]), "pla.webp");
  assert.equal(imageForSection(pla, ["pla-plus-tough-pla.jpg"]), undefined);
  assert.equal(imageForSection(pla, ["01-printed-bracket.jpg"]), "01-printed-bracket.jpg");
});

test("every image needs a SOURCES.md credit", () => {
  assert.deepEqual(uncreditedImages(["pla.jpg", "abs.jpg"], "- pla.jpg: Photo by A (CC BY 4.0)"), ["abs.jpg"]);
  assert.deepEqual(uncreditedImages(["pla.jpg"], undefined), ["pla.jpg"]);
  assert.deepEqual(uncreditedImages([], undefined), []);
});

test("credits parser keeps headings, list items, table rows, and URLs", () => {
  const blocks = parseCredits(
    "# Sources\n\nAll photos licensed.\n\n- pla.jpg: [Photo](https://example.com/p) by A\n\n| File | Credit |\n| --- | --- |\n| abs.jpg | **B**, CC0 |\n",
  );
  assert.deepEqual(blocks, [
    { kind: "heading", text: "Sources" },
    { kind: "paragraph", text: "All photos licensed." },
    { kind: "item", text: "pla.jpg: Photo (https://example.com/p) by A" },
    { kind: "item", text: "File: abs.jpg; Credit: B, CC0" },
  ]);
});

test("the generated guide PDF is committed outside public/ with the quote link and no pricing", () => {
  assert.ok(!GUIDE_PDF_PATH.startsWith("public/"), "the PDF is not publicly linkable");
  const pdf = readFileSync(resolve(root, GUIDE_PDF_PATH));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.includes(`/URI (${GUIDE_QUOTE_URL})`), "Get a Quote links to the live quote route");
  assert.ok(!existsSync(resolve(root, "public/filament-guide.pdf")));
});
