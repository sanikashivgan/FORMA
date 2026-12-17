import { formatINR } from "@/lib/format";
import type { OrderTotals } from "@/lib/orders";
import type { ResolvedCartLine } from "@/types";
import { ProductImage } from "../ui/ProductImage";

export function CheckoutSummary({ lines, totals, couponCode }: { lines: ResolvedCartLine[]; totals: OrderTotals; couponCode: string | null }) {
  return (
    <div>
      <h2 className="mb-5 text-xl font-semibold">Order summary</h2>
      <ul className="mb-5 space-y-4">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface2">
              <ProductImage product={l.product} colorId={l.color.id} sizes="64px" className="h-full w-full object-cover" />
              <span className="absolute -right-0 -top-0 grid min-w-5 place-items-center rounded-bl-lg bg-accent px-1 text-[11px] font-bold leading-5 text-bg">{l.item.quantity}</span>
            </div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{l.product.name}</p><p className="text-xs text-muted">{[l.color.name, ...l.options.map((o) => o.choice.label)].join(" · ")}</p></div>
            <p className="text-sm tabular-nums">{formatINR(l.lineTotal)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-2.5 border-t border-line pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Items (MRP)</dt><dd className="tabular-nums">{formatINR(totals.mrpTotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Product discount</dt><dd className="tabular-nums text-accent2">−{formatINR(totals.productDiscount)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatINR(totals.subtotal)}</dd></div>
        {totals.couponDiscount > 0 ? <div className="flex justify-between"><dt className="text-muted">Coupon {couponCode}</dt><dd className="tabular-nums text-accent2">−{formatINR(totals.couponDiscount)}</dd></div> : null}
        <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{totals.deliveryFee === 0 ? "Free" : formatINR(totals.deliveryFee)}</dd></div>
      </dl>
      <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="font-semibold">Total (demo)</span><span className="font-display text-2xl font-semibold tabular-nums">{formatINR(totals.total)}</span></p>
    </div>
  );
}
