"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

interface Props {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  min?: number;
  max: number;
  label: string;
  size?: "md" | "sm";
}

export function QuantityStepper({ value, onDecrement, onIncrement, min = 1, max, label, size = "md" }: Props) {
  const btn = cn("grid place-items-center text-ink transition-colors hover:bg-surface2 disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:bg-transparent", size === "md" ? "size-11" : "size-9");
  return (
    <div role="group" aria-label={label} className="inline-flex items-center overflow-hidden rounded-full border border-line bg-surface">
      <button type="button" className={btn} onClick={onDecrement} disabled={value <= min} aria-label={`Decrease quantity of ${label}`}>
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <output aria-live="polite" className={cn("min-w-8 text-center text-sm font-semibold tabular-nums", size === "sm" && "text-xs")}>{value}</output>
      <button type="button" className={btn} onClick={onIncrement} disabled={value >= max} aria-label={`Increase quantity of ${label}`}>
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
