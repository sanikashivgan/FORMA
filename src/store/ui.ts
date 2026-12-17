import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UIState {
  cartOpen: boolean;
  wishlistOpen: boolean;
  mobileNavOpen: boolean;
  quickViewSlug: string | null;
  /** Last selected colour per product slug (persisted so the choice survives reloads). */
  selectedColors: Record<string, string>;
  /** Last selected extra options per product slug (option id → choice id). */
  selectedOptions: Record<string, Record<string, string>>;
  toast: { id: number; message: string } | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  setMobileNav: (open: boolean) => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  selectColor: (slug: string, colorId: string) => void;
  selectOption: (slug: string, optionId: string, choiceId: string) => void;
  resetConfig: (slug: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      cartOpen: false,
      wishlistOpen: false,
      mobileNavOpen: false,
      quickViewSlug: null,
      selectedColors: {},
      selectedOptions: {},
      toast: null,
      showToast: (message) => set({ toast: { id: Date.now(), message } }),
      dismissToast: () => set({ toast: null }),
      openCart: () => set({ cartOpen: true, wishlistOpen: false, mobileNavOpen: false }),
      closeCart: () => set({ cartOpen: false }),
      openWishlist: () => set({ wishlistOpen: true, cartOpen: false, mobileNavOpen: false }),
      closeWishlist: () => set({ wishlistOpen: false }),
      setMobileNav: (open) => set({ mobileNavOpen: open }),
      openQuickView: (slug) => set({ quickViewSlug: slug }),
      closeQuickView: () => set({ quickViewSlug: null }),
      selectColor: (slug, colorId) => set((s) => ({ selectedColors: { ...s.selectedColors, [slug]: colorId } })),
      selectOption: (slug, optionId, choiceId) => set((s) => ({ selectedOptions: { ...s.selectedOptions, [slug]: { ...s.selectedOptions[slug], [optionId]: choiceId } } })),
      resetConfig: (slug) =>
        set((s) => {
          const colors = { ...s.selectedColors };
          const options = { ...s.selectedOptions };
          delete colors[slug];
          delete options[slug];
          return { selectedColors: colors, selectedOptions: options };
        }),
    }),
    {
      name: "forma-ui-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ selectedColors: s.selectedColors, selectedOptions: s.selectedOptions }),
    },
  ),
);
