"use client";

import { Heart, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { getProductById } from "@/data/products";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useHydrated } from "@/hooks/useHydrated";
import { formatINR } from "@/lib/format";
import { useUIStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";
import { Drawer } from "../ui/Drawer";
import { ProductImage } from "../ui/ProductImage";

export function WishlistDrawer() {
  const open = useUIStore((s) => s.wishlistOpen);
  const close = useUIStore((s) => s.closeWishlist);
  const hydrated = useHydrated();
  const ids = useWishlistStore((s) => s.ids);
  const remove = useWishlistStore((s) => s.remove);
  const clear = useWishlistStore((s) => s.clear);
  const add = useAddToCart();
  const products = hydrated ? ids.map(getProductById).filter((p): p is Product => Boolean(p)) : [];

  return (
    <Drawer
      open={open}
      onClose={close}
      title="Wishlist"
      footer={products.length ? <button type="button" onClick={clear} className="btn-ghost w-full">Clear wishlist</button> : null}
    >
      {products.length === 0 ? (
        <div className="flex h-full min-h-72 flex-col items-center justify-center gap-4 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-surface2 text-accent2"><Heart className="size-7" aria-hidden="true" /></span>
          <p className="font-display text-xl font-semibold">Nothing saved yet</p>
          <p className="max-w-64 text-sm text-muted">Tap the heart on any product to keep it here for later.</p>
          <Link href="/shop" onClick={close} className="btn-primary">Browse the shop</Link>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className="flex gap-4 py-5 first:pt-0">
              <Link href={`/product/${p.slug}`} onClick={close} aria-label={`View ${p.name}`} className="size-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface2">
                <ProductImage product={p} sizes="80px" className="h-full w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="truncate text-sm font-semibold"><Link href={`/product/${p.slug}`} onClick={close} className="hover:text-accent2">{p.name}</Link></h3>
                <p className="text-sm tabular-nums text-muted">{formatINR(p.price)}</p>
                <div className="mt-auto flex items-center gap-2 pt-2">
                  <button type="button" disabled={!p.inStock} onClick={() => add(p.id, p.colors[0].id, 1)} aria-label={p.inStock ? `Add ${p.name} to cart` : `${p.name} is out of stock`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-semibold text-bg hover:bg-[#4f8bff] disabled:bg-surface2 disabled:text-muted">
                    <ShoppingBag className="size-3.5" aria-hidden="true" /> {p.inStock ? "Add to cart" : "Out of stock"}
                  </button>
                  <button type="button" onClick={() => remove(p.id)} aria-label={`Remove ${p.name} from wishlist`} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface2 hover:text-ink">
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
