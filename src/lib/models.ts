import type { ConfigOption, Product, ProceduralModelId } from "@/types";

/**
 * Release gate: a procedural model is only shown once it has been rendered, reviewed and tested.
 * Everything else keeps its illustration (honestly labelled) and no customisation controls.
 */
export const REVIEWED_PROCEDURAL: ReadonlySet<ProceduralModelId> = new Set<ProceduralModelId>(["headphones-aero", "headphones-nimbus", "headphones-halo", "watch-orbit", "band-vector"]);

/** Products whose extra options (besides colour) are implemented in 3D and tested. */
export const OPTIONS_READY: ReadonlySet<string> = new Set<string>(["aero-one-wireless", "nimbus-anc", "halo-studio", "orbit-s2", "vector-band"]);

/** True when the product has a 3D model that may be shown. */
export function hasModel(product: Pick<Product, "model">): boolean {
  const m = product.model;
  if (!m) return false;
  return m.kind === "glb" || (m.modelId !== undefined && REVIEWED_PROCEDURAL.has(m.modelId));
}

/** The product's extra options that are actually wired to the 3D model. */
export function productOptions(product: Pick<Product, "slug" | "options">): ConfigOption[] {
  return OPTIONS_READY.has(product.slug) ? (product.options ?? []) : [];
}
