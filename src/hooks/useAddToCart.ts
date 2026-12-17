"use client";

import { useCallback } from "react";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";

/** Adds to the cart, surfaces any limit message, and opens the cart drawer. */
export function useAddToCart() {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const showToast = useUIStore((s) => s.showToast);
  return useCallback(
    (productId: string, colorId: string, quantity = 1, options?: Record<string, string>) => {
      const result = addItem(productId, colorId, quantity, options);
      if (!result.ok) {
        showToast(result.message ?? "Could not add this item.");
        return false;
      }
      if (result.message) showToast(result.message);
      openCart();
      return true;
    },
    [addItem, openCart, showToast],
  );
}
