export type BrandLink = { label: string; href: string };

const jdsDirectLink: BrandLink = {
  label: "JDS Direct, LLC",
  href: "https://stllasercreations.com",
};

/**
 * Parses an optional eBay store URL. Returns `null` unless it is an https
 * ebay.com URL with a path, so an unset value or the generic eBay homepage
 * never renders as a store link.
 */
export function parseEbayStoreUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const isEbayHost = url.hostname === "ebay.com" || url.hostname.endsWith(".ebay.com");
  if (url.protocol !== "https:" || !isEbayHost || url.pathname.replace(/\/+$/, "") === "") {
    return null;
  }

  return url.toString();
}

/** Footer "Our Brand Online" links. The eBay link appears only when configured. */
export function getBrandLinks(ebayStoreUrl: string | undefined): BrandLink[] {
  const ebayHref = parseEbayStoreUrl(ebayStoreUrl);

  return ebayHref
    ? [{ label: "eBay Store", href: ebayHref }, jdsDirectLink]
    : [jdsDirectLink];
}
