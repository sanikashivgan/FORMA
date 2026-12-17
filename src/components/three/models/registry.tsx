import { lazy, type ComponentType } from "react";
import type { ProceduralModelId } from "@/types";
import type { ModelProps } from "./kit";

export interface ProceduralSpec {
  component: ComponentType<ModelProps>;
  /** Fixed framing height (scene units). Independent of options so the camera never jumps when one changes. */
  height: number;
  /** Camera distance multiplier (>1 pulls back) for models that fill the frame. */
  fit?: number;
}

/** Each model is its own lazy chunk, so a product page only downloads the model it shows. */
const headphones = (variant: "aero" | "nimbus" | "halo") =>
  lazy(async () => {
    const Component = (await import("./Headphones")).default;
    const Wrapped = (p: ModelProps) => <Component {...p} variant={variant} />;
    return { default: Wrapped };
  });

const wearable = (name: "Watch" | "Band") =>
  lazy(async () => {
    const mod = await import("./Wearables");
    return { default: mod[name] };
  });

export const PROCEDURAL: Partial<Record<ProceduralModelId, ProceduralSpec>> = {
  "headphones-aero": { component: headphones("aero"), height: 2.55, fit: 1.14 },
  "headphones-nimbus": { component: headphones("nimbus"), height: 2.55, fit: 1.14 },
  "headphones-halo": { component: headphones("halo"), height: 2.55, fit: 1.14 },
  "watch-orbit": { component: wearable("Watch"), height: 2.3, fit: 1.0 },
  "band-vector": { component: wearable("Band"), height: 2.36, fit: 1.06 },
};
