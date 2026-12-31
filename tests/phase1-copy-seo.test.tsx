import "./helpers/react-global";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import type { Metadata } from "next";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage, { metadata as homeMeta } from "@/app/page";
import ServicesPage, { metadata as servicesMeta } from "@/app/services/page";
import FundraisersPage, { metadata as fundraisersMeta } from "@/app/fundraisers/page";
import { metadata as shopMeta } from "@/app/shop/page";
import CatalogsPage, { metadata as catalogsMeta } from "@/app/catalogs/page";
import AboutPage, { metadata as aboutMeta } from "@/app/about/page";
import MaterialsPage, { metadata as materialsMeta } from "@/app/materials/page";
import MaterialDetailPage, {
  generateMetadata as materialMetadata,
} from "@/app/materials/[slug]/page";
import { homeMetadata, siteConfig } from "@/lib/constants";
import { getSiteJsonLd } from "@/lib/seo";
import { topicHubs } from "@/lib/topic-hubs";
import nextConfig, { enforcedCsp, reportOnlyCsp } from "../next.config.mjs";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const brand = " | St. Louis Creations";

const pages = [
  {
    path: "/",
    meta: homeMeta,
    rendered: "St. Louis 3D Printing & Laser Engraving | Bulk Orders",
    description:
      "St. Louis Creations offers 3D printing for custom parts and prototypes, plus laser engraved corporate gifts and fundraiser orders in the St. Louis Metro.",
  },
  {
    path: "/services",
    meta: servicesMeta,
    rendered: `St. Louis Laser Engraving Services${brand}`,
    description:
      "Laser Engraving, marking, and etching in St. Louis for bulk corporate gifts, awards, and fundraiser products. Serving St. Louis, MO / St. Louis Metro.",
  },
  {
    path: "/fundraisers",
    meta: fundraisersMeta,
    rendered: `Fundraiser Products in St. Louis${brand}`,
    description:
      "Engraved fundraiser products for schools, teams, clubs, and nonprofits in St. Louis, MO / St. Louis Metro. Bottles, wood and slate gifts, awards.",
  },
  {
    path: "/shop",
    meta: shopMeta,
    rendered: `Shop Corporate Gifts & Fundraisers${brand}`,
    description:
      "Shop engraved corporate gifts, awards, drinkware, and fundraiser items from St. Louis Creations, personalized with names, logos, or artwork.",
  },
  {
    path: "/catalogs",
    meta: catalogsMeta,
    rendered: `Corporate Gift and Award Catalogs${brand}`,
    description:
      "Browse bulk order catalogs from St. Louis Creations: drinkware, sports and corporate awards, crystal and glass, leatherette, and personalized gifts.",
  },
  {
    path: "/about",
    meta: aboutMeta,
    rendered: `About Our Veteran-Owned Studio${brand}`,
    description:
      "St. Louis Creations is a veteran-owned studio in St. Louis, MO producing corporate gifts, fundraiser products, and bulk engraved orders.",
  },
  {
    path: "/materials",
    meta: materialsMeta,
    rendered: `Materials for Corporate Gifts${brand}`,
    description:
      "Materials for corporate gifts, fundraiser products, and bulk orders in St. Louis: acrylic, wood, glass, metal, leather, stone, fabric, and rubber.",
  },
  {
    path: "/materials/wood",
    meta: materialMetadata({ params: { slug: "wood" } }),
    rendered: `Wood Corporate Gifts in St. Louis${brand}`,
    description:
      "Bulk wood corporate gifts, awards, and fundraiser items in St. Louis, MO. Coasters, boards, signs, and plaques, with proofs approved before production.",
  },
  {
    path: "/materials/leather",
    meta: materialMetadata({ params: { slug: "leather" } }),
    rendered: `Leather Corporate Gifts in St. Louis${brand}`,
    description:
      "Bulk leather corporate gifts and fundraiser items in St. Louis, MO: portfolios, journals, wallets, and more, personalized with proofs before production.",
  },
];

/** Resolves a page title the way the root layout template renders it. */
function renderedTitle(meta: Metadata): string {
  const title = meta.title;
  if (typeof title === "string") return `${title}${brand}`;
  if (title && typeof title === "object" && "absolute" in title && title.absolute) {
    return title.absolute;
  }
  throw new Error(`unsupported title: ${JSON.stringify(title)}`);
}

const html = (element: ReactElement) => renderToStaticMarkup(element);

/**
 * Server HTML for each Phase 1 route. /shop loads its catalog from Postgres,
 * so its page and client sources stand in for rendered markup.
 */
