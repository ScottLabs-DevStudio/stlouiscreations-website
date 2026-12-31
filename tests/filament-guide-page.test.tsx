import "./helpers/react-global";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import FilamentGuidePage, { metadata } from "@/app/filament-guide/page";
import { loadLandingCopy } from "@/lib/filament-guide/copy";
import sitemap from "@/app/sitemap";

const html = renderToStaticMarkup(<FilamentGuidePage />);
const copy = loadLandingCopy();
const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

test("/filament-guide has one H1 and the approved title, description, and canonical", () => {
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.ok(text.includes(copy.h1));
  assert.deepEqual(metadata.title, { absolute: copy.metaTitle });
  assert.equal(metadata.description, copy.metaDescription);
  assert.equal(metadata.alternates?.canonical, "https://www.stlouiscreations.com/filament-guide");
  assert.ok(sitemap().some((entry) => entry.url === "https://www.stlouiscreations.com/filament-guide"));
});

test("lead form has labelled name, email, optional company, and required need fields", () => {
  for (const [name, field] of [
    ["name", copy.fields.name],
    ["email", copy.fields.email],
    ["company", copy.fields.company],
    ["need", copy.fields.need],
  ] as const) {
    const id = html.match(new RegExp(`<(?:input|textarea)[^>]*name="${name}"[^>]*id="([^"]+)"|<(?:input|textarea)[^>]*id="([^"]+)"[^>]*name="${name}"`));
    assert.ok(id, `${name} control rendered`);
    const controlId = id[1] ?? id[2];
    assert.match(html, new RegExp(`<label[^>]*for="${controlId}"[^>]*>[\\s\\S]*?${field.label.replace("?", "\\?")}`), `${name} is labelled`);
  }
  assert.ok(text.includes(copy.submitLabel));
  assert.ok(text.includes(copy.privacyLine));
});

test("honeypot is hidden from people and assistive tech", () => {
  const honeypot = html.match(/<input[^>]*name="website"[^>]*>/)?.[0] ?? "";
  assert.ok(honeypot, "honeypot rendered");
  assert.match(honeypot, /tabindex="-1"|tabIndex="-1"/);
  assert.match(honeypot, /autocomplete="off"|autoComplete="off"/);
  const wrapper = html.match(/<div aria-hidden="true"[^>]*>(?:(?!<\/div>)[\s\S])*name="website"/)?.[0] ?? "";
  assert.ok(wrapper, "honeypot sits in an aria-hidden wrapper");
  assert.match(wrapper, /-left-\[10000px\]/, "and is moved off-screen");
});

test("landing page loads no third-party scripts or HubSpot embeds", () => {
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /hubspot|hs-scripts|hsforms/i);
  assert.doesNotMatch(html, /\.pdf"/, "the PDF is not linked from page source");
});
