"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, PerspectiveCamera, useGLTF, useProgress } from "@react-three/drei";
import { Suspense, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ComponentRef, type Ref } from "react";
import { Box3, Color, MathUtils, Vector3, type Material, type Mesh } from "three";
import type { ProductModel } from "@/types";
import { PROCEDURAL } from "./models/registry";
import type { ModelProps } from "./models/kit";
import type { ViewerRig } from "./viewerTypes";

/** Drops drei's cached load (including a cached failure) so a retry actually re-requests the file. */
export function clearModelCache(url: string) {
  useGLTF.clear(url);
}

/** Every model is scaled so its largest dimension equals this many scene units. */
const TARGET_SIZE = 2.4;
const FOV = 32;

interface VariantsJson {
  extensions?: { KHR_materials_variants?: { variants: { name: string }[] } };
}
interface VariantMapping {
  material: number;
  variants: number[];
}
interface VariantMeshData {
  gltfExtensions?: { KHR_materials_variants?: { mappings?: VariantMapping[] } };
}

interface TintUniforms {
  uTint: { value: Color };
  uMix: { value: number };
}

/** Moves one material's tint uniforms a step towards the target; returns true while still moving. */
function stepTint(u: TintUniforms, target: Color | null, k: number): boolean {
  const goalMix = target ? 0.92 : 0;
  const colourDelta = target ? Math.abs(u.uTint.value.r - target.r) + Math.abs(u.uTint.value.g - target.g) + Math.abs(u.uTint.value.b - target.b) : 0;
  if (Math.abs(u.uMix.value - goalMix) < 0.004 && colourDelta < 0.004) {
    u.uMix.value = goalMix;
    if (target) u.uTint.value.copy(target);
    return false;
  }
  if (target) u.uTint.value.lerp(target, k);
  u.uMix.value += (goalMix - u.uMix.value) * k;
  return true;
}

interface FittedModelProps {
  url: string;
  variantName?: string;
  /** Hex colour for models with a single built-in material; null/undefined keeps the original look. */
  tint?: string | null;
  onLoaded: (info: { height: number; variantsAvailable: boolean }) => void;
  onVariantApplied: (applied: boolean) => void;
}

