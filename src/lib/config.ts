import type { ConfigOption, Product, ResolvedOption } from "@/types";
import { productOptions } from "./models";

/** Complete option map for a product: every option id → a valid choice id (unknown or missing values fall back to the default). */
export function resolveOptionValues(product: Pick<Product, "slug" | "options">, raw?: Record<string, string> | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const option of productOptions(product)) {
    const wanted = raw?.[option.id];
    out[option.id] = option.choices.some((c) => c.id === wanted) ? (wanted as string) : option.choices[0].id;
  }
  return out;
}

export function defaultOptionValues(product: Pick<Product, "slug" | "options">): Record<string, string> {
  return resolveOptionValues(product, null);
}

export function resolveOptionChoices(product: Pick<Product, "slug" | "options">, raw?: Record<string, string> | null): ResolvedOption[] {
  const values = resolveOptionValues(product, raw);
  return productOptions(product).map((option: ConfigOption) => ({ option, choice: option.choices.find((c) => c.id === values[option.id]) ?? option.choices[0] }));
}

/** Identity of one cart line: the same product in a different colour or with a different option is a different line. */
export function cartLineKey(product: Pick<Product, "id" | "slug" | "options">, colorId: string, raw?: Record<string, string> | null): string {
  const values = resolveOptionValues(product, raw);
  const tail = Object.keys(values).sort().map((k) => `${k}=${values[k]}`).join(",");
  return `${product.id}|${colorId}|${tail}`;
}

export function isDefaultConfig(product: Pick<Product, "slug" | "options" | "colors">, colorId: string, raw?: Record<string, string> | null): boolean {
  if (colorId !== product.colors[0].id) return false;
  const values = resolveOptionValues(product, raw);
  return productOptions(product).every((o) => values[o.id] === o.choices[0].id);
}
