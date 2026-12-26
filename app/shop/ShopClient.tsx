"use client";

import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  categories,
  polarCamelSubcategories,
  polarCamelSubcategoryGroups,
} from "@/lib/shop-navigation";
import type { ShopProduct } from "@/lib/shop-product";
import ProductGrid from "@/components/shop/ProductGrid";
import TextLink from "@/components/ui/TextLink";
import {
  ANALYTICS_EVENTS,
  analyticsEventAttributes,
  trackAnalyticsEvent,
} from "@/lib/analytics-events";
import { cn } from "@/lib/utils";

interface ShopClientProps {
  activeCategory: string;
  activeSubcategory: string;
  categoryProductCount: number;
  featuredProducts: ShopProduct[];
  page: number;
  pageSize: number;
  products: ShopProduct[];
  searchQuery: string;
  subcategoryImages: Record<string, string[]>;
  subcategoryVideos: Record<string, string>;
  subcategoryCounts: Record<string, number>;
  totalCount: number;
}

export default function ShopClient({
  activeCategory,
  activeSubcategory,
  categoryProductCount,
  featuredProducts,
  page,
  pageSize,
  products,
  searchQuery,
  subcategoryImages,
  subcategoryVideos,
  subcategoryCounts,
  totalCount,
}: ShopClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [menuOpen, setMenuOpen] = useState(false);
  const isSearching = searchQuery.length > 0;
  const isLandingPage = activeCategory === "all" && !isSearching;
  const activeCategoryHasSubcategories = polarCamelSubcategories.some(
    (subcat) => subcat.category === activeCategory
  );
  const activeCategorySubcategories = useMemo(
    () => polarCamelSubcategories.filter((subcat) => subcat.category === activeCategory),
    [activeCategory]
  );
  const activeCategoryGroups = useMemo(
    () => polarCamelSubcategoryGroups.filter((group) => group.category === activeCategory),
    [activeCategory]
  );
  const activeCategoryLabel =
    activeCategory === "all"
      ? "All Shop"
      : categories.find((cat) => cat.slug === activeCategory)?.label ?? "Shop";
  const activeSubcategoryLabel =
    activeSubcategory
      ? activeCategorySubcategories.find((subcat) => subcat.slug === activeSubcategory)
          ?.label ?? activeCategoryLabel
      : `Choose ${activeCategoryLabel} Line`;
  const shouldShowLinePicker =
    activeCategoryHasSubcategories && !activeSubcategory && !isSearching;

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  function replaceParams(mutator: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutator(params);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackAnalyticsEvent(ANALYTICS_EVENTS.shopSearchSubmit, {
      query: searchInput.trim(),
      category: activeCategory,
      subcategory: activeSubcategory || null,
    });
    replaceParams((params) => {
      const query = searchInput.trim();
      params.delete("page");
      if (query) {
        params.set("q", query);
      } else {
        params.delete("q");
      }
    });
  }

  function clearSearch() {
    replaceParams((params) => {
      params.delete("q");
      params.delete("page");
    });
  }

  function selectCategory(category: string) {
    trackAnalyticsEvent(ANALYTICS_EVENTS.shopCategorySelect, { category });
    replaceParams((params) => {
      params.delete("subcategory");
      params.delete("page");
      if (category === "all") {
        params.delete("category");
      } else {
        params.set("category", category);
      }
    });
  }

  function selectSubcategory(subcategory: string) {
    setMenuOpen(false);
    trackAnalyticsEvent(ANALYTICS_EVENTS.shopSubcategorySelect, {
      category: activeCategory,
      subcategory: subcategory || null,
    });
    replaceParams((params) => {
      params.set("category", activeCategory);
      params.delete("page");
      if (subcategory) {
        params.set("subcategory", subcategory);
      } else {
        params.delete("subcategory");
      }
    });
  }

  function loadMore() {
    trackAnalyticsEvent(ANALYTICS_EVENTS.shopLoadMore, {
      category: activeCategory,
      subcategory: activeSubcategory || null,
      nextPage: page + 1,
    });
    replaceParams((params) => {
      params.set("page", String(page + 1));
    });
  }

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2 border-y border-border py-4">
        <button
          onClick={() => selectCategory("all")}
          {...analyticsEventAttributes(ANALYTICS_EVENTS.shopCategorySelect)}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 border",
            activeCategory === "all"
              ? "bg-primary text-white border-primary"
              : "bg-background text-text border-border hover:border-primary hover:text-primary"
          )}
        >
          All Shop
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => selectCategory(cat.slug)}
            {...analyticsEventAttributes(ANALYTICS_EVENTS.shopCategorySelect)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 border",
              activeCategory === cat.slug
                ? "bg-primary text-white border-primary"
                : "bg-background text-text border-border hover:border-primary hover:text-primary"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={submitSearch}
        {...analyticsEventAttributes(ANALYTICS_EVENTS.shopSearchSubmit)}
        className="mt-6 grid gap-3 border-b border-border pb-6 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
      >
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder={`Search ${activeSubcategory ? activeSubcategoryLabel : activeCategoryLabel}`}
          className="min-h-12 w-full rounded-button border border-border bg-background px-4 text-sm text-text outline-none transition-colors placeholder:text-muted focus:border-primary"
        />
        <button
          type="submit"
          {...analyticsEventAttributes(ANALYTICS_EVENTS.shopSearchSubmit)}
          className="min-h-12 rounded-button border border-primary bg-primary px-6 font-display text-sm font-bold text-white shadow-cta transition-colors hover:bg-primary-hover"
        >
          Search
        </button>
        {isSearching && (
          <button
            type="button"
            onClick={clearSearch}
            className="min-h-12 rounded-button border border-border bg-background px-6 font-display text-sm font-bold text-text transition-colors hover:border-primary hover:text-primary"
          >
            Clear
          </button>
        )}
      </form>

      {isLandingPage ? (
        <section className="mt-10 space-y-12">
          <div className="rounded-card border border-border bg-surface p-8 md:p-10">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">
              For Company Events, Client Gifts, and Fundraiser Campaigns
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
              Plan around the dates on your calendar: client gifting seasons,
              employee recognition events, tournaments, banquets, company events,
              and fundraiser drives. Send your artwork and quantities ahead of the
              date and approve the proof before production. For group programs,
              the <TextLink href="/fundraisers">fundraiser page</TextLink> explains
              how orders work from product choice to finished items.
            </p>
          </div>

          <section>
            <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-primary">
                  Featured
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold">
                  Occasion-ready picks
                </h2>
              </div>
              <p className="text-sm text-muted">
                {featuredProducts.length} selected products
              </p>
            </div>

            <ProductGrid products={featuredProducts} />
          </section>
        </section>
      ) : shouldShowLinePicker ? (
        <section className="mt-10 space-y-6">
          <div className="border-b border-border pb-5">
            <p className="font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-primary">
              {activeCategoryLabel}
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold">
              Choose a product line
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Browse by product family or search this category to narrow the catalog before loading products.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeCategorySubcategories.map((subcategory) => (
              <ProductLineCard
                key={subcategory.slug}
                imageSources={
                  subcategory.image
                    ? [subcategory.image]
                    : subcategoryImages[subcategory.slug] ?? []
                }
                productCount={subcategoryCounts[subcategory.slug] ?? 0}
                subcategory={subcategory}
                video={subcategoryVideos[subcategory.slug]}
                onSelect={selectSubcategory}
                analyticsAttributes={analyticsEventAttributes(
                  ANALYTICS_EVENTS.shopSubcategorySelect
                )}
              />
            ))}
          </div>
        </section>
      ) : (
        <div
          className={cn(
            "mt-10",
            activeCategoryHasSubcategories && "lg:grid lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-8"
          )}
        >
          {activeCategoryHasSubcategories && (
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="overflow-hidden rounded-card border border-border bg-background shadow-card">
                <div className="border-b border-border bg-surface p-5">
                  <p className="font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-primary">
                    {activeCategoryLabel} Catalog
                  </p>
                  <h2 className="mt-2 font-display text-xl font-bold leading-tight">
                    Product Lines
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Browse Polar Camel families by product line, finish, and use case.
                  </p>
                </div>

                <details
                  open={menuOpen}
                  onToggle={(event) => setMenuOpen(event.currentTarget.open)}
                  className="group lg:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between border-b border-border px-5 py-4 font-display text-sm font-bold text-text">
                    {activeSubcategoryLabel}
                    <span className="text-primary transition-transform group-open:rotate-180">
                      v
                    </span>
                  </summary>
                  <CatalogLineNav
                    activeSubcategory={activeSubcategory}
                    selectSubcategory={selectSubcategory}
                    subcategoryCounts={subcategoryCounts}
                    categoryProductCount={categoryProductCount}
                    subcategoryGroups={activeCategoryGroups}
                    subcategories={activeCategorySubcategories}
                  />
                </details>

                <div className="hidden lg:block">
                  <CatalogLineNav
                    activeSubcategory={activeSubcategory}
                    selectSubcategory={selectSubcategory}
                    subcategoryCounts={subcategoryCounts}
                    categoryProductCount={categoryProductCount}
                    subcategoryGroups={activeCategoryGroups}
                    subcategories={activeCategorySubcategories}
                  />
                </div>
              </div>
            </aside>
          )}

          <section className={cn(activeCategoryHasSubcategories && "mt-8 lg:mt-0")}>
            <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-primary">
                  {activeCategoryLabel}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold">
                  {activeSubcategory || activeCategoryHasSubcategories
                    ? activeSubcategoryLabel
                    : activeCategoryLabel}
                </h2>
              </div>
              <p className="text-sm text-muted">
                {isSearching && `Search: "${searchQuery}" - `}
                {totalCount} {totalCount === 1 ? "product" : "products"}
              </p>
            </div>

            <ProductGrid
              products={products}
              totalCount={totalCount}
              onLoadMore={loadMore}
              initialLimit={pageSize}
              emptyMessage="No products found. Try a broader search or choose another category."
              loadMoreAnalyticsAttributes={analyticsEventAttributes(
                ANALYTICS_EVENTS.shopLoadMore
              )}
            />
          </section>
        </div>
      )}
    </>
  );
}

