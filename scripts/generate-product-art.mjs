/**
 * Generates original, stylised SVG product illustrations into public/images/products.
 * These are illustrations (not photographs and not 3D renders). Run with:
 *   node scripts/generate-product-art.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images", "products");
mkdirSync(outDir, { recursive: true });

const ACCENT = "#397BFF";
const CYAN = "#36D9E8";

const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbToHex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
};
const lum = (h) => {
  const [r, g, b] = hexToRgb(h).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Keep very dark colours readable against the dark stage. */
const visible = (h) => (lum(h) < 0.1 ? mix(h, "#6B7B96", 0.5) : h);
const lighter = (h, t = 0.25) => mix(h, "#FFFFFF", t);
const darker = (h, t = 0.35) => mix(h, "#000000", t);

const stage = (slug, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="${slug}">
<defs>
  <radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#1F2C40"/><stop offset="0.6" stop-color="#111722"/><stop offset="1" stop-color="#0C111B"/></radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${ACCENT}" stop-opacity="0.38"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient>
  <radialGradient id="floor" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity="0.65"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.9"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0.2"/></linearGradient>
</defs>
<rect width="800" height="800" fill="url(#bg)"/>
<circle cx="400" cy="380" r="300" fill="url(#glow)"/>
<circle cx="400" cy="400" r="318" fill="none" stroke="#263347" stroke-width="1.5" stroke-dasharray="2 10" opacity="0.8"/>
<ellipse cx="400" cy="640" rx="260" ry="26" fill="url(#floor)"/>
${body}
</svg>`;

const grad = (id, c, vertical = true) => {
  const base = visible(c);
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 1}"><stop offset="0" stop-color="${lighter(base, 0.22)}"/><stop offset="0.55" stop-color="${base}"/><stop offset="1" stop-color="${darker(base, 0.45)}"/></linearGradient>`;
};

const headphones = (c, variant) => {
  const base = visible(c);
  const open = variant === "open";
  return `<defs>${grad("hp", c)}${grad("hpd", darker(base, 0.2))}</defs>
<path d="M232 440 C232 190 568 190 568 440" fill="none" stroke="${darker(base, 0.5)}" stroke-width="34" stroke-linecap="round"/>
<path d="M232 440 C232 190 568 190 568 440" fill="none" stroke="url(#hp)" stroke-width="22" stroke-linecap="round"/>
<path d="M250 380 C262 250 538 250 550 380" fill="none" stroke="${lighter(base, 0.45)}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
<g>
<rect x="156" y="352" width="116" height="214" rx="56" fill="url(#hp)"/>
<rect x="528" y="352" width="116" height="214" rx="56" fill="url(#hp)"/>
<rect x="156" y="352" width="116" height="214" rx="56" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
<rect x="528" y="352" width="116" height="214" rx="56" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
<ellipse cx="270" cy="459" rx="30" ry="86" fill="#0A0E15"/>
<ellipse cx="530" cy="459" rx="30" ry="86" fill="#0A0E15"/>
${open ? [0, 1, 2, 3, 4].map((i) => `<line x1="${180}" y1="${392 + i * 34}" x2="${248}" y2="${392 + i * 34}" stroke="${darker(base, 0.5)}" stroke-width="5" stroke-linecap="round"/><line x1="${552}" y1="${392 + i * 34}" x2="${620}" y2="${392 + i * 34}" stroke="${darker(base, 0.5)}" stroke-width="5" stroke-linecap="round"/>`).join("") : `<circle cx="214" cy="459" r="22" fill="none" stroke="${CYAN}" stroke-width="3" opacity="0.9"/><circle cx="586" cy="459" r="22" fill="none" stroke="${CYAN}" stroke-width="3" opacity="0.9"/>`}
</g>`;
};

const watch = (c, band = false) => {
  const base = visible(c);
  const w = band ? 150 : 220;
  const x = 400 - w / 2;
  return `<defs>${grad("wt", c)}${grad("wtd", darker(base, 0.35))}</defs>
<rect x="${band ? 352 : 330}" y="110" width="${band ? 96 : 140}" height="230" rx="${band ? 40 : 46}" fill="url(#wtd)"/>
<rect x="${band ? 352 : 330}" y="460" width="${band ? 96 : 140}" height="230" rx="${band ? 40 : 46}" fill="url(#wtd)"/>
${[0, 1, 2, 3].map((i) => `<circle cx="400" cy="${520 + i * 34}" r="5" fill="#0A0E15" opacity="0.7"/>`).join("")}
<rect x="${x}" y="${band ? 270 : 290}" width="${w}" height="${band ? 260 : 220}" rx="${band ? 52 : 62}" fill="url(#wt)"/>
<rect x="${x}" y="${band ? 270 : 290}" width="${w}" height="${band ? 260 : 220}" rx="${band ? 52 : 62}" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
${band ? "" : `<rect x="${x + w - 2}" y="372" width="16" height="56" rx="8" fill="${darker(base, 0.2)}"/>`}
<rect x="${x + 14}" y="${band ? 284 : 304}" width="${w - 28}" height="${band ? 232 : 192}" rx="${band ? 40 : 50}" fill="#05070C"/>
<circle cx="400" cy="${band ? 400 : 400}" r="${band ? 46 : 62}" fill="none" stroke="#1B2635" stroke-width="9"/>
<path d="M ${400 - (band ? 46 : 62)} 400 A ${band ? 46 : 62} ${band ? 46 : 62} 0 0 1 400 ${400 - (band ? 46 : 62)}" fill="none" stroke="${CYAN}" stroke-width="9" stroke-linecap="round"/>
<path d="M 400 ${400 + (band ? 46 : 62)} A ${band ? 46 : 62} ${band ? 46 : 62} 0 0 0 ${400 + (band ? 46 : 62)} 400" fill="none" stroke="${ACCENT}" stroke-width="9" stroke-linecap="round"/>
<text x="400" y="${band ? 412 : 416}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${band ? 30 : 38}" fill="#F4F7FC">09:41</text>`;
};

const sneaker = (c) => {
  const base = visible(c);
  return `<defs>${grad("sn", c)}${grad("snd", darker(base, 0.3))}</defs>
<path d="M120 478 Q120 534 176 534 L650 534 Q716 534 738 480 L738 458 L120 458 Z" fill="#E8EEF7"/>
<path d="M120 478 Q120 534 176 534 L650 534 Q716 534 738 480 L738 496 Q716 550 650 550 L176 550 Q120 550 120 496 Z" fill="#AEB9CC"/>
<path d="M134 458 L134 336 Q134 304 168 298 L262 286 Q300 232 372 238 L412 270 Q470 292 540 322 Q640 352 700 420 Q736 440 738 458 Z" fill="url(#sn)"/>
<path d="M560 330 Q650 360 700 420 Q736 440 738 458 L560 458 Q570 390 560 330 Z" fill="url(#snd)" opacity="0.9"/>
<path d="M134 392 L134 336 Q134 304 168 298 L226 291 L226 458 L134 458 Z" fill="url(#snd)" opacity="0.8"/>
${[0, 1, 2, 3].map((i) => `<line x1="${318 + i * 38}" y1="${262 + i * 18}" x2="${360 + i * 38}" y2="${300 + i * 18}" stroke="#F4F7FC" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`).join("")}
<path d="M262 286 Q300 232 372 238 L412 270 L326 306 Q280 306 262 286 Z" fill="#0A0E15" opacity="0.85"/>
<path d="M140 458 L736 458" stroke="url(#rim)" stroke-width="3"/>
<path d="M176 520 L650 520" stroke="#8E9BAE" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.7"/>`;
};

const speakerMini = (c) => {
  const base = visible(c);
  return `<defs>${grad("sp", c)}</defs>
<rect x="270" y="190" width="260" height="430" rx="46" fill="url(#sp)"/>
<rect x="270" y="190" width="260" height="430" rx="46" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
${Array.from({ length: 9 }).map((_, r) => Array.from({ length: 6 }).map((__, k) => `<circle cx="${318 + k * 33}" cy="${226 + r * 12}" r="3" fill="${darker(base, 0.5)}"/>`).join("")).join("")}
<circle cx="400" cy="440" r="92" fill="#0A0E15"/>
<circle cx="400" cy="440" r="74" fill="${darker(base, 0.55)}"/>
<circle cx="400" cy="440" r="46" fill="#0A0E15"/>
<circle cx="400" cy="440" r="18" fill="${darker(base, 0.2)}"/>
<circle cx="400" cy="440" r="92" fill="none" stroke="${CYAN}" stroke-width="3" opacity="0.8"/>
<circle cx="400" cy="578" r="7" fill="${CYAN}"/>`;
};

const radio = (c) => {
  const base = visible(c);
  return `<defs>${grad("rd", c)}</defs>
<path d="M230 290 L230 240 Q230 200 270 200 L530 200 Q570 200 570 240 L570 290" fill="none" stroke="${darker(base, 0.3)}" stroke-width="22" stroke-linecap="round"/>
<rect x="130" y="270" width="540" height="330" rx="42" fill="url(#rd)"/>
<rect x="130" y="270" width="540" height="330" rx="42" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
<circle cx="252" cy="446" r="96" fill="#0A0E15"/><circle cx="252" cy="446" r="78" fill="${darker(base, 0.55)}"/><circle cx="252" cy="446" r="40" fill="#0A0E15"/><circle cx="252" cy="446" r="96" fill="none" stroke="${ACCENT}" stroke-width="3"/>
<circle cx="548" cy="446" r="96" fill="#0A0E15"/><circle cx="548" cy="446" r="78" fill="${darker(base, 0.55)}"/><circle cx="548" cy="446" r="40" fill="#0A0E15"/><circle cx="548" cy="446" r="96" fill="none" stroke="${ACCENT}" stroke-width="3"/>
<rect x="344" y="338" width="112" height="64" rx="12" fill="#05070C"/>
<path d="M360 372 h14 l8 -16 l12 30 l10 -22 h28" fill="none" stroke="${CYAN}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="372" cy="450" r="12" fill="${darker(base, 0.3)}" stroke="#8E9BAE" stroke-width="2"/><circle cx="428" cy="450" r="12" fill="${darker(base, 0.3)}" stroke="#8E9BAE" stroke-width="2"/>
<rect x="352" y="500" width="96" height="10" rx="5" fill="#0A0E15" opacity="0.6"/>`;
};

const deskmat = (c) => {
  const base = visible(c);
  const lines = [];
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    lines.push(`<line x1="${160 + t * 480 + (1 - t) * 0}" y1="${560}" x2="${240 + t * 320}" y2="${400}" stroke="${lighter(base, 0.3)}" stroke-width="1.2" opacity="0.35"/>`);
  }
  for (let j = 1; j < 5; j++) {
    const t = j / 5;
    const y = 560 - t * 160;
    const l = 160 + t * 80;
    const r = 640 - t * 80;
    lines.push(`<line x1="${l}" y1="${y}" x2="${r}" y2="${y}" stroke="${lighter(base, 0.3)}" stroke-width="1.2" opacity="0.35"/>`);
  }
  return `<defs>${grad("dm", c)}</defs>
<polygon points="130,580 670,580 610,390 190,390" fill="${darker(base, 0.5)}"/>
<polygon points="130,566 670,566 610,376 190,376" fill="url(#dm)"/>
<polygon points="130,566 670,566 610,376 190,376" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
<polygon points="146,556 654,556 600,388 200,388" fill="none" stroke="${lighter(base, 0.5)}" stroke-width="1.5" stroke-dasharray="6 8" opacity="0.6"/>
${lines.join("")}
<rect x="318" y="440" width="150" height="82" rx="40" fill="${darker(base, 0.4)}" opacity="0.8"/>
<rect x="468" y="440" width="26" height="82" rx="13" fill="${CYAN}" opacity="0.8"/>`;
};

const lamp = (c) => {
  const base = visible(c);
  return `<defs>${grad("lp", c)}<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B8" stop-opacity="0.55"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></linearGradient></defs>
<polygon points="458,262 590,262 700,610 360,610" fill="url(#beam)"/>
<ellipse cx="320" cy="616" rx="110" ry="22" fill="${darker(base, 0.45)}"/>
<ellipse cx="320" cy="606" rx="110" ry="22" fill="url(#lp)"/>
<path d="M320 600 L292 420 L470 300" fill="none" stroke="${darker(base, 0.4)}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M320 600 L292 420 L470 300" fill="none" stroke="url(#lp)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="292" cy="420" r="14" fill="${lighter(base, 0.3)}" stroke="${darker(base, 0.4)}" stroke-width="3"/>
<g transform="rotate(24 500 280)"><rect x="410" y="248" width="180" height="46" rx="23" fill="url(#lp)"/><rect x="418" y="284" width="164" height="10" rx="5" fill="#FFE9B8"/></g>`;
};

const dock = (c) => {
  const base = visible(c);
  return `<defs>${grad("dk", c)}${grad("dkh", lighter(base, 0.1), false)}</defs>
<path d="M190 500 C100 500 100 600 40 600" fill="none" stroke="#2A3445" stroke-width="12" stroke-linecap="round"/>
<rect x="190" y="360" width="420" height="160" rx="34" fill="${darker(base, 0.5)}"/>
<rect x="190" y="344" width="420" height="160" rx="34" fill="url(#dk)"/>
<rect x="190" y="344" width="420" height="160" rx="34" fill="none" stroke="url(#rim)" stroke-width="2.5"/>
<rect x="210" y="360" width="380" height="8" rx="4" fill="url(#dkh)" opacity="0.6"/>
${[0, 1, 2].map((i) => `<rect x="${222 + i * 56}" y="420" width="42" height="18" rx="4" fill="#0A0E15"/>`).join("")}
<rect x="394" y="420" width="48" height="18" rx="4" fill="#0A0E15"/>
<rect x="456" y="420" width="62" height="18" rx="4" fill="#0A0E15"/>
<rect x="532" y="420" width="42" height="18" rx="4" fill="#0A0E15"/>
<circle cx="574" cy="470" r="5" fill="${CYAN}"/>`;
};

// slug -> [drawing function, { colourId: hex }]. Colour ids/hexes mirror src/data/products.ts.
const art = {
  "aero-one-wireless": [(c) => headphones(c), { obsidian: "#161B24", glacier: "#C9D6E8", cobalt: "#397BFF" }],
  "nimbus-anc": [(c) => headphones(c), { slate: "#4B5563", sand: "#CDBA9A" }],
  "halo-studio": [(c) => headphones(c, "open"), { titanium: "#9AA3AF" }],
  "orbit-s2": [(c) => watch(c), { midnight: "#1B2230", silver: "#C3CAD4", ice: "#36D9E8" }],
  "vector-band": [(c) => watch(c, true), { carbon: "#232A36", volt: "#A5F07A" }],
  "stride-variant-s1": [(c) => sneaker(c), { beach: "#BE9C9D", midnight: "#136EA3", street: "#27292B" }],
  "apex-runner": [(c) => sneaker(c), { volt: "#C6F23A", onyx: "#12161D", arctic: "#E8EEF7" }],
  "monolith-mini": [(c) => speakerMini(c), { ash: "#7C8696", ink: "#1A1F29" }],
  "pulse-radio-r1": [(c) => radio(c), { graphite: "#3A3F47", sand: "#CDBA9A", ember: "#E2552F", ice: "#8FD3F0" }],
  "grid-deskmat": [(c) => deskmat(c), { charcoal: "#20262F", steel: "#3E5C8A" }],
  "lumen-desk-lamp": [(c) => lamp(c), { silver: "#C9D0DA", black: "#14181F" }],
  "dock-one": [(c) => dock(c), { space: "#59616E", silver: "#C9D0DA" }],
};

let count = 0;
for (const [slug, [fn, colours]] of Object.entries(art)) {
  const entries = Object.entries(colours);
  writeFileSync(join(outDir, `${slug}.svg`), stage(slug, fn(entries[0][1])));
  count++;
  for (const [id, hex] of entries) {
    writeFileSync(join(outDir, `${slug}-${id}.svg`), stage(slug, fn(hex)));
    count++;
  }
}
console.log(`Generated ${count} product illustrations in ${outDir}`);
