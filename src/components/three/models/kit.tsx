"use client";

/**
 * Small toolkit shared by the procedural product models:
 *  - SMat / SGroup / SLight ease towards new values, so changing an option animates instead of snapping.
 *    The canvas renders on demand, so while anything is still easing they request further frames.
 *  - useCanvasTexture draws a 2D canvas (watch faces, grilles, printed mats) into a texture and disposes it.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CanvasTexture, Color, MathUtils, SRGBColorSpace, RepeatWrapping, type Group, type MeshPhysicalMaterial, type PointLight, type Texture } from "three";

const RATE = 9; // higher = snappier easing (per second)
const EPS = 0.002;

export interface ModelProps {
  /** Hex of the selected colour. */
  hex: string;
  /** Resolved option choices (option id → choice id). */
  opts: Record<string, string>;
}

type V3 = [number, number, number];

interface SMatProps {
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  opacity?: number;
  transparent?: boolean;
  transmission?: number;
  ior?: number;
  envMapIntensity?: number;
  map?: Texture | null;
  roughnessMap?: Texture | null;
  bumpMap?: Texture | null;
  bumpScale?: number;
  side?: 0 | 1 | 2;
}

/** meshPhysicalMaterial whose colour, roughness, metalness and emissive ease to their new values. */
export function SMat(props: SMatProps) {
  const ref = useRef<MeshPhysicalMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);
  const [initial] = useState(props); // the element only ever gets its first props; later changes are eased imperatively
  const target = useRef({ color: new Color(props.color), emissive: new Color(props.emissive ?? "#000000") });
  const goal = useRef(props);

  useLayoutEffect(() => {
    goal.current = props;
    target.current.color.set(props.color);
    target.current.emissive.set(props.emissive ?? "#000000");
    const m = ref.current;
    if (m) {
      if (props.map !== undefined && m.map !== props.map) {
        m.map = props.map;
        m.needsUpdate = true;
      }
      if (props.bumpMap !== undefined && m.bumpMap !== props.bumpMap) {
        m.bumpMap = props.bumpMap;
        m.needsUpdate = true;
      }
      if (props.roughnessMap !== undefined && m.roughnessMap !== props.roughnessMap) {
        m.roughnessMap = props.roughnessMap;
        m.needsUpdate = true;
      }
    }
    invalidate();
  });

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const g = goal.current;
    const k = 1 - Math.exp(-RATE * Math.min(dt, 0.05));
    let moving = false;
    const step = (cur: number, to: number) => {
      const next = cur + (to - cur) * k;
      if (Math.abs(to - next) > EPS) moving = true;
      return Math.abs(to - next) > EPS ? next : to;
    };
    const c = target.current.color;
    const e = target.current.emissive;
    if (Math.abs(m.color.r - c.r) + Math.abs(m.color.g - c.g) + Math.abs(m.color.b - c.b) > EPS) {
      m.color.lerp(c, k);
      moving = true;
    } else m.color.copy(c);
    if (Math.abs(m.emissive.r - e.r) + Math.abs(m.emissive.g - e.g) + Math.abs(m.emissive.b - e.b) > EPS) {
      m.emissive.lerp(e, k);
      moving = true;
    } else m.emissive.copy(e);
    m.roughness = step(m.roughness, g.roughness ?? 0.5);
    m.metalness = step(m.metalness, g.metalness ?? 0);
    m.emissiveIntensity = step(m.emissiveIntensity, g.emissiveIntensity ?? 0);
    m.clearcoat = step(m.clearcoat, g.clearcoat ?? 0);
    if (g.opacity !== undefined) m.opacity = step(m.opacity, g.opacity);
    if (moving) invalidate();
  });

  return (
    <meshPhysicalMaterial
      ref={ref}
      color={initial.color}
      roughness={initial.roughness ?? 0.5}
      metalness={initial.metalness ?? 0}
      emissive={initial.emissive ?? "#000000"}
      emissiveIntensity={initial.emissiveIntensity ?? 0}
      clearcoat={initial.clearcoat ?? 0}
      clearcoatRoughness={initial.clearcoatRoughness ?? 0.2}
      opacity={initial.opacity ?? 1}
      transparent={initial.transparent ?? false}
      transmission={initial.transmission ?? 0}
      ior={initial.ior ?? 1.5}
      envMapIntensity={initial.envMapIntensity ?? 1}
      map={initial.map ?? null}
      bumpMap={initial.bumpMap ?? null}
      bumpScale={initial.bumpScale ?? 1}
      roughnessMap={initial.roughnessMap ?? null}
      side={initial.side}
    />
  );
}

