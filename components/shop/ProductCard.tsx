"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ShopProduct } from "@/lib/shop-product";
import { formatPrice } from "@/lib/utils";
import AddToCartButton from "./AddToCartButton";

interface ProductCardProps {
  product: ShopProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewVideo = product.videos?.[0];

  function playPreview() {
    if (!videoRef.current) {
      return;
    }

    void videoRef.current.play().catch(() => {
      // Some browsers can still block programmatic playback; the image remains the fallback.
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
    <div
      className="group overflow-hidden rounded-card border border-border bg-background transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
      onMouseEnter={playPreview}
      onMouseLeave={resetPreview}
      onFocus={playPreview}
      onBlur={resetPreview}
      style={{ contentVisibility: "auto", containIntrinsicSize: "420px" }}
    >
      <Link href={`/shop/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden border-b border-border bg-surface">
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-contain p-8 drop-shadow-[0_14px_20px_rgba(15,23,42,0.14)] transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-tint flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-primary">
                  {product.name[0]}
                </span>
              </div>
            </div>
          )}
          {previewVideo && (
            <video
              ref={videoRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full bg-surface object-contain p-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
              loop
              muted
              playsInline
              poster={product.images[0]}
              preload="metadata"
            >
              <source src={previewVideo} type="video/webm" />
            </video>
          )}
        </div>
      </Link>

      <div className="p-5">
        <Link href={`/shop/${product.slug}`}>
          <h3 className="font-display text-base font-extrabold group-hover:text-primary transition-colors leading-tight">
            {product.name}
          </h3>
        </Link>
        <p className="text-muted text-sm mt-1 line-clamp-2">{product.description}</p>
        {product.tags && product.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="rounded-full bg-tint px-2.5 py-1 text-[11px] font-semibold text-primary">
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className="mt-5 flex items-end justify-between gap-4">
          <span className="font-display text-lg font-extrabold leading-tight text-text">
            {product.purchaseMode === "quote"
              ? `From ${formatPrice(product.price)}`
              : formatPrice(product.price)}
          </span>
          <AddToCartButton product={product} size="sm" />
        </div>
      </div>
    </div>
  );
}
