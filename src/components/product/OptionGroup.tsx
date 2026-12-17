"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import type { ConfigOption } from "@/types";

interface Props {
  option: ConfigOption;
  value: string;
  onChange: (choiceId: string) => void;
  productName: string;
}

/** One product-specific option as a radio group (native inputs: arrow keys, focus and screen-reader semantics come for free). */
export function OptionGroup({ option, value, onChange, productName }: Props) {
  const name = useId();
  const current = option.choices.find((c) => c.id === value) ?? option.choices[0];
  return (
    <fieldset className="min-w-0 space-y-2.5">
      <legend className="text-sm">
        {option.label}: <span className="font-semibold">{current.label}</span>
        <span className="sr-only"> ({productName})</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {option.choices.map((c) => (
          <label key={c.id} className="relative cursor-pointer">
            <input type="radio" name={name} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} className="peer sr-only" />
            <span
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm text-muted transition",
                "hover:border-accent2/60 hover:text-ink peer-checked:border-accent2 peer-checked:bg-accent2/10 peer-checked:text-ink",
                "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent2",
              )}
            >
              {c.hex ? <span className="size-3.5 rounded-full ring-1 ring-white/30" style={{ background: c.hex }} aria-hidden="true" /> : null}
              {c.label}
            </span>
          </label>
        ))}
      </div>
      <p className="text-xs text-muted">{option.hint}</p>
    </fieldset>
  );
}
