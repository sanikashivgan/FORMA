import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";

export const metadata: Metadata = { title: "Shop", description: "Browse the FORMA demo collection: headphones, smart watches, sneakers, speakers and desk accessories." };

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container-page py-14"><div className="skeleton h-64" /></div>}>
      <ShopClient />
    </Suspense>
  );
}
