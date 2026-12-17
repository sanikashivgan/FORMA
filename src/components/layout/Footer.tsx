import Link from "next/link";
import { CATEGORIES } from "@/data/products";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface/40">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="font-display text-lg text-ink">Beyond Products. Experience Design.</p>
          <p className="text-sm leading-relaxed text-muted">FORMA is a frontend-only demonstration store. All products are fictional, and no real payments or orders are ever processed.</p>
        </div>
        <nav aria-label="Shop categories">
          <h2 className="eyebrow mb-4">Shop</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="text-muted hover:text-ink" href="/shop">All products</Link></li>
            {CATEGORIES.map((c) => (
              <li key={c.id}><Link className="text-muted hover:text-ink" href={`/shop?category=${c.id}`}>{c.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Explore">
          <h2 className="eyebrow mb-4">Explore</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="text-muted hover:text-ink" href="/shop?sort=newest">New arrivals</Link></li>
            <li><Link className="text-muted hover:text-ink" href="/product/stride-variant-s1">3D sneaker configurator</Link></li>
            <li><Link className="text-muted hover:text-ink" href="/product/pulse-radio-r1">3D speaker viewer</Link></li>
            <li><Link className="text-muted hover:text-ink" href="/cart">Cart</Link></li>
            <li><Link className="text-muted hover:text-ink" href="/orders">Demo order history</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs leading-relaxed text-muted">
          <p>
            3D models via the{" "}
            <a className="underline decoration-line underline-offset-2 hover:text-ink" href="https://github.com/KhronosGroup/glTF-Sample-Assets" target="_blank" rel="noopener noreferrer">Khronos glTF Sample Assets</a>:
            “BoomBox” © 2017 Microsoft,{" "}
            <a className="underline decoration-line underline-offset-2 hover:text-ink" href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0</a>;
            “Materials Variants Shoe” © 2021 Shopify,{" "}
            <a className="underline decoration-line underline-offset-2 hover:text-ink" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
            {" "}(textures resized and compressed). The Aero One Wireless, Nimbus ANC, Halo Studio, Orbit S2 and Vector Band 3D models are original FORMA models built in code, with no third-party assets. Product names, ratings and review counts are fictional.
          </p>
          <p>© 2026 FORMA demo. Not a real store.</p>
        </div>
      </div>
    </footer>
  );
}
