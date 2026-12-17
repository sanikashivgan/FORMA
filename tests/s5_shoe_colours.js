const { PNG } = require('pngjs');
const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const S = 'shoe-colours';
const px = (img, i) => [img.data[i], img.data[i + 1], img.data[i + 2]];
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const hue = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
const hueDiff = (a, b) => { const d = Math.abs(hue(a) - hue(b)) % 360; return d > 180 ? 360 - d : d; };
const chroma = c => { const s = c[0] + c[1] + c[2] || 1; return [c[0] / s, c[1] / s, c[2] / s]; };
const HEX = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// unlit albedo of each material's main fabric, measured from the GLB textures (see albedo.mjs)
const ALBEDO = { Beach: HEX('#BE9C9D'), Midnight: HEX('#136793'), Street: HEX('#2B2A29') };
const SWATCH = { Beach: HEX('#BE9C9D'), Midnight: HEX('#136EA3'), Street: HEX('#27292B') };
const NAMES = ['Beach', 'Midnight', 'Street'];

// Colour-independent analysis of three captures taken from the same camera.
function analyse(shots, label) {
  const W = shots.Beach.width, H = shots.Beach.height, TOP = 60, BOT = H - 90;
  const diffAt = (a, b, i) => dist(px(a, i), px(b, i));
  const dm = new Uint8Array(W * H); let changed = 0;
  for (let y = TOP; y < BOT; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (diffAt(shots.Beach, shots.Midnight, i) > 40 || diffAt(shots.Midnight, shots.Street, i) > 40 || diffAt(shots.Beach, shots.Street, i) > 40) { dm[y * W + x] = 1; changed++; } }
  // dilate by 4px
  const dil = new Uint8Array(W * H), R = 4;
  for (let y = TOP; y < BOT; y++) for (let x = 0; x < W; x++) if (dm[y * W + x]) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < H && xx >= 0 && xx < W) dil[yy * W + xx] = 1; }
  let outsideDiff = 0, outsideTotal = 0;
  for (let y = TOP; y < BOT; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (dil[k]) continue; outsideTotal++; const i = k * 4; if (diffAt(shots.Beach, shots.Midnight, i) > 20 || diffAt(shots.Midnight, shots.Street, i) > 20) outsideDiff++; }
  check(S, `${label}: material change moves ${changed} px (upper/stripes/tab), enough to be a real recolour`, changed > 8000, `changed=${changed}`);
  check(S, `${label}: CAMERA CONSISTENT: outside the changed region everything (sole edges, laces, background) is identical (${outsideDiff}/${outsideTotal} px differ, <0.3%)`, outsideDiff / outsideTotal < 0.003, `${outsideDiff}/${outsideTotal}`);
  return { dm, changed, W, H, TOP, BOT };
}

