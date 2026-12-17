import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProductById } from "@/data/products";
import { cartLineKey, resolveOptionValues } from "@/lib/config";
import { productOptions } from "@/lib/models";
import { clampQuantity, MAX_QTY_PER_LINE } from "@/lib/pricing";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (productId: string, colorId: string, quantity?: number, options?: Record<string, string>) => { ok: boolean; message?: string };
  /** Line operations take the line key (product + colour + options), see cartLineKey. */
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  increment: (key: string) => void;
  decrement: (key: string) => void;
  clear: () => void;
}

/** Key of a stored item. Old saved carts have no options: they resolve to the defaults, so they still match. */
const keyOf = (i: CartItem): string => {
  const product = getProductById(i.productId);
  return product ? cartLineKey(product, product.colors.some((c) => c.id === i.colorId) ? i.colorId : product.colors[0].id, i.options) : `${i.productId}|${i.colorId}|`;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (productId, colorId, quantity = 1, options) => {
        const product = getProductById(productId);
        if (!product) return { ok: false, message: "This product no longer exists." };
        if (!product.inStock) return { ok: false, message: "This product is out of stock." };
        const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
        const optionValues = productOptions(product).length ? resolveOptionValues(product, options) : undefined;
        const key = cartLineKey(product, color.id, optionValues);
        const existing = get().items.find((i) => keyOf(i) === key);
        const desired = (existing?.quantity ?? 0) + Math.max(1, Math.floor(quantity));
        const next = clampQuantity(desired, product.stock);
        const capped = next < desired;
        set((s) => ({
          items: existing
            ? s.items.map((i) => (keyOf(i) === key ? { ...i, quantity: next } : i))
            : [...s.items, { productId, colorId: color.id, ...(optionValues ? { options: optionValues } : {}), quantity: next }],
        }));
        return capped
          ? { ok: true, message: `Quantity limited to ${Math.min(MAX_QTY_PER_LINE, product.stock)} per item.` }
          : { ok: true };
      },
      removeItem: (key) => set((s) => ({ items: s.items.filter((i) => keyOf(i) !== key) })),
      setQuantity: (key, quantity) => {
        const target = get().items.find((i) => keyOf(i) === key);
        const product = target ? getProductById(target.productId) : undefined;
        if (!product) return;
        const next = clampQuantity(quantity, product.stock);
        set((s) => ({ items: s.items.map((i) => (keyOf(i) === key ? { ...i, quantity: next } : i)) }));
      },
      increment: (key) => {
        const item = get().items.find((i) => keyOf(i) === key);
        if (item) get().setQuantity(key, item.quantity + 1);
      },
      decrement: (key) => {
        const item = get().items.find((i) => keyOf(i) === key);
        if (!item) return;
        if (item.quantity <= 1) return; // removal is an explicit action
        get().setQuantity(key, item.quantity - 1);
      },
      clear: () => set({ items: [] }),
    }),
    {
      name: "forma-cart-v1",
      storage: createJSONStorage(() => localStorage),
      // Avoid touching localStorage during SSR; <StoreHydrator /> rehydrates after mount.
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
