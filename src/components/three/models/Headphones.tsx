"use client";

import { useMemo } from "react";
import { CatmullRomCurve3, Vector2, Vector3 } from "three";
import { SGroup, SMat, mix, shade, type ModelProps } from "./kit";

type Variant = "aero" | "nimbus" | "halo";

const bandCurve = (apex: number) =>
  new CatmullRomCurve3([
    new Vector3(1.04, 1.62, 0),
    new Vector3(1.02, 1.9, 0),
    new Vector3(0.72, apex - 0.16, 0),
    new Vector3(0, apex, 0),
    new Vector3(-0.72, apex - 0.16, 0),
    new Vector3(-1.02, 1.9, 0),
    new Vector3(-1.04, 1.62, 0),
  ]);

/** Cup shell profile (radius, height): axis along local Y, inner face at y = 0. */
const CUP_PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.47, 0.0],
  [0.51, 0.04],
  [0.53, 0.12],
  [0.51, 0.21],
  [0.44, 0.26],
  [0.0, 0.27],
];

/** Closed rounded-rectangle cross-section of an ear pad (revolved around the cup axis): flatter and more pad-like than a torus. */
const PAD_SECTION = new CatmullRomCurve3(
  [
    [0.25, 0.02], [0.25, -0.1], [0.31, -0.165], [0.42, -0.18], [0.5, -0.14], [0.52, -0.04], [0.47, 0.02], [0.34, 0.035],
  ].map(([x, y]) => new Vector3(x, y, 0)),
  true,
  "catmullrom",
  0.5,
)
  .getPoints(64)
  .map((p) => new Vector2(p.x, p.y));

