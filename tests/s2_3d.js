const crypto = require('crypto');
const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const S = '3d';
const { PNG } = require('pngjs');
const H = b => crypto.createHash('md5').update(b).digest('hex').slice(0, 10);
const frac = (a, b) => { const A = PNG.sync.read(a), B = PNG.sync.read(b); if (A.width !== B.width || A.height !== B.height) return 1; let n = 0; for (let i = 4 * 60 * A.width; i < A.data.length; i += 4) if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) > 36) n++; return n / (A.width * A.height); };
const SAME = 0.003, CHANGED = 0.01;
(async () => {
  const browser = await launch();
  const { page } = await newPage(browser, S);
  const viewer = () => page.locator('[aria-roledescription="3D product viewer"]');
  const shot = async () => page.locator('canvas').screenshot();
  const same = (a, b) => frac(a, b) < SAME; const changed = (a, b) => frac(a, b) > CHANGED;
  const btn = n => page.getByRole('button', { name: n, exact: true });
  const settle = ms => page.waitForTimeout(ms);

  // ---------- Product without a released 3D model: honest illustration
  await page.goto(BASE + '/product/apex-runner', { waitUntil: 'networkidle' });
  check(S, 'no-3D product (Apex Runner, model not yet released): no WebGL canvas (model not yet reviewed/released)', (await page.locator('canvas').count()) === 0);
  check(S, 'no-3D product (Apex Runner, model not yet released): honest notice "Illustration. A 3D model isn’t available"', (await page.getByText(/Illustration\. A 3D model isn’t available/).count()) === 1);
  check(S, 'no-3D product (Apex Runner, model not yet released): no 3D toolbar shown', (await page.getByRole('toolbar').count()) === 0);
  const src0 = await page.locator('main img[alt*="Apex"]').first().getAttribute('src');
  await page.getByRole('group', { name: 'Apex Runner colour' }).locator('label[title="Onyx"]').click(); await settle(300);
  const src1 = await page.locator('main img[alt*="Apex"]').first().getAttribute('src');
  check(S, 'no-3D product (Apex Runner, model not yet released): colour swatch swaps the illustration', src0 !== src1 && /onyx/.test(decodeURIComponent(src1)), `${src0} -> ${src1}`);
  check(S, 'no-3D product (Apex Runner, model not yet released): colour note says it changes illustration only', (await page.getByText(/Colour changes the illustration/).count()) === 1);

  // ---------- Radio (BoomBox, CC0)
  await page.goto(BASE + '/product/pulse-radio-r1', { waitUntil: 'networkidle' });
  await model3DReady(page);
  check(S, 'radio: real GLB renders in canvas, toolbar present', (await page.locator('canvas').count()) === 1 && (await page.getByRole('toolbar').count()) === 1);
  check(S, 'radio: CC0 credit line visible under viewer', /BoomBox.*CC0 1\.0/.test(await page.locator('main').innerText()));
  check(S, 'radio: colour note says colour recolours the 3D model (recolour implemented; no stale single-material note)', (await page.getByText('Colour recolours the 3D model live.').count()) === 1 && (await page.getByText(/one built-in material/).count()) === 0);
  await page.screenshot({ path: 'shots/radio-page.png' });

  // ---------- Sneaker (Shopify, CC BY 4.0, variants)
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' });
  await model3DReady(page);
  check(S, 'sneaker: canvas + toolbar + keyboard-focusable viewer group', (await page.locator('canvas').count()) === 1 && (await viewer().getAttribute('tabindex')) === '0');
  check(S, 'sneaker: CC BY 4.0 + Shopify credit visible under viewer', /© 2021 Shopify.*CC BY 4\.0/.test(await page.locator('main').innerText()));
  check(S, 'sneaker: canvas touch-action allows vertical page scroll (pan-y)', (await page.locator('canvas').evaluate(c => getComputedStyle(c).touchAction)) === 'pan-y');
  await settle(1500);
  check(S, 'sneaker: touch-action still pan-y after settling', (await page.locator('canvas').evaluate(c => getComputedStyle(c).touchAction)) === 'pan-y');
  // auto-rotate runs by default and stops when paused
  const a1 = await shot(); await settle(1500); const a2 = await shot();
  check(S, 'sneaker: auto-rotates by default (render changes with no input)', changed(a1, a2), frac(a1, a2).toFixed(4));
  await btn('Pause auto-rotate').click(); await settle(500); const p1 = await shot(); await settle(1200); const p2 = await shot();
  check(S, 'sneaker: pause stops rotation (canvas stable)', same(p1, p2), frac(p1, p2).toFixed(4));
  await btn('Reset view').click(); await settle(700); const home = await shot();

  // rotate: buttons, keyboard, drag
  await btn('Rotate left').click(); await settle(600); const r1 = await shot();
  check(S, 'sneaker: "Rotate left" button changes view', changed(r1, home), frac(r1, home).toFixed(4));
  await btn('Reset view').click(); await settle(500);
  await viewer().focus(); await page.keyboard.press('ArrowRight'); await settle(600); const k1 = await shot();
  check(S, 'sneaker: ArrowRight key rotates view', changed(k1, home), frac(k1, home).toFixed(4));
  await page.keyboard.press('0'); await settle(600);
  { const r = await shot(); check(S, 'sneaker: "0" key resets view to initial render', same(r, home), frac(r, home).toFixed(4)); }
  const bb = await page.locator('canvas').boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.mouse.move(bb.x + bb.width / 2 + 180, bb.y + bb.height / 2 + 40, { steps: 12 }); await page.mouse.up(); await settle(900);
  const d1 = await shot(); check(S, 'sneaker: mouse drag orbits model', changed(d1, home), frac(d1, home).toFixed(4));
  await settle(700); check(S, 'sneaker: drag hides the "Drag to rotate" hint', (await page.getByText('Drag to rotate · pinch or scroll to zoom').evaluate(e => getComputedStyle(e).opacity)) === '0');
  await btn('Reset view').click(); await settle(700);
  { const r = await shot(); check(S, 'sneaker: Reset view restores the initial render', same(r, home), frac(r, home).toFixed(4)); }

  // zoom: buttons + wheel + hard limits
  await btn('Zoom in').click(); await settle(500); const z1 = await shot(); check(S, 'sneaker: Zoom in changes view', changed(z1, home), frac(z1, home).toFixed(4));
  await btn('Reset view').click(); await settle(500);
  await btn('Zoom out').click(); await settle(500); { const r = await shot(); check(S, 'sneaker: Zoom out changes view', changed(r, home), frac(r, home).toFixed(4)); }
  await btn('Reset view').click(); await settle(500);
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.wheel(0, -500); await settle(800);
  { const r = await shot(); check(S, 'sneaker: mouse wheel zooms the model', changed(r, home), frac(r, home).toFixed(4)); }
  await btn('Reset view').click(); await settle(500);
  for (let i = 0; i < 25; i++) await btn('Zoom in').click(); await settle(600); const inA = await shot();
  for (let i = 0; i < 10; i++) await btn('Zoom in').click(); await settle(600); const inB = await shot();
  check(S, 'sneaker: zoom-in is clamped (10 more clicks change nothing)', same(inA, inB), frac(inA, inB).toFixed(4));
  await page.screenshot({ path: 'shots/sneaker-max-zoom.png' });
  await btn('Reset view').click(); await settle(500);
  for (let i = 0; i < 25; i++) await btn('Zoom out').click(); await settle(600); const outA = await shot();
  for (let i = 0; i < 10; i++) await btn('Zoom out').click(); await settle(600); const outB = await shot();
  check(S, 'sneaker: zoom-out is clamped (10 more clicks change nothing)', same(outA, outB), frac(outA, outB).toFixed(4));
  await page.screenshot({ path: 'shots/sneaker-min-zoom.png' });
  // vertical limits
  await btn('Reset view').click(); await settle(500);
  await viewer().focus();
  for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowUp'); await settle(600); const upA = await shot();
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowUp'); await settle(600); const upB = await shot();
  check(S, 'sneaker: top orbit angle is clamped', same(upA, upB), frac(upA, upB).toFixed(4));
  await page.screenshot({ path: 'shots/sneaker-top-limit.png' });
  for (let i = 0; i < 80; i++) await page.keyboard.press('ArrowDown'); await settle(600); const dnA = await shot();
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowDown'); await settle(600); const dnB = await shot();
  check(S, 'sneaker: camera cannot go below the floor (bottom angle clamped)', same(dnA, dnB), frac(dnA, dnB).toFixed(4));
  await page.screenshot({ path: 'shots/sneaker-bottom-limit.png' });
  await btn('Reset view').click(); await settle(500);

  // colour customisation (live, without extra interaction)
  const col = {};
  for (const n of ['Beach', 'Midnight', 'Street']) {
    await page.locator(`label[title="${n}"]`).first().click(); await settle(1200);
    col[n] = await shot(); require('fs').writeFileSync(`shots/variant-${n}.png`, col[n]);
    check(S, `sneaker: choosing ${n} marks swatch selected and label updates`, (await page.getByText(`Colour: ${n}`).count()) === 1 && (await page.getByRole('group', { name: 'Stride Variant S1 colour' }).getByRole('radio', { name: n }).isChecked()));
  }
  check(S, 'sneaker: three colourways render three different models (no extra redraw needed)', changed(col.Beach, col.Midnight) && changed(col.Midnight, col.Street) && changed(col.Beach, col.Street), [frac(col.Beach, col.Midnight), frac(col.Midnight, col.Street), frac(col.Beach, col.Street)].map(x => x.toFixed(3)).join('/'));
  check(S, 'sneaker: no "couldn’t be applied" error; live-update note shown', (await page.getByText('couldn’t be applied').count()) === 0 && (await page.getByText('Colour updates the 3D model live.').count()) === 1);
  await page.reload({ waitUntil: 'networkidle' }); await model3DReady(page);
  check(S, 'sneaker: selected colour (Street) persists after reload', (await page.getByText('Colour: Street').count()) === 1);
  await page.screenshot({ path: 'shots/sneaker-after-reload.png' });

  // ---------- Reduced motion
  const rm = await newPage(browser, S + '-reduced', { reducedMotion: 'reduce' });
  await rm.page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(rm.page);
  const v2 = rm.page.locator('[aria-roledescription="3D product viewer"]');
  const c2 = rm.page.locator('canvas'); const q1 = await c2.screenshot(); await rm.page.waitForTimeout(1500); const q2 = await c2.screenshot();
  check(S, 'reduced-motion: no auto-rotation (canvas stable)', same(q1, q2), frac(q1, q2).toFixed(4));
  check(S, 'reduced-motion: no auto-rotate toggle shown, manual controls still work', (await rm.page.getByRole('button', { name: /auto-rotate/i }).count()) === 0 && (await rm.page.getByRole('button', { name: 'Zoom in' }).count()) === 1);
  await rm.page.getByRole('button', { name: 'Zoom in' }).click(); await rm.page.waitForTimeout(500);
  check(S, 'reduced-motion: manual zoom still works', changed(await c2.screenshot(), q2));

  // ---------- Lazy loading of model files
  const lz = await newPage(browser, S + '-lazy'); const reqs = [];
  lz.page.on('request', r => { if (/\.glb/.test(r.url())) reqs.push(new URL(r.url()).pathname); });
  await lz.page.goto(BASE + '/shop', { waitUntil: 'networkidle' }); await lz.page.waitForTimeout(800);
  check(S, 'lazy: /shop downloads no .glb', reqs.length === 0, reqs.join());
  await lz.page.goto(BASE + '/product/aero-one-wireless', { waitUntil: 'networkidle' });
  check(S, 'lazy: procedural-model product page (Aero One) downloads no .glb', reqs.length === 0, reqs.join());
  await lz.page.goto(BASE + '/', { waitUntil: 'networkidle' }); await model3DReady(lz.page);
  check(S, 'lazy: home loads only the hero model (boombox.glb), not the shoe', reqs.join() === '/models/boombox.glb', reqs.join());
  await lz.page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(lz.page);
  check(S, 'lazy: sneaker page then loads shoe.glb', reqs.includes('/models/shoe.glb'), reqs.join());
  finish('s2');
  await browser.close();
})().catch(e => { console.error('SUITE CRASH', e); process.exit(1); });
