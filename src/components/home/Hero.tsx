"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Box } from "lucide-react";
import Link from "next/link";
import { getProductBySlug } from "@/data/products";
import { formatINR } from "@/lib/format";
import { ThreeViewport } from "../three/ThreeViewport";

const LINE_1 = ["Beyond", "Products."];
const LINE_2 = ["Experience", "Design."];

function Words({ words, className, start }: { words: string[]; className?: string; start: number }) {
  const reduce = useReducedMotion();
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={w} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
          <motion.span className="inline-block" initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }} transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : start + i * 0.09, ease: [0.22, 1, 0.36, 1] }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const product = getProductBySlug("pulse-radio-r1");
  if (!product) return null;

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-6 lg:py-16">
        <div className="relative z-10 max-w-2xl">
          <motion.p className="eyebrow mb-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>FORMA · 3D product experience</motion.p>
          <h1 id="hero-title" className="text-[clamp(2.6rem,7.2vw,5.6rem)] font-bold leading-[0.98] tracking-[-0.035em]">
            <Words words={LINE_1} start={0.05} />
            <br />
            <Words words={LINE_2} start={0.3} className="text-accent2" />
          </h1>
          <motion.p className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.65 }}>
            Turn it, zoom in, change the colour. See the product properly before it reaches your cart. FORMA is a frontend-only demo store. Five products have original 3D configurators and two use licensed 3D models; some customisation options are still being finished.
          </motion.p>
          <motion.div className="mt-8 flex flex-wrap items-center gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }}>
            <Link href="/shop" className="btn-primary">Explore collection <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <Link href="/product/stride-variant-s1" className="btn-ghost"><Box className="size-4" aria-hidden="true" /> Try the 3D configurator</Link>
          </motion.div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 text-sm">
            {[["12", "Products"], ["7", "Interactive 3D models"], ["0", "Real payments"]].map(([n, l]) => (
              <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-2xl font-semibold">{n}</dd><dd className="text-xs text-muted">{l}</dd></div>
            ))}
          </dl>
        </div>

        <motion.div className="relative h-[400px] sm:h-[500px] lg:h-[640px]" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
          <ThreeViewport product={product} colorId={product.colors[0].id} mode="hero" className="h-full" />
          <Link href={`/product/${product.slug}`} className="group absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-4 rounded-2xl border border-line bg-bg/90 px-4 py-3 transition-colors hover:border-accent2/60">
            <span>
              <span className="block text-xs text-muted">Drag to rotate · Live 3D</span>
              <span className="block font-display text-base font-semibold">{product.name}</span>
              <span className="block text-sm tabular-nums text-muted">{formatINR(product.price)}</span>
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-bg transition-transform group-hover:translate-x-0.5"><ArrowRight className="size-4" aria-hidden="true" /></span>
          </Link>
        </motion.div>
      </div>
      <p className="container-page pb-2 text-[11px] text-muted">3D model: BoomBox © 2017 Microsoft, CC0 1.0 (via Khronos glTF Sample Assets).</p>
    </section>
  );
}
