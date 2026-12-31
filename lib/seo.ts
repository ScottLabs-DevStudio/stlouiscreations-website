import type { Metadata } from "next";
import {
  businessFacts,
  contactLinks,
  homeMetadata,
  productCategories,
  services,
  siteConfig,
  socialLinks,
} from "@/lib/constants";
import type { Product } from "@/lib/products";
import { categories as shopCategories } from "@/lib/shop-navigation";

export const canonicalHost = siteConfig.url;

const defaultImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "St. Louis Creations corporate gifts and fundraiser products",
};

export function absoluteUrl(path = "/") {
  if (path.startsWith("http")) {
    return path;
  }

  return `${canonicalHost}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Builds page metadata with a canonical URL and Open Graph / Twitter tags.
 *
 * `title` is the page-level title that the root layout template renders as
 * `${title} | St. Louis Creations`. Pass `absoluteTitle` for a title that
 * skips the template (the homepage). Social titles always repeat the full
 * rendered `<title>`, because Open Graph tags do not use the layout template.
 */
export function createPageMetadata({
  title,
  description,
  path = "/",
  keywords,
  images,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  images?: NonNullable<Metadata["openGraph"]>["images"];
  absoluteTitle?: boolean;
}): Metadata {
  const canonical = absoluteUrl(path);
  const openGraphImages = images ?? [defaultImage];
  const renderedTitle = absoluteTitle ? title : brandedTitle(title);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title: renderedTitle,
      description,
      url: canonical,
      type: "website",
      siteName: siteConfig.name,
      locale: "en_US",
      images: openGraphImages,
    },
    twitter: {
      card: "summary_large_image",
      title: renderedTitle,
      description,
      images: [defaultImage.url],
    },
  };
}

/** Applies the root layout title template: `${title} | St. Louis Creations`. */
export function brandedTitle(title: string) {
  return `${title} | ${siteConfig.name}`;
}

const organizationId = `${canonicalHost}/#organization`;
const websiteId = `${canonicalHost}/#website`;

export function getSiteJsonLd() {
  const sameAs = [socialLinks.facebook, socialLinks.instagram].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": organizationId,
        name: siteConfig.name,
        alternateName: "STL Laser Creations",
        url: canonicalHost,
        logo: absoluteUrl("/brand/sc-cube-logo-512.png"),
        image: absoluteUrl("/og-image.png"),
        description: homeMetadata.description,
        email: contactLinks.email,
        telephone: businessFacts.phone.schema,
        sameAs,
        address: {
          "@type": "PostalAddress",
          addressLocality: businessFacts.location.locality,
          addressRegion: businessFacts.location.region,
          addressCountry: businessFacts.location.country,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: businessFacts.hours.weekdays,
            opens: businessFacts.hours.opens,
            closes: businessFacts.hours.closes,
          },
        ],
        areaServed: [
          {
            "@type": "City",
            name: businessFacts.location.locality,
          },
          {
            "@type": "Place",
            name: "St. Louis Metro",
          },
        ],
        makesOffer: services.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.description,
            url: absoluteUrl(service.href),
          },
        })),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: siteConfig.name,
        url: canonicalHost,
        description: siteConfig.description,
        publisher: {
          "@id": organizationId,
        },
        inLanguage: "en-US",
      },
    ],
  };
}

export function getServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": services.map((service) => ({
      "@type": "Service",
      "@id": `${absoluteUrl(service.href)}#service`,
      name: service.title,
      description: service.description,
      url: absoluteUrl(service.href),
      provider: {
        "@id": organizationId,
      },
      areaServed: {
        "@type": "Place",
        name: siteConfig.serviceArea,
      },
      serviceType: service.title,
    })),
  };
}

export function getProductCategoryJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": productCategories.map((category) => ({
      "@type": "CollectionPage",
      "@id": `${absoluteUrl(category.href)}#collection`,
      name: category.title,
      description: category.description,
      url: absoluteUrl(category.href),
      image: absoluteUrl(category.image),
      isPartOf: {
        "@id": websiteId,
      },
      publisher: {
        "@id": organizationId,
      },
    })),
  };
}

type SchemaAvailability = "InStock" | "MadeToOrder" | "OutOfStock";

function getProductAvailability(product: Product): SchemaAvailability {
  if (product.status === "draft") return "OutOfStock";
  if (product.purchaseMode === "quote") return "MadeToOrder";
  return "InStock";
}

function getProductOffer(product: Product, url: string) {
  if (!Number.isFinite(product.price) || product.price <= 0) {
    return undefined;
  }

  const price = (product.price / 100).toFixed(2);

  return {
    "@type": "Offer",
    url,
    priceCurrency: "USD",
    price,
    // Quote items show "From $X", so the listed price is a starting price.
    ...(product.purchaseMode === "quote"
      ? {
          priceSpecification: {
            "@type": "PriceSpecification",
            minPrice: price,
            priceCurrency: "USD",
          },
        }
      : {}),
    availability: `https://schema.org/${getProductAvailability(product)}`,
    seller: {
      "@id": organizationId,
    },
  };
}

/**
 * Product page JSON-LD: a `Product` with an `Offer` from the product's own
 * price, plus a `BreadcrumbList` matching the visible Shop / category /
 * product trail. Products without a positive price get no `Offer`.
 */
export function getProductJsonLd(product: Product) {
  const url = absoluteUrl(`/shop/${product.slug}`);
  const image = product.images[0]?.startsWith("http")
    ? product.images[0]
    : absoluteUrl(product.images[0] ?? "/og-image.png");
  const categoryLabel =
    shopCategories.find((category) => category.slug === product.category)?.label ??
    product.category;
  const offers = getProductOffer(product, url);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: product.name,
        description: product.description,
        image,
        sku: product.supplierSku ?? product.slug,
        brand: {
          "@id": organizationId,
        },
        category: product.category,
        ...(offers ? { offers } : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Shop", item: absoluteUrl("/shop") },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryLabel,
            item: absoluteUrl(`/shop?category=${encodeURIComponent(product.category)}`),
          },
          { "@type": "ListItem", position: 3, name: product.name, item: url },
        ],
      },
    ],
  };
}

export function getFaqJsonLd(
  faqs: Array<{
    q: string;
    a: string;
  }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function getArticleJsonLd({
  title,
  description,
  path,
  datePublished,
}: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished,
    dateModified: datePublished,
    url: absoluteUrl(path),
    image: absoluteUrl("/og-image.png"),
    author: {
      "@id": organizationId,
    },
    publisher: {
      "@id": organizationId,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(path),
    },
  };
}
