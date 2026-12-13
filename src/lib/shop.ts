import { CATEGORIES } from "@/data/products";
import type { CategoryId, Product } from "@/types";

export type SortId = "popular" | "newest" | "price-asc" | "price-desc";
export type Availability = "all" | "in-stock";

export interface ShopFilters {
  q: string;
  category: CategoryId | "all";
  /** Raw input strings so the fields can hold partial values while typing. */
  min: string;
  max: string;
  availability: Availability;
  sort: SortId;
}

export const DEFAULT_FILTERS: ShopFilters = { q: "", category: "all", min: "", max: "", availability: "all", sort: "popular" };

export const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: "popular", label: "Most popular" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

interface ParamsLike {
  get(name: string): string | null;
}

export function parseFilters(params: ParamsLike): ShopFilters {
  const cat = params.get("category");
  const sort = params.get("sort");
  const avail = params.get("availability");
  return {
    q: params.get("q") ?? "",
    category: CATEGORIES.some((c) => c.id === cat) ? (cat as CategoryId) : "all",
    min: (params.get("min") ?? "").replace(/[^\d]/g, ""),
    max: (params.get("max") ?? "").replace(/[^\d]/g, ""),
    availability: avail === "in-stock" ? "in-stock" : "all",
    sort: SORT_OPTIONS.some((s) => s.id === sort) ? (sort as SortId) : "popular",
  };
}

export function serializeFilters(f: ShopFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category !== "all") p.set("category", f.category);
  if (f.min) p.set("min", f.min);
  if (f.max) p.set("max", f.max);
  if (f.availability !== "all") p.set("availability", f.availability);
  if (f.sort !== "popular") p.set("sort", f.sort);
  return p.toString();
}

export function priceRangeError(f: ShopFilters): string | null {
  if (f.min && f.max && Number(f.min) > Number(f.max)) return "Minimum price can’t be higher than maximum.";
  return null;
}

export function activeFilterCount(f: ShopFilters): number {
  return [f.q.trim() !== "", f.category !== "all", f.min !== "", f.max !== "", f.availability !== "all"].filter(Boolean).length;
}

export function applyFilters(products: Product[], f: ShopFilters, opts: { ignoreCategory?: boolean } = {}): Product[] {
  const q = f.q.trim().toLowerCase();
  const rangeInvalid = priceRangeError(f) !== null;
  const min = !rangeInvalid && f.min ? Number(f.min) : null;
  const max = !rangeInvalid && f.max ? Number(f.max) : null;

  const result = products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (!opts.ignoreCategory && f.category !== "all" && p.category !== f.category) return false;
    if (min !== null && p.price < min) return false;
    if (max !== null && p.price > max) return false;
    if (f.availability === "in-stock" && !p.inStock) return false;
    return true;
  });

  const sorted = [...result];
  switch (f.sort) {
    case "price-asc": sorted.sort((a, b) => a.price - b.price); break;
    case "price-desc": sorted.sort((a, b) => b.price - a.price); break;
    case "newest": sorted.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt)); break;
    default: sorted.sort((a, b) => b.popularity - a.popularity);
  }
  return sorted;
}
