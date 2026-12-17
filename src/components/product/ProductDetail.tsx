"use client";

import { Check, ChevronRight, Info, RotateCcw, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getCategory, getRelatedProducts } from "@/data/products";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useProductConfig } from "@/hooks/useProductConfig";
import { cartLineKey, resolveOptionChoices } from "@/lib/config";
import { hasModel, productOptions } from "@/lib/models";
import { MAX_QTY_PER_LINE, resolveCart } from "@/lib/pricing";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";
import { ThreeViewport } from "../three/ThreeViewport";
import { ColorSwatches } from "../ui/ColorSwatches";
import { PriceTag } from "../ui/PriceTag";
import { QuantityStepper } from "../ui/QuantityStepper";
import { Rating } from "../ui/Rating";
import { OptionGroup } from "./OptionGroup";
import { ProductCard } from "./ProductCard";
import { WishlistButton } from "./WishlistButton";

export function ProductDetail({ product }: { product: Product }) {
  const { colorId, options, setColor, setOption, reset, isDefault } = useProductConfig(product);
  const [qty, setQty] = useState(1);
  const [variantInfo, setVariantInfo] = useState<{ available: boolean; applied: boolean | null } | null>(null);
  const add = useAddToCart();
  const category = getCategory(product.category);
  const related = getRelatedProducts(product, 4);
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];

  const cap = Math.min(MAX_QTY_PER_LINE, product.stock);
  const lineKey = cartLineKey(product, color.id, options);
  const inCart = useCartStore((s) => resolveCart(s.items).find((l) => l.key === lineKey)?.item.quantity ?? 0);
  const chosen = resolveOptionChoices(product, options);
  const hasOptions = chosen.length > 0;
  const room = Math.max(0, cap - inCart);
  const shownQty = Math.max(1, Math.min(qty, room || 1));

  let colourNote: string;
  if (!hasModel(product) || !product.model) colourNote = "Colour changes the illustration. A 3D model isn’t available for this product yet.";
  else if (product.model.kind === "procedural") colourNote = "Colour and options update the 3D model live.";
  else if (product.model.supportsVariants) colourNote = variantInfo?.applied === false ? "This colour couldn’t be applied to the 3D model." : "Colour updates the 3D model live.";
  else if (product.colors.some((c) => c.modelTint)) colourNote = "Colour recolours the 3D model live.";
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

      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        {/* On phones the viewer stays pinned under the header so the model is always visible while configuring. */}
        <div data-testid="viewer-pin" data-viewer-pin className="sticky top-16 z-30 -mt-2 bg-bg pb-2 pt-2 lg:top-24 lg:z-auto lg:mt-0 lg:self-start lg:bg-transparent lg:p-0">
          <ThreeViewport product={product} colorId={color.id} options={options} mode="detail" compactOnMobile onVariantStatus={setVariantInfo} />
        </div>

        <div className="flex flex-col gap-6">
          <header className="space-y-3">
            <p className="eyebrow">{category?.label}</p>
            <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">{product.name}</h1>
            <p className="text-lg text-muted">{product.tagline}</p>
            <Rating rating={product.rating} count={product.reviewCount} />
          </header>

          <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />

          <section aria-labelledby="config-title" className="space-y-5 border-t border-line pt-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="config-title" className="text-lg font-semibold">{hasOptions ? "Customise" : "Colour"}</h2>
              {hasOptions || product.colors.length > 1 ? (
                <button type="button" onClick={reset} disabled={isDefault} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-accent2 transition hover:bg-surface disabled:cursor-not-allowed disabled:text-muted disabled:opacity-60 disabled:hover:bg-transparent">
                  <RotateCcw className="size-4" aria-hidden="true" /> Reset to default
                </button>
              ) : null}
            </div>
            <div className="space-y-3">
              <p className="text-sm">Colour: <span className="font-semibold">{color.name}</span></p>
              <ColorSwatches colors={product.colors} value={colorId} onChange={setColor} label={`${product.name} colour`} />
            </div>
            {productOptions(product).map((o) => <OptionGroup key={o.id} option={o} value={options[o.id]} onChange={(v) => setOption(o.id, v)} productName={product.name} />)}
            <p className="flex items-start gap-2 text-xs text-muted"><Info className="mt-px size-3.5 shrink-0 text-accent2" aria-hidden="true" />{colourNote}</p>
            {hasModel(product) && (product.model?.modelId === "watch-orbit" || product.model?.modelId === "band-vector") ? (
              <p className="flex items-start gap-2 text-xs text-muted" data-testid="sample-data-note"><Info className="mt-px size-3.5 shrink-0 text-accent2" aria-hidden="true" /><span><strong className="font-semibold text-ink">Sample data:</strong> the display shows fixed demo values, not live readings.</span></p>
            ) : null}
            <p className="sr-only" role="status" aria-live="polite">
              Configuration: {[color.name, ...chosen.map((o) => `${o.option.label} ${o.choice.label}`)].join(", ")}.
            </p>
          </section>

          <div className="space-y-4 border-t border-line pt-6">
            {product.inStock ? (
              <>
                <p className="flex items-center gap-2 text-sm text-accent2"><Check className="size-4" aria-hidden="true" /> In stock{product.stock <= 15 ? ` · only ${product.stock} left (demo)` : ""}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <QuantityStepper label={product.name} value={shownQty} max={Math.max(1, room)} onDecrement={() => setQty(Math.max(1, shownQty - 1))} onIncrement={() => setQty(Math.min(room, shownQty + 1))} />
                  <button type="button" className="btn-primary min-w-48 flex-1" disabled={room < 1} onClick={() => { if (add(product.id, color.id, shownQty, hasOptions ? options : undefined)) setQty(1); }}>
                    <ShoppingBag className="size-4" aria-hidden="true" /> {room < 1 ? "Maximum in cart" : "Add to cart"}
                  </button>
                  <WishlistButton productId={product.id} productName={product.name} withLabel />
                </div>
                {inCart > 0 ? <p className="text-xs text-muted">{inCart} with this {hasOptions ? "configuration" : "colour"} already in your cart.</p> : null}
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
            {hasModel(product) && product.model ? (
              <p className="px-0 text-xs leading-relaxed text-muted lg:hidden">
                3D model: {product.model.credit}. License: {product.model.license}.{product.model.kind === "glb" ? " Textures resized and compressed for the web." : ""}
              </p>
            ) : null}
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
