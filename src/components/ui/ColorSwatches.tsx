"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import type { ProductColor } from "@/types";

interface Props {
  colors: ProductColor[];
  value: string;
  onChange: (colorId: string) => void;
  label?: string;
  size?: "md" | "sm";
}

/** Native radio inputs: arrow-key navigation and screen-reader semantics come for free. */
export function ColorSwatches({ colors, value, onChange, label = "Colour", size = "md" }: Props) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {colors.map((c) => (
          <label key={c.id} className="relative cursor-pointer" title={c.name}>
            <input type="radio" name={name} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} className="peer sr-only" />
            <span className={cn("block rounded-full border-2 border-transparent p-0.5 transition peer-checked:border-accent2 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent2", size === "md" ? "size-9" : "size-7")}>
              <span className="block size-full rounded-full ring-1 ring-white/20" style={{ background: c.hex }} />
            </span>
            <span className="sr-only">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
