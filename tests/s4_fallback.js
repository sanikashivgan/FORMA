const { chromium } = require('playwright');
const { BASE, check, launch, newPage, model3DReady, finish, issues } = require('./lib');
const S = 'fallback';
(async () => {
  // ===== A. WebGL genuinely disabled in the browser (no GL flags at all, 3D APIs off)
  const bA = await chromium.launch({ args: ['--disable-3d-apis', '--disable-gpu'] });
  const A = await newPage(bA, S + '-nowebgl'); const pa = A.page; const glbReqA = []; pa.on('request', r => { if (/\.glb/.test(r.url())) glbReqA.push(r.url()); });
  const hasGL = await pa.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); });
  check(S, 'precondition: WebGL really unavailable in this browser launch', hasGL === false);
  await pa.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await pa.waitForTimeout(800);
  check(S, 'no-WebGL sneaker page: no canvas, no toolbar, no crash', (await pa.locator('canvas').count()) === 0 && (await pa.getByRole('toolbar').count()) === 0 && (await pa.locator('h1').innerText()) === 'Stride Variant S1');
  check(S, 'no-WebGL: clear notice "WebGL isn’t available…static illustration"', (await pa.getByText(/WebGL isn’t available in this browser/).count()) === 1);
  const img = pa.locator('main img[alt*="Stride Variant"]').first();
  check(S, 'no-WebGL: static product image is displayed and actually loaded', (await img.evaluate(i => i.complete && i.naturalWidth > 0)) === true, await img.getAttribute('src'));
  const s0 = await img.getAttribute('src'); await pa.locator('label[title="Midnight"]').first().click(); await pa.waitForTimeout(300);
  check(S, 'no-WebGL: colour swatch swaps static image to selected colour', /stride-variant-s1-midnight/.test(decodeURIComponent((await img.getAttribute('src')) || '')) && s0 !== (await img.getAttribute('src')));
  check(S, 'no-WebGL: model file never requested (request log empty)', glbReqA.length === 0, glbReqA.join());
  await pa.getByRole('button', { name: /^Add to cart$/ }).click();
  check(S, 'no-WebGL: add to cart still works', (await pa.getByRole('dialog', { name: 'Your cart' }).count()) === 1 && /Midnight/.test(await pa.getByRole('dialog', { name: 'Your cart' }).innerText()));
  await pa.keyboard.press('Escape');
  await pa.goto(BASE + '/', { waitUntil: 'networkidle' }); await pa.waitForTimeout(800);
  check(S, 'no-WebGL: still no .glb requested after visiting home hero', glbReqA.length === 0, glbReqA.join());
  check(S, 'no-WebGL home: hero shows static fallback image + notice, headline intact', (await pa.locator('canvas').count()) === 0 && (await pa.getByText(/WebGL isn’t available/).count()) === 1 && (await pa.locator('[role=group] img').first().evaluate(i => i.complete && i.naturalWidth > 0)));
  await pa.screenshot({ path: 'shots/fallback-home-nowebgl.png' });
  await pa.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  check(S, 'no-WebGL shop works (12 products)', (await pa.locator('main article').count()) === 12);
  const realA = issues.filter(i => i.suite === S + '-nowebgl' && i.kind !== 'noise');
  check(S, 'no-WebGL: zero console errors / failed requests', realA.length === 0, JSON.stringify(realA.slice(0, 3)));
  await bA.close();

  // ===== B. WebGL present but context creation blocked by script (alternate way to lose WebGL)
  const bB = await launch(); const B = await newPage(bB, S + '-blockedctx'); const pb = B.page;
  await B.ctx.addInitScript(() => { const orig = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) return null; return orig.call(this, t, ...a); }; });
  await pb.goto(BASE + '/product/pulse-radio-r1', { waitUntil: 'networkidle' }); await pb.waitForTimeout(800);
  check(S, 'blocked-context radio page: fallback image + notice, no canvas', (await pb.locator('canvas').count()) === 0 && (await pb.getByText(/WebGL isn’t available/).count()) === 1);

  // ===== C. GLB request fails (network error)  -> error boundary fallback, Retry recovers
  const C = await newPage(bB, S + '-glb-abort'); const pc = C.page;
  await pc.route('**/models/shoe.glb', r => r.abort());
  await pc.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await pc.waitForTimeout(2500);
  check(S, 'aborted GLB: fallback notice "couldn’t be loaded" + Retry button', (await pc.getByText(/The 3D model couldn’t be loaded/).count()) === 1 && (await pc.getByRole('button', { name: 'Retry' }).count()) === 1);
  check(S, 'aborted GLB: static illustration shown, page otherwise usable', (await pc.locator('main img[alt*="Stride Variant"]').first().evaluate(i => i.complete && i.naturalWidth > 0)) && (await pc.getByRole('button', { name: /^Add to cart$/ }).isEnabled()));
  await pc.screenshot({ path: 'shots/fallback-glb-abort.png' });
  await pc.unroute('**/models/shoe.glb');
  await pc.getByRole('button', { name: 'Retry' }).click(); await model3DReady(pc);
  check(S, 'Retry after network recovers: 3D model loads (canvas + toolbar back, notice gone)', (await pc.locator('canvas').count()) === 1 && (await pc.getByRole('toolbar').count()) === 1 && (await pc.getByText(/couldn’t be loaded/).count()) === 0);

  // ===== D. GLB 404 and corrupt GLB
  const D = await newPage(bB, S + '-glb-404'); const pd = D.page;
  await pd.route('**/models/boombox.glb', r => r.fulfill({ status: 404, body: 'nope' }));
  await pd.goto(BASE + '/product/pulse-radio-r1', { waitUntil: 'networkidle' }); await pd.waitForTimeout(2500);
  check(S, '404 GLB: fallback notice shown', (await pd.getByText(/couldn’t be loaded/).count()) === 1);
  const E = await newPage(bB, S + '-glb-corrupt'); const pe = E.page;
  await pe.route('**/models/shoe.glb', r => r.fulfill({ status: 200, contentType: 'model/gltf-binary', body: Buffer.from('this is definitely not a glb file') }));
  await pe.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await pe.waitForTimeout(3000);
  check(S, 'corrupt GLB: fallback notice shown, no infinite spinner', (await pe.getByText(/couldn’t be loaded/).count()) === 1 && (await pe.getByText(/Loading 3D model/).count()) === 0);
  const hero = await newPage(bB, S + '-hero-abort'); await hero.page.route('**/models/boombox.glb', r => r.abort());
  await hero.page.goto(BASE + '/', { waitUntil: 'networkidle' }); await hero.page.waitForTimeout(2500);
  check(S, 'aborted hero GLB: home still renders headline + static fallback image', /Beyond/.test(await hero.page.locator('h1').innerText()) && (await hero.page.getByText(/couldn’t be loaded/).count()) === 1);
  // Which issues were expected here? Report them separately (they are the injected failures).
  const exp = issues.filter(i => /glb-|blockedctx/.test(i.suite) && i.kind !== 'noise');
  console.log('\n(expected console/network messages caused by the injected failures:', exp.length, ')');
  exp.slice(0, 6).forEach(i => console.log('   ', i.suite, i.kind, i.text.slice(0, 120)));
  const unexpected = issues.filter(i => i.kind !== 'noise' && !/glb-|blockedctx/.test(i.suite));
  console.log('unexpected issues outside injected-failure pages:', unexpected.length);
  finish('s4');
  await bB.close();
})().catch(e => { console.error('SUITE CRASH', e); process.exit(1); });
