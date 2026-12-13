import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Order } from "@/types";

interface OrdersState {
  lastOrder: Order | null;
  history: Order[];
  placeOrder: (order: Order) => void;
}

/** Local-only demo orders. Nothing here is ever sent anywhere. */
export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      lastOrder: null,
      history: [],
      placeOrder: (order) => set((s) => ({ lastOrder: order, history: [order, ...s.history].slice(0, 10) })),
    }),
    {
      name: "forma-demo-orders-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ lastOrder: s.lastOrder, history: s.history }),
    },
  ),
);
