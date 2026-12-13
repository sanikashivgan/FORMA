import { formatINR } from "@/lib/format";
import type { CartTotals } from "@/lib/pricing";

export function CartSummaryRows({ totals }: { totals: CartTotals }) {
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between"><dt className="text-muted">Items ({totals.itemCount})</dt><dd className="tabular-nums">{formatINR(totals.mrpTotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="tabular-nums text-accent2">−{formatINR(totals.productDiscount)}</dd></div>
      <div className="flex justify-between border-t border-line pt-2.5"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatINR(totals.subtotal)}</dd></div>
    </dl>
  );
}
