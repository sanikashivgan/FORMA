import { create } from "zustand";
import { useCartStore } from "./cart";
import { useOrdersStore } from "./orders";
import { useUIStore } from "./ui";
import { useWishlistStore } from "./wishlist";

interface HydrationState {
  hydrated: boolean;
  setHydrated: () => void;
}

export const useHydrationStore = create<HydrationState>((set) => ({
  hydrated: false,
  setHydrated: () => set({ hydrated: true }),
}));

/** Rehydrate all persisted stores from localStorage. Must only run in the browser (inside an effect). */
export async function rehydrateAllStores(): Promise<void> {
  await Promise.all([
    useCartStore.persist.rehydrate(),
    useWishlistStore.persist.rehydrate(),
    useUIStore.persist.rehydrate(),
    useOrdersStore.persist.rehydrate(),
  ]);
  useHydrationStore.getState().setHydrated();
}
