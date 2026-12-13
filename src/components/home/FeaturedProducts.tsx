"use client";

import { ArrowRight, Box, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { getProductBySlug } from "@/data/products";
import { useAddToCart } from "@/hooks/useAddToCart";
import type { Product } from "@/types";
import { PriceTag } from "../ui/PriceTag";
import { ProductImage } from "../ui/ProductImage";
import { Reveal } from "../ui/Reveal";
import { WishlistButton } from "../product/WishlistButton";
import { SectionHeading } from "./SectionHeading";

function CompactRow({ product }: { product: Product }) {
  const add = useAddToCart();
  return (
    <li className="relative flex items-center gap-4 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-[#34455F]">
      <div className="size-24 shrink-0 overflow-hidden rounded-xl bg-surface2 sm:size-28">
        <ProductImage product={product} sizes="112px" className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">{product.name}</Link>
        </h3>
        <p className="mb-1.5 line-clamp-1 text-xs text-muted">{product.tagline}</p>
        <PriceTag price={product.price} originalPrice={product.originalPrice} />
      </div>
      <div className="relative z-10 flex flex-col gap-2">
        <WishlistButton productId={product.id} productName={product.name} />
        <button type="button" disabled={!product.inStock} onClick={() => add(product.id, product.colors[0].id, 1)} aria-label={`Add ${product.name} to cart`} className="grid size-10 place-items-center rounded-full bg-accent text-bg hover:bg-[#4f8bff] disabled:bg-surface2 disabled:text-muted">
          <ShoppingBag className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export function FeaturedProducts() {
  const hero = getProductBySlug("stride-variant-s1");
  const rest = ["aero-one-wireless", "orbit-s2", "pulse-radio-r1"].map(getProductBySlug).filter((p): p is Product => Boolean(p));
  if (!hero) return null;
  return (
    <section aria-labelledby="featured-title" className="container-page py-16 sm:py-24">
      <SectionHeading id="featured-title" eyebrow="Featured" title="Objects worth a closer look" href="/shop" linkLabel="View all products" />
      <div className="grid gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface">
            <div className="relative aspect-[4/3] overflow-hidden bg-surface2">
              <ProductImage product={hero} sizes="(min-width:1024px) 52vw, 100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-bg/85 px-3 py-1.5 text-xs font-medium text-accent2"><Box className="size-3.5" aria-hidden="true" /> 3D configurator</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-2xl font-semibold sm:text-3xl"><Link href={`/product/${hero.slug}`} className="after:absolute after:inset-0 hover:text-accent2">{hero.name}</Link></h3>
                <p className="mt-1 max-w-md text-sm text-muted">{hero.tagline}</p>
                <div className="mt-3"><PriceTag price={hero.price} originalPrice={hero.originalPrice} size="lg" /></div>
              </div>
              <span className="btn-primary pointer-events-none shrink-0">Configure in 3D <ArrowRight className="size-4" aria-hidden="true" /></span>
            </div>
          </article>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5">
          <ul className="flex h-full flex-col gap-4">{rest.map((p) => <CompactRow key={p.id} product={p} />)}</ul>
        </Reveal>
      </div>
    </section>
  );
}