const renderedPages: Record<string, string> = {
    "/": html(<HomePage />),
    "/services": html(<ServicesPage />),
    "/fundraisers": html(<FundraisersPage />),
    "/shop": `${read("app/shop/page.tsx")}\n${read("app/shop/ShopClient.tsx")}`,
    "/catalogs": html(<CatalogsPage />),
    "/about": html(<AboutPage />),
    "/materials": html(<MaterialsPage />),
    "/materials/wood": html(<MaterialDetailPage params={{ slug: "wood" }} />),
    "/materials/leather": html(<MaterialDetailPage params={{ slug: "leather" }} />),
};


const h1 = (markup: string) =>
  markup.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, "") ?? "";

test("Phase 1 pages publish the approved titles and meta descriptions", () => {
  assert.equal(homeMetadata.title, pages[0].rendered);
  assert.equal(homeMetadata.description, pages[0].description);
  for (const page of pages) {
    assert.equal(renderedTitle(page.meta), page.rendered, `${page.path} title`);
    assert.equal(page.meta.description, page.description, `${page.path} description`);
  }
});

test("Open Graph and Twitter titles equal the full branded title", () => {
  for (const page of pages) {
    const og = page.meta.openGraph as { title?: string; description?: string };
    const twitter = page.meta.twitter as { title?: string; description?: string };
    assert.equal(og.title, page.rendered, `${page.path} og:title`);
    assert.equal(og.description, page.description, `${page.path} og:description`);
    assert.equal(twitter.title, page.rendered, `${page.path} twitter:title`);
    assert.equal(twitter.description, page.description, `${page.path} twitter:description`);
  }
});

test("Phase 1 pages render the approved H1s", () => {
  const rendered = renderedPages;
  const expected: Record<string, string> = {
    "/": "3D printing and laser engraving for business",
    "/services": "Laser Engraving Services in St. Louis for Corporate Gifts and Bulk Orders",
    "/about": "A Veteran-Owned Studio for Corporate Gifts and Fundraisers in St. Louis",
    "/materials": "Materials for Corporate Gifts, Fundraisers, and Bulk Orders",
    "/materials/wood": "Wood Corporate Gifts and Fundraiser Items in St. Louis",
    "/materials/leather": "Leather Corporate Gifts and Fundraiser Items in St. Louis",
  };
  for (const [path, heading] of Object.entries(expected)) {
    assert.equal(h1(rendered[path]).replace(/\s+/g, " ").trim(), heading, `${path} H1`);
  }
});

test("/about keeps Veteran-Owned in the title, meta description, and H1", () => {
  const rendered = renderedPages;
  assert.match(renderedTitle(aboutMeta), /Veteran-Owned/);
  assert.match(String(aboutMeta.description), /veteran-owned/i);
  assert.match(h1(rendered["/about"]), /Veteran-Owned/);
});

test("/services keeps the engraving anchor and every 3D printing topic guide link", () => {
  const markup = renderedPages["/services"];
  assert.match(markup, /id="engraving"/);
  assert.match(markup, /id="printing"/);
  const printingHubs = topicHubs.filter((hub) => /3d-printing/.test(hub.slug));
  assert.ok(printingHubs.length >= 2, "expected 3D printing topic guides to exist");
  for (const hub of topicHubs) {
    assert.ok(markup.includes(`href="/topics/${hub.slug}"`), `missing topic link ${hub.slug}`);
  }
});

test("engraving intent links in-body to /services#engraving from every Phase 1 page", () => {
  const rendered = renderedPages;
  assert.match(
    rendered["/"],
    /<a[^>]*href="\/services"[^>]*>See 3D printing and engraving services/,
    "home's combined 3D printing and engraving card links the whole services page",
  );
  for (const path of [
    "/fundraisers",
    "/shop",
    "/catalogs",
    "/about",
    "/materials",
    "/materials/wood",
    "/materials/leather",
  ]) {
    const main = rendered[path];
    assert.ok(main.includes('href="/services#engraving"'), `${path} lacks /services#engraving`);
  }
});

const bannedClaims = [
  /digital fabrication/i,
  /\bMOPA\b/i,
  /fiber laser/i,
  /\bCO2\b/i,
  /galvo/i,
  /\b\d+\s?(?:W|[Ww]atts?)\b/,
  /one-off/i,
  /additive manufactur/i,
  /laser[- ]cut/i,
  /gasket/i,
];

function findBannedClaims(text: string): string[] {
  return bannedClaims.filter((pattern) => pattern.test(text)).map(String);
}

test("banned-claim detector catches each banned phrase (control)", () => {
  assert.deepEqual(findBannedClaims("Corporate gifts produced in bulk."), []);
  for (const sample of [
    "a digital fabrication studio",
    "MOPA color marking",
    "our fiber laser",
    "CO2 tube",
    "galvo head",
    "a 60W source",
    "a one-off gift",
    "additive manufacturing",
    "laser-cut acrylic",
    "rubber gaskets",
  ]) {
    assert.equal(findBannedClaims(sample).length, 1, sample);
  }
});

