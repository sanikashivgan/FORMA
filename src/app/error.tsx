"use client";

import Link from "next/link";

export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert" className="container-page flex min-h-[60dvh] flex-col items-center justify-center gap-5 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="text-4xl font-bold sm:text-5xl">This page hit a snag.</h1>
      <p className="max-w-md text-muted">An unexpected error stopped this page from loading. Your cart and wishlist are stored in this browser and have not been changed.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">Try again</button>
        <Link href="/shop" className="btn-ghost">Back to the shop</Link>
      </div>
    </section>
  );
}
