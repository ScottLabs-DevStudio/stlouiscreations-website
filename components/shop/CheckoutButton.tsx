"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { requestCheckoutSession } from "@/lib/checkout-client";
import { cn } from "@/lib/utils";

interface CheckoutButtonProps {
  onNavigate?: () => void;
  className?: string;
}

export default function CheckoutButton({
  onNavigate,
  className,
}: CheckoutButtonProps) {
  const { items } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disabled = items.length === 0 || loading;

  const handleCheckout = async () => {
    if (items.length === 0) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await requestCheckoutSession(items);

      if (!result.ok) {
        setError(result.message);
        return;
      }

      onNavigate?.();
      window.location.assign(result.url);
    } catch {
      setError("Could not reach checkout. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={disabled}
        className={cn(
          "block w-full rounded-button text-center px-8 py-4 bg-primary text-white font-display text-base font-bold shadow-cta transition-colors duration-300",
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "hover:bg-primary-hover",
          className,
        )}
      >
        {loading ? "Starting checkout…" : "Checkout"}
      </button>
      {error ? (
        <p className="text-red-700 text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}