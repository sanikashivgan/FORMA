"use client";

import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import { ExtrudeGeometry, Path, Shape, Vector2 } from "three";
import { SGroup, SMat, mix, shade, useCanvasTexture, type ModelProps } from "./kit";

/** A watch-strap loop: stadium cross-section with a flat front (sits under the case) and rounded ends. Height H (along the strap), depth D. Extruded along world X. */
function useStadiumStrap(H: number, D: number, thickness: number, width: number) {
  return useMemo(() => {
    const rr = (w: number, h: number, r: number, path: Path | Shape, ccw: boolean) => {
      const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
      if (ccw) {
        path.moveTo(x0 + r, y0); path.lineTo(x1 - r, y0); path.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false); path.lineTo(x1, y1 - r); path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
        path.lineTo(x0 + r, y1); path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false); path.lineTo(x0, y0 + r); path.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
      } else {
        path.moveTo(x0 + r, y0); path.absarc(x0 + r, y0 + r, r, Math.PI * 1.5, Math.PI, true); path.lineTo(x0, y1 - r); path.absarc(x0 + r, y1 - r, r, Math.PI, Math.PI / 2, true);
        path.lineTo(x1 - r, y1); path.absarc(x1 - r, y1 - r, r, Math.PI / 2, 0, true); path.lineTo(x1, y0 + r); path.absarc(x1 - r, y0 + r, r, 0, -Math.PI / 2, true);
      }
    };
    const outer = new Shape();
    rr(D, H, D / 2, outer, true);
    const hole = new Path();
    rr(D - 2 * thickness, H - 2 * thickness, D / 2 - thickness, hole, false);
    outer.holes.push(hole);
    const g = new ExtrudeGeometry(outer, { depth: width, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 48 });
    g.translate(0, 0, -width / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [H, D, thickness, width]);
}

/* ───────────────────────── Orbit S2 smartwatch ───────────────────────── */

function drawWatchFace(ctx: CanvasRenderingContext2D, w: number, h: number, face: string, accent: string) {
  const c = w / 2;
  ctx.fillStyle = "#06080c";
  ctx.fillRect(0, 0, w, h);
  const grd = ctx.createRadialGradient(c, c, 10, c, c, c);
  grd.addColorStop(0, "#141b27");
  grd.addColorStop(1, "#05070a");
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const hand = (angle: number, len: number, wid: number, color: string) => {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = wid;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, len * 0.14);
    ctx.lineTo(0, -len);
    ctx.stroke();
    ctx.restore();
  };
  if (face === "analog") {
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      ctx.strokeStyle = major ? "#f4f7fc" : "#5a6678";
      ctx.lineWidth = major ? 7 : 3;
      ctx.beginPath();
      ctx.moveTo(c + Math.sin(a) * (c - 14), c - Math.cos(a) * (c - 14));
      ctx.lineTo(c + Math.sin(a) * (c - (major ? 50 : 32)), c - Math.cos(a) * (c - (major ? 50 : 32)));
      ctx.stroke();
    }
    ctx.fillStyle = "#f4f7fc";
    ctx.font = "600 54px Arial";
    [12, 3, 6, 9].forEach((n, i) => ctx.fillText(String(n), c + Math.sin((i * Math.PI) / 2) * (c - 96), c - Math.cos((i * Math.PI) / 2) * (c - 96)));
    ctx.fillStyle = "#8e9bae";
    ctx.font = "500 26px Arial";
    ctx.fillText("ORBIT", c, c - 100);
    hand(-0.6, c - 120, 14, "#f4f7fc");
    hand(0.85, c - 60, 9, "#f4f7fc");
    hand(2.4, c - 40, 4, accent);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(c, c, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (face === "digital") {
    ctx.strokeStyle = "#1d2635";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(c, c, c - 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.arc(c, c, c - 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.35);
    ctx.stroke();
    ctx.fillStyle = "#f4f7fc";
    ctx.font = "700 150px Arial";
    ctx.fillText("10:08", c, c - 10);
    ctx.fillStyle = "#8e9bae";
    ctx.font = "500 36px Arial";
    ctx.fillText("SAT 12 DEC", c, c + 92);
    ctx.fillStyle = accent;
    ctx.font = "600 34px Arial";
    ctx.fillText("8,412 steps", c, c + 140);
  } else {
    ctx.fillStyle = "#f4f7fc";
    hand(-0.6, c - 110, 18, "#f4f7fc");
    hand(0.85, c - 60, 12, accent);
    ctx.fillStyle = "#f4f7fc";
    for (const n of [0, 3, 6, 9]) {
      const a = (n / 12) * Math.PI * 2;
      ctx.fillRect(c + Math.sin(a) * (c - 40) - 6, c - Math.cos(a) * (c - 40) - 6, 12, 12);
    }
  }
}

export function Watch({ hex, opts }: ModelProps) {
  const strap = opts.strap ?? "sport";
  const size = opts.size ?? "41";
  const face = opts.face ?? "analog";
  const accent = "#36D9E8";
  const dial = useCanvasTexture((ctx, w, h) => drawWatchFace(ctx, w, h, face, accent), 512, 512, `watch-${face}`);
  const s = size === "41" ? 0.88 : 1;
  const sp = strap === "leather" ? { t: 0.065, mat: <SMat color={shade(hex, -0.2)} roughness={0.85} /> } : strap === "milanese" ? { t: 0.045, mat: <SMat color={mix(hex, "#d9dee6", 0.45)} metalness={1} roughness={0.28} /> } : { t: 0.095, mat: <SMat color={hex} roughness={0.55} clearcoat={0.35} /> };
  const STRAP_H = 2.3, STRAP_D = 1.2;
  const loop = useStadiumStrap(STRAP_H, STRAP_D, sp.t, strap === "milanese" ? 0.6 : 0.56);
  const profile = useMemo(() => [new Vector2(0, -0.13), new Vector2(0.56, -0.13), new Vector2(0.62, -0.09), new Vector2(0.645, 0), new Vector2(0.62, 0.1), new Vector2(0.58, 0.13), new Vector2(0, 0.13)], []);
  const caseMat = <SMat color={mix(hex, "#9aa3af", 0.45)} metalness={1} roughness={0.28} />;
  return (
    <SGroup scale={s}>
      <group position={[0, 1.18, 0.075 - STRAP_D / 2]}>
        <mesh geometry={loop} castShadow>
          {sp.mat}
        </mesh>
      </group>
      {/* buckle bar on the strap */}
      <mesh position={[0, 1.18 - STRAP_H / 2, 0.075 - STRAP_D / 2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, strap === "milanese" ? 0.64 : 0.6, 16]} />
        <SMat color="#c9cfd9" metalness={1} roughness={0.25} />
      </mesh>
      <group position={[0, 1.18, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <latheGeometry args={[profile, 96]} />
          {caseMat}
        </mesh>
        <mesh position={[0, 0.131, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.575, 0.03, 16, 96]} />
          <SMat color="#0b0e13" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.136, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.54, 72]} />
          <meshStandardMaterial map={dial} emissiveMap={dial} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.142, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.012, 72]} />
          <SMat color="#ffffff" transparent opacity={0.1} roughness={0.02} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={1.4} />
        </mesh>
        {/* crown + button (case side, +X) */}
        <mesh position={[0.67, 0.02, 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.12, 24]} />
          {caseMat}
        </mesh>
        <mesh position={[0.64, 0.02, -0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.08, 16]} />
          <SMat color={mix(hex, "#0b0e13", 0.4)} metalness={0.5} roughness={0.4} />
        </mesh>
        {/* lug bars toward the strap (12 and 6 o'clock) */}
        {[1, -1].map((d) => (
          <mesh key={d} position={[0, -0.02, d * 0.66]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.52, 20]} />
            {caseMat}
          </mesh>
        ))}
      </group>
    </SGroup>
  );
}

/* ───────────────────────── Vector Band fitness tracker ───────────────────────── */

