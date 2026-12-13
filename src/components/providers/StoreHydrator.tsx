"use client";

import { useEffect } from "react";
import { rehydrateAllStores } from "@/store/hydration";

/**
 * Persisted stores are created with `skipHydration`, so nothing reads localStorage during SSR or
 * the first client render (server and client markup always match). This rehydrates them once after mount.
 */
export function StoreHydrator() {
  useEffect(() => {
    void rehydrateAllStores();
  }, []);
  return null;
}
