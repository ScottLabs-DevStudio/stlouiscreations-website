export const CHECKOUT_MIN_QUANTITY = 1;
export const CHECKOUT_MAX_QUANTITY = 25;

/** Clamps a cart/checkout line quantity to the allowed integer range. */
export function clampCheckoutQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return CHECKOUT_MIN_QUANTITY;
  }

  const integer = Math.trunc(quantity);
  return Math.min(
    CHECKOUT_MAX_QUANTITY,
    Math.max(CHECKOUT_MIN_QUANTITY, integer),
  );
}

export function isCheckoutQuantityAllowed(quantity: number): boolean {
  return (
    Number.isInteger(quantity) &&
    quantity >= CHECKOUT_MIN_QUANTITY &&
    quantity <= CHECKOUT_MAX_QUANTITY
  );
}