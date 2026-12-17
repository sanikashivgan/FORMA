const { BASE, check, launch, newPage, model3DReady, finish, money } = require('./lib');
const { PNG } = require('pngjs'); const fs = require('fs');
const S = 'halo'; const SLUG = 'halo-studio'; const NAME = 'Halo Studio';
fs.mkdirSync('shots/h14', { recursive: true });
const shot = async (page, name) => { const buf = await page.locator('canvas').first().screenshot(); if (name) fs.writeFileSync(`shots/h14/${name}.png`, buf); return PNG.sync.read(buf); };
const px = (a, x, y) => { const i = (y * a.width + x) * 4; return [a.data[i], a.data[i + 1], a.data[i + 2]]; };
const d3 = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
const diff = (a, b, y0 = 60, y1 = a.height - 120) => { let n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < a.width; x++) if (d3(px(a, x, y), px(b, x, y)) > 40) n++; return n; };
// bounding box of "model" pixels: pixels that differ clearly from the stage background sampled at the left edge of the same row
const bbox = (a, yMaxF = 0.64) => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, n = 0; for (let y = 60; y < a.height * yMaxF; y++) { const bg = px(a, 6, y); for (let x = 14; x < a.width - 14; x++) if (y > 64 && y < a.height * yMaxF)  if (d3(px(a, x, y), bg) > 70 && d3(px(a, x - 4, y), bg) > 70 && d3(px(a, x + 4, y), bg) > 70 && d3(px(a, x, y - 4), bg) > 70 && d3(px(a, x, y + 4), bg) > 70) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { x0, x1, y0, y1, n }; };
const modelMean = (a) => { let r = 0, g = 0, b = 0, n = 0; for (let y = 66; y < a.height - 126; y += 2) { const bg = px(a, 6, y); for (let x = 14; x < a.width - 14; x += 2) { const p = px(a, x, y); if (d3(p, bg) > 70 && d3(px(a, x - 4, y), bg) > 70 && d3(px(a, x + 4, y), bg) > 70 && d3(px(a, x, y - 4), bg) > 70 && d3(px(a, x, y + 4), bg) > 70) { r += p[0]; g += p[1]; b += p[2]; n++; } } } return [r / n, g / n, b / n]; };
const meanRegion = (a, fx0, fx1, fy0, fy1) => { let r = 0, g = 0, b = 0, n = 0; for (let y = Math.floor(a.height * fy0); y < Math.floor(a.height * fy1); y++) for (let x = Math.floor(a.width * fx0); x < Math.floor(a.width * fx1); x++) { const p = px(a, x, y); if (p[0] + p[1] + p[2] < 90) continue; r += p[0]; g += p[1]; b += p[2]; n++; } return [r / n, g / n, b / n]; };