function drawBandScreen(ctx: CanvasRenderingContext2D, w: number, h: number, screen: string, accent: string) {
  ctx.fillStyle = "#04060a";
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const cx = w / 2;
  if (screen === "steps") {
    ctx.strokeStyle = "#1c2430";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(cx, h * 0.34, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, h * 0.34, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.45);
    ctx.stroke();
    ctx.fillStyle = "#f4f7fc";
    ctx.font = "700 64px Arial";
    ctx.fillText("8,412", cx, h * 0.34);
    ctx.fillStyle = "#8e9bae";
    ctx.font = "500 34px Arial";
    ctx.fillText("STEPS", cx, h * 0.34 + 62);
    ctx.fillStyle = "#f4f7fc";
    ctx.font = "600 44px Arial";
    ctx.fillText("5.8 km", cx, h * 0.66);
    ctx.fillStyle = accent;
    ctx.fillText("412 kcal", cx, h * 0.78);
  } else if (screen === "heart") {
    ctx.fillStyle = "#ff5d73";
    ctx.font = "700 120px Arial";
    ctx.fillText("♥", cx, h * 0.2);
    ctx.fillStyle = "#f4f7fc";
    ctx.font = "700 130px Arial";
    ctx.fillText("72", cx, h * 0.42);
    ctx.fillStyle = "#8e9bae";
    ctx.font = "500 36px Arial";
    ctx.fillText("BPM", cx, h * 0.54);
    ctx.strokeStyle = "#ff5d73";
    ctx.lineWidth = 8;
    ctx.beginPath();
    const base = h * 0.74;
    ctx.moveTo(14, base);
    ctx.lineTo(w * 0.28, base);
    ctx.lineTo(w * 0.36, base - 54);
    ctx.lineTo(w * 0.46, base + 50);
    ctx.lineTo(w * 0.55, base - 94);
    ctx.lineTo(w * 0.64, base + 30);
    ctx.lineTo(w * 0.7, base);
    ctx.lineTo(w - 14, base);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#f4f7fc";
    ctx.font = "700 120px Arial";
    ctx.fillText("10", cx, h * 0.3);
    ctx.fillStyle = accent;
    ctx.fillText("08", cx, h * 0.5);
    ctx.fillStyle = "#8e9bae";
    ctx.font = "500 38px Arial";
    ctx.fillText("SAT 12 DEC", cx, h * 0.72);
  }
}

export function Band({ hex, opts }: ModelProps) {
  const size = opts.size ?? "m";
  const screen = opts.screen ?? "steps";
  const accent = "#36D9E8";
  const tex = useCanvasTexture((ctx, w, h) => drawBandScreen(ctx, w, h, screen, accent), 256, 512, `band-${screen}`);
  // Only the strap loop changes with the size option; the tracker pod keeps its dimensions.
  const k = size === "s" ? 0.88 : size === "l" ? 1.12 : 1;
  const LOOP_H = 2.1 * k, LOOP_D = 0.7 * k, CY = 1.18;
  const loop = useStadiumStrap(LOOP_H, LOOP_D, 0.07, 0.5);
  return (
    <group>
      <group position={[0, CY, 0.03 - LOOP_D / 2]}>
        <mesh geometry={loop} castShadow>
          <SMat color={hex} roughness={0.62} clearcoat={0.25} />
        </mesh>
      </group>
      <group position={[0, CY, 0.12]}>
        <RoundedBox args={[0.58, 1.04, 0.2]} radius={0.17} smoothness={8} castShadow>
          <SMat color="#12151b" roughness={0.35} metalness={0.5} clearcoat={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.101]}>
          <planeGeometry args={[0.44, 0.9]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.104]}>
          <planeGeometry args={[0.46, 0.92]} />
          <SMat color="#ffffff" transparent opacity={0.06} roughness={0.02} clearcoat={1} />
        </mesh>
        <mesh position={[0.3, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 16]} />
          <SMat color="#2a2f38" metalness={0.8} roughness={0.35} />
        </mesh>
        {/* strap keepers at both ends of the pod */}
        {[1, -1].map((d) => (
          <mesh key={d} position={[0, d * 0.54, -0.05]}>
            <boxGeometry args={[0.5, 0.08, 0.16]} />
            <SMat color="#12151b" roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
