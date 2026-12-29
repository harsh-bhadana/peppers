export const GST_RATE = 0.05; // 2.5% CGST + 2.5% SGST
export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_THRESHOLD = 499;

export interface CouponInput {
  code: string;
  type: "flat" | "percent";
  value: number;
  minOrder: number;
  maxDiscount?: number | null;
}

export interface OrderPricingBreakdown {
  subtotal: number;
  discount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  gst: number;
  deliveryFee: number;
  total: number;
  amountForFreeDelivery: number;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Single pure pricing calculation shared across client preview and server order verification. */
export function calculateOrderTotals(params: {
  subtotal: number;
  mode: "delivery" | "pickup";
  coupon?: CouponInput | null;
}): OrderPricingBreakdown {
  const subtotal = Math.max(0, roundCurrency(params.subtotal));

  let discount = 0;
  if (params.coupon && subtotal >= params.coupon.minOrder) {
    if (params.coupon.type === "flat") {
      discount = Math.min(subtotal, params.coupon.value);
    } else {
      const pct = (subtotal * params.coupon.value) / 100;
      discount = params.coupon.maxDiscount
        ? Math.min(pct, params.coupon.maxDiscount)
        : pct;
    }
    discount = roundCurrency(Math.min(discount, subtotal));
  }

  const taxableAmount = roundCurrency(Math.max(0, subtotal - discount));
  const cgst = roundCurrency(taxableAmount * (GST_RATE / 2));
  const sgst = roundCurrency(taxableAmount * (GST_RATE / 2));
  const gst = roundCurrency(cgst + sgst);

  const isFreeDelivery =
    params.mode === "pickup" || taxableAmount >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isFreeDelivery ? 0 : DELIVERY_FEE;

  const total = roundCurrency(taxableAmount + gst + deliveryFee);
  const amountForFreeDelivery =
    params.mode === "delivery"
      ? Math.max(0, roundCurrency(FREE_DELIVERY_THRESHOLD - taxableAmount))
      : 0;

  return {
    subtotal,
    discount,
    taxableAmount,
    cgst,
    sgst,
    gst,
    deliveryFee,
    total,
    amountForFreeDelivery,
  };
}
