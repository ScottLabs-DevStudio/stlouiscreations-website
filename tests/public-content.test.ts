import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import sitemap from "@/app/sitemap";
import { metadata as cancelMetadata } from "@/app/shop/cancel/page";
import { metadata as successMetadata } from "@/app/shop/success/page";
import { getBrandLinks, parseEbayStoreUrl } from "@/lib/brand-links";
import { businessFacts, navLinks } from "@/lib/constants";
import { getSiteJsonLd } from "@/lib/seo";
import nextConfig from "../next.config.mjs";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

function sourceFiles(dir: string): string[] {
  return readdirSync(resolve(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(resolve(root, path)).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|mjs|txt|json|md)$/.test(name) ? [path] : [];
  });
}

const publicSources = ["app", "components", "lib", "public"].flatMap(sourceFiles);

test("no public page, schema, or file publishes the studio street address", () => {
  assert.ok(publicSources.length > 50);
  for (const path of publicSources) {
    const source = read(path);
    assert.ok(!/Southern Hills|63025/i.test(source), `street address found in ${path}`);
    assert.ok(!source.includes("streetAddress"), `streetAddress found in ${path}`);
  }
  assert.ok(!JSON.stringify(getSiteJsonLd()).includes("streetAddress"));
});

test("policy pages use city-level studio wording", () => {
  assert.match(businessFacts.location.studio, /^Eureka, MO, in the St\. Louis Metro$/);
  for (const path of [
    "app/shipping/page.tsx",
    "app/privacy-policy/page.tsx",
    "app/terms/page.tsx",
    "app/refund-policy/page.tsx",
  ]) {
    assert.ok(read(path).includes("businessFacts.location.studio"), `${path} lacks studio wording`);
  }
});

test("privacy policy describes GA4 only, with no Meta Pixel and no dashes", () => {
  const privacy = read("app/privacy-policy/page.tsx");

  assert.ok(privacy.includes("Google Analytics 4"));
  assert.ok(!/\bMeta\b|Facebook|Instagram/.test(privacy), "privacy policy mentions Meta");
  assert.ok(!/[\u2013\u2014]/.test(privacy), "privacy policy contains an en or em dash");
});

test("/holiday permanently redirects to /shop", async () => {
  const redirects = await nextConfig.redirects?.();
  const holiday = redirects?.find((redirect) => redirect.source === "/holiday");

  assert.deepEqual(holiday, { source: "/holiday", destination: "/shop", permanent: true });
  assert.equal(existsSync(resolve(root, "app/holiday/page.tsx")), false);
});

test("/holiday is gone from nav, sitemap, and llms.txt", () => {
  assert.ok(!navLinks.some((link) => link.href.startsWith("/holiday")));
  assert.ok(!sitemap().some((entry) => entry.url.includes("/holiday")));
  assert.ok(!read("public/llms.txt").includes("/holiday"));
});

test("checkout result pages are noindex, nofollow", () => {
  for (const metadata of [successMetadata, cancelMetadata]) {
    assert.deepEqual(metadata.robots, { index: false, follow: false });
  }
});

test("footer has no generic Amazon or eBay homepage links", () => {
  const footer = read("components/layout/Footer.tsx");
  assert.ok(!/amazon\.com|ebay\.com/i.test(footer));

  const unset = getBrandLinks(undefined);
  assert.deepEqual(unset.map((link) => link.label), ["JDS Direct, LLC"]);
  assert.ok(!unset.some((link) => /amazon|ebay/i.test(link.href)));
});

test("footer shows the eBay store only for a specific https ebay.com URL", () => {
  const store = "https://www.ebay.com/str/stlouiscreations";

  assert.equal(parseEbayStoreUrl(store), store);
  assert.deepEqual(getBrandLinks(store)[0], { label: "eBay Store", href: store });

  for (const rejected of [
    "",
    "   ",
    "not a url",
    "https://www.ebay.com",
    "https://www.ebay.com/",
    "http://www.ebay.com/str/stlouiscreations",
    "https://ebay.com.evil.example/str/x",
    "https://www.amazon.com/shops/x",
    "javascript:alert(1)",
  ]) {
    assert.equal(parseEbayStoreUrl(rejected), null, `accepted ${rejected}`);
    assert.equal(getBrandLinks(rejected).length, 1);
  }
});
