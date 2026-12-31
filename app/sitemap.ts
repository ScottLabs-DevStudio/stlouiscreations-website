import type { MetadataRoute } from "next";
import { blogPosts } from "@/lib/blog-posts";
import { materials } from "@/lib/constants";
import { products } from "@/lib/products";
import { contentDate, lastModifiedFor, type ContentDateKey } from "@/lib/content-dates";
import { absoluteUrl, canonicalHost } from "@/lib/seo";
import { getTopicProofRoutes, topicHubs } from "@/lib/topic-hubs";

export default function sitemap(): MetadataRoute.Sitemap {
  const newestPostDate = blogPosts.reduce(
    (newest, post) => (post.date > newest ? post.date : newest),
    blogPosts[0]?.date ?? "",
  );
  const page = (path: string, key: ContentDateKey) => ({
    url: path === "/" ? canonicalHost : absoluteUrl(path),
    lastModified: lastModifiedFor(key),
  });

  const staticPages = [
    { ...page("/", "home"), changeFrequency: "weekly" as const, priority: 1 },
    { ...page("/services", "services"), changeFrequency: "monthly" as const, priority: 0.9 },
    { ...page("/materials", "materials"), changeFrequency: "monthly" as const, priority: 0.85 },
    { ...page("/catalogs", "catalogs"), changeFrequency: "monthly" as const, priority: 0.75 },
    { ...page("/fundraisers", "fundraisers"), changeFrequency: "monthly" as const, priority: 0.8 },
    { ...page("/fundraisers/water-bottles-accessories", "fundraiserWaterBottles"), changeFrequency: "monthly" as const, priority: 0.75 },
    { ...page("/shop", "shop"), changeFrequency: "weekly" as const, priority: 0.9 },
    { ...page("/about", "about"), changeFrequency: "monthly" as const, priority: 0.7 },
    { ...page("/contact", "contact"), changeFrequency: "monthly" as const, priority: 0.8 },
    { ...page("/filament-guide", "filamentGuide"), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: absoluteUrl("/blog"), lastModified: contentDate(newestPostDate), changeFrequency: "weekly" as const, priority: 0.7 },
    { ...page("/topics", "topics"), changeFrequency: "monthly" as const, priority: 0.8 },
    { ...page("/terms", "terms"), changeFrequency: "yearly" as const, priority: 0.4 },
    { ...page("/privacy-policy", "privacyPolicy"), changeFrequency: "yearly" as const, priority: 0.4 },
    { ...page("/refund-policy", "refundPolicy"), changeFrequency: "yearly" as const, priority: 0.4 },
    { ...page("/shipping", "shipping"), changeFrequency: "yearly" as const, priority: 0.4 },
  ];

  const materialPages = materials.map((material) => ({
    url: absoluteUrl(`/materials/${material.slug}`),
    lastModified: lastModifiedFor("materialDetail"),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const productPages = products.map((product) => ({
    url: absoluteUrl(`/shop/${product.slug}`),
    lastModified: lastModifiedFor("productCatalog"),
    changeFrequency: "weekly" as const,
    priority: product.status === "draft" ? 0.45 : 0.65,
  }));

  const blogPages = blogPosts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: contentDate(post.date),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const topicPages = topicHubs.map((hub) => ({
    url: absoluteUrl(`/topics/${hub.slug}`),
    lastModified: lastModifiedFor("topicHubs"),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const topicProofPages = getTopicProofRoutes().map((route) => ({
    url: absoluteUrl(route),
    lastModified: lastModifiedFor("topicHubs"),
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [
    ...staticPages,
    ...materialPages,
    ...productPages,
    ...topicPages,
    ...topicProofPages,
    ...blogPages,
  ];
}
