import { Star } from "lucide-react";

export function Rating({ rating, count, compact = false }: { rating: number; count: number; compact?: boolean }) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted" aria-label={`Demo rating ${rating.toFixed(1)} out of 5 from ${count} fictional demo ratings`}>
      <Star className="size-3.5 fill-accent2 text-accent2" aria-hidden="true" />
      <span className="font-medium text-ink">{rating.toFixed(1)}</span>
      {compact ? null : <span>({count} demo ratings)</span>}
    </p>
  );
}
