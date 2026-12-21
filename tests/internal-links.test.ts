import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import sitemap from "@/app/sitemap";
import { getHomeBlogPreviewPosts, getPostBySlug } from "@/lib/blog-posts";
import { navLinks, productCategories, services } from "@/lib/constants";
import { canonicalHost } from "@/lib/seo";

const appDir = resolve(process.cwd(), "app");
const llmsTxt = readFileSync(resolve(process.cwd(), "public/llms.txt"), "utf8");

function sitemapPaths(): Set<string> {
  return new Set(
    sitemap().map((entry) => {
      const path = entry.url.slice(canonicalHost.length);
      return path === "" ? "/" : path;
    }),
  );
}

/** Strips query and hash so `/shop?category=x` and `/services#a` check the route. */
function routePath(href: string): string {
  return href.split(/[?#]/)[0] || "/";
}

/** True when an App Router page file can serve `path` (static or `[param]` segments). */
function hasAppRoute(path: string): boolean {
  let dir = appDir;
  for (const segment of path.split("/").filter(Boolean)) {
    if (existsSync(join(dir, segment))) {
      dir = join(dir, segment);
      continue;
    }
    const dynamic = readdirSync(dir).find((name) => /^\[[^\].]+\]$/.test(name));
    if (!dynamic) return false;
    dir = join(dir, dynamic);
  }
  return existsSync(join(dir, "page.tsx"));
}

test("homepage blog preview links only to real posts", () => {
  const posts = getHomeBlogPreviewPosts();
  const paths = sitemapPaths();

  assert.equal(posts.length, 3);
  for (const post of posts) {
    assert.ok(getPostBySlug(post.slug), `missing blog post ${post.slug}`);
    assert.ok(paths.has(`/blog/${post.slug}`), `blog post ${post.slug} not in sitemap`);
  }
});

test("homepage blog preview drops the three retired placeholder slugs", () => {
  const slugs = getHomeBlogPreviewPosts().map((post) => post.slug);
  for (const dead of [
    "custom-tumblers-bulk-orders",
    "laser-engraving-materials-guide",
    "sports-awards-season",
  ]) {
    assert.ok(!slugs.includes(dead));
    assert.ok(!llmsTxt.includes(dead), `llms.txt still lists ${dead}`);
  }
});

test("every site URL in llms.txt is a sitemap route", () => {
  const paths = sitemapPaths();
  const urls = Array.from(
    llmsTxt.matchAll(/https:\/\/www\.stlouiscreations\.com[^\s)]*/g),
    (match) => match[0],
  );

  assert.ok(urls.length > 20, "expected llms.txt to list site URLs");
  for (const url of urls) {
    const path = routePath(url.slice(canonicalHost.length));
    assert.ok(paths.has(path), `llms.txt links to ${path}, which is not in the sitemap`);
  }
});

test("homepage and nav internal links resolve to sitemap routes", () => {
  const paths = sitemapPaths();
  const hrefs = [
    ...navLinks.map((link) => link.href),
    ...services.map((service) => service.href),
    ...productCategories.map((category) => category.href),
    "/contact",
    "/shop",
    "/blog",
  ];

  for (const href of hrefs) {
    assert.ok(paths.has(routePath(href)), `${href} is not a sitemap route`);
  }
});

test("every sitemap URL is served by an app route", () => {
  for (const path of Array.from(sitemapPaths())) {
    assert.ok(hasAppRoute(path), `no app/ page serves ${path}`);
  }
});

test("route resolver rejects a missing route (control)", () => {
  assert.equal(hasAppRoute("/holiday"), false);
  assert.equal(hasAppRoute("/definitely/not/a/route"), false);
  assert.equal(hasAppRoute("/blog/any-slug"), true);
});
