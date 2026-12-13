"use client";

import { useCallback } from "react";
import { useUIStore } from "@/store/ui";
import type { Product } from "@/types";

/** Persisted colour selection per product (falls back to the first colour). */
export function useSelectedColor(product: Product) {
  const stored = useUIStore((s) => s.selectedColors[product.slug]);
  const select = useUIStore((s) => s.selectColor);
  const colorId = product.colors.some((c) => c.id === stored) ? (stored as string) : product.colors[0].id;
  const setColor = useCallback((id: string) => select(product.slug, id), [select, product.slug]);
  return [colorId, setColor] as const;
}
