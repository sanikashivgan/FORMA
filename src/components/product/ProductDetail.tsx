"use client";

import { Check, ChevronRight, Info, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getCategory, getRelatedProducts } from "@/data/products";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useSelectedColor } from "@/hooks/useSelectedColor";
import { MAX_QTY_PER_LINE } from "@/lib/pricing";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";
import { ThreeViewport } from "../three/ThreeViewport";
import { ColorSwatches } from "../ui/ColorSwatches";
import { PriceTag } from "../ui/PriceTag";
import { QuantityStepper } from "../ui/QuantityStepper";
import { Rating } from "../ui/Rating";
import { ProductCard } from "./ProductCard";
import { WishlistButton } from "./WishlistButton";

export function ProductDetail({ product }: { product: Product }) {
  const [colorId, setColor] = useSelectedColor(product);
  const [qty, setQty] = useState(1);
  const [variantInfo, setVariantInfo] = useState<{ available: boolean; applied: boolean | null } | null>(null);
  const add = useAddToCart();
  const category = getCategory(product.category);
  const related = getRelatedProducts(product, 4);
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];

  const cap = Math.min(MAX_QTY_PER_LINE, product.stock);
  const inCart = useCartStore((s) => s.items.find((i) => i.productId === product.id && i.colorId === color.id)?.quantity ?? 0);
  const room = Math.max(0, cap - inCart);
  const shownQty = Math.max(1, Math.min(qty, room || 1));

  let colourNote: string;
  if (!product.model) colourNote = "Colour changes the illustration. A 3D model isn’t available for this product yet.";
  else if (product.model.supportsVariants) colourNote = variantInfo?.applied === false ? "This colour couldn’t be applied to the 3D model." : "Colour updates the 3D model live.";
  else colourNote = "This 3D model has one built-in material, so colour can’t be changed in 3D.";

  return (
    <div className="container-page py-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li><Link href="/shop" className="hover:text-ink">Shop</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li><Link href={`/shop?category=${product.category}`} className="hover:text-ink">{category?.label}</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ThreeViewport product={product} colorId={color.id} mode="detail" onVariantStatus={setVariantInfo} />
        </div>

        <div className="flex flex-col gap-6">
          <header className="space-y-3">
            <p className="eyebrow">{category?.label}</p>
            <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">{product.name}</h1>
            <p className="text-lg text-muted">{product.tagline}</p>
            <Rating rating={product.rating} count={product.reviewCount} />
          </header>

          <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />

          <div className="space-y-3 border-t border-line pt-6">
            <p className="text-sm">Colour: <span className="font-semibold">{color.name}</span></p>
            <ColorSwatches colors={product.colors} value={color.id} onChange={setColor} label={`${product.name} colour`} />
            <p className="flex items-start gap-2 text-xs text-muted"><Info className="mt-px size-3.5 shrink-0 text-accent2" aria-hidden="true" />{colourNote}</p>
          </div>

          <div className="space-y-4 border-t border-line pt-6">
            {product.inStock ? (
              <>
                <p className="flex items-center gap-2 text-sm text-accent2"><Check className="size-4" aria-hidden="true" /> In stock{product.stock <= 15 ? ` · only ${product.stock} left (demo)` : ""}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <QuantityStepper label={product.name} value={shownQty} max={Math.max(1, room)} onDecrement={() => setQty(Math.max(1, shownQty - 1))} onIncrement={() => setQty(Math.min(room, shownQty + 1))} />
                  <button type="button" className="btn-primary min-w-48 flex-1" disabled={room < 1} onClick={() => { if (add(product.id, color.id, shownQty)) setQty(1); }}>
                    <ShoppingBag className="size-4" aria-hidden="true" /> {room < 1 ? "Maximum in cart" : "Add to cart"}
                  </button>
                  <WishlistButton productId={product.id} productName={product.name} withLabel />
                </div>
                {inCart > 0 ? <p className="text-xs text-muted">{inCart} of this colour already in your cart.</p> : null}
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className="rounded-full border border-line bg-surface px-5 py-3 text-sm text-muted">Out of stock</p>
                <WishlistButton productId={product.id} productName={product.name} withLabel />
              </div>
            )}
            <p className="flex items-start gap-2 rounded-xl bg-surface px-4 py-3 text-xs text-muted"><Truck className="mt-px size-4 shrink-0 text-accent2" aria-hidden="true" /> Demo store: nothing is charged or shipped. Delivery options appear at checkout.</p>
          </div>

          <section aria-labelledby="desc-title" className="border-t border-line pt-6">
            <h2 id="desc-title" className="mb-2 text-lg font-semibold">Description</h2>
            <p className="leading-relaxed text-muted">{product.description}</p>
          </section>

          <section aria-labelledby="spec-title" className="border-t border-line pt-6">
            <h2 id="spec-title" className="mb-3 text-lg font-semibold">Specifications</h2>
            <dl className="divide-y divide-line rounded-2xl border border-line bg-surface text-sm">
              {product.specs.map((s) => (
                <div key={s.label} className="grid grid-cols-[8.5rem_1fr] gap-4 px-4 py-3 sm:grid-cols-[10rem_1fr]"><dt className="text-muted">{s.label}</dt><dd>{s.value}</dd></div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">Ratings and review counts are fictional demo data. Specifications describe a fictional product.</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="related-title" className="mt-20">
        <h2 id="related-title" className="mb-8 text-3xl font-semibold">You may also like</h2>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
        </ul>
      </section>
    </div>
  );
}
