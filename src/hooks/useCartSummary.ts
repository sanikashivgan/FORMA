"use client";

import { useMemo } from "react";
import { computeCartTotals, resolveCart } from "@/lib/pricing";
import { useCartStore } from "@/store/cart";

export function useCartSummary() {
  const items = useCartStore((s) => s.items);
  return useMemo(() => {
    const lines = resolveCart(items);
    return { lines, totals: computeCartTotals(lines) };
  }, [items]);
}
