"use client";

import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import { useHydrated } from "@/hooks/useHydrated";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?sort=newest", label: "New arrivals" },
  { href: "/product/stride-variant-s1", label: "3D configurator" },
];

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-[18px] text-bg">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Main menu" tabIndex={-1} className="fixed inset-0 z-[75] flex flex-col bg-bg outline-none md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      <div className="container-page flex h-16 items-center justify-between">
        <Logo onClick={onClose} />
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-11 place-items-center rounded-full hover:bg-surface"><X className="size-6" aria-hidden="true" /></button>
      </div>
      <nav aria-label="Mobile" className="container-page flex flex-1 flex-col gap-1 pt-6">
        {[{ href: "/", label: "Home" }, ...LINKS, { href: "/cart", label: "Cart" }].map((l, i) => (
          <motion.div key={l.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i, duration: 0.25 }}>
            <Link href={l.href} onClick={onClose} className="flex min-h-14 items-center border-b border-line font-display text-3xl font-semibold">{l.label}</Link>
          </motion.div>
        ))}
        <p className="mt-auto pb-8 text-xs text-muted">FORMA is a frontend demo. No payments are processed.</p>
      </nav>
    </motion.div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const wishCount = useWishlistStore((s) => s.ids.length);
  const openCart = useUIStore((s) => s.openCart);
  const openWishlist = useUIStore((s) => s.openWishlist);
  const mobileOpen = useUIStore((s) => s.mobileNavOpen);
  const setMobileNav = useUIStore((s) => s.setMobileNav);

  useEffect(() => {
    setMobileNav(false);
  }, [pathname, setMobileNav]);

  const cart = hydrated ? cartCount : 0;
  const wish = hydrated ? wishCount : 0;

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-bg/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => {
              const active = l.href === "/shop" ? pathname === "/shop" : pathname === l.href.split("?")[0] && !l.href.includes("?");
              return (
                <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-ink", active ? "bg-surface text-ink" : "text-muted")}>
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/shop" aria-label="Search the shop" className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink">
            <Search className="size-5" aria-hidden="true" />
          </Link>
          <button type="button" onClick={openWishlist} aria-label={`Wishlist, ${wish} ${wish === 1 ? "item" : "items"}`} className="relative grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink">
            <Heart className="size-5" aria-hidden="true" />
            <CountBadge count={wish} />
          </button>
          <button type="button" onClick={openCart} aria-label={`Cart, ${cart} ${cart === 1 ? "item" : "items"}`} className="relative grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink">
            <ShoppingBag className="size-5" aria-hidden="true" />
            <CountBadge count={cart} />
          </button>
          <button type="button" onClick={() => setMobileNav(true)} aria-label="Open menu" aria-expanded={mobileOpen} className="grid size-11 place-items-center rounded-full text-ink hover:bg-surface md:hidden">
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>
      <AnimatePresence>{mobileOpen ? <MobileMenu key="mm" onClose={() => setMobileNav(false)} /> : null}</AnimatePresence>
    </header>
  );
}
