"use client";

import { useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw, RotateCw, ZoomIn, ZoomOut, Undo2, ImageIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { resolveOptionValues } from "@/lib/config";
import { hasModel } from "@/lib/models";
import { cn } from "@/lib/cn";
import { isWebGLAvailable } from "@/lib/webgl";
import type { Product } from "@/types";
import { ProductImage } from "../ui/ProductImage";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import type { ViewerRig } from "./viewerTypes";

// The 3D bundle (three, R3F, drei) is only fetched on pages that render a viewer.
const ModelCanvas = dynamic(() => import("./ModelCanvas").then((m) => m.ModelCanvas), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center text-sm text-muted" role="status">
      <span className="flex items-center gap-3"><span className="size-5 animate-spin rounded-full border-2 border-line border-t-accent2" aria-hidden="true" />Preparing 3D viewer…</span>
    </div>
  ),
});

const noopSubscribe = () => () => {};

interface Props {
  product: Product;
  colorId: string;
  /** Extra option choices (option id → choice id); defaults apply to anything missing. */
  options?: Record<string, string>;
  mode?: "hero" | "detail";
  className?: string;
  /** On small screens, use a short stage so the viewer can stay pinned while the page scrolls. */
  compactOnMobile?: boolean;
  /** Called when the loaded model has no material variants (so the page can say colours are not 3D-previewable). */
  onVariantStatus?: (info: { available: boolean; applied: boolean | null }) => void;
}

