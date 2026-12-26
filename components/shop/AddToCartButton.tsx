"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { clampCheckoutQuantity } from "@/lib/checkout-quantity";
import type { ShopProduct } from "@/lib/shop-product";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  product: ShopProduct;
  size?: "sm" | "lg";
  quantity?: number;
}

export default function AddToCartButton({
  product,
  size = "sm",
  quantity = 1,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const checkoutReady =
    product.purchaseMode !== "quote" &&
    typeof product.stripePriceId === "string" &&
    product.stripePriceId.trim().length > 0;

  if (!checkoutReady) {
    if (product.purchaseMode === "quote") {
    return (
      <Link
        href={`/contact?product=${encodeURIComponent(product.slug)}`}
        className={cn(
          "inline-block rounded-button text-center font-display font-bold transition-all duration-300",
          size === "sm"
            ? "text-sm px-4 py-2.5 bg-primary text-white hover:bg-primary-hover"
            : "text-base px-8 py-4 bg-primary text-white shadow-cta hover:bg-primary-hover w-full"
        )}
      >
        Request Quote
      </Link>
    );
    }

    return null;
  }

  const handleClick = () => {
    addItem(product, clampCheckoutQuantity(quantity));
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "rounded-button font-display font-bold transition-all duration-300",
        size === "sm"
          ? "text-sm px-4 py-2.5 bg-primary text-white hover:bg-primary-hover"
          : "text-base px-8 py-4 bg-primary text-white shadow-cta hover:bg-primary-hover w-full"
      )}
    >
      <AnimatePresence mode="wait">
        {added ? (
          <motion.span
            key="added"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            Added!
          </motion.span>
        ) : (
          <motion.span
            key="add"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            Add to Cart
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