interface SGroupProps {
  position?: V3;
  rotation?: V3;
  scale?: V3 | number;
  /** When false the group eases to zero size and is then hidden. */
  show?: boolean;
  children?: ReactNode;
}

/** A group that eases its position / rotation / scale (and can shrink away to hide). */
export const SGroup = forwardRef<Group, SGroupProps>(function SGroup({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, show = true, children }, outerRef) {
  const inner = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const [first] = useState({ position, rotation, scale, show });
  const goal = useRef({ position, rotation, scale, show });
  const sc = (s: V3 | number): V3 => (typeof s === "number" ? [s, s, s] : s);

  useLayoutEffect(() => {
    goal.current = { position, rotation, scale, show };
    invalidate();
  });

  useFrame((_, dt) => {
    const g = inner.current;
    if (!g) return;
    const k = 1 - Math.exp(-RATE * Math.min(dt, 0.05));
    const want = goal.current;
    const s = sc(want.scale);
    let moving = false;
    const ease = (cur: number, to: number) => {
      const next = cur + (to - cur) * k;
      if (Math.abs(to - next) > 0.0008) {
        moving = true;
        return next;
      }
      return to;
    };
    g.position.set(ease(g.position.x, want.position[0]), ease(g.position.y, want.position[1]), ease(g.position.z, want.position[2]));
    g.rotation.set(ease(g.rotation.x, want.rotation[0]), ease(g.rotation.y, want.rotation[1]), ease(g.rotation.z, want.rotation[2]));
    const f = want.show ? 1 : 0.0001;
    g.scale.set(ease(g.scale.x, s[0] * f), ease(g.scale.y, s[1] * f), ease(g.scale.z, s[2] * f));
    g.visible = want.show || g.scale.x > 0.002;
    if (moving) invalidate();
  });

  const setRefs = (node: Group | null) => {
    inner.current = node;
    if (typeof outerRef === "function") outerRef(node);
    else if (outerRef) outerRef.current = node;
  };
  const s0 = sc(first.scale);
  const f0 = first.show ? 1 : 0.0001;
  return (
    <group ref={setRefs} position={first.position} rotation={first.rotation} scale={[s0[0] * f0, s0[1] * f0, s0[2] * f0]} visible={first.show}>
      {children}
    </group>
  );
});

/** Point light whose intensity and colour ease. */
export function SLight({ color, intensity, position, distance = 6, decay = 2 }: { color: string; intensity: number; position: V3; distance?: number; decay?: number }) {
  const ref = useRef<PointLight>(null);
  const invalidate = useThree((s) => s.invalidate);
  const goal = useRef({ color: new Color(color), intensity });
  useLayoutEffect(() => {
    goal.current.color.set(color);
    goal.current.intensity = intensity;
    invalidate();
  });
  useFrame((_, dt) => {
    const l = ref.current;
    if (!l) return;
    const k = 1 - Math.exp(-RATE * Math.min(dt, 0.05));
    const g = goal.current;
    let moving = false;
    const next = l.intensity + (g.intensity - l.intensity) * k;
    if (Math.abs(g.intensity - next) > 0.002) {
      l.intensity = next;
      moving = true;
    } else l.intensity = g.intensity;
    if (Math.abs(l.color.r - g.color.r) + Math.abs(l.color.g - g.color.g) + Math.abs(l.color.b - g.color.b) > EPS) {
      l.color.lerp(g.color, k);
      moving = true;
    } else l.color.copy(g.color);
    if (moving) invalidate();
  });
  return <pointLight ref={ref} position={position} intensity={intensity} color={color} distance={distance} decay={decay} />;
}

/** Draws a 2D canvas into a texture (re-drawn when `key` changes) and disposes it afterwards. */
export function useCanvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number, key: string, opts?: { repeat?: [number, number]; srgb?: boolean }): Texture {
  const invalidate = useThree((s) => s.invalidate);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) draw(ctx, w, h);
    const t = new CanvasTexture(canvas);
    if (opts?.srgb !== false) t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    if (opts?.repeat) {
      t.wrapS = t.wrapT = RepeatWrapping;
      t.repeat.set(...opts.repeat);
    }
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, w, h]);
  useEffect(() => {
    invalidate();
    return () => texture.dispose();
  }, [texture, invalidate]);
  return texture;
}

export const mix = (a: string, b: string, t: number) => "#" + new Color(a).lerp(new Color(b), t).getHexString();
export const shade = (hex: string, t: number) => mix(hex, t < 0 ? "#000000" : "#ffffff", Math.abs(t));
export const lerp = MathUtils.lerp;
