import { cn } from "@/lib/cn";
import { discountPercent, formatINR } from "@/lib/format";

export function PriceTag({ price, originalPrice, size = "md" }: { price: number; originalPrice?: number; size?: "md" | "lg" }) {
  const off = discountPercent(price, originalPrice);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <span className={cn("font-display font-semibold tabular-nums", size === "lg" ? "text-3xl" : "text-lg")}>{formatINR(price)}</span>
      {off > 0 && originalPrice ? (
        <>
          <s className="text-sm text-muted tabular-nums"><span className="sr-only">Original price </span>{formatINR(originalPrice)}</s>
          <span className="text-sm font-medium text-accent2">{off}% off</span>
        </>
      ) : null}
    </p>
  );
}
