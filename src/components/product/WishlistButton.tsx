"use client";

import { Heart } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";

interface Props {
  productId: string;
  productName: string;
  className?: string;
  withLabel?: boolean;
}

export function WishlistButton({ productId, productName, className, withLabel = false }: Props) {
  const hydrated = useHydrated();
  const inList = useWishlistStore((s) => s.ids.includes(productId));
  const toggle = useWishlistStore((s) => s.toggle);
  const showToast = useUIStore((s) => s.showToast);
  const active = hydrated && inList;

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={withLabel ? (active ? `Saved: remove ${productName} from wishlist` : `Add to wishlist: ${productName}`) : active ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      onClick={() => {
        toggle(productId);
        showToast(active ? "Removed from wishlist" : "Saved to wishlist");
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-bg/70 text-sm font-medium transition-colors hover:border-accent2/70",
        withLabel ? "min-h-11 px-5" : "size-10",
        active && "border-accent2/60 text-accent2",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", active && "fill-accent2")} aria-hidden="true" />
      {withLabel ? <span>{active ? "Saved" : "Add to wishlist"}</span> : null}
    </button>
  );
}
