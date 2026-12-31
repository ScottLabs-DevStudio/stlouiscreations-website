import "./helpers/react-global";
import assert from "node:assert/strict";
import test from "node:test";
import { isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FilamentGuidePage from "@/app/filament-guide/page";
import { pdfCredits } from "@/lib/filament-guide/credits";
import { loadFilamentGuide } from "@/lib/filament-guide/guide-content";
import { AI_RENDER_NOTE, creditLines, CREDITS_NOTE, loadImageSources } from "@/lib/filament-guide/image-sources";
import { PDF_COVER_PHOTO, PDF_IMAGE_FILES } from "@/lib/filament-guide/material-visuals";
import { FilamentGuideDocument, type GuideImage } from "@/scripts/filament-guide-pdf/template";

const sources = loadImageSources();

/** Expands function components and collects every Image src and Text string in a react-pdf tree. */
function walk(node: ReactNode, images: unknown[], texts: string[]) {
  if (node == null || typeof node === "boolean") return;
  if (typeof node === "string" || typeof node === "number") {
    texts.push(String(node));
    return;
  }
  if (Array.isArray(node)) {
    for (const child of node) walk(child, images, texts);
    return;
  }
  if (!isValidElement(node)) return;
  const props = node.props as { src?: unknown; children?: ReactNode };
  if (typeof node.type === "function") {
    walk((node.type as (p: unknown) => ReactNode)(props), images, texts);
    return;
  }
  if (node.type === "IMAGE") images.push(props.src);
  const before = texts.length;
  walk(props.children, images, texts);
  if (node.type === "TEXT" && texts.length - before > 1) texts.push(texts.splice(before).join(""));
}

test("the PDF credits page lists every image file the PDF shows, and only those", () => {
  const photos = Object.fromEntries(
    PDF_IMAGE_FILES.map((file) => [file, { data: Buffer.from(file), format: "jpg" } satisfies GuideImage]),
  );
  const logo: GuideImage = { data: Buffer.from("logo"), format: "png" };
  const images: unknown[] = [];
  const texts: string[] = [];
  walk(
    FilamentGuideDocument({
      guide: loadFilamentGuide(),
      quoteUrl: "https://example.com/contact",
      siteUrl: "https://example.com",
      brandName: "St. Louis Creations",
      descriptor: "Corporate Gifts and Fundraisers",
      logo,
      photos,
      coverPhoto: { file: PDF_COVER_PHOTO, credit: "Cover photo credit" },
      credits: pdfCredits(sources),
      creditsNote: CREDITS_NOTE,
    }),
    images,
    texts,
  );

  const shown = new Set(images.filter((src) => src !== logo).map((src) => (src as GuideImage).data.toString()));
  assert.ok(shown.size > 0 && !images.includes(undefined), "every image resolves to a photo");
  const credited = new Set(texts.flatMap((text) => /\(([a-z0-9-]+\.jpg)\)$/.exec(text)?.[1] ?? []));
  assert.deepEqual(Array.from(credited).sort(), Array.from(shown).sort());
  assert.ok(shown.has("hero-1.jpg") && !shown.has("hero-2.jpg"), "hero-1 is the cover; hero-2 is web only");

  for (const file of Array.from(shown)) {
    for (const line of creditLines(sources.get(file)!)) assert.ok(texts.includes(line), `${file}: ${line}`);
  }
  assert.ok(texts.some((text) => text.startsWith("Changes: converted from a two-frame MPO")), "hero-1 notes the JPEG conversion");
  assert.ok(!texts.some((text) => /placeholder|draft/i.test(text)), "no placeholders remain");
});

test("/filament-guide credits every photo it shows and links to the credits", () => {
  const html = renderToStaticMarkup(<FilamentGuidePage />);
  const shown = new Set(
    Array.from(html.matchAll(/\/images\/filament-guide\/([a-z0-9-]+?)-\d+\.(?:webp|avif)/g), (match) => `${match[1]}.jpg`),
  );
  const credited = new Set(Array.from(html.matchAll(/data-credit-file="([^"]+)"/g), (match) => match[1]));
  assert.ok(shown.size > 0);
  assert.deepEqual(Array.from(credited).sort(), Array.from(shown).sort());
  assert.ok(shown.has("hero-2.jpg") && !shown.has("hero-1.jpg"));
  assert.match(html, /<section[^>]*id="image-credits"/);
  assert.match(html, /<a[^>]*href="#image-credits"[^>]*>Image credits<\/a>/);
  assert.match(html, /<section[^>]*id="image-credits"[^>]*aria-label="Image credits"/);
  assert.equal(html.match(/>Image credits</g)?.length, 1, "the credits label appears once, as the jump link");
  for (const file of Array.from(shown)) {
    const source = sources.get(file)!;
    assert.ok(html.includes(`href="${source.licenseUrl}"`), `${file} links its license`);
    assert.ok(html.includes(`href="${source.sourcePage}"`), `${file} links its source`);
  }
  assert.ok(!/PLACEHOLDER/.test(html), "no placeholders remain");
});

test("the image credits section discloses the AI-generated homepage renders", () => {
  const html = renderToStaticMarkup(<FilamentGuidePage />);
  const credits = html.match(/<section id="image-credits"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.ok(credits.includes(CREDITS_NOTE), "control: the credits section was found");
  assert.ok(credits.includes(`data-ai-render-note="">${AI_RENDER_NOTE}</p>`), "the AI-render note is in the credits section");
  assert.match(AI_RENDER_NOTE, /homepage hero images and the 3D printed parts card image are AI-generated concept renders/);
  assert.doesNotMatch(AI_RENDER_NOTE, /[\u2013\u2014]| - /, "no dashes");
  const outside = html.replace(credits, "");
  assert.ok(!outside.includes(AI_RENDER_NOTE), "the note appears only in the credits section");
});
