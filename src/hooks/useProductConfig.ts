"use client";

import { useCallback, useMemo } from "react";
import { isDefaultConfig, resolveOptionValues } from "@/lib/config";
import { useUIStore } from "@/store/ui";
import type { Product } from "@/types";

/** Persisted configuration of one product: colour + every extra option, always resolved to valid choices. */
export function useProductConfig(product: Product) {
  const storedColor = useUIStore((s) => s.selectedColors[product.slug]);
  const storedOptions = useUIStore((s) => s.selectedOptions[product.slug]);
  const selectColor = useUIStore((s) => s.selectColor);
  const selectOption = useUIStore((s) => s.selectOption);
  const resetConfig = useUIStore((s) => s.resetConfig);

  const colorId = product.colors.some((c) => c.id === storedColor) ? (storedColor as string) : product.colors[0].id;
  const options = useMemo(() => resolveOptionValues(product, storedOptions), [product, storedOptions]);

  const setColor = useCallback((id: string) => selectColor(product.slug, id), [selectColor, product.slug]);
  const setOption = useCallback((optionId: string, choiceId: string) => selectOption(product.slug, optionId, choiceId), [selectOption, product.slug]);
  const reset = useCallback(() => resetConfig(product.slug), [resetConfig, product.slug]);
  return { colorId, options, setColor, setOption, reset, isDefault: isDefaultConfig(product, colorId, options) };
}
