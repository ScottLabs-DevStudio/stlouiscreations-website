import assert from "node:assert/strict";
import test from "node:test";
import type { Product } from "@/lib/products";
import { products } from "@/lib/products";
import { getProductJsonLd } from "@/lib/seo";

type Node = Record<string, unknown>;

const base: Product = {
  slug: "test-slate-coaster",
  name: "Test Slate Coaster",
  price: 499,
  stripePriceId: "price_test",
  images: ["/images/test.png"],
  description: "A test coaster.",
  details: [],
  category: "wood-slate",
  status: "active",
};

function graph(product: Product): { product: Node; breadcrumb: Node } {
  const nodes = getProductJsonLd(product)["@graph"] as Node[];
  const productNode = nodes.find((node) => node["@type"] === "Product");
  const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
  assert.ok(productNode && breadcrumb);
  return { product: productNode, breadcrumb };
}

test("cart product gets an in-stock Offer from its own price", () => {
  const offer = graph(base).product.offers as Node;

  assert.equal(offer["@type"], "Offer");
  assert.equal(offer.price, "4.99");
  assert.equal(offer.priceCurrency, "USD");
  assert.equal(offer.availability, "https://schema.org/InStock");
  assert.equal(offer.url, "https://www.stlouiscreations.com/shop/test-slate-coaster");
  assert.equal(offer.priceSpecification, undefined);
});

test("quote product gets a made-to-order Offer with a starting price", () => {
  const offer = graph({ ...base, price: 2700, purchaseMode: "quote" }).product.offers as Node;

  assert.equal(offer.price, "27.00");
  assert.equal(offer.availability, "https://schema.org/MadeToOrder");
  assert.deepEqual(offer.priceSpecification, {
    "@type": "PriceSpecification",
    minPrice: "27.00",
    priceCurrency: "USD",
  });
});

test("draft product Offer is out of stock", () => {
  const offer = graph({ ...base, status: "draft" }).product.offers as Node;
  assert.equal(offer.availability, "https://schema.org/OutOfStock");
});

test("placeholder or invalid prices get no Offer", () => {
  for (const price of [0, -100, Number.NaN]) {
    assert.ok(!("offers" in graph({ ...base, price }).product), `offer for price ${price}`);
  }
});

test("BreadcrumbList matches the visible Shop / category / product trail", () => {
  const { breadcrumb } = graph(base);

  assert.deepEqual(breadcrumb.itemListElement, [
    { "@type": "ListItem", position: 1, name: "Shop", item: "https://www.stlouiscreations.com/shop" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Wood & Slate",
      item: "https://www.stlouiscreations.com/shop?category=wood-slate",
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Test Slate Coaster",
      item: "https://www.stlouiscreations.com/shop/test-slate-coaster",
    },
  ]);
});

test("every catalog product with a public price has an Offer", () => {
  const priced = products.filter((product) => product.price > 0);
  assert.ok(priced.some((product) => product.purchaseMode === "quote"));

  for (const product of priced) {
    const offer = graph(product).product.offers as Node | undefined;
    assert.ok(offer, `no Offer for ${product.slug}`);
    assert.equal(offer.price, (product.price / 100).toFixed(2));
  }
});