interface ProductLineCardProps {
  imageSources: string[];
  productCount: number;
  subcategory: (typeof polarCamelSubcategories)[number];
  video?: string;
  onSelect: (subcategory: string) => void;
  analyticsAttributes?: Record<string, string>;
}

function ProductLineCard({
  imageSources,
  productCount,
  subcategory,
  video,
  onSelect,
  analyticsAttributes,
}: ProductLineCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  function playPreview() {
    if (!videoRef.current) {
      return;
    }

    void videoRef.current.play().catch(() => {
      // The category art remains visible if a browser blocks hover playback.
    });
  }

  function resetPreview() {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.pause();
    videoRef.current.currentTime = 0;
  }

  return (
    <button
      type="button"
      {...analyticsAttributes}
      onClick={() => onSelect(subcategory.slug)}
      onMouseEnter={playPreview}
      onMouseLeave={resetPreview}
      onFocus={playPreview}
      onBlur={resetPreview}
      className="group overflow-hidden rounded-card border border-border bg-background text-left shadow-card transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary"
    >
      <span className="relative block aspect-[16/9] overflow-hidden border-b border-border bg-gradient-to-br from-tint to-background">
                {imageSources.slice(0, 3).map((image, index) => (
          <span
            key={image}
            className={cn(
              "absolute transition-transform duration-500 group-hover:scale-[1.04]",
              index === 0 && "left-[8%] top-[12%] h-[76%] w-[84%]",
              index === 1 && "right-[8%] top-[12%] h-[76%] w-[34%]",
              index === 2 && "right-[31%] bottom-[10%] h-[46%] w-[24%]"
            )}
          >
            <Image
              src={image}
              alt={`${subcategory.label} product`}
              fill
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 44vw, 92vw"
              className="object-contain p-3 drop-shadow-[0_14px_20px_rgba(15,23,42,0.18)]"
            />
          </span>
        ))}
        {video && (
          <video
            ref={videoRef}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full bg-background object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100"
            loop
            muted
            playsInline
            poster={imageSources[0]}
            preload="metadata"
          >
            <source src={video} type="video/webm" />
          </video>
        )}
      </span>
      <span className="block p-5">
        <span className="font-display text-base font-extrabold text-text transition-colors group-hover:text-primary">
          {subcategory.label}
        </span>
        <span className="mt-3 block text-xs text-muted">
          {productCount} products
        </span>
      </span>
    </button>
  );
}