(async () => {
  const browser = await launch(); const { page } = await newPage(browser, S);
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(page);
  const btn = n => page.getByRole('button', { name: n, exact: true }); const canvas = page.locator('canvas');
  await btn('Pause auto-rotate').click(); await btn('Reset view').click(); await page.waitForTimeout(900);
  const group = page.getByRole('group', { name: 'Stride Variant S1 colour' });
  const capture = async (tag) => { const o = {}; for (const n of NAMES) { await group.locator(`label[title="${n}"]`).click(); await page.waitForTimeout(1300); o[n] = PNG.sync.read(await canvas.screenshot({ path: `shots/colour-${tag}-${n}.png` })); } return o; };

  // ---- pose A: default view
  const A = await capture('home');
  const a = analyse(A, 'default view');
  const { W, TOP, BOT } = a;
  // changed region is the upper: its centroid is above the white sole (sole measured on the Midnight render, whose upper is saturated blue)
  let sx = 0, sy = 0, sn = 0, cy = 0, cn = 0; const solePx = [];
  for (let y = TOP; y < BOT; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, c = px(A.Midnight, i); if (c[0] > 185 && c[1] > 185 && c[2] > 185 && Math.max(...c) - Math.min(...c) < 28) { sy += y; sn++; solePx.push(i); } if (a.dm[y * W + x]) { cy += y; cn++; } }
  check(S, 'default view: changed region is the UPPER (vertical centroid above the sole)', cn > 0 && sn > 1500 && cy / cn < sy / sn, `upper cy=${(cy / cn).toFixed(0)} sole cy=${(sy / sn).toFixed(0)} solePx=${sn}`);
  let soleDiff = 0; for (const i of solePx) if (dist(px(A.Midnight, i), px(A.Beach, i)) > 30 || dist(px(A.Midnight, i), px(A.Street, i)) > 30) soleDiff++;
  check(S, 'default view: sole pixels (measured on Midnight render) unchanged in Beach and Street (<2%)', soleDiff / solePx.length < 0.02, `${soleDiff}/${solePx.length}`);
  // rendered colour vs measured albedo (lighting-tolerant: same chromaticity, plausible brightness)
  const med = {}; for (const n of NAMES) { const v = []; for (let y = TOP; y < BOT; y++) for (let x = 0; x < W; x++) if (a.dm[y * W + x]) v.push(px(A[n], (y * W + x) * 4)); med[n] = [0, 1, 2].map(c => v.map(p => p[c]).sort((p, q) => p - q)[Math.floor(v.length / 2)]); }
  for (const n of NAMES) {
    const ratio = lum(med[n]) / Math.max(1, lum(ALBEDO[n])), hd = hueDiff(med[n], ALBEDO[n]), neutral = n === 'Street'; // near-black fabric has no meaningful hue
    check(S, `${n}: rendered upper ${hex(med[n])} matches the GLB albedo ${hex(ALBEDO[n])} (${neutral ? 'neutral, hue skipped' : `hue Δ=${hd.toFixed(1)}° <15°`}; brightness ×${ratio.toFixed(2)} within 0.5–1.8)`, (neutral || hd < 15) && ratio > 0.5 && ratio < 1.8, `hueΔ=${hd.toFixed(1)} ×${ratio.toFixed(2)}`);
    const sw = await group.locator(`label[title="${n}"] span span`).first().evaluate(e => getComputedStyle(e).backgroundColor); const m = sw.match(/\d+/g).map(Number);
    check(S, `${n}: UI swatch ${hex(m)} equals data hex ${hex(SWATCH[n])} and is within 45 of the measured albedo`, dist(m, SWATCH[n]) < 2 && dist(m, ALBEDO[n]) < 45, `swatch→albedo dist=${dist(m, ALBEDO[n]).toFixed(1)}`);
  }
  check(S, 'semantic: Midnight is blue-dominant, Beach is the lightest and pinkish (R≥G,B), Street is the darkest', med.Midnight[2] > med.Midnight[0] + 30 && lum(med.Beach) > lum(med.Midnight) && lum(med.Beach) > lum(med.Street) && med.Beach[0] >= med.Beach[1] && med.Beach[0] >= med.Beach[2] && lum(med.Street) < lum(med.Midnight), `${hex(med.Beach)} ${hex(med.Midnight)} ${hex(med.Street)}`);

  // ---- pose B: rotated view, colours changed WITHOUT touching the camera
  await btn('Reset view').click(); await page.waitForTimeout(500);
  await btn('Rotate right').click(); await btn('Rotate right').click(); await page.waitForTimeout(900);
  const Bp = await capture('rot'); analyse(Bp, 'rotated view');
  // ---- pose C: zoomed + tilted view
  await btn('Reset view').click(); await page.waitForTimeout(500);
  await btn('Zoom in').click(); await btn('Zoom in').click(); await page.keyboard.press('ArrowDown'); await group.locator('label[title="Beach"]').click(); await page.waitForTimeout(900);
  const Cp = await capture('zoom'); analyse(Cp, 'zoomed view');

  // ---- state / persistence
  await btn('Reset view').click(); await page.waitForTimeout(600); await group.locator('label[title="Beach"]').click(); await page.waitForTimeout(1300);
  const again = PNG.sync.read(await canvas.screenshot()); let rd = 0, rt = 0; for (let y = TOP; y < BOT; y += 2) for (let x = 0; x < W; x += 2) { rt++; if (dist(px(again, (y * W + x) * 4), px(A.Beach, (y * W + x) * 4)) > 30) rd++; }
  check(S, 'switching back to Beach reproduces the original Beach render (<1% px differ)', rd / rt < 0.01, `${rd}/${rt}`);
  await page.reload({ waitUntil: 'networkidle' }); await model3DReady(page);
  await btn('Pause auto-rotate').click(); await btn('Reset view').click(); await page.waitForTimeout(1000);
  const rl = PNG.sync.read(await canvas.screenshot()); let pd = 0, pt = 0; for (let y = TOP; y < BOT; y += 2) for (let x = 0; x < W; x += 2) { pt++; if (dist(px(rl, (y * W + x) * 4), px(A.Beach, (y * W + x) * 4)) > 30) pd++; }
  check(S, 'after reload the persisted colour (Beach) is applied to the 3D model itself (<1% px differ)', pd / pt < 0.01, `${pd}/${pt}`);
  finish('s5');
  await browser.close();
})().catch(e => { console.error('SUITE CRASH', e); process.exit(1); });
