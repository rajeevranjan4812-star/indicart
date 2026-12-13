/**
 * Centralized cart price calculation logic
 */
export const FREE_SHIPPING_THRESHOLD = 499;
export const STANDARD_SHIPPING_FEE = 50;
export const EXPRESS_SHIPPING_FEE = 120;
export const GST_RATE = 0.18;

export const DELIVERY_OPTIONS = [
  {
    id: 'standard',
    name: 'Standard Delivery',
    time: '3 - 5 Business Days',
    description: 'Delivered within 3 - 5 Business Days',
    fee: null,
  },
  {
    id: 'express',
    name: 'Express Air Delivery',
    time: '1 - 2 Business Days',
    description: 'Priority processing, delivered within 1 - 2 days',
    fee: EXPRESS_SHIPPING_FEE,
  },
];

const roundCurrency = (value) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
};

/**
 * Returns remaining amount needed to unlock free standard shipping.
 */
export const getFreeShippingRemaining = (subtotal) => {
  const num = typeof subtotal === 'number' && Number.isFinite(subtotal) ? subtotal : 0;
  if (num <= 0 || num >= FREE_SHIPPING_THRESHOLD) return 0;
  return roundCurrency(FREE_SHIPPING_THRESHOLD - num);
};

/**
 * Calculates individual line item total safely.
 * Handles non-numbers, negative prices, and invalid quantities.
 */
export const calculateItemTotal = (item) => {
  if (!item) return 0;
  const price =
    typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0
      ? item.price
      : 0;
  const rawQty = Math.floor(Number(item.quantity));
  const qty = Number.isFinite(rawQty) && rawQty >= 1 ? rawQty : 1;
  return roundCurrency(price * qty);
};

/**
 * Centralized cart price calculation logic
 */
export const calculateCartTotals = (items = [], appliedCoupon = null, deliveryFeeOverride = null) => {
  const safeItems = Array.isArray(items) ? items : [];

  // 1. Calculate Raw Subtotal & Product Level Savings
  let rawSubtotal = 0;
  let rawProductSavings = 0;
  let totalItemCount = 0;

  safeItems.forEach((item) => {
    if (!item) return;

    const itemPrice =
      typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0
        ? item.price
        : 0;

    // Reject non-numeric, decimal or sub-1 quantities; ensure integer >= 1
    const rawQty = Math.floor(Number(item.quantity));
    const qty = Number.isFinite(rawQty) && rawQty >= 1 ? rawQty : 1;

    rawSubtotal += itemPrice * qty;
    totalItemCount += qty;

    const originalPrice =
      typeof item.originalPrice === 'number' && Number.isFinite(item.originalPrice)
        ? item.originalPrice
        : 0;

    if (originalPrice > itemPrice) {
      rawProductSavings += (originalPrice - itemPrice) * qty;
    } else if (
      typeof item.discountPercentage === 'number' &&
      Number.isFinite(item.discountPercentage) &&
      item.discountPercentage > 0 &&
      item.discountPercentage < 100
    ) {
      const calculatedOriginal = itemPrice / (1 - item.discountPercentage / 100);
      rawProductSavings += (calculatedOriginal - itemPrice) * qty;
    }
  });

  const subtotal = roundCurrency(rawSubtotal);
  const totalProductSavings = Math.max(0, roundCurrency(rawProductSavings));

  // 2. Calculate Coupon Discount Amount with minSubtotal compliance
  let couponDiscount = 0;
  if (appliedCoupon && subtotal > 0) {
    const minSubtotal =
      typeof appliedCoupon.minSubtotal === 'number' && Number.isFinite(appliedCoupon.minSubtotal)
        ? appliedCoupon.minSubtotal
        : 0;

    // Only apply discount if current subtotal meets coupon's minimum requirement
    if (subtotal >= minSubtotal) {
      if (appliedCoupon.type === 'percentage') {
        const rawDiscount =
          typeof appliedCoupon.discount === 'number' && Number.isFinite(appliedCoupon.discount)
            ? appliedCoupon.discount
            : 0;
        const discountPercent = Math.max(0, Math.min(100, rawDiscount));
        couponDiscount = roundCurrency((subtotal * discountPercent) / 100);
      } else if (appliedCoupon.type === 'flat') {
        const rawFlat =
          typeof appliedCoupon.discount === 'number' && Number.isFinite(appliedCoupon.discount)
            ? appliedCoupon.discount
            : 0;
        const flatDiscount = Math.max(0, rawFlat);
        couponDiscount = roundCurrency(Math.min(flatDiscount, subtotal));
      }
    }
  }

  // Ensure coupon discount never exceeds subtotal
  couponDiscount = Math.min(couponDiscount, subtotal);

  const taxableSubtotal = Math.max(0, roundCurrency(subtotal - couponDiscount));

  // 3. Tax Calculation (18% GST on net taxable subtotal, rounded to 2 decimals)
  const tax = taxableSubtotal > 0 ? roundCurrency(taxableSubtotal * GST_RATE) : 0;

  // 4. Shipping Calculation (Free above FREE_SHIPPING_THRESHOLD, else STANDARD_SHIPPING_FEE; empty cart = 0)
  let shipping = 0;
  if (subtotal === 0) {
    shipping = 0;
  } else if (deliveryFeeOverride !== null && deliveryFeeOverride !== undefined) {
    shipping =
      typeof deliveryFeeOverride === 'number' &&
      Number.isFinite(deliveryFeeOverride) &&
      deliveryFeeOverride >= 0
        ? roundCurrency(deliveryFeeOverride)
        : 0;
  } else if (subtotal < FREE_SHIPPING_THRESHOLD) {
    shipping = STANDARD_SHIPPING_FEE;
  } else {
    shipping = 0;
  }

  // 5. Grand Total Calculation
  const grandTotal = roundCurrency(taxableSubtotal + tax + shipping);

  return {
    subtotal,
    totalProductSavings,
    couponDiscount,
    taxableSubtotal,
    tax,
    shipping,
    grandTotal,
    totalItemCount,
  };
};
