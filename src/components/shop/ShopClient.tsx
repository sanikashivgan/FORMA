"use client";

import { Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { activeFilterCount, applyFilters, DEFAULT_FILTERS, parseFilters, serializeFilters, SORT_OPTIONS, type ShopFilters, type SortId } from "@/lib/shop";
import { ProductCard } from "../product/ProductCard";
import { Modal } from "../ui/Modal";
import { FilterPanel } from "./FilterPanel";

export function ShopClient() {
  const params = useSearchParams();
  const urlString = params.toString();
  const [filters, setFilters] = useState<ShopFilters>(() => parseFilters(params));
  const [sheetOpen, setSheetOpen] = useState(false);

  // Follow external navigation (e.g. footer category links): adjust state while rendering, not in an effect.
  const [seenUrl, setSeenUrl] = useState(urlString);
  if (urlString !== seenUrl) {
    setSeenUrl(urlString);
    const fromUrl = parseFilters(new URLSearchParams(urlString));
    if (serializeFilters(fromUrl) !== serializeFilters(filters)) setFilters(fromUrl);
  }

  // Mirror filters to the URL (shareable/back-friendly) without adding history entries.
  useEffect(() => {
    const qs = serializeFilters(filters);
    if (qs !== urlString) window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [filters, urlString]);

  const patch = useCallback((p: Partial<ShopFilters>) => setFilters((f) => ({ ...f, ...p })), []);
  const clear = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const results = useMemo(() => applyFilters(PRODUCTS, filters), [filters]);
  const counts = useMemo(() => {
    const base = applyFilters(PRODUCTS, filters, { ignoreCategory: true });
    const out: Record<string, number> = {};
    for (const c of CATEGORIES) out[c.id] = base.filter((p) => p.category === c.id).length;
    return out;
  }, [filters]);
  const total = useMemo(() => applyFilters(PRODUCTS, filters, { ignoreCategory: true }).length, [filters]);
  const active = activeFilterCount(filters);

  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (filters.q.trim()) chips.push({ key: "q", label: `“${filters.q.trim()}”`, clear: () => patch({ q: "" }) });
  if (filters.category !== "all") chips.push({ key: "c", label: CATEGORIES.find((c) => c.id === filters.category)?.label ?? "", clear: () => patch({ category: "all" }) });
  if (filters.min) chips.push({ key: "min", label: `Min ₹${Number(filters.min).toLocaleString("en-IN")}`, clear: () => patch({ min: "" }) });
  if (filters.max) chips.push({ key: "max", label: `Max ₹${Number(filters.max).toLocaleString("en-IN")}`, clear: () => patch({ max: "" }) });
  if (filters.availability === "in-stock") chips.push({ key: "a", label: "In stock", clear: () => patch({ availability: "all" }) });

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow mb-3">Shop</p>
        <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">The collection</h1>
        <p className="mt-3 text-muted">Headphones, watches, sneakers, speakers and desk gear. All fictional, all demo.</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">
            <FilterPanel filters={filters} onChange={patch} counts={counts} total={total} idPrefix="side" />
          </div>
        </aside>

        <section aria-labelledby="shop-results-title">
          <h2 id="shop-results-title" className="sr-only">Products</h2>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="shop-search" className="sr-only">Search products by name</label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
              <input id="shop-search" type="search" className="field pl-11" placeholder="Search by product name" value={filters.q} onChange={(e) => patch({ q: e.target.value })} autoComplete="off" />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setSheetOpen(true)} className="btn-ghost flex-1 sm:flex-none lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters{active ? ` (${active})` : ""}
              </button>
              <div className="flex-1 sm:flex-none">
                <label htmlFor="shop-sort" className="sr-only">Sort products</label>
                <select id="shop-sort" className="field pr-8" value={filters.sort} onChange={(e) => patch({ sort: e.target.value as SortId })}>
                  {SORT_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted" role="status" aria-live="polite">{results.length} {results.length === 1 ? "product" : "products"}</p>
            {chips.map((c) => (
              <button key={c.key} type="button" onClick={c.clear} aria-label={`Remove filter ${c.label}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:border-accent2/60">
                {c.label} <X className="size-3.5" aria-hidden="true" />
              </button>
            ))}
            {chips.length > 1 ? <button type="button" onClick={clear} className="min-h-9 px-2 text-xs font-semibold text-accent2 hover:underline">Clear all</button> : null}
          </div>

          {results.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line px-6 py-20 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-surface2 text-accent2"><SearchX className="size-7" aria-hidden="true" /></span>
              <h2 className="text-2xl font-semibold">No products match</h2>
              <p className="max-w-sm text-sm text-muted">{filters.q.trim() ? `Nothing found for “${filters.q.trim()}” with the current filters.` : "Nothing matches the current filters."} Try a different search or loosen the filters.</p>
              <button type="button" className="btn-primary" onClick={clear}>Clear search and filters</button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:gap-x-6">
              {results.map((p, i) => (
                <li key={p.id}><ProductCard product={p} priority={i < 3} /></li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters" className="sm:max-w-md">
        <div className="p-6">
          <h2 className="mb-6 text-xl font-semibold">Filters</h2>
          <FilterPanel filters={filters} onChange={patch} counts={counts} total={total} idPrefix="sheet" />
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button type="button" className="btn-ghost" onClick={clear}>Reset</button>
            <button type="button" className="btn-primary" onClick={() => setSheetOpen(false)}>Show {results.length}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