function FittedModel({ url, variantName, tint, onLoaded, onVariantApplied }: FittedModelProps) {
  const gltf = useGLTF(url);
  const invalidate = useThree((st) => st.invalidate);

  const fitted = useMemo(() => {
    const object = gltf.scene.clone(true);
    // Clone materials so tinting never mutates the cached glTF shared with other viewers.
    const tintables: TintUniforms[] = [];
    object.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = list.map((m) => {
        const c = m.clone();
        const u: TintUniforms = { uTint: { value: new Color("#ffffff") }, uMix: { value: 0 } };
        c.onBeforeCompile = (shader) => {
          shader.uniforms.uTint = u.uTint;
          shader.uniforms.uMix = u.uMix;
          shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform vec3 uTint;\nuniform float uMix;")
            .replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              float formaLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.3 + 1.4 * formaLuma), uMix);`,
            );
        };
        c.customProgramCacheKey = () => "forma-tint";
        tintables.push(u);
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
    });
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = TARGET_SIZE / Math.max(size.x, size.y, size.z);
    return {
      object,
      tintables,
      scale,
      position: [-center.x * scale, -box.min.y * scale, -center.z * scale] as [number, number, number],
      height: size.y * scale,
    };
  }, [gltf.scene]);

  const variantNames = useMemo(() => {
    const json = gltf.parser.json as VariantsJson;
    return json.extensions?.KHR_materials_variants?.variants.map((v) => v.name) ?? [];
  }, [gltf.parser]);

  useEffect(() => {
    onLoaded({ height: fitted.height, variantsAvailable: variantNames.length > 0 });
  }, [fitted.height, variantNames.length, onLoaded]);

  // Ease towards the requested tint (colour + strength); keep rendering only while still moving.
  const tintTarget = useMemo(() => (tint ? new Color(tint) : null), [tint]);
  useEffect(() => {
    invalidate();
  }, [tintTarget, invalidate]);
  useFrame((_, delta) => {
    const k = 1 - Math.exp(-9 * Math.min(delta, 0.05));
    let moving = false;
    for (const u of fitted.tintables) if (stepTint(u, tintTarget, k)) moving = true;
    if (moving) invalidate();
  });

  // Apply KHR_materials_variants: swap each mesh's material to the one mapped for the chosen variant.
  useEffect(() => {
    if (!variantName || variantNames.length === 0) return;
    const index = variantNames.findIndex((n) => n.toLowerCase() === variantName.toLowerCase());
    if (index < 0) {
      onVariantApplied(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      let changed = 0;
      const meshes: Mesh[] = [];
      fitted.object.traverse((o) => {
        if ((o as Mesh).isMesh) meshes.push(o as Mesh);
      });
      for (const mesh of meshes) {
        const data = mesh.userData as VariantMeshData & { defaultMaterial?: Material | Material[] };
        const mappings = data.gltfExtensions?.KHR_materials_variants?.mappings;
        if (!mappings) continue;
        if (!data.defaultMaterial) data.defaultMaterial = mesh.material;
        const match = mappings.find((m) => m.variants.includes(index));
        const material: Material | Material[] = match ? ((await gltf.parser.getDependency("material", match.material)) as Material) : data.defaultMaterial;
        if (cancelled) return;
        mesh.material = material;
        changed++;
      }
      if (!cancelled) {
        // The canvas renders on demand when idle, so request a frame for the new material to appear.
        invalidate();
        onVariantApplied(changed > 0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [variantName, variantNames, fitted.object, gltf.parser, onVariantApplied, invalidate]);

  return (
    <group position={fitted.position} scale={fitted.scale}>
      <primitive object={fitted.object} />
    </group>
  );
}

interface ProceduralProps extends ModelProps {
  modelId: string;
  onLoaded: (info: { height: number; variantsAvailable: boolean; fit?: number }) => void;
}

/** A model built in code (see ./models). Reports its fixed framing height once mounted. */
function ProceduralModel({ modelId, hex, opts, onLoaded }: ProceduralProps) {
  const spec = PROCEDURAL[modelId as keyof typeof PROCEDURAL];
  useEffect(() => {
    if (spec) onLoaded({ height: spec.height, variantsAvailable: false, fit: spec.fit });
  }, [spec, onLoaded]);
  if (!spec) throw new Error(`Unknown procedural model "${modelId}"`);
  const Component = spec.component;
  return <Component hex={hex} opts={opts} />;
}

function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.2} position={[0, 5, -1]} scale={[10, 5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} color="#c4d8ff" />
        <Lightformer form="rect" intensity={1.8} position={[5, 1, 3]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} color="#36D9E8" />
        <Lightformer form="ring" intensity={1.4} position={[0, 1.5, -6]} scale={7} color="#397BFF" />
      </Environment>
    </>
  );
}

/**
 * OrbitControls sets touch-action:none on connect and touch-action:auto on dispose (and R3F re-creates the controls
 * when the default camera is swapped), so a one-off assignment gets overwritten. `pan-y` keeps vertical page scroll
 * working over the canvas while horizontal drags still rotate, so we re-apply it whenever the style changes.
 * Returns a cleanup function.
 */
function keepVerticalScroll(el: HTMLElement): () => void {
  const apply = () => {
    if (el.style.touchAction !== "pan-y") el.style.touchAction = "pan-y";
  };
  apply();
  const observer = new MutationObserver(apply);
  observer.observe(el, { attributes: true, attributeFilter: ["style"] });
  return () => observer.disconnect();
}

interface RigProps {
  rig?: Ref<ViewerRig>;
  height: number;
  fit: number;
  direction: [number, number, number];
  autoRotate: boolean;
  enableZoom: boolean;
  onInteract?: () => void;
}

/** Frames to keep rendering after motion stops so OrbitControls' damping can finish (see CameraRig). */
const SETTLE_FRAMES = 90;

/** Camera + constrained orbit controls + imperative API for the on-screen buttons and keyboard. */
function CameraRig({ rig, height, fit, direction, autoRotate, enableZoom, onInteract }: RigProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));

  const target = useMemo(() => new Vector3(0, height * 0.5, 0), [height]);
  // Pull the camera back on narrow (portrait) viewports so the whole model stays in frame.
  const home = useMemo(() => 5.6 * fit * Math.max(1, 1.05 / aspect), [aspect, fit]);
  const minDistance = home * 0.5;
  const maxDistance = home * 1.5;

  const homePosition = useMemo(() => new Vector3(...direction).normalize().multiplyScalar(home).add(target), [direction, home, target]);
  const framedHeight = useRef<number | null>(null);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.target.copy(target);
    // Frame the camera once per loaded model height (not on every resize).
    if (framedHeight.current !== height) {
      camera.position.copy(homePosition);
      framedHeight.current = height;
    }
    c.update();
    invalidate();
  }, [target, homePosition, height, camera, invalidate]);

  // OrbitControls damping leaves a decaying rotation after auto-rotate stops or a drag ends. The canvas renders on
  // demand and OrbitControls only requests another frame while a step is larger than its epsilon, so the loop used to
  // stop a hair (~0.07°) before the motion finished and the remainder was applied on the next unrelated redraw.
  // Keeping the loop alive for a fixed number of frames lets the ease-out finish (0.92^90 ≈ 0.05% of the tail left).
  const settleFrames = useRef(0);
  const wasRotating = useRef(autoRotate);
  useEffect(() => {
    if (wasRotating.current && !autoRotate) {
      settleFrames.current = SETTLE_FRAMES;
      invalidate();
    }
    wasRotating.current = autoRotate;
  }, [autoRotate, invalidate]);
  useFrame(() => {
    if (settleFrames.current > 0) {
      settleFrames.current -= 1;
      invalidate();
    }
  });
  // Allow vertical page scroll over the canvas on touch devices; horizontal drags still rotate.
  const connected = useThree((st) => st.events.connected) as HTMLElement | undefined;
  useEffect(() => {
    // OrbitControls attaches to R3F's event source (the canvas wrapper), not only the canvas, and every ancestor's
    // touch-action intersects, so both must allow vertical panning.
    const stops = [keepVerticalScroll(gl.domElement)];
    if (connected && connected !== gl.domElement) stops.push(keepVerticalScroll(connected));
    return () => stops.forEach((stop) => stop());
  }, [gl, connected]);

  useImperativeHandle(
    rig,
    () => ({
      zoom: (factor) => {
        const c = controls.current;
        if (!c) return;
        const offset = camera.position.clone().sub(c.target);
        const next = MathUtils.clamp(offset.length() * factor, minDistance, maxDistance);
        offset.setLength(next);
        camera.position.copy(c.target).add(offset);
        c.update();
        invalidate();
      },
      rotate: (az, pol) => {
        const c = controls.current;
        if (!c) return;
        c.setAzimuthalAngle(c.getAzimuthalAngle() + az);
        c.setPolarAngle(MathUtils.clamp(c.getPolarAngle() + pol, c.minPolarAngle, c.maxPolarAngle));
        c.update();
        invalidate();
      },
      reset: () => {
        const c = controls.current;
        if (!c) return;
        // Drags and auto-rotate leave a decaying rotation delta inside OrbitControls. With damping off, update()
        // applies and zeroes it, so the camera can then be restored exactly (otherwise it drifts after the reset).
        c.enableDamping = false;
        c.update();
        c.enableDamping = true;
        c.target.copy(target);
        camera.position.copy(homePosition);
        c.update();
        invalidate();
      },
    }),
    [camera, homePosition, invalidate, maxDistance, minDistance, target],
  );

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableZoom={enableZoom}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.06}
      autoRotate={autoRotate}
      autoRotateSpeed={1.1}
      onStart={onInteract}
      onEnd={() => {
        settleFrames.current = SETTLE_FRAMES;
        invalidate();
      }}
    />
  );
}

function LoadingOverlay() {
  const { progress } = useProgress();
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-sm text-muted">
        <span className="size-9 animate-spin rounded-full border-2 border-line border-t-accent2" aria-hidden="true" />
        <span>Loading 3D model… {Math.round(progress)}%</span>
      </div>
    </div>
  );
}

export interface ModelCanvasProps {
  model: ProductModel;
  variantName?: string;
  tint?: string | null;
  /** Hex of the selected colour (procedural models paint themselves with it). */
  hex: string;
  /** Resolved option choices (option id → choice id). */
  opts: Record<string, string>;
  mode: "hero" | "detail";
  autoRotate: boolean;
  inView: boolean;
  rig?: Ref<ViewerRig>;
  onVariantStatus?: (info: { available: boolean; applied: boolean | null }) => void;
  onError: (reason: string) => void;
  onInteract?: () => void;
}

export function ModelCanvas({ model, variantName, tint, hex, opts, mode, autoRotate, inView, rig, onVariantStatus, onError, onInteract }: ModelCanvasProps) {
  const [height, setHeight] = useState(1.2);
  const [fit, setFit] = useState(1);
  const [ready, setReady] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const onLoaded = useCallback(
    (info: { height: number; variantsAvailable: boolean; fit?: number }) => {
      setHeight(info.height);
      setFit(info.fit ?? 1);
      setReady(true);
      if (!info.variantsAvailable) onVariantStatus?.({ available: false, applied: null });
    },
    [onVariantStatus],
  );
  const onVariantApplied = useCallback((applied: boolean) => onVariantStatus?.({ available: true, applied }), [onVariantStatus]);

  const frameloop = autoRotate && inView ? "always" : "demand";

  return (
    <div className="absolute inset-0">
      <Canvas
        frameloop={frameloop}
        dpr={[1, mode === "hero" ? 1.75 : 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        resize={{ scroll: false }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            // R3F also releases the context when the canvas unmounts on purpose; only report unexpected loss.
            if (alive.current) onError("The graphics context was lost.");
          });
        }}
      >
        <PerspectiveCamera makeDefault fov={FOV} near={0.1} far={60} position={[0, 2, 5]} />
        <StudioLighting />
        <Suspense fallback={null}>
          {model.kind === "procedural" && model.modelId ? (
            <ProceduralModel modelId={model.modelId} hex={hex} opts={opts} onLoaded={onLoaded} />
          ) : (
            <FittedModel url={model.src} variantName={variantName} tint={tint} onLoaded={onLoaded} onVariantApplied={onVariantApplied} />
          )}
          <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={9} blur={2.6} far={3} resolution={512} frames={1} color="#000000" />
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]}>
            <ringGeometry args={[1.75, 1.77, 96]} />
            <meshBasicMaterial color="#36D9E8" transparent opacity={0.35} />
          </mesh>
        </Suspense>
        <CameraRig rig={rig} height={height} fit={fit} direction={model.cameraDirection} autoRotate={autoRotate && inView} enableZoom={mode === "detail"} onInteract={onInteract} />
      </Canvas>
      {ready ? null : <LoadingOverlay />}
    </div>
  );
}