function Cup({ side, variant, body, accent, cushion, metal, grille }: { side: 1 | -1; variant: Variant; body: React.ReactNode; accent: React.ReactNode; cushion: { mat: React.ReactNode; thick: number }; metal: React.ReactNode; grille: React.ReactNode }) {
  const oval: [number, number, number] = variant === "nimbus" ? [1.2, 1, 0.88] : variant === "aero" ? [1.04, 1, 0.94] : [1.0, 1, 1.0];
  const lathe = useMemo(() => CUP_PROFILE.map(([r, y]) => new Vector2(r, y)), []);
  const inner = 0.86; // x of the cup's inner face
  return (
    <group position={[side * inner, 0.98, 0]} rotation={[0, 0, -side * Math.PI / 2]} scale={oval}>
      {/* shell */}
      <mesh castShadow>
        <latheGeometry args={[lathe, 72]} />
        {body}
      </mesh>
      {/* outer plate */}
      {variant === "halo" ? (
        <>
          <mesh position={[0, 0.275, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.025, 64]} />
            {grille}
          </mesh>
          <mesh position={[0, 0.235, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.4, 0.025, 12, 72]} />
            {metal}
          </mesh>
          {/* open-back grille: concentric rings + radial spokes over the dark driver chamber */}
          {[0.1, 0.18, 0.26, 0.34].map((r) => (
            <mesh key={r} position={[0, 0.292, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.007, 8, 64]} />
              {metal}
            </mesh>
          ))}
          {[...Array(8)].map((_, i) => (
            <mesh key={i} position={[0, 0.292, 0]} rotation={[0, (i / 8) * Math.PI, 0]}>
              <boxGeometry args={[0.72, 0.006, 0.012]} />
              {metal}
            </mesh>
          ))}
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.016, 28]} />
            {metal}
          </mesh>
        </>
      ) : variant === "aero" ? (
        <>
          <mesh position={[0, 0.272, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.012, 64]} />
            {metal}
          </mesh>
          <mesh position={[0, 0.282, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.21, 0.012, 10, 64]} />
            {accent}
          </mesh>
        </>
      ) : (
        <>
          {[...Array(6)].map((_, i) => (
            <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.26, 0.268, Math.sin((i / 6) * Math.PI * 2) * 0.26]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.014, 12]} />
              {accent}
            </mesh>
          ))}
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.014, 32]} />
            {metal}
          </mesh>
        </>
      )}
      {/* cushion: torus whose axis is the cup axis; thickness eases with the chosen material */}
      <mesh position={[0, 0, 0]} scale={[1, cushion.thick, 1]}>
        <latheGeometry args={[PAD_SECTION, 72]} />
        {cushion.mat}
      </mesh>
      {/* inner speaker disc seen through the cushion */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.02, 48]} />
        <meshStandardMaterial color="#0b0d11" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function Headphones({ variant, hex, opts }: ModelProps & { variant: Variant }) {
  const aero = variant === "aero";
  const nimbus = variant === "nimbus";

  // ── materials per variant / option ──
  const cushionChoice = opts.cushion ?? "leather";
  const bandChoice = opts.band ?? "fabric";
  const finish = opts.finish ?? "brushed";
  const cable = opts.cable ?? "coiled";

  const bodyMat = (() => {
    if (aero) return <SMat color={hex} roughness={0.32} metalness={0.1} clearcoat={0.8} />;
    if (nimbus) return <SMat color={hex} roughness={0.92} metalness={0} />;
    const f = finish === "polished" ? { c: mix(hex, "#ffffff", 0.25), r: 0.06, m: 1 } : finish === "oxide" ? { c: "#15181e", r: 0.42, m: 0.7 } : { c: hex, r: 0.38, m: 0.95 };
    return <SMat color={f.c} roughness={f.r} metalness={f.m} />;
  })();
  const metalMat = (() => {
    if (!variantIsHalo(variant)) return <SMat color={aero ? "#d7dde7" : "#c9cfd9"} roughness={0.22} metalness={1} />;
    return finish === "oxide" ? <SMat color="#2a2e36" roughness={0.35} metalness={0.9} /> : <SMat color={finish === "polished" ? "#f1f4f8" : "#b9c0cb"} roughness={finish === "polished" ? 0.05 : 0.3} metalness={1} />;
  })();
  const accentMat = <SMat color={aero ? "#36D9E8" : "#cfd5df"} emissive={aero ? "#36D9E8" : "#000000"} emissiveIntensity={aero ? 1.4 : 0} roughness={0.4} />;
  const grilleMat = <SMat color="#0e1015" roughness={0.55} metalness={0.8} />;

  const cushion = (() => {
    if (!aero) {
      // nimbus / halo: a single, fixed cushion material (their configurable parts are the band / metal finish)
      return nimbus ? { mat: <SMat color={shade(hex, -0.35)} roughness={0.95} />, thick: 1.15 } : { mat: <SMat color="#1a1d23" roughness={0.5} clearcoat={0.2} />, thick: 1 };
    }
    if (cushionChoice === "velour") return { mat: <SMat color="#8d8794" roughness={1} />, thick: 1.22 };
    if (cushionChoice === "mesh") return { mat: <SMat color="#4f6a86" roughness={0.9} />, thick: 0.85 };
    return { mat: <SMat color="#1c2027" roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} />, thick: 1 };
  })();

  const halo = variant === "halo";
  const forkR = nimbus ? 0.66 : halo ? 0.63 : 0.6;
  // ── headband ──
  const apex = 2.4;
  const curve = useMemo(() => bandCurve(apex), []);
  const bandSpec = (() => {
    if (aero) return { r: 0.07, z: 2.5, mat: bodyMat };
    if (nimbus) {
      if (bandChoice === "leather") return { r: 0.085, z: 1.6, mat: <SMat color={shade(hex, -0.45)} roughness={0.35} clearcoat={0.5} /> };
      if (bandChoice === "wire") return { r: 0.034, z: 1, mat: <SMat color="#b9c0cb" roughness={0.22} metalness={1} /> };
      return { r: 0.105, z: 1.75, mat: <SMat color={hex} roughness={0.95} /> };
    }
    return { r: 0.06, z: 1.8, mat: bodyMat };
  })();
  const padCurve = useMemo(
    () => new CatmullRomCurve3([new Vector3(-0.66, apex - 0.3, 0), new Vector3(-0.34, apex - 0.17, 0), new Vector3(0, apex - 0.145, 0), new Vector3(0.34, apex - 0.17, 0), new Vector3(0.66, apex - 0.3, 0)]),
    [],
  );

  // ── cable (halo) ──
  const path = useMemo(() => new CatmullRomCurve3([new Vector3(-1.34, 0.72, 0.02), new Vector3(-1.5, 0.35, 0.1), new Vector3(-1.3, 0.04, 0.45), new Vector3(-0.7, 0.03, 0.85), new Vector3(0.0, 0.03, 0.95)]), []);
  const coil = useMemo(() => {
    const frames = path.computeFrenetFrames(240, false);
    const pts: Vector3[] = [];
    for (let i = 0; i <= 240; i++) {
      const t = i / 240;
      const p = path.getPoint(t);
      const a = t * Math.PI * 2 * 22;
      pts.push(p.clone().addScaledVector(frames.normals[i], Math.cos(a) * 0.05).addScaledVector(frames.binormals[i], Math.sin(a) * 0.05));
    }
    return new CatmullRomCurve3(pts);
  }, [path]);

  return (
    <group>
      {/* band */}
      <mesh scale={[1, 1, bandSpec.z]} castShadow>
        <tubeGeometry args={[curve, 96, bandSpec.r, 14, false]} />
        {bandSpec.mat}
      </mesh>
      {/* head pad */}
      {!(nimbus && bandChoice === "wire") ? (
        <group>
          <mesh scale={[1, 1, aero ? 2.5 : 1.9]}>
            <tubeGeometry args={[padCurve, 48, 0.085, 14, false]} />
            {aero ? <SMat color="#1c2027" roughness={0.45} clearcoat={0.3} /> : nimbus ? <SMat color={shade(hex, -0.35)} roughness={0.95} /> : <SMat color="#1a1d23" roughness={0.6} />}
          </mesh>
          {[padCurve.getPoint(0), padCurve.getPoint(1)].map((p, i) => (
            <mesh key={i} position={p} scale={[1, 1, aero ? 2.5 : 1.9]}>
              <sphereGeometry args={[0.085, 18, 14]} />
              {aero ? <SMat color="#1c2027" roughness={0.45} clearcoat={0.3} /> : nimbus ? <SMat color={shade(hex, -0.35)} roughness={0.95} /> : <SMat color="#1a1d23" roughness={0.6} />}
            </mesh>
          ))}
        </group>
      ) : (
        <mesh scale={[1, 1, 2.6]}>
          <tubeGeometry args={[padCurve, 48, 0.07, 14, false]} />
          <SMat color="#2b2f37" roughness={0.9} />
        </mesh>
      )}
      {[1, -1].map((s) => (
        <group key={s}>
          {/* slider / hinge from the band end into the cup */}
          {aero || nimbus || halo ? (
            <>
              {/* fork that hugs the cup and ends in two pivot pins */}
              <mesh position={[s * 1.03, 0.98, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, nimbus ? 0.8 : 1]}>
                <torusGeometry args={[forkR, nimbus || halo ? 0.03 : 0.026, 12, 56, Math.PI]} />
                {metalMat}
              </mesh>
              {[1, -1].map((z) => (
                <mesh key={z} position={[s * 1.03, 0.98, z * (nimbus ? 0.5 : halo ? 0.57 : 0.6)]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.05, 0.05, 0.1, 16]} />
                  {metalMat}
                </mesh>
              ))}
              <mesh position={[s * 1.03, 0.98 + forkR, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.12, 20]} />
                {metalMat}
              </mesh>
            </>
          ) : (
            <mesh position={[s * 1.04, 1.5, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.34, 20]} />
              {metalMat}
            </mesh>
          )}
          {aero || nimbus || halo ? null : (
            <mesh position={[s * 1.04, 1.38, 0]}>
              <sphereGeometry args={[0.085, 20, 20]} />
              {metalMat}
            </mesh>
          )}
          <Cup side={s as 1 | -1} variant={variant} body={bodyMat} accent={accentMat} cushion={cushion} metal={metalMat} grille={grilleMat} />
        </group>
      ))}
      {variant === "halo" ? (
        <>
          <SGroup show={cable === "coiled"}>
            <mesh>
              <tubeGeometry args={[coil, 600, 0.016, 8, false]} />
              <meshStandardMaterial color="#14161b" roughness={0.7} />
            </mesh>
          </SGroup>
          <SGroup show={cable === "straight"}>
            <mesh>
              <tubeGeometry args={[path, 120, 0.03, 10, false]} />
              <meshStandardMaterial color="#14161b" roughness={0.7} />
            </mesh>
          </SGroup>
          <SGroup show={cable !== "none"}>
            <mesh position={[0.1, 0.03, 0.95]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 0.22, 20]} />
              {metalMat}
            </mesh>
          </SGroup>
        </>
      ) : null}
    </group>
  );
}

const variantIsHalo = (v: Variant) => v === "halo";
