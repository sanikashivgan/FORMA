import { productImageSrc } from "./images";
import { computeCartTotals, deliveryFee, DELIVERY_OPTIONS, PAYMENT_OPTIONS, validateCoupon } from "./pricing";
import type { DeliveryMethodId, Order, PaymentMethodId, ResolvedCartLine, ShippingDetails } from "@/types";

export interface OrderTotals {
  mrpTotal: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  total: number;
}

export function computeOrderTotals(lines: ResolvedCartLine[], delivery: DeliveryMethodId, couponCode: string | null): OrderTotals & { couponApplied: boolean } {
  const base = computeCartTotals(lines);
  const coupon = couponCode ? validateCoupon(couponCode, base.subtotal) : null;
  const couponDiscount = coupon && coupon.valid ? coupon.discount : 0;
  const afterCoupon = base.subtotal - couponDiscount;
  const fee = lines.length ? deliveryFee(delivery, afterCoupon) : 0;
  return {
    mrpTotal: base.mrpTotal,
    productDiscount: base.productDiscount,
    subtotal: base.subtotal,
    couponDiscount,
    deliveryFee: fee,
    total: afterCoupon + fee,
    couponApplied: couponDiscount > 0,
  };
}

/** Demo order numbers are clearly prefixed so they can never be mistaken for real ones. */
export function generateOrderId(now: Date = new Date(), random: () => number = Math.random): string {
  const d = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const suffix = Math.floor(random() * 36 ** 5).toString(36).toUpperCase().padStart(5, "0");
  return `FORMA-DEMO-${d}-${suffix}`;
}

export function buildOrder(input: { lines: ResolvedCartLine[]; shipping: ShippingDetails; delivery: DeliveryMethodId; payment: PaymentMethodId; couponCode: string | null; now?: Date }): Order {
  const totals = computeOrderTotals(input.lines, input.delivery, input.couponCode);
  const now = input.now ?? new Date();
  return {
    id: generateOrderId(now),
    createdAt: now.toISOString(),
    lines: input.lines.map((l) => ({
      productId: l.product.id,
      slug: l.product.slug,
      name: l.product.name,
      colorName: l.color.name,
      colorHex: l.color.hex,
      options: l.options.length ? l.options.map((o) => ({ label: o.option.label, value: o.choice.label })) : undefined,
      image: productImageSrc(l.product, l.color.id),
      quantity: l.item.quantity,
      unitPrice: l.unitPrice,
      lineTotal: l.lineTotal,
    })),
    shipping: input.shipping,
    deliveryMethod: input.delivery,
    deliveryLabel: DELIVERY_OPTIONS.find((d) => d.id === input.delivery)?.label ?? input.delivery,
    paymentMethod: input.payment,
    paymentLabel: PAYMENT_OPTIONS.find((p) => p.id === input.payment)?.label ?? input.payment,
    couponCode: totals.couponApplied ? (input.couponCode?.trim().toUpperCase() ?? null) : null,
    totals: {
      mrpTotal: totals.mrpTotal,
      productDiscount: totals.productDiscount,
      subtotal: totals.subtotal,
      couponDiscount: totals.couponDiscount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
    },
    isDemo: true,
  };
}
