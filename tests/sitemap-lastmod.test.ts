import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import sitemap from "@/app/sitemap";
import { blogPosts } from "@/lib/blog-posts";
import { contentDate, contentLastModified } from "@/lib/content-dates";

const isoDay = (value: string | Date | undefined) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : undefined;

test("sitemap lastmod values are stable content dates, not the build clock", (t) => {
  const first = sitemap().map((entry) => [entry.url, isoDay(entry.lastModified)]);
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2031-01-01T12:00:00Z") });
  const later = sitemap().map((entry) => [entry.url, isoDay(entry.lastModified)]);
  t.mock.timers.reset();

  assert.deepEqual(later, first);

  const knownDays = new Set([...Object.values(contentLastModified), ...blogPosts.map((post) => post.date)]);
  for (const [url, day] of first) {
    assert.ok(day && knownDays.has(day), `${url} has non-content lastmod ${day}`);
  }
});

test("blog posts use their publish dates and the blog index uses the newest post", () => {
  const entries = new Map(sitemap().map((entry) => [entry.url, isoDay(entry.lastModified)]));
  const newest = blogPosts.map((post) => post.date).sort().at(-1);

  for (const post of blogPosts) {
    assert.equal(entries.get(`https://www.stlouiscreations.com/blog/${post.slug}`), post.date);
  }
  assert.equal(entries.get("https://www.stlouiscreations.com/blog"), newest);
});

test("sitemap source never stamps URLs with new Date()", () => {
  const source = readFileSync(resolve(process.cwd(), "app/sitemap.ts"), "utf8");
  assert.ok(!/new Date\(\s*\)/.test(source));
});

test("contentDate rejects malformed dates", () => {
  assert.equal(contentDate("2026-06-03").toISOString(), "2026-06-03T00:00:00.000Z");
  for (const bad of ["", "2026-6-3", "2026-02-30", "June 3, 2026"]) {
    assert.throws(() => contentDate(bad), /Invalid content date/);
  }
});
