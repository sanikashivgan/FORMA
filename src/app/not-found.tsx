import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", description: "That page or product doesn’t exist in this demo store." };

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[60dvh] flex-col items-center justify-center gap-5 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="text-5xl font-bold sm:text-6xl">Off the map.</h1>
      <p className="max-w-md text-muted">That page or product doesn’t exist in this demo store.</p>
      <Link href="/shop" className="btn-primary">Back to the shop</Link>
    </section>
  );
}
