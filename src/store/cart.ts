import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProductById } from "@/data/products";
import { clampQuantity, MAX_QTY_PER_LINE } from "@/lib/pricing";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (productId: string, colorId: string, quantity?: number) => { ok: boolean; message?: string };
  removeItem: (productId: string, colorId: string) => void;
  setQuantity: (productId: string, colorId: string, quantity: number) => void;
  increment: (productId: string, colorId: string) => void;
  decrement: (productId: string, colorId: string) => void;
  clear: () => void;
}

const same = (a: CartItem, productId: string, colorId: string) => a.productId === productId && a.colorId === colorId;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (productId, colorId, quantity = 1) => {
        const product = getProductById(productId);
        if (!product) return { ok: false, message: "This product no longer exists." };
        if (!product.inStock) return { ok: false, message: "This product is out of stock." };
        const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
        const existing = get().items.find((i) => same(i, productId, color.id));
        const desired = (existing?.quantity ?? 0) + Math.max(1, Math.floor(quantity));
        const next = clampQuantity(desired, product.stock);
        const capped = next < desired;
        set((s) => ({
          items: existing
            ? s.items.map((i) => (same(i, productId, color.id) ? { ...i, quantity: next } : i))
            : [...s.items, { productId, colorId: color.id, quantity: next }],
        }));
        return capped
          ? { ok: true, message: `Quantity limited to ${Math.min(MAX_QTY_PER_LINE, product.stock)} per item.` }
          : { ok: true };
      },
      removeItem: (productId, colorId) => set((s) => ({ items: s.items.filter((i) => !same(i, productId, colorId)) })),
      setQuantity: (productId, colorId, quantity) => {
        const product = getProductById(productId);
        if (!product) return;
        const next = clampQuantity(quantity, product.stock);
        set((s) => ({ items: s.items.map((i) => (same(i, productId, colorId) ? { ...i, quantity: next } : i)) }));
      },
      increment: (productId, colorId) => {
        const item = get().items.find((i) => same(i, productId, colorId));
        if (item) get().setQuantity(productId, colorId, item.quantity + 1);
      },
      decrement: (productId, colorId) => {
        const item = get().items.find((i) => same(i, productId, colorId));
        if (!item) return;
        if (item.quantity <= 1) return; // removal is an explicit action
        get().setQuantity(productId, colorId, item.quantity - 1);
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