const bright = (a) => { let n = 0; for (let y = 66; y < a.height * 0.66; y += 2) { const bg = px(a, 6, y); for (let x = 14; x < a.width - 14; x += 2) { const p = px(a, x, y); if (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] > 190 && d3(p, bg) > 70) n++; } } return n; };
const lum = (m) => 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2];
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  const assets = []; page.on('response', r => assets.push({ url: r.url(), status: r.status() }));
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  const body0 = await page.locator('body').innerText();
  check(S, 'load: 3D canvas present, no illustration-only notice, no loading text left', (await page.locator('canvas').count()) === 1 && !/3D model isn.t available/.test(body0) && !/Preparing 3D viewer|Loading 3D model/.test(body0));
  check(S, 'load: viewer is an accessible group with keyboard instructions', (await page.getByRole('group', { name: /Interactive 3D viewer for Halo Studio.*arrow keys/ }).count()) === 1);
  check(S, 'load: credit line states original FORMA model (no third-party claim)', /3D model: Original FORMA model, built in code/.test(body0) && !/Textures resized/.test(await page.locator('main').innerText()));
  check(S, 'load: no GLB/texture requests and no failed requests', !assets.some(a => /\.(glb|gltf|ktx2)(\?|$)/.test(a.url)) && assets.filter(a => a.status >= 400).length === 0, JSON.stringify(assets.filter(a => a.status >= 400)));
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click(); await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.setViewportSize({ width: 1366, height: 901 }); await page.waitForTimeout(700); await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(1800);
  await page.addStyleTag({ content: 'header{visibility:hidden!important}' });

  // ---- panel (genuine options only)
  check(S, 'panel: Colour group has exactly one swatch (Titanium: the only real colour), Metal finish 3 choices, Cable 3 choices', (await page.getByRole('group', { name: 'Halo Studio colour' }).locator('label').count()) === 1 && (await page.getByRole('group', { name: /^Metal finish/ }).getByRole('radio').count()) === 3 && (await page.getByRole('group', { name: /^Cable/ }).getByRole('radio').count()) === 3);
  check(S, 'panel: only Metal finish and Cable are offered besides colour (no unsupported options)', (await page.locator('section[aria-labelledby="config-title"] fieldset').count()) === 3);
  check(S, 'panel: defaults Titanium + Brushed + Coiled, Reset disabled, live status present', (await page.getByText('Colour: Titanium').count()) === 1 && await page.getByRole('radio', { name: 'Brushed' }).isChecked() && await page.getByRole('radio', { name: 'Coiled' }).isChecked() && !(await page.getByRole('button', { name: 'Reset to default' }).isEnabled()) && /Configuration: Titanium, Metal finish Brushed, Cable Coiled/.test(await page.locator('[role=status]').allInnerTexts().then(a => a.join(' '))));
  check(S, 'availability: product is Out of stock, there is no Add to cart button', (await page.getByText('Out of stock').count()) >= 1 && (await page.getByRole('button', { name: /^Add to cart$/ }).count()) === 0);

  // ---- orientation + scale
  let base = await shot(page, '01_default'); let prev = base;
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(800); base = await shot(page, '01_default'); if (diff(prev, base) < 30) break; prev = base; }
  const bb = bbox(base); const W = base.width, H = base.height, cx = (bb.x0 + bb.x1) / 2;
  check(S, `orientation/scale: model centred (${Math.round(cx)} of ${W}), inside the stage with margins, spans 35-85% of width (${Math.round((bb.x1 - bb.x0) / W * 100)}%)`, Math.abs(cx - W / 2) < W * 0.08 && bb.x0 > W * 0.06 && bb.x1 < W * 0.94 && (bb.x1 - bb.x0) / W > 0.35 && (bb.x1 - bb.x0) / W < 0.85 && bb.y0 > 62, JSON.stringify(bb));
  check(S, 'orientation: headband is the topmost element, centred (top-most model rows lie in the middle third)', (() => { let xs = []; for (let x = 14; x < W - 14; x++) { for (let y = bb.y0; y < bb.y0 + 6; y++) { const bg = px(base, 6, y); if (d3(px(base, x, y), bg) > 70) { xs.push(x); break; } } } const m = xs.reduce((a, b) => a + b, 0) / xs.length; return xs.length > 20 && m > W * 0.33 && m < W * 0.67; })());

  // ---- metal finish
  const fin = async (label) => { await page.getByRole('group', { name: /^Metal finish/ }).getByText(label, { exact: true }).click(); await page.waitForTimeout(3500); };
  await fin('Polished'); const pol = await shot(page, '02_polished');
  await fin('Black oxide'); const oxi = await shot(page, '03_oxide');
  await fin('Brushed'); const bru = await shot(page, '04_brushed_again');
  const [lB, lP, lO] = [lum(modelMean(base)), lum(modelMean(pol)), lum(modelMean(oxi))];
  check(S, `finish Polished: clearly different from Brushed (a mirror finish reflects the dark stage, so it renders darker than satin Brushed but lighter than Black oxide: lum Brushed ${lB.toFixed(0)} > Polished ${lP.toFixed(0)} > Oxide ${lO.toFixed(0)})`, diff(base, pol) > 4000 && lB > lP + 5 && lP > lO + 5, `diff ${diff(base, pol)}`);
  check(S, `finish Black oxide: much darker than Brushed (lum ${lO.toFixed(0)} vs ${lB.toFixed(0)})`, diff(base, oxi) > 6000 && lO < lB - 15);
  check(S, 'finish back to Brushed reproduces the default render (<400 px differ)', diff(base, bru) < 400, `diff ${diff(base, bru)}`);

  // ---- cable
  const cab = async (label) => { await page.getByRole('group', { name: /^Cable/ }).getByText(label, { exact: true }).click(); await page.waitForTimeout(3500); };
  const lowLeft = (a, b) => diff(a, b, Math.floor(a.height * 0.55), a.height - 120);
  const topHalf = (a, b) => diff(a, b, 60, Math.floor(a.height * 0.5));
  await cab('Straight'); const str = await shot(page, '05_straight');
  await cab('No cable'); const none = await shot(page, '06_nocable');
  await cab('Coiled'); const coil = await shot(page, '07_coiled_again');
  check(S, 'cable Straight: cable region changes and differs from Coiled', lowLeft(base, str) > 600, `low ${lowLeft(base, str)}`);
  check(S, 'cable None: cable disappears (fewer dark-cable pixels low in the stage than with Coiled)', lowLeft(base, none) > 600 && lowLeft(str, none) > 400, `low ${lowLeft(base, none)} / ${lowLeft(str, none)}`);
  check(S, 'cable change is local: headband/cups (upper half) unchanged', topHalf(base, str) < 250 && topHalf(base, none) < 250, `str ${topHalf(base, str)} none ${topHalf(base, none)}`);
  check(S, 'cable back to Coiled reproduces the default render (<400 px differ)', diff(base, coil) < 400, `diff ${diff(base, coil)}`);

  // ---- rotate / zoom / keyboard / drag / wheel / reset view
  const fx = (a) => { const b = bbox(a); return b.x1 - b.x0; };
  await page.getByRole('button', { name: 'Rotate right' }).click(); await page.waitForTimeout(2500);
  check(S, 'rotate button turns the model (>4000 px change)', diff(base, await shot(page, '08_rotated')) > 4000);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(3000);
  check(S, 'reset view restores the starting framing (<1500 px)', diff(base, await shot(page, '09_reset_view')) < 1500);
  await page.getByRole('button', { name: 'Zoom in' }).click(); await page.waitForTimeout(2500); const zi = await shot(page, '10_zoom_in');
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Zoom out' }).click(); await page.waitForTimeout(2500); const zo = await shot(page, '11_zoom_out');
  check(S, `zoom: zoom-in grows the model (${bbox(base).n} -> ${bbox(zi).n} px), zoom-out shrinks it (${bbox(zo).n} px)`, bbox(zi).n > bbox(base).n * 1.1 && bbox(zo).n < bbox(base).n * 0.95);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('group', { name: /Interactive 3D viewer/ }).focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(2500);
  check(S, 'keyboard: arrow keys rotate the model', diff(base, await shot(page, '12_keys')) > 3000);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  const cb = await page.locator('canvas').first().boundingBox();
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 3); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(cb.x + cb.width / 2 + i * 25, cb.y + cb.height / 3, { steps: 2 }); await page.mouse.up(); await page.waitForTimeout(2500);
  const drg = await shot(page, '13_drag'); check(S, 'mouse drag orbits; outer open-back grille becomes visible from the side', diff(base, drg) > 4000);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await page.mouse.wheel(0, -1800); await page.waitForTimeout(3000);
  const wh = await shot(page, '14_wheel'); check(S, `mouse wheel zooms in (${bbox(base).n} -> ${bbox(wh).n})`, bbox(wh).n > bbox(base).n * 1.05);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);

  // ---- reset + persistence
  await fin('Polished'); await cab('No cable');
  check(S, 'reset: enabled after changes', await page.getByRole('button', { name: 'Reset to default' }).isEnabled());
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(3500);
  check(S, 'reset: model returns to default (<400 px) and controls to Brushed + Coiled', diff(base, await shot(page, '15_after_reset')) < 400 && await page.getByRole('radio', { name: 'Brushed' }).isChecked() && await page.getByRole('radio', { name: 'Coiled' }).isChecked());
  await fin('Black oxide'); await cab('Straight');
  await page.reload({ waitUntil: 'networkidle' }); await model3DReady(page);
  check(S, 'persistence: Black oxide + Straight restored after reload', await page.getByRole('radio', { name: 'Black oxide' }).isChecked() && await page.getByRole('radio', { name: 'Straight' }).isChecked());
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click().catch(() => {}); await page.waitForTimeout(800);
  const rel = await shot(page, '16_reloaded'); check(S, 'persistence: reloaded 3D model is the dark oxide finish', lum(modelMean(rel)) < lB - 15, `lum ${lum(modelMean(rel)).toFixed(0)} vs ${lB.toFixed(0)}`);
  await page.getByRole('button', { name: 'Reset to default' }).click();

  // ---- wishlist, sold-out handling in card + quick view
  await page.getByRole('button', { name: 'Add to wishlist: Halo Studio' }).click(); await page.waitForTimeout(300);
  check(S, 'wishlist: product page heart toggles to Saved and persists', (await page.getByRole('button', { name: /^Saved: remove Halo Studio from wishlist/ }).count()) === 1 && /p-005/.test(await page.evaluate(() => localStorage.getItem('forma-wishlist-v1') || '')));
  await page.addStyleTag({ content: 'header{visibility:visible!important}' }); await page.getByRole('button', { name: /^Wishlist, / }).click(); await page.waitForTimeout(500);
  check(S, 'wishlist panel lists Halo Studio', (await page.getByRole('dialog').innerText()).includes(NAME));
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  await fin('Polished'); await cab('None'.replace('None', 'No cable'));
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const card = page.locator('main article').filter({ hasText: NAME });
  check(S, 'shop card: SOLD OUT badge, Add to cart disabled, wishlist + quick view available', /SOLD OUT/i.test(await card.innerText()) && await card.getByRole('button', { name: 'Add Halo Studio to cart' }).isDisabled() && (await card.getByRole('button', { name: /Quick view Halo Studio/ }).count()) === 1);
  await card.getByRole('button', { name: /Quick view/ }).click(); await page.waitForTimeout(500);
  const dlg = page.getByRole('dialog'); const dt = await dlg.innerText();
  check(S, 'quick view: shows "Metal finish: Polished · Cable: No cable", out-of-stock message, 3D configurator link, no Add to cart', /Metal finish: Polished/.test(dt) && /Cable: No cable/.test(dt) && /currently out of stock/.test(dt) && (await dlg.getByRole('link', { name: /Open 3D configurator/ }).count()) === 1 && (await dlg.getByRole('button', { name: /^Add to cart$/ }).count()) === 0);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  const cartItems = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('forma-cart-v1')).state.items.length; } catch { return 0; } });
  check(S, 'cart: nothing can be added to the cart for the sold-out product (cart stays empty)', cartItems === 0);
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  check(S, 'checkout: with an empty cart it shows no Halo Studio line (sold-out item cannot reach checkout)', !(await page.locator('main').innerText()).includes('Halo Studio'));
  await ctx.close();

  // ---- mobile
  for (const [w, h] of [[390, 844], [360, 640]]) {
    const c2 = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const p = await c2.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(p); await p.waitForTimeout(1500);
    const pin = p.getByTestId('viewer-pin'); const r = () => pin.evaluate(e => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, vh: innerHeight }; });
    const a = PNG.sync.read(await p.locator('canvas').first().screenshot({ path: `shots/h14/mobile_${w}.png` })); const mb = bbox(a, 0.66);
    check(S, `mobile ${w}x${h}: model inside the stage (${mb.x0}-${mb.x1} of ${a.width}) and no horizontal overflow`, mb.x0 > 8 && mb.x1 < a.width - 56 && mb.n > 3000 && (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, JSON.stringify(mb));
    await p.evaluate(() => document.querySelector('#config-title').scrollIntoView({ block: 'start' })); await p.waitForTimeout(800);
    const r1 = await r(); const hb = await p.getByRole('heading', { name: 'Customise' }).boundingBox();
    check(S, `mobile ${w}x${h}: viewer pinned and visible while configuring; heading below it`, r1.top >= 0 && r1.bottom <= r1.vh && hb.y >= r1.bottom - 1, JSON.stringify({ r1, hy: hb.y }));
    const before = PNG.sync.read(await p.locator('canvas').first().screenshot());
    await p.getByRole('radio', { name: 'Black oxide' }).check({ force: true }); await p.waitForTimeout(3500);
    const after = PNG.sync.read(await p.locator('canvas').first().screenshot({ path: `shots/h14/mobile_${w}_oxide.png` }));
    check(S, `mobile ${w}x${h}: choosing Black oxide updates the visible model`, diff(before, after, 20, before.height - 20) > 500);
    check(S, `mobile ${w}x${h}: no console/page errors`, errs.length === 0, errs.join('|'));
    await c2.close();
  }

  // ---- fallback
  { const B = await newPage(browser, S + '-nogl'); await B.ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) return null; return o.call(this, t, ...a); }; });
    await B.page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await B.page.waitForTimeout(800);
    check(S, 'fallback: no WebGL -> no canvas, illustration + notice, configurator still usable', (await B.page.locator('canvas').count()) === 0 && (await B.page.getByText(/WebGL isn’t available/).count()) === 1 && (await B.page.getByRole('radio', { name: 'No cable' }).count()) === 1);
    await B.ctx.close(); }
  await browser.close(); finish('s14_halo');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
