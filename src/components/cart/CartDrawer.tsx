"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartSummary } from "@/hooks/useCartSummary";
import { formatINR } from "@/lib/format";
import { useUIStore } from "@/store/ui";
import { Drawer } from "../ui/Drawer";
import { CartLine } from "./CartLine";

export function CartDrawer() {
  const open = useUIStore((s) => s.cartOpen);
  const close = useUIStore((s) => s.closeCart);
  const hydrated = useHydrated();
  const { lines, totals } = useCartSummary();
  const empty = !hydrated || lines.length === 0;

  return (
    <Drawer
      open={open}
      onClose={close}
      title="Your cart"
      footer={
        empty ? null : (
          <div className="space-y-3">
            <p className="flex items-baseline justify-between"><span className="text-muted">Subtotal</span><span className="font-display text-xl font-semibold tabular-nums">{formatINR(totals.subtotal)}</span></p>
            <p className="text-xs text-muted">Delivery and coupons are applied at checkout. Checkout is a demo; nothing is charged.</p>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={close} className="btn-ghost">View cart</Link>
              <Link href="/checkout" onClick={close} className="btn-primary">Checkout</Link>
            </div>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex h-full min-h-72 flex-col items-center justify-center gap-4 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-surface2 text-accent2"><ShoppingBag className="size-7" aria-hidden="true" /></span>
          <p className="font-display text-xl font-semibold">Your cart is empty</p>
          <p className="max-w-64 text-sm text-muted">Pick something from the collection and it will appear here.</p>
          <Link href="/shop" onClick={close} className="btn-primary">Continue shopping</Link>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {lines.map((l) => <CartLine key={`${l.item.productId}-${l.item.colorId}`} line={l} compact onNavigate={close} />)}
        </ul>
      )}
    </Drawer>
  );
}
