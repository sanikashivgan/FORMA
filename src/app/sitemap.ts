import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/shop`, priority: 0.8 },
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: new Date(p.releasedAt), priority: 0.7 })),
  ];
}
