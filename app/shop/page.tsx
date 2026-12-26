import { Suspense } from "react";
import ShopClient from "./ShopClient";
import { categories, polarCamelSubcategories } from "@/lib/shop-navigation";
import { getFeaturedShopProducts, getShopCatalog } from "@/lib/catalog/shop";
import {
  StampedPageHero,
  type BrandSourceKind,
} from "@/components/brand/BrandVisuals";
import JsonLd from "@/components/seo/JsonLd";
import GlowButton from "@/components/ui/GlowButton";
import TextLink from "@/components/ui/TextLink";
import { siteConfig } from "@/lib/constants";
import { createPageMetadata, getProductCategoryJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Shop Corporate Gifts & Fundraisers",
  description:
    "Shop engraved corporate gifts, awards, drinkware, and fundraiser items from St. Louis Creations, personalized with names, logos, or artwork.",
  path: "/shop",
  keywords: [
    "engraved corporate gifts",
    "branded drinkware",
    "awards and recognition",
    "fundraiser products",
    "St. Louis corporate gifts",
  ],
});

interface ShopPageProps {
  searchParams?: {
    category?: string;
    subcategory?: string;
    q?: string;
    page?: string;
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const requestedCategory = searchParams?.category;
  const activeCategory =
    requestedCategory && categories.some((category) => category.slug === requestedCategory)
      ? requestedCategory
      : "all";
  const requestedSubcategory = searchParams?.subcategory ?? "";
  const activeSubcategory =
    requestedSubcategory &&
    polarCamelSubcategories.some(
      (subcategory) =>
        subcategory.category === activeCategory && subcategory.slug === requestedSubcategory
    )
      ? requestedSubcategory
      : "";
  const searchQuery = searchParams?.q?.trim() ?? "";
  const page = Math.max(Number.parseInt(searchParams?.page ?? "1", 10) || 1, 1);
  const [catalog, featuredProducts] = await Promise.all([
    getShopCatalog({
      category: activeCategory,
      subcategory: activeSubcategory,
      query: searchQuery,
      page,
    }),
    getFeaturedShopProducts(),
  ]);
  const shopSource: BrandSourceKind =
    activeCategory === "3d-prints"
      ? "3d-printing-finished-parts"
      : activeCategory === "all"
        ? "studio-precision"
        : "material-craft";

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <JsonLd data={getProductCategoryJsonLd()} />
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="Shop"
          heading="Shop Corporate Gifts and Fundraiser Items"
          source={shopSource}
          visualLabel="Proof Before Production"
          visualCaption={siteConfig.serviceArea}
          className="mb-12"
        >
          <p>
            Browse engraved products for company events, client gifting,
            employee recognition, and fundraisers. Shop items can be
            personalized with names, logos, sponsor marks, or artwork, and each
            order is confirmed with a proof before production. Ordering for a
            company or group in the St. Louis Metro?{" "}
            <TextLink href="/contact">Start a quote</TextLink> and include your
            quantities.
          </p>
        </StampedPageHero>

        {/* Category Filter */}
        <section className="mb-12">
          <Suspense fallback={null}>
            <ShopClient
              activeCategory={activeCategory}
              activeSubcategory={activeSubcategory}
              categoryProductCount={catalog.categoryProductCount}
              featuredProducts={featuredProducts}
              page={page}
              pageSize={catalog.pageSize}
              products={catalog.products}
              searchQuery={searchQuery}
              subcategoryImages={catalog.subcategoryImages}
              subcategoryVideos={catalog.subcategoryVideos}
              subcategoryCounts={catalog.subcategoryCounts}
              totalCount={catalog.totalCount}
            />
          </Suspense>
        </section>

        <section className="rounded-card border border-border bg-surface p-8 md:p-12">
          <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
            How Shop Orders Work
          </h2>
          <p className="text-muted leading-relaxed mt-4">
            Shop items can carry a name, logo, sponsor mark, or piece of artwork.
            Choose your products, note your quantities, and send the
            personalization details with your request. You review a proof and
            approve it before production. Serving St. Louis, MO / St. Louis
            Metro. Questions about materials or engraving? See our{" "}
            <TextLink href="/services#engraving">laser engraving services</TextLink>.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <GlowButton href="/contact" variant="primary">
              Start a Quote
            </GlowButton>
            <GlowButton href="/fundraisers" variant="outline">
              View Fundraiser Products
            </GlowButton>
          </div>
        </section>
      </div>
    </div>
  );
}
