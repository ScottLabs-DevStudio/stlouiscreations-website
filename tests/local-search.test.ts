import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { businessFacts, siteConfig, socialLinks } from "@/lib/constants";
import {
  absoluteUrl,
  canonicalHost,
  createPageMetadata,
  getSiteJsonLd,
} from "@/lib/seo";

const expectedHost = "https://www.stlouiscreations.com";
const nonCanonicalHostPattern = /https:\/\/stlouiscreations\.com(?:\/|\b)/;

function collectStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

test("uses the resolving www host for metadata and structured data", () => {
  assert.equal(siteConfig.url, expectedHost);
  assert.equal(canonicalHost, expectedHost);
  assert.equal(absoluteUrl(), `${expectedHost}/`);
  assert.equal(absoluteUrl("services"), `${expectedHost}/services`);

  const metadata = createPageMetadata({
    title: "Services",
    description: "Local fabrication services",
    path: "/services",
  });
  assert.equal(metadata.alternates?.canonical, `${expectedHost}/services`);
  assert.equal(
    (metadata.openGraph as { url?: string } | undefined)?.url,
    `${expectedHost}/services`
  );

  const siteUrls = collectStrings(getSiteJsonLd()).filter((value) =>
    /^https?:\/\/(?:www\.)?stlouiscreations\.com(?:\/|$)/.test(value)
  );
  assert.ok(siteUrls.length > 0);
  for (const url of siteUrls) {
    assert.ok(url.startsWith(expectedHost), `non-canonical schema URL: ${url}`);
  }
});

test("publishes only confirmed visible local business facts in schema", () => {
  const graph = getSiteJsonLd()["@graph"] as Array<Record<string, unknown>>;
  const business = graph.find((node) =>
    Array.isArray(node["@type"]) &&
    (node["@type"] as string[]).includes("LocalBusiness")
  );

  assert.ok(business);
  assert.equal(businessFacts.phone.display, "(314) 350-0006");
  assert.equal(businessFacts.phone.href, "tel:+13143500006");
  assert.equal(businessFacts.phone.schema, "+1-314-350-0006");
  assert.equal(business.telephone, businessFacts.phone.schema);
  assert.deepEqual(business.address, {
    "@type": "PostalAddress",
    addressLocality: businessFacts.location.locality,
    addressRegion: businessFacts.location.region,
    addressCountry: businessFacts.location.country,
  });
  assert.deepEqual(business.openingHoursSpecification, [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: businessFacts.hours.weekdays,
      opens: businessFacts.hours.opens,
      closes: businessFacts.hours.closes,
    },
  ]);
  assert.deepEqual(business.areaServed, [
    {
      "@type": "City",
      name: businessFacts.location.locality,
    },
    {
      "@type": "Place",
      name: "St. Louis Metro",
    },
  ]);
  assert.deepEqual(
    business.sameAs,
    [socialLinks.facebook, socialLinks.instagram].filter(Boolean)
  );

  for (const property of [
    "priceRange",
    "review",
    "aggregateRating",
    "hasMap",
  ]) {
    assert.equal(
      property in business,
      false,
      `LocalBusiness schema must not claim unsupported ${property}`
    );
  }
});

test("renders the footer service area from site config", async () => {
  const source = await readFile(
    resolve(process.cwd(), "components/layout/Footer.tsx"),
    "utf8"
  );

  assert.equal(siteConfig.serviceArea, "St. Louis, MO / St. Louis Metro");
  assert.match(source, /\{siteConfig\.serviceArea\}/);
  assert.doesNotMatch(source, /Creatively engineered/);
});

test("uses the www host for every sitemap entry and robots sitemap", () => {
  const entries = sitemap();
  assert.ok(entries.length > 0);
  for (const entry of entries) {
    assert.ok(entry.url.startsWith(expectedHost), `non-canonical sitemap URL: ${entry.url}`);
  }
  assert.equal(robots().sitemap, `${expectedHost}/sitemap.xml`);
});

test("publishes the Creations DID as the only public site phone", async () => {
  const retiredDidDigits = [5, 7, 3, 5, 0, 0, 0, 0, 6, 4].join("");
  const files = [
    "lib/constants.ts",
    "lib/seo.ts",
    "lib/contact/quote-request.ts",
    "lib/contact/contact-handler.ts",
    "lib/microsoft-graph-mail.ts",
    "public/llms.txt",
    "app/contact/page.tsx",
    "components/layout/Footer.tsx",
    "components/contact/QuoteForm.tsx",
    "app/terms/page.tsx",
    "app/privacy-policy/page.tsx",
    "app/shipping/page.tsx",
    "app/refund-policy/page.tsx",
    "docs/telnyx-voicemail-pilot.md",
  ];

  for (const file of files) {
    const source = await readFile(resolve(process.cwd(), file), "utf8");
    const digits = source.replace(/\D/g, "");
    assert.equal(
      digits.includes(retiredDidDigits),
      false,
      `${file} still shows the retired public phone`,
    );
  }
});

test("keeps public and runtime site links free of the non-www host", async () => {
  const files = [
    "app/layout.tsx",
    "app/privacy-policy/page.tsx",
    "public/llms.txt",
    "public/brand/README.md",
    ".env.example",
  ];

  for (const file of files) {
    const source = await readFile(resolve(process.cwd(), file), "utf8");
    assert.doesNotMatch(source, nonCanonicalHostPattern, `${file} contains a non-www URL`);
  }
});

test("publishes concrete local service-fit and quote-readiness guidance", async () => {
  const servicesSource = await readFile(
    resolve(process.cwd(), "app/services/page.tsx"),
    "utf8"
  );
  const contactSource = await readFile(
    resolve(process.cwd(), "app/contact/page.tsx"),
    "utf8"
  );
  const combined = `${servicesSource}\n${contactSource}`.toLowerCase();

  assert.match(servicesSource, /Laser Engraving, Laser Marking, and Etching/);
  assert.match(servicesSource, /How an Order Works/);
  assert.match(contactSource, /Request a St\. Louis quote/);
  assert.match(contactSource, /Artwork or logo files/);
  assert.match(contactSource, /Quantity and personalization/);
  assert.match(contactSource, /Intended use and finish/);
  assert.match(siteConfig.description, /St\. Louis, MO \/ St\. Louis Metro/);
  assert.match(siteConfig.description, /bulk laser engraving/);
  assert.doesNotMatch(siteConfig.description, /digital fabrication/i);

  for (const phrase of [
    "in today's fast-paced",
    "game-changer",
    "unlock your potential",
    "elevate your brand",
    "seamless experience",
  ]) {
    assert.equal(combined.includes(phrase), false, `local copy contains filler: ${phrase}`);
  }
});
