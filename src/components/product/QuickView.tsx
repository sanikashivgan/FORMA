"use client";

import { ArrowRight, Box } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getCategory, getProductBySlug } from "@/data/products";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useSelectedColor } from "@/hooks/useSelectedColor";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { MAX_QTY_PER_LINE } from "@/lib/pricing";
import type { Product } from "@/types";
import { ColorSwatches } from "../ui/ColorSwatches";
import { Modal } from "../ui/Modal";
import { PriceTag } from "../ui/PriceTag";
import { ProductImage } from "../ui/ProductImage";
import { QuantityStepper } from "../ui/QuantityStepper";
import { Rating } from "../ui/Rating";
import { WishlistButton } from "./WishlistButton";

function QuickViewBody({ product, onClose }: { product: Product; onClose: () => void }) {
  const [colorId, setColor] = useSelectedColor(product);
  const [qty, setQty] = useState(1);
  const add = useAddToCart();
  const inCart = useCartStore((s) => s.items.find((i) => i.productId === product.id && i.colorId === colorId)?.quantity ?? 0);
  const max = Math.max(1, Math.min(MAX_QTY_PER_LINE, product.stock) - inCart);
  const colorName = product.colors.find((c) => c.id === colorId)?.name;

  return (
    <div className="grid md:grid-cols-2">
      <div className="aspect-square bg-surface2 md:aspect-auto md:min-h-[460px]">
        <ProductImage product={product} colorId={colorId} sizes="(min-width:768px) 448px, 100vw" priority className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-8">
        <p className="eyebrow">{getCategory(product.category)?.label}</p>
        <h2 className="pr-10 text-3xl font-semibold leading-tight">{product.name}</h2>
        <Rating rating={product.rating} count={product.reviewCount} />
        <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />
        <p className="text-sm leading-relaxed text-muted">{product.description}</p>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">Colour: <span className="font-medium text-ink">{colorName}</span></p>
          <ColorSwatches colors={product.colors} value={colorId} onChange={setColor} label={`${product.name} colour`} />
        </div>
        {product.inStock ? (
          <div className="flex flex-wrap items-center gap-3">
            <QuantityStepper label={product.name} value={Math.min(qty, max)} max={max} onDecrement={() => setQty((q) => Math.max(1, q - 1))} onIncrement={() => setQty((q) => Math.min(max, q + 1))} />
            <button type="button" className="btn-primary flex-1" disabled={max < 1 || inCart >= Math.min(MAX_QTY_PER_LINE, product.stock)} onClick={() => { if (add(product.id, colorId, Math.min(qty, max))) onClose(); }}>
              Add to cart
            </button>
          </div>
        ) : (
          <p className="rounded-xl border border-line bg-bg px-4 py-3 text-sm text-muted">This product is currently out of stock.</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
          <WishlistButton productId={product.id} productName={product.name} withLabel />
          <Link href={`/product/${product.slug}`} onClick={onClose} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent2 hover:underline">
            {product.model ? <Box className="size-4" aria-hidden="true" /> : null}
            {product.model ? "Open 3D configurator" : "Full details"} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function QuickView() {
  const slug = useUIStore((s) => s.quickViewSlug);
  const close = useUIStore((s) => s.closeQuickView);
  const product = slug ? getProductBySlug(slug) : undefined;
  return (
    <Modal open={Boolean(product)} onClose={close} title={product ? `Quick view: ${product.name}` : "Quick view"}>
      {product ? <QuickViewBody key={product.id} product={product} onClose={close} /> : null}
    </Modal>
  );
}
