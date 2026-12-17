import { getProductById } from "@/data/products";
import { cartLineKey, resolveOptionChoices, resolveOptionValues } from "@/lib/config";
import { productOptions } from "@/lib/models";
import type { CartItem, DeliveryMethodId, PaymentMethodId, ResolvedCartLine } from "@/types";

export const MAX_QTY_PER_LINE = 10;
export const FREE_STANDARD_DELIVERY_THRESHOLD = 2999;

export interface DeliveryOption {
  id: DeliveryMethodId;
  label: string;
  eta: string;
}

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  { id: "standard", label: "Standard delivery", eta: "4–6 business days" },
  { id: "express", label: "Express delivery", eta: "1–2 business days" },
];

export interface PaymentOption {
  id: PaymentMethodId;
  label: string;
  hint: string;
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  { id: "demo-card", label: "Demo card payment", hint: "Simulated only. No card details are collected." },
  { id: "demo-upi", label: "Demo UPI payment", hint: "Simulated only. No UPI ID or PIN is collected." },
  { id: "demo-cod", label: "Demo cash on delivery", hint: "Simulated only. Nothing is charged or shipped." },
];

export interface DemoCoupon {
  code: string;
  description: string;
  minSubtotal: number;
  apply: (subtotal: number) => number;
}

export const DEMO_COUPONS: DemoCoupon[] = [
  {
    code: "FORMA10",
    description: "10% off, up to ₹5,000",
    minSubtotal: 5000,
    apply: (s) => Math.min(Math.round(s * 0.1), 5000),
  },
  {
    code: "DEMO500",
    description: "Flat ₹500 off orders above ₹3,000",
    minSubtotal: 3000,
    apply: () => 500,
  },
];

export type CouponResult =
  | { valid: true; coupon: DemoCoupon; discount: number }
  | { valid: false; reason: string };

export function validateCoupon(rawCode: string, subtotal: number): CouponResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, reason: "Enter a coupon code." };
  const coupon = DEMO_COUPONS.find((c) => c.code === code);
  if (!coupon) return { valid: false, reason: "That demo coupon code is not recognised." };
  if (subtotal < coupon.minSubtotal) {
    return { valid: false, reason: `${coupon.code} needs a cart subtotal of at least ₹${coupon.minSubtotal.toLocaleString("en-IN")}.` };
  }
  return { valid: true, coupon, discount: Math.min(coupon.apply(subtotal), subtotal) };
}

export function clampQuantity(qty: number, stock = MAX_QTY_PER_LINE): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(Math.floor(qty), MAX_QTY_PER_LINE, Math.max(stock, 1)));
}

/** Resolve stored cart items against the catalogue; drops anything that no longer exists. */
export function resolveCart(items: CartItem[]): ResolvedCartLine[] {
  const lines: ResolvedCartLine[] = [];
  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) continue;
    const color = product.colors.find((c) => c.id === item.colorId) ?? product.colors[0];
    const quantity = clampQuantity(item.quantity, product.stock);
    const unitPrice = product.price;
    const unitMrp = product.originalPrice ?? product.price;
    const optionValues = resolveOptionValues(product, item.options);
    lines.push({
      key: cartLineKey(product, color.id, optionValues),
      item: { ...item, colorId: color.id, options: productOptions(product).length ? optionValues : undefined, quantity },
      product,
      color,
      options: resolveOptionChoices(product, optionValues),
      unitPrice,
      unitMrp,
      lineTotal: unitPrice * quantity,
    });
  }
  return lines;
}

export interface CartTotals {
  itemCount: number;
  /** Sum of MRP × quantity. */
  mrpTotal: number;
  /** MRP minus selling price. */
  productDiscount: number;
  /** Sum of selling price × quantity. */
  subtotal: number;
}

export function computeCartTotals(lines: ResolvedCartLine[]): CartTotals {
  let itemCount = 0;
  let mrpTotal = 0;
  let subtotal = 0;
  for (const l of lines) {
    itemCount += l.item.quantity;
    mrpTotal += l.unitMrp * l.item.quantity;
    subtotal += l.lineTotal;
  }
  return { itemCount, mrpTotal, productDiscount: mrpTotal - subtotal, subtotal };
}

export function deliveryFee(method: DeliveryMethodId, subtotalAfterDiscounts: number): number {
  if (method === "express") return 299;
  return subtotalAfterDiscounts >= FREE_STANDARD_DELIVERY_THRESHOLD ? 0 : 149;
}
