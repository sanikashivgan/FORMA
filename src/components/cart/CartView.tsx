"use client";

import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCartSummary } from "@/hooks/useCartSummary";
import { useHydrated } from "@/hooks/useHydrated";
import { formatINR } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { CartLine } from "./CartLine";
import { CartSummaryRows } from "./CartSummary";

export function CartView() {
  const hydrated = useHydrated();
  const { lines, totals } = useCartSummary();
  const clear = useCartStore((s) => s.clear);

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-8 text-4xl font-bold sm:text-5xl">Your cart</h1>
      {!hydrated ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]" aria-busy="true"><div className="skeleton h-72" /><div className="skeleton h-72" /></div>
      ) : lines.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line px-6 py-24 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-surface2 text-accent2"><ShoppingBag className="size-7" aria-hidden="true" /></span>
          <h2 className="text-2xl font-semibold">Your cart is empty</h2>
          <p className="max-w-sm text-sm text-muted">Nothing here yet. Explore the collection and add something you like.</p>
          <Link href="/shop" className="btn-primary">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
          <section aria-labelledby="cart-items-title" className="min-w-0">
            <h2 id="cart-items-title" className="sr-only">Items in your cart</h2>
            <ul className="divide-y divide-line rounded-3xl border border-line bg-surface px-5 py-5 sm:px-7">
              {lines.map((l) => <CartLine key={`${l.item.productId}-${l.item.colorId}`} line={l} />)}
            </ul>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Link href="/shop" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent2 hover:underline"><ArrowLeft className="size-4" aria-hidden="true" /> Continue shopping</Link>
              <button type="button" onClick={clear} className="min-h-11 px-3 text-sm text-muted hover:text-ink">Empty cart</button>
            </div>
          </section>
          <aside aria-label="Order summary" className="rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="mb-5 text-xl font-semibold">Summary</h2>
            <CartSummaryRows totals={totals} />
            <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="font-semibold">Total</span><span className="font-display text-2xl font-semibold tabular-nums">{formatINR(totals.subtotal)}</span></p>
            <p className="mt-2 text-xs text-muted">Delivery fee and demo coupons are applied at checkout.</p>
            <Link href="/checkout" className="btn-primary mt-6 w-full">Proceed to checkout <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <p className="mt-3 text-center text-xs text-muted">Demo checkout. No payment is processed.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
