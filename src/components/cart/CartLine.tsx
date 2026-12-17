"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { formatINR } from "@/lib/format";
import { MAX_QTY_PER_LINE } from "@/lib/pricing";
import { useCartStore } from "@/store/cart";
import type { ResolvedCartLine } from "@/types";
import { ProductImage } from "../ui/ProductImage";
import { QuantityStepper } from "../ui/QuantityStepper";

export function CartLine({ line, compact = false, onNavigate }: { line: ResolvedCartLine; compact?: boolean; onNavigate?: () => void }) {
  const { product, color, item, options } = line;
  const fullName = `${product.name} (${[color.name, ...options.map((o) => o.choice.label)].join(", ")})`;
  const increment = useCartStore((s) => s.increment);
  const decrement = useCartStore((s) => s.decrement);
  const remove = useCartStore((s) => s.removeItem);
  const max = Math.min(MAX_QTY_PER_LINE, product.stock);

  return (
    <li className="flex gap-4 py-5 first:pt-0">
      <Link href={`/product/${product.slug}`} onClick={onNavigate} className={`shrink-0 overflow-hidden rounded-xl border border-line bg-surface2 ${compact ? "size-20" : "size-24 sm:size-32"}`} aria-label={`View ${product.name}`}>
        <ProductImage product={product} colorId={color.id} sizes="128px" className="h-full w-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold sm:text-base">
              <Link href={`/product/${product.slug}`} onClick={onNavigate} className="hover:text-accent2">{product.name}</Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
              <span className="inline-block size-3 rounded-full ring-1 ring-white/25" style={{ background: color.hex }} aria-hidden="true" />
              Colour: {color.name}
            </p>
            {options.length ? (
              <ul className="mt-1 space-y-0.5 text-xs text-muted" aria-label="Chosen options">
                {options.map((o) => <li key={o.option.id}>{o.option.label}: <span className="text-ink/90">{o.choice.label}</span></li>)}
              </ul>
            ) : null}
          </div>
          <p className="shrink-0 text-sm font-semibold tabular-nums sm:text-base">{formatINR(line.lineTotal)}</p>
        </div>
        <p className="text-xs text-muted tabular-nums">{formatINR(line.unitPrice)} each</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2">
          <QuantityStepper size="sm" label={fullName} value={item.quantity} max={max} onDecrement={() => decrement(line.key)} onIncrement={() => increment(line.key)} />
          <button type="button" onClick={() => remove(line.key)} aria-label={`Remove ${fullName} from cart`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted transition-colors hover:bg-surface2 hover:text-[#FF8A96]">
            <Trash2 className="size-4" aria-hidden="true" /> Remove
          </button>
        </div>
        {item.quantity >= max ? <p className="text-xs text-muted">Maximum quantity for this item.</p> : null}
      </div>
    </li>
  );
}
