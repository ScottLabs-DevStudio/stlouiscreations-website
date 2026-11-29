import Link from "next/link";
import AddToCartButton from "@/components/shop/AddToCartButton";
import { HOLIDAY_COPY } from "@/lib/holiday-config";
import {
  getHolidayCartProduct,
  resolveHolidayContactHref,
  resolveHolidayShopHref,
  type HolidayCatalogEntry,
} from "@/lib/holiday-products";
import { formatPrice } from "@/lib/utils";

interface HolidayProductCardProps {
  entry: HolidayCatalogEntry;
  shippedCutoffClosed: boolean;
}

export default function HolidayProductCard({
  entry,
  shippedCutoffClosed,
}: HolidayProductCardProps) {
  const cartProduct = getHolidayCartProduct(entry);
  const shopHref = resolveHolidayShopHref(entry);
  const showAddToCart = cartProduct !== null && !shippedCutoffClosed;

  return (
    <article className="h-full border border-white/5 bg-surface p-6 flex flex-col">
      <div className="flex-1">
        {entry.isNewSku ? (
          <span className="text-primary text-[10px] font-display uppercase tracking-widest">
            New
          </span>
        ) : null}
        <h3 className="font-display text-xl font-bold mt-2">{entry.name}</h3>
        {entry.summary.trim().length > 0 ? (
          <p className="text-muted text-sm mt-3 leading-relaxed">{entry.summary}</p>
        ) : null}
        <p className="font-display text-2xl text-primary font-bold mt-4">
          {formatPrice(entry.priceCents)}
        </p>
        {!entry.enabled ? (
          <p className="text-muted text-xs mt-2">{HOLIDAY_COPY.disabledProductNote}</p>
        ) : null}
        {shippedCutoffClosed && entry.purchaseMode === "cart" ? (
          <p className="text-amber-400 text-xs mt-2">{HOLIDAY_COPY.cutoffClosed}</p>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-2">
        {shopHref ? (
          <Link
            href={shopHref}
            className="text-center text-xs font-display uppercase tracking-wider text-muted hover:text-primary transition-colors"
          >
            View product page
          </Link>
        ) : null}

        {entry.purchaseMode === "quote" ? (
          <Link
            href={resolveHolidayContactHref(entry)}
            className="block text-center px-4 py-3 bg-primary text-white font-display text-[10px] uppercase tracking-wider font-bold hover:shadow-glow-sm transition-shadow"
          >
            Request quote
          </Link>
        ) : null}

        {showAddToCart && cartProduct ? (
          <AddToCartButton product={cartProduct} size="lg" />
        ) : null}
      </div>
    </article>
  );
}