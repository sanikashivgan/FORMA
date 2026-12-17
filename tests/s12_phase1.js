const { PNG } = require('pngjs');
const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const S = 'phase1';
const meanOf = (img, box) => { let r = 0, g = 0, b = 0, n = 0; for (let y = box.y0; y < box.y1; y++) for (let x = box.x0; x < box.x1; x++) { const i = (y * img.width + x) * 4; const R = img.data[i], G = img.data[i + 1], B = img.data[i + 2]; if (R + G + B < 60) continue; r += R; g += G; b += B; n++; } return [r / n, g / n, b / n]; };
const medRB = (img, box) => { const v = []; for (let y = box.y0; y < box.y1; y++) for (let x = 0; x < img.width; x++) { if (x < box.x0 || x >= box.x1) continue; const i = (y * img.width + x) * 4; const R = img.data[i], G = img.data[i + 1], B = img.data[i + 2]; if (R + G + B < 90) continue; if (B > R + 60 && G > R + 60) continue; v.push(R - B); } v.sort((a, b) => a - b); return v[v.length >> 1]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const changed = (a, b, y0, y1) => { let n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 40) n++; } return n; };

(async () => {
  const browser = await launch();
  // ---------- Defect 1: Pulse Radio 3D colour ----------
  {
    const { page } = await newPage(browser, S);
    await page.goto(BASE + '/product/pulse-radio-r1', { waitUntil: 'networkidle' }); await model3DReady(page);
    const canvas = page.locator('canvas').first();
    await page.getByRole('button', { name: 'Pause auto-rotate' }).click(); await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
    const group = page.getByRole('group', { name: 'Pulse Radio R1 colour' });
    check(S, 'D1 radio page no longer says colour cannot be changed in 3D', !(await page.locator('body').innerText()).includes("colour can’t be changed in 3D"));
    check(S, 'D1 radio page states colour recolours the 3D model', (await page.locator('body').innerText()).includes('Colour recolours the 3D model live.'));
    const shots = {}; const names = ['Graphite', 'Sand', 'Ember', 'Ice'];
    for (const n of names) { await group.locator(`label[title="${n}"]`).click(); await page.waitForTimeout(2500); shots[n] = PNG.sync.read(await canvas.screenshot({ path: `shots/p1/t-radio-${n}.png` })); }
    const W = shots.Graphite.width, H = shots.Graphite.height;
    const box = { x0: Math.round(W * 0.3), x1: Math.round(W * 0.7), y0: Math.round(H * 0.2), y1: Math.round(H * 0.6) };
    const means = Object.fromEntries(names.map(n => [n, meanOf(shots[n], box)]));
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) check(S, `D1 ${names[i]} vs ${names[j]}: model pixels differ visibly (mean-RGB distance ${dist(means[names[i]], means[names[j]]).toFixed(1)} > 18)`, dist(means[names[i]], means[names[j]]) > 18);
    const hueOf = ([r, g, b]) => ({ r, g, b });
    const mrb = Object.fromEntries(names.map(n => [n, medRB(shots[n], box)]));
    check(S, 'D1 Ember is red-dominant (median R-B ' + mrb.Ember + ' vs Graphite ' + mrb.Graphite + ')', mrb.Ember > 25 && mrb.Ember > mrb.Graphite + 25);
    check(S, 'D1 Ice is blue-dominant (median R-B ' + mrb.Ice + ')', mrb.Ice < mrb.Graphite - 10 && mrb.Ice < 0);
    check(S, 'D1 Sand is warmer than Ice and Graphite (median R-B ' + mrb.Sand + ')', mrb.Sand > mrb.Ice + 15 && mrb.Sand > mrb.Graphite);
    // camera consistency: background margins (left/right/top strips, outside the model) are identical between colours
    const margin = (a, b) => { let n = 0, t = 0; const m = Math.round(W * 0.12); for (let y = 0; y < Math.round(H * 0.8); y++) for (let x = 0; x < W; x++) { if (x >= m && x < W - m && y >= 0) { if (y > 0 && y < Math.round(H * 0.15) || false) {} else continue; } const i = (y * W + x) * 4; t++; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 40) n++; } return [n, t]; };
    const [mn, mt] = margin(shots.Graphite, shots.Ember);
    check(S, `D1 camera consistent: background margins identical across colours (${mn}/${mt} px differ)`, mn / mt < 0.01);
    const ch = changed(shots.Graphite, shots.Ember, 0, H); check(S, 'D1 model area changes substantially (' + ch + ' px)', ch > 3000);
    // back to Graphite restores the original look
    await group.locator('label[title="Graphite"]').click(); await page.waitForTimeout(3000);
    const back = PNG.sync.read(await canvas.screenshot());
    check(S, `D1 returning to Graphite restores original appearance (${changed(shots.Graphite, back, 0, H)} px differ)`, changed(shots.Graphite, back, 0, H) < 600);
    // cart keeps the colour
    await group.locator('label[title="Ember"]').click(); await page.getByRole('button', { name: /Add to cart/ }).first().click();
    await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
    check(S, 'D1 cart line shows Ember colour', (await page.locator('main').innerText()).includes('Ember'));
    // shoe (variants path) still works & unaffected, other GLB-free products unaffected
    await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(page);
    check(S, 'D1 shoe still says colour updates 3D live', (await page.locator('body').innerText()).includes('Colour updates the 3D model live.'));
    await page.close();
  }
  // ---------- Defect 3: camera stable after pausing auto-rotate ----------
  {
    const { page } = await newPage(browser, S);
    await page.addInitScript(() => { window.__draws = []; for (const C of [WebGL2RenderingContext, WebGLRenderingContext]) { const o = C.prototype.drawElements; C.prototype.drawElements = function (...a) { window.__draws.push(performance.now()); return o.apply(this, a); }; } });
    await page.goto(BASE + '/product/aero-one-wireless', { waitUntil: 'networkidle' }); await model3DReady(page); await page.waitForTimeout(3000);
    const canvas = page.locator('canvas').first();
    await page.evaluate(() => (window.__draws.length = 0));
    await page.getByRole('button', { name: /Pause auto-rotate/ }).click();
    // wait until rendering goes idle (no draw for 3 s), max 60 s
    let idle = false; const t0 = Date.now();
    while (Date.now() - t0 < 60000) { await page.waitForTimeout(1500); const gap = await page.evaluate(() => performance.now() - (window.__draws[window.__draws.length - 1] || 0)); if (gap > 3000) { idle = true; break; } }
    const nDraw = await page.evaluate(() => window.__draws.length);
    check(S, `D3 render loop settles to idle after pausing (${nDraw} draw calls, idle=${idle})`, idle);
    check(S, 'D3 damping tail was rendered (≥ 90 extra frames kept alive after pause)', nDraw >= 90, 'draws=' + nDraw);
    const before = PNG.sync.read(await canvas.screenshot());
    await page.setViewportSize({ width: 1300, height: 801 }); await page.waitForTimeout(1500); await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(2500);
    const after = PNG.sync.read(await canvas.screenshot());
    const n = changed(before, after, 60, before.height - 120);
    check(S, `D3 a forced redraw after pause moves nothing visible (${n} px differ, must be < 400)`, n < 400, 'n=' + n);
    await page.close();
  }
  // ---------- Defect 2: mobile viewer stays visible while configuring ----------
  for (const [w, h] of [[360, 640], [390, 844], [430, 932], [768, 1024]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto(BASE + '/product/aero-one-wireless', { waitUntil: 'networkidle' }); await model3DReady(page);
    const pin = page.getByTestId('viewer-pin');
    const rect = () => pin.evaluate(e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, vh: innerHeight, canvasH: e.querySelector('canvas').getBoundingClientRect().height }; });
    const r0 = await rect();
    check(S, `D2 ${w}x${h}: viewer in view at page top (top ${Math.round(r0.top)}, canvas ${Math.round(r0.canvasH)}px)`, r0.top >= 0 && r0.bottom <= r0.vh);
    await page.locator('#config-title').scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelector('#config-title').scrollIntoView({ block: 'center' })); await page.waitForTimeout(800);
    const r1 = await rect();
    check(S, `D2 ${w}x${h}: viewer still fully visible while configurator is centred (${Math.round(r1.top)}–${Math.round(r1.bottom)} of ${r1.vh})`, r1.top >= 0 && r1.bottom <= r1.vh && r1.bottom - r1.top > 200);
    // keyboard focus on the last option must not end up hidden behind the pinned viewer
    await page.getByRole('radio', { name: 'Breathable mesh' }).focus(); await page.waitForTimeout(900);
    const r1b = await rect(); const fb = await page.getByRole('radio', { name: 'Breathable mesh' }).locator('xpath=ancestor::label[1]').boundingBox();
    check(S, `D2 ${w}x${h}: focused option is not obscured by the pinned viewer (option top ${Math.round(fb.y)} >= viewer bottom ${Math.round(r1b.bottom)})`, fb.y >= r1b.bottom - 1);
    await page.evaluate(() => document.querySelector('#config-title').scrollIntoView({ block: 'start' })); await page.waitForTimeout(900);
    const cfgBox = await page.locator('#config-title').boundingBox(); const r1c = await rect();
    check(S, `D2 ${w}x${h}: anchor-scrolled configurator heading lands below the pinned viewer (${Math.round(cfgBox.y)} >= ${Math.round(r1c.bottom)})`, cfgBox.y >= r1c.bottom - 1);
    
    // choosing an option while pinned changes the model with the viewer visible
    const before = PNG.sync.read(await page.locator('canvas').first().screenshot());
    await page.getByRole('radio', { name: 'Breathable mesh' }).check({ force: true }); await page.waitForTimeout(3500);
    const after = PNG.sync.read(await page.locator('canvas').first().screenshot());
    const r2 = await rect();
    check(S, `D2 ${w}x${h}: selecting an option updates the visible model (${changed(before, after, 0, before.height)} px) and viewer stays pinned`, changed(before, after, 0, before.height) > 500 && r2.top >= 0 && r2.bottom <= r2.vh);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(S, `D2 ${w}x${h}: no horizontal overflow`, overflow <= 0, 'over=' + overflow);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(500);
    const r3 = await rect(); check(S, `D2 ${w}x${h}: pin releases at the end of the details (viewer not stuck over footer)`, r3.top < r3.vh);
    await ctx.close();
  }
  // desktop unchanged: sticky-column behaviour still present
  { const { page } = await newPage(browser, S); await page.goto(BASE + '/product/aero-one-wireless', { waitUntil: 'networkidle' }); await model3DReady(page);
    const pos = await page.getByTestId('viewer-pin').evaluate(e => getComputedStyle(e).position + '|' + getComputedStyle(e).top);
    check(S, 'D2 desktop: viewer column keeps lg sticky top-24 (' + pos + ')', pos === 'sticky|96px'); }
  await browser.close(); finish('s12_phase1');
})();
