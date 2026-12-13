"use client";

import { useId } from "react";
import { CATEGORIES } from "@/data/products";
import { priceRangeError, type ShopFilters } from "@/lib/shop";

interface Props {
  filters: ShopFilters;
  onChange: (patch: Partial<ShopFilters>) => void;
  counts: Record<string, number>;
  total: number;
  idPrefix: string;
}

export function FilterPanel({ filters, onChange, counts, total, idPrefix }: Props) {
  const uid = useId();
  const rangeError = priceRangeError(filters);
  const radio = "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-surface2 has-[:checked]:bg-surface2 has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent2";
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="eyebrow mb-3">Category</legend>
        <div className="flex flex-col gap-0.5 text-muted">
          {[{ id: "all", label: "All products", n: total }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, n: counts[c.id] ?? 0 }))].map((c) => (
            <label key={c.id} className={radio}>
              <span className="flex items-center gap-3">
                <input type="radio" name={`${idPrefix}-cat`} className="sr-only" checked={filters.category === c.id} onChange={() => onChange({ category: c.id as ShopFilters["category"] })} />
                <span className={`size-2 rounded-full ${filters.category === c.id ? "bg-accent2" : "bg-line"}`} aria-hidden="true" />
                {c.label}
              </span>
              <span className="text-xs tabular-nums">{c.n}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-3">Price (₹)</legend>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label htmlFor={`${uid}-min`} className="sr-only">Minimum price in rupees</label>
            <input id={`${uid}-min`} className="field" inputMode="numeric" placeholder="Min" value={filters.min} onChange={(e) => onChange({ min: e.target.value.replace(/[^\d]/g, "").slice(0, 7) })} aria-invalid={rangeError ? true : undefined} aria-describedby={rangeError ? `${uid}-err` : undefined} />
          </div>
          <span className="text-muted" aria-hidden="true">–</span>
          <div className="flex-1">
            <label htmlFor={`${uid}-max`} className="sr-only">Maximum price in rupees</label>
            <input id={`${uid}-max`} className="field" inputMode="numeric" placeholder="Max" value={filters.max} onChange={(e) => onChange({ max: e.target.value.replace(/[^\d]/g, "").slice(0, 7) })} aria-invalid={rangeError ? true : undefined} aria-describedby={rangeError ? `${uid}-err` : undefined} />
          </div>
        </div>
        {rangeError ? <p id={`${uid}-err`} role="alert" className="mt-2 text-xs text-[#FF8A96]">{rangeError}</p> : null}
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-3">Availability</legend>
        <div className="flex flex-col gap-0.5 text-muted">
          {([["all", "All items"], ["in-stock", "In stock only"]] as const).map(([id, label]) => (
            <label key={id} className={radio}>
              <span className="flex items-center gap-3">
                <input type="radio" name={`${idPrefix}-avail`} className="sr-only" checked={filters.availability === id} onChange={() => onChange({ availability: id })} />
                <span className={`size-2 rounded-full ${filters.availability === id ? "bg-accent2" : "bg-line"}`} aria-hidden="true" />
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
