"use client";

import { ArrowRight, Move3d, Palette, ZoomIn } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getProductBySlug } from "@/data/products";
import { ColorSwatches } from "../ui/ColorSwatches";
import { ProductImage } from "../ui/ProductImage";
import { Reveal } from "../ui/Reveal";

const FEATURES = [
  { icon: Move3d, title: "Orbit freely", body: "Drag to look around the real model." },
  { icon: ZoomIn, title: "Zoom within limits", body: "Camera stops before it gets unusable." },
  { icon: Palette, title: "Recolour live", body: "Three factory colourways on the sneaker." },
];

export function ExperiencePromo() {
  const product = getProductBySlug("stride-variant-s1");
  const [color, setColor] = useState("beach");
  if (!product) return null;
  const name = product.colors.find((c) => c.id === color)?.name;
  return (
    <section aria-labelledby="experience-title" className="container-page py-8 sm:py-12">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
            <div>
              <p className="eyebrow mb-4">The product experience</p>
              <h2 id="experience-title" className="text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">See it from every side before you own it.</h2>
              <ul className="mt-8 space-y-5">
                {FEATURES.map((f) => (
                  <li key={f.title} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface2 text-accent2"><f.icon className="size-5" aria-hidden="true" /></span>
                    <div><h3 className="font-semibold">{f.title}</h3><p className="text-sm text-muted">{f.body}</p></div>
                  </li>
                ))}
              </ul>
              <Link href={`/product/${product.slug}`} className="btn-primary mt-9">Open the configurator <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <div className="flex flex-col items-center gap-5">
              <div className="aspect-square w-full max-w-md overflow-hidden rounded-3xl border border-line bg-bg">
                <ProductImage product={product} colorId={color} sizes="(min-width:1024px) 448px, 90vw" className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center gap-4">
                <ColorSwatches colors={product.colors} value={color} onChange={setColor} label="Preview colourway" />
                <p className="text-sm text-muted" aria-live="polite">{name}</p>
              </div>
              <p className="text-center text-xs text-muted">Illustration preview. The configurator uses the real 3D model.</p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
