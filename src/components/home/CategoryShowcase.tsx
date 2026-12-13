import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { cn } from "@/lib/cn";
import { ProductImage } from "../ui/ProductImage";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "./SectionHeading";

const SPANS = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2"];

export function CategoryShowcase() {
  return (
    <section aria-labelledby="categories-title" className="container-page py-8 sm:py-12">
      <SectionHeading id="categories-title" eyebrow="Categories" title="Five ways to build your setup" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {CATEGORIES.map((c, i) => {
          const items = PRODUCTS.filter((p) => p.category === c.id);
          const lead = items[0];
          return (
            <Reveal as="li" key={c.id} delay={i * 0.05} className={cn(SPANS[i], i === 4 && "sm:col-span-2")}>
              <Link href={`/shop?category=${c.id}`} className="group relative flex h-full min-h-56 flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-accent/60">
                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold sm:text-2xl">{c.label}</h3>
                    <p className="mt-1 text-sm text-muted">{items.length} products</p>
                  </div>
                  <span className="grid size-10 place-items-center rounded-full border border-line transition-colors group-hover:border-accent2 group-hover:text-accent2"><ArrowUpRight className="size-4" aria-hidden="true" /></span>
                </div>
                <p className="relative z-10 max-w-[16rem] text-sm text-muted">{c.blurb}</p>
                {lead ? (
                  <div className="pointer-events-none absolute -bottom-10 -right-10 size-52 opacity-70 transition-all duration-500 group-hover:-translate-y-2 group-hover:opacity-100 sm:size-60">
                    <ProductImage product={lead} sizes="240px" className="h-full w-full rounded-full object-cover" />
                  </div>
                ) : null}
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