function sourceFiles(dir: string): string[] {
  return readdirSync(resolve(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(resolve(root, path)).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|txt)$/.test(name) ? [path] : [];
  });
}

/** The /services topic-guide block is kept verbatim from lib/topic-hubs.ts per the handoff. */
const withoutTopicGuides = (markup: string) =>
  markup.replace(/<section id="printing"[\s\S]*?<\/section>/, "");

const equipmentClaims = bannedClaims.slice(0, 6);

test("site copy makes no digital fabrication, one-off, or equipment claims", () => {
  for (const [path, markup] of Object.entries(renderedPages)) {
    assert.deepEqual(
      findBannedClaims(withoutTopicGuides(markup)),
      [],
      `${path} renders a banned claim`
    );
  }
  assert.notEqual(withoutTopicGuides(renderedPages["/services"]), renderedPages["/services"]);

  const topicCopy = read("lib/topic-hubs.ts");
  for (const pattern of equipmentClaims) {
    assert.ok(!pattern.test(topicCopy), `topic guides contain ${pattern}`);
  }

  const files = [
    ...sourceFiles("app").filter((path) => !path.startsWith(join("app", "blog", "[slug]"))),
    ...sourceFiles("components"),
    "lib/constants.ts",
    "lib/seo.ts",
    "lib/material-content.ts",
    "public/llms.txt",
  ];
  assert.ok(files.length > 40);
  for (const path of files) {
    assert.deepEqual(findBannedClaims(read(path)), [], `${path} contains a banned claim`);
  }
  assert.deepEqual(findBannedClaims(JSON.stringify(getSiteJsonLd())), []);
});

test("llms.txt matches the approved positioning and page descriptions", () => {
  const llms = read("public/llms.txt");
  assert.ok(llms.includes(`> ${siteConfig.description}`));
  assert.match(llms, /veteran-owned/i);
  for (const page of pages) {
    const url = `https://www.stlouiscreations.com${page.path === "/" ? "" : page.path}`;
    assert.ok(llms.includes(`](${url}): ${page.description}`), `llms.txt entry for ${page.path}`);
  }
  for (const hub of topicHubs) {
    assert.ok(llms.includes(`/topics/${hub.slug}`), `llms.txt keeps topic guide ${hub.slug}`);
  }
});

test("site JSON-LD describes 3D printing and laser engraving with the home description", () => {
  const graph = getSiteJsonLd()["@graph"] as Array<Record<string, unknown>>;
  const business = graph.find((node) => (node["@type"] as string[]).includes?.("Organization"));
  assert.ok(business);
  assert.equal(business.description, homeMeta.description);
  assert.match(String(business.description), /3D printing/);
  assert.match(String(business.description), /laser engraved/);
  assert.notEqual(business.description, siteConfig.description, "control: no longer the engraving-only site description");
  assert.ok(JSON.stringify(business.areaServed).includes("St. Louis Metro"));
});

test("security headers apply to every route without blocking GA4, Cloudinary, or Stripe", async () => {
  assert.ok(nextConfig.headers, "next.config.mjs must define headers()");
  const rules = await nextConfig.headers();
  assert.equal(rules.length, 1);
  assert.equal(rules[0].source, "/:path*");
  const headers = new Map(rules[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]));

  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(headers.get("X-Frame-Options"), "DENY");
  assert.match(String(headers.get("Permissions-Policy")), /camera=\(\)/);
  assert.equal(headers.get("Content-Security-Policy"), enforcedCsp);
  assert.equal(headers.get("Content-Security-Policy-Report-Only"), reportOnlyCsp);

  // Enforced policy only restricts framing and plugins, never resource loading.
  for (const directive of ["default-src", "script-src", "connect-src", "img-src", "font-src", "style-src", "frame-src", "form-action"]) {
    assert.ok(!enforcedCsp.includes(directive), `enforced CSP must not set ${directive}`);
  }
  assert.match(enforcedCsp, /frame-ancestors 'none'/);

  const directive = (name: string) =>
    reportOnlyCsp.split("; ").find((part) => part.startsWith(`${name} `)) ?? "";
  assert.match(directive("script-src"), /https:\/\/www\.googletagmanager\.com/);
  assert.match(directive("script-src"), /https:\/\/js\.stripe\.com/);
  assert.match(directive("connect-src"), /https:\/\/www\.google-analytics\.com/);
  assert.match(directive("connect-src"), /https:\/\/api\.stripe\.com/);
  assert.match(directive("img-src"), /https:\/\/res\.cloudinary\.com/);
  assert.match(directive("img-src"), /https:\/\/cdn\.shopify\.com/);
  assert.match(directive("font-src"), /'self'/);
  assert.match(directive("frame-src"), /https:\/\/checkout\.stripe\.com/);
  assert.match(directive("form-action"), /https:\/\/checkout\.stripe\.com/);
});