interface CatalogLineNavProps {
  activeSubcategory: string;
  selectSubcategory: (subcategory: string) => void;
  subcategoryCounts: Record<string, number>;
  categoryProductCount: number;
  subcategoryGroups: typeof polarCamelSubcategoryGroups;
  subcategories: typeof polarCamelSubcategories;
}

function CatalogLineNav({
  activeSubcategory,
  selectSubcategory,
  subcategoryCounts,
  categoryProductCount,
  subcategoryGroups,
  subcategories,
}: CatalogLineNavProps) {
  return (
    <nav className="max-h-[70vh] overflow-y-auto p-4">
      <button
        onClick={() => selectSubcategory("")}
        {...analyticsEventAttributes(ANALYTICS_EVENTS.shopSubcategorySelect)}
        className={cn(
          "mb-4 flex w-full items-center justify-between rounded-button border px-3 py-2.5 text-left font-display text-sm font-bold transition-colors",
          activeSubcategory === ""
            ? "border-primary bg-primary text-white"
            : "border-border bg-background text-text hover:border-primary hover:text-primary"
        )}
      >
        <span>Product Lines</span>
        <span>{categoryProductCount}</span>
      </button>

      <div className="space-y-5">
        {subcategoryGroups.map((group) => (
          <div key={group.slug}>
            <h3 className="mb-2 px-1 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              {group.label}
            </h3>
            <div className="space-y-1">
              {subcategories
                .filter((subcat) => subcat.group === group.slug)
                .map((subcat) => (
                  <button
                    key={subcat.slug}
                    onClick={() => selectSubcategory(subcat.slug)}
                    {...analyticsEventAttributes(
                      ANALYTICS_EVENTS.shopSubcategorySelect
                    )}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                      activeSubcategory === subcat.slug
                        ? "border-primary bg-tint font-semibold text-primary"
                        : "border-transparent text-muted hover:border-border hover:bg-surface hover:text-text"
                    )}
                  >
                    <span>{subcat.label}</span>
                    <span className="font-display text-xs text-muted">
                      {subcategoryCounts[subcat.slug] ?? 0}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}
