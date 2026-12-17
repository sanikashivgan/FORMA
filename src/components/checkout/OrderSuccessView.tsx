"use client";

import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/hooks/useHydrated";
import { formatDate, formatINR } from "@/lib/format";
import { useOrdersStore } from "@/store/orders";

export function OrderSuccessView() {
  const hydrated = useHydrated();
  const order = useOrdersStore((s) => s.lastOrder);

  if (!hydrated) return <div className="container-page py-14"><div className="skeleton h-96" aria-busy="true" /></div>;

  if (!order) {
    return (
      <div className="container-page flex min-h-[55dvh] flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-4xl font-bold">No demo order found</h1>
        <p className="max-w-sm text-muted">Demo orders are kept only in this browser. Place one through the demo checkout to see a confirmation here.</p>
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
      </div>
    );
  }

  const t = order.totals;
  const s = order.shipping;
  return (
    <div className="container-page max-w-4xl py-10 sm:py-16">
      <div className="mb-10 flex flex-col items-center gap-5 text-center">
        <motion.svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true" initial="hidden" animate="visible">
          <motion.circle cx="42" cy="42" r="38" fill="none" stroke="#36D9E8" strokeWidth="3" variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }} transition={{ duration: 0.6 }} />
          <motion.path d="M26 43l11 11 21-23" fill="none" stroke="#397BFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }} transition={{ duration: 0.45, delay: 0.5 }} />
        </motion.svg>
        <p className="eyebrow">Demo order created</p>
        <h1 className="text-4xl font-bold sm:text-5xl">Demo order confirmed</h1>
        <p className="text-muted">Order number <strong className="font-semibold text-ink" data-testid="order-id">{order.id}</strong> · {formatDate(order.createdAt)}</p>
      </div>

      <div role="note" className="mb-8 flex items-start gap-3 rounded-2xl border border-[#F5C451]/50 bg-[#F5C451]/10 px-5 py-4 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#F5C451]" aria-hidden="true" />
        <p><strong className="font-semibold">This was a demo.</strong> No payment was processed, no real order was placed, nothing will be shipped and no email was sent. The details below are stored only in this browser’s localStorage.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="items-title" className="rounded-3xl border border-line bg-surface p-6">
          <h2 id="items-title" className="mb-4 text-xl font-semibold">Items</h2>
          <ul className="divide-y divide-line">
            {order.lines.map((l) => (
              <li key={`${l.productId}-${l.colorName}-${(l.options ?? []).map((o) => o.value).join("-")}`} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl border border-line object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium"><Link href={`/product/${l.slug}`} className="hover:text-accent2">{l.name}</Link></p>
                  <p className="flex items-center gap-2 text-xs text-muted"><span className="inline-block size-3 rounded-full ring-1 ring-white/25" style={{ background: l.colorHex }} aria-hidden="true" />{l.colorName} · Qty {l.quantity}</p>
                  {l.options?.length ? <p className="text-xs text-muted">{l.options.map((o) => `${o.label}: ${o.value}`).join(" · ")}</p> : null}
                </div>
                <p className="text-sm tabular-nums">{formatINR(l.lineTotal)}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="total-title" className="rounded-3xl border border-line bg-surface p-6">
            <h2 id="total-title" className="mb-4 text-xl font-semibold">Order total</h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatINR(t.subtotal)}</dd></div>
              {t.couponDiscount > 0 ? <div className="flex justify-between"><dt className="text-muted">Coupon {order.couponCode}</dt><dd className="tabular-nums text-accent2">−{formatINR(t.couponDiscount)}</dd></div> : null}
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{t.deliveryFee === 0 ? "Free" : formatINR(t.deliveryFee)}</dd></div>
            </dl>
            <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="font-semibold">Total (demo)</span><span className="font-display text-2xl font-semibold tabular-nums">{formatINR(t.total)}</span></p>
            <p className="mt-2 text-xs text-muted">{order.paymentLabel}. Simulated, no money moved.</p>
          </section>
          <section aria-labelledby="ship-title" className="rounded-3xl border border-line bg-surface p-6 text-sm">
            <h2 id="ship-title" className="mb-3 text-xl font-semibold">Delivery details</h2>
            <address className="not-italic leading-relaxed text-muted">{s.fullName}<br />{s.address}<br />{s.city}, {s.state} {s.pinCode}<br />{s.email} · +91 {s.phone}</address>
            <p className="mt-3 text-muted">{order.deliveryLabel}</p>
          </section>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
        <Link href="/" className="btn-ghost">Back to home</Link>
      </div>
    </div>
  );
}
