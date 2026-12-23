/**
 * Helper terpusat kalkulasi diskon, ongkir, dan total akhir di sisi server
 * agar keranjang dan checkout selalu identik tanpa selisih pembulatan.
 */
export const FREE_SHIPPING_THRESHOLD = 500000;
export const STANDARD_SHIPPING_COST = 22000;

export const calculateDiscountPercentage = (price, originalPrice) => {
  const sell = Math.round(Number(price) || 0);
  const orig = Math.round(Number(originalPrice) || sell);
  if (orig <= sell || orig <= 0) return 0;
  return Math.min(99, Math.max(0, Math.round(((orig - sell) / orig) * 100)));
};

export const calculateCartSummary = (lineItems = []) => {
  let totalOriginalPrice = 0;
  let subtotal = 0;

  for (const item of lineItems) {
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    const unitPrice = Math.round(Number(item.price) || 0);
    const unitOriginal = Math.max(unitPrice, Math.round(Number(item.originalPrice) || unitPrice));

    subtotal += unitPrice * qty;
    totalOriginalPrice += unitOriginal * qty;
  }

  const totalRetailSavings = Math.max(0, totalOriginalPrice - subtotal);
  const shippingCost =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const totalAmount = subtotal + shippingCost;

  return {
    totalOriginalPrice,
    subtotal,
    totalRetailSavings,
    shippingCost,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    isFreeShipping: subtotal >= FREE_SHIPPING_THRESHOLD && subtotal > 0,
    totalAmount,
  };
};
