import type { Product } from "@/types";

/** Illustration for a product in a given colour (falls back to the default image). */
export function productImageSrc(product: Product, colorId?: string): string {
  const id = colorId && product.colors.some((c) => c.id === colorId) ? colorId : product.colors[0]?.id;
  return id ? `/images/products/${product.slug}-${id}.svg` : product.images[0].src;
}
