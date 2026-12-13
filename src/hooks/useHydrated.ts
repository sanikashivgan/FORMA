"use client";

import { useHydrationStore } from "@/store/hydration";

/** True once persisted stores have been rehydrated from localStorage on the client. */
export function useHydrated(): boolean {
  return useHydrationStore((s) => s.hydrated);
}
