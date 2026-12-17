"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/hooks/useHydrated";
import { formatDate, formatINR } from "@/lib/format";
import { useOrdersStore } from "@/store/orders";
import type { Order } from "@/types";

function OrderCard({ order }: { order: Order }) {
  const t = order.totals;
  const headingId = `order-${order.id}`;
  const count = order.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <li>
      <article aria-labelledby={headingId} data-testid="order-card" className="rounded-3xl border border-line bg-surface p-6">
        <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id={headingId} className="font-display text-lg font-semibold tracking-wide">{order.id}</h2>
          <p className="text-sm text-muted">{formatDate(order.createdAt)} · {count} {count === 1 ? "item" : "items"}</p>
        </header>
        <ul className="divide-y divide-line">
          {order.lines.map((l, i) => (
            <li key={`${l.productId}-${l.colorName}-${i}`} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-xl border border-line object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium"><Link href={`/product/${l.slug}`} className="hover:text-accent2">{l.name}</Link></p>
                <p className="flex items-center gap-2 text-xs text-muted"><span className="inline-block size-3 rounded-full ring-1 ring-white/25" style={{ background: l.colorHex }} aria-hidden="true" />{l.colorName} · Qty {l.quantity}</p>
                {l.options?.length ? <p className="text-xs text-muted">{l.options.map((o) => `${o.label}: ${o.value}`).join(" · ")}</p> : null}
              </div>
              <p className="text-sm tabular-nums">{formatINR(l.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatINR(t.subtotal)}</dd></div>
          {t.couponDiscount > 0 ? <div className="flex justify-between"><dt className="text-muted">Coupon {order.couponCode}</dt><dd className="tabular-nums text-accent2">−{formatINR(t.couponDiscount)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-muted">Delivery ({order.deliveryLabel})</dt><dd className="tabular-nums">{t.deliveryFee === 0 ? "Free" : formatINR(t.deliveryFee)}</dd></div>
          <div className="flex justify-between pt-1 text-base font-semibold"><dt>Total (demo)</dt><dd className="font-display tabular-nums">{formatINR(t.total)}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted">{order.paymentLabel}. Simulated, no money moved.</p>
      </article>
    </li>
  );
}

export function OrdersView() {
  const hydrated = useHydrated();
  const stored = useOrdersStore((s) => s.history);
  // Defensive: ignore anything in localStorage that is not a well-formed order.
  const history = (Array.isArray(stored) ? stored : []).filter((o): o is Order => !!o && typeof o.id === "string" && Array.isArray(o.lines) && !!o.totals);

  if (!hydrated) return <div className="container-page py-14"><div className="skeleton h-96" aria-busy="true" /></div>;

  return (
    <div className="container-page max-w-4xl py-10 sm:py-16">
      <h1 className="text-4xl font-bold sm:text-5xl">Demo order history</h1>
      <p className="mt-3 text-muted">Read-only list of the demo orders placed in this browser (the most recent 10).</p>
      <div role="note" className="my-8 flex items-start gap-3 rounded-2xl border border-[#F5C451]/50 bg-[#F5C451]/10 px-5 py-4 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#F5C451]" aria-hidden="true" />
        <p><strong className="font-semibold">Demo orders only.</strong> No payment was processed, nothing was shipped and no account exists. This list is stored only in this browser’s localStorage and disappears if you clear site data.</p>
      </div>
      {history.length === 0 ? (
        <div className="flex min-h-[40dvh] flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-2xl font-semibold">No demo orders yet</h2>
          <p className="max-w-sm text-muted">Place a demo order through the checkout and it will appear here.</p>
          <Link href="/shop" className="btn-primary">Continue shopping</Link>
        </div>
      ) : (
        <ol className="space-y-6" aria-label="Demo orders, newest first">
          {history.map((o) => <OrderCard key={o.id} order={o} />)}
        </ol>
      )}
    </div>
  );
}
