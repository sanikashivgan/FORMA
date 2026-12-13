import { PRODUCTS } from "@/data/products";
import { ProductCard } from "../product/ProductCard";
import { SectionHeading } from "./SectionHeading";

export function NewArrivals() {
  const items = [...PRODUCTS].sort((a, b) => b.releasedAt.localeCompare(a.releasedAt)).slice(0, 4);
  return (
    <section aria-labelledby="new-title" className="container-page py-16 sm:py-24">
      <SectionHeading id="new-title" eyebrow="New arrivals" title="Just landed" href="/shop?sort=newest" linkLabel="See all new" />
      <ul className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-6">
        {items.map((p) => (
          <li key={p.id} className="w-[68vw] max-w-72 shrink-0 snap-start sm:w-auto sm:max-w-none">
            <ProductCard product={p} imageSizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 68vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
