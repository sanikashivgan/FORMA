import { ImageResponse } from "next/og";

export const alt = "FORMA — Beyond Products. Experience Design.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(135deg,#080B12 0%,#0E1626 60%,#12264A 100%)", color: "#F2F5FA" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 26 26"><rect x="1.5" y="1.5" width="23" height="23" rx="7" fill="none" stroke="#397BFF" strokeWidth="2" /><path d="M8 18V8h10M8 13h7" fill="none" stroke="#36D9E8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: 18 }}>FORMA</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 52, fontWeight: 600, color: "#36D9E8" }}>Beyond Products. Experience Design.</div>
        <div style={{ marginTop: 28, fontSize: 30, color: "#9AA6BA" }}>A frontend-only demo store with interactive 3D products. Fictional products, no real payments.</div>
      </div>
    ),
    { ...size },
  );
}
