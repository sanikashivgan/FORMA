"use client";

import { motion } from "framer-motion";
import { Eye, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useProductConfig } from "@/hooks/useProductConfig";
import { productOptions } from "@/lib/models";
import { cn } from "@/lib/cn";
import { getCategory } from "@/data/products";
import { useUIStore } from "@/store/ui";
import type { Product } from "@/types";
import { ColorSwatches } from "../ui/ColorSwatches";
import { PriceTag } from "../ui/PriceTag";
import { ProductImage } from "../ui/ProductImage";
import { Rating } from "../ui/Rating";
import { WishlistButton } from "./WishlistButton";

interface Props {
  product: Product;
  priority?: boolean;
  className?: string;
  imageSizes?: string;
}

export function ProductCard({ product, priority, className, imageSizes = "(min-width:1280px) 22vw, (min-width:768px) 33vw, 50vw" }: Props) {
  const { colorId, setColor, options } = useProductConfig(product);
  const add = useAddToCart();
  const openQuickView = useUIStore((s) => s.openQuickView);
  const category = getCategory(product.category);

  return (
    <motion.article whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface">
        <ProductImage product={product} colorId={colorId} sizes={imageSizes} priority={priority} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        {product.badge ? <span className="absolute left-3 top-3 rounded-full bg-bg/80 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-accent2">{product.badge}</span> : null}
        {!product.inStock ? <span className="absolute inset-x-0 bottom-0 bg-bg/85 py-2 text-center text-xs font-medium uppercase tracking-widest text-muted">Out of stock</span> : null}
        <WishlistButton productId={product.id} productName={product.name} className="absolute right-3 top-3 z-10" />
        <button
          type="button"
          onClick={() => openQuickView(product.slug)}
          aria-label={`Quick view ${product.name}`}
          className="absolute bottom-3 right-3 z-10 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-bg opacity-100 transition hover:bg-accent2 focus-visible:opacity-100 md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0"
          style={!product.inStock ? { bottom: "2.75rem" } : undefined}
        >
          <Eye className="size-4" aria-hidden="true" /> Quick view
        </button>
      </div>
      <div className="mt-3.5 flex flex-1 flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">{category?.label}</p>
        <h3 className="text-base font-semibold leading-snug">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:z-[1] after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent2">
            {product.name}
          </Link>
        </h3>
        <Rating rating={product.rating} count={product.reviewCount} compact />
        <PriceTag price={product.price} originalPrice={product.originalPrice} />
        <div className="relative z-10 mt-1 flex items-center justify-between gap-3">
          {product.colors.length > 1 ? <ColorSwatches colors={product.colors} value={colorId} onChange={setColor} label={`${product.name} colour`} size="sm" /> : <span className="text-xs text-muted">{product.colors[0].name}</span>}
          <button type="button" disabled={!product.inStock} onClick={() => add(product.id, colorId, 1, productOptions(product).length ? options : undefined)} aria-label={`Add ${product.name} to cart`} className="grid size-10 place-items-center rounded-full bg-accent text-bg transition-colors hover:bg-[#4f8bff] disabled:cursor-not-allowed disabled:bg-surface2 disabled:text-muted">
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