export function ThreeViewport({ product, colorId, options, mode = "detail", className, compactOnMobile = false, onVariantStatus }: Props) {
  const model = hasModel(product) ? product.model : undefined;
  const reduced = useReducedMotion();
  // null on the server / first render, then a cached boolean. Avoids setState-in-effect and hydration mismatch.
  const webgl = useSyncExternalStore(noopSubscribe, () => isWebGLAvailable(), () => null);
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [inView, setInView] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const rig = useRef<ViewerRig>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the first (real) failure reason; later follow-on errors from teardown must not overwrite it.
  const handleError = useCallback((message: string) => setFailure((cur) => cur ?? message), []);
  const retry = useCallback(async () => {
    if (model) (await import("./ModelCanvas")).clearModelCache(model.src);
    setFailure(null);
    setAttempt((a) => a + 1);
  }, [model]);
  const handleInteract = useCallback(() => {
    setInteracted(true);
    setUserPaused(true);
  }, []);

  const hex = product.colors.find((c) => c.id === colorId)?.hex ?? product.colors[0].hex;
  const opts = useMemo(() => resolveOptionValues(product, options), [product, options]);
  const tint = model?.kind === "glb" && !model.supportsVariants ? product.colors.find((c) => c.id === colorId)?.modelTint ?? null : null;
  const variantName = model?.supportsVariants ? product.colors.find((c) => c.id === colorId)?.modelVariant : undefined;
  const autoRotate = !reduced && !userPaused;
  const show3D = Boolean(model) && webgl === true && failure === null;

  let notice: string | null = null;
  if (!model) notice = "Illustration. A 3D model isn’t available for this product yet.";
  else if (webgl === false) notice = "WebGL isn’t available in this browser, so a static illustration is shown.";
  else if (failure) notice = `The 3D model couldn’t be loaded (${failure}). Showing a static illustration.`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!show3D || mode !== "detail") return;
    const step = 0.2;
    const map: Record<string, () => void> = {
      ArrowLeft: () => rig.current?.rotate(-step, 0),
      ArrowRight: () => rig.current?.rotate(step, 0),
      ArrowUp: () => rig.current?.rotate(0, -step),
      ArrowDown: () => rig.current?.rotate(0, step),
      "+": () => rig.current?.zoom(0.85),
      "=": () => rig.current?.zoom(0.85),
      "-": () => rig.current?.zoom(1.18),
      "0": () => rig.current?.reset(),
    };
    const action = map[e.key];
    if (action) {
      e.preventDefault();
      setUserPaused(true);
      action();
    }
  };

  const toolBtn = "grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface2 focus-visible:bg-surface2";

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        ref={box}
        role="group"
        aria-roledescription={show3D ? "3D product viewer" : undefined}
        aria-label={show3D ? `Interactive 3D viewer for ${product.name}. Use arrow keys to rotate, plus and minus to zoom, zero to reset.` : `${product.name} product image`}
        tabIndex={show3D && mode === "detail" ? 0 : undefined}
        onKeyDown={onKeyDown}
        className={cn("relative isolate overflow-hidden border border-line bg-surface", mode === "hero" ? "h-full min-h-[360px] rounded-[2rem]" : compactOnMobile ? "h-[clamp(284px,36dvh,340px)] rounded-3xl lg:h-[min(74dvh,720px)]" : "aspect-square rounded-3xl lg:aspect-auto lg:h-[min(74dvh,720px)]")}
        style={{ backgroundImage: "radial-gradient(ellipse at 50% 38%, rgba(57,123,255,0.28), transparent 62%), radial-gradient(ellipse at 50% 100%, rgba(54,217,232,0.10), transparent 55%)" }}
      >
        <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
        {show3D && model ? (
          <ModelErrorBoundary key={attempt} onError={handleError}>
            <ModelCanvas model={model} variantName={variantName} tint={tint} hex={hex} opts={opts} mode={mode} autoRotate={autoRotate} inView={inView} rig={rig} onVariantStatus={onVariantStatus} onError={handleError} onInteract={handleInteract} />
          </ModelErrorBoundary>
        ) : webgl === null && model ? (
          <div className="absolute inset-0 grid place-items-center"><span className="skeleton size-40 rounded-full" /></div>
        ) : (
          <div className="absolute inset-0 grid place-items-center p-6">
            <ProductImage product={product} colorId={colorId} sizes="(min-width:1024px) 50vw, 100vw" priority className="h-full max-h-full w-auto max-w-full rounded-2xl object-contain" />
          </div>
        )}

        {show3D && mode === "detail" ? (
          <>
            <p className={cn("pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-bg/80 px-4 py-1.5 text-xs text-muted transition-opacity duration-500", compactOnMobile && "max-lg:top-auto max-lg:bottom-3 max-lg:left-[calc(50%-1.75rem)] max-lg:w-max max-lg:max-w-[calc(100%-6rem)] max-lg:text-center", interacted && "opacity-0")} aria-hidden="true">
              Drag to rotate · pinch or scroll to zoom
            </p>
            <div role="toolbar" aria-label="3D viewer controls" className={cn("absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-line bg-bg/90 p-1 shadow-lift", compactOnMobile && "max-lg:bottom-auto max-lg:left-auto max-lg:right-2 max-lg:top-1/2 max-lg:-translate-y-1/2 max-lg:translate-x-0 max-lg:flex-col")}>
              <button type="button" className={toolBtn} aria-label="Rotate left" onClick={() => { setUserPaused(true); rig.current?.rotate(-0.4, 0); }}><RotateCcw className="size-[18px]" aria-hidden="true" /></button>
              <button type="button" className={toolBtn} aria-label="Rotate right" onClick={() => { setUserPaused(true); rig.current?.rotate(0.4, 0); }}><RotateCw className="size-[18px]" aria-hidden="true" /></button>
              <button type="button" className={toolBtn} aria-label="Zoom in" onClick={() => rig.current?.zoom(0.8)}><ZoomIn className="size-[18px]" aria-hidden="true" /></button>
              <button type="button" className={toolBtn} aria-label="Zoom out" onClick={() => rig.current?.zoom(1.25)}><ZoomOut className="size-[18px]" aria-hidden="true" /></button>
              <button type="button" className={toolBtn} aria-label="Reset view" onClick={() => rig.current?.reset()}><Undo2 className="size-[18px]" aria-hidden="true" /></button>
              {!reduced ? (
                <button type="button" className={toolBtn} aria-pressed={!userPaused} aria-label={userPaused ? "Start auto-rotate" : "Pause auto-rotate"} onClick={() => setUserPaused((p) => !p)}>
                  {userPaused ? <Play className="size-[18px]" aria-hidden="true" /> : <Pause className="size-[18px]" aria-hidden="true" />}
                </button>
              ) : null}
            </div>
          </>
        ) : null}

        {notice ? (
          <p className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] items-start gap-2 rounded-2xl bg-bg/85 px-3.5 py-2 text-xs leading-snug text-muted" role="status">
            <ImageIcon className="mt-px size-4 shrink-0 text-accent2" aria-hidden="true" />
            <span>{notice}</span>
            {failure && model ? <button type="button" className="shrink-0 font-semibold text-accent2 underline underline-offset-2" onClick={() => void retry()}>Retry</button> : null}
          </p>
        ) : null}

      </div>
      {model && mode === "detail" ? (
        <p className={cn("px-1 text-xs leading-relaxed text-muted", compactOnMobile && "max-lg:hidden")}>
          3D model: {model.credit}. License: {model.license}.{model.kind === "glb" ? " Textures resized and compressed for the web." : ""}
        </p>
      ) : null}
    </div>
  );
}
