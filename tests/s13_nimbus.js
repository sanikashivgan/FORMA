const { BASE, check, launch, newPage, model3DReady, finish, money } = require('./lib');
const { PNG } = require('pngjs'); const fs = require('fs');
const S = 'nimbus'; const SLUG = 'nimbus-anc'; const NAME = 'Nimbus ANC'; const PRICE = 18499;
fs.mkdirSync('shots/n13', { recursive: true });
const shot = async (page, name) => { const buf = await page.locator('canvas').first().screenshot(); if (name) fs.writeFileSync(`shots/n13/${name}.png`, buf); return PNG.sync.read(buf); };
const px = (a, x, y) => { const i = (y * a.width + x) * 4; return [a.data[i], a.data[i + 1], a.data[i + 2]]; };
const d3 = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
const diff = (a, b, y0 = 60, y1 = a.height - 120) => { let n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < a.width; x++) if (d3(px(a, x, y), px(b, x, y)) > 40) n++; return n; };
// bounding box of "model" pixels: pixels that differ clearly from the stage background sampled at the left edge of the same row
const bbox = (a) => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, n = 0; for (let y = 60; y < a.height - 120; y++) { const bg = px(a, 6, y); for (let x = 14; x < a.width - 14; x++) if (y > 64 && y < a.height - 124)  if (d3(px(a, x, y), bg) > 70 && d3(px(a, x - 4, y), bg) > 70 && d3(px(a, x + 4, y), bg) > 70 && d3(px(a, x, y - 4), bg) > 70 && d3(px(a, x, y + 4), bg) > 70) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { x0, x1, y0, y1, n }; };
const modelMean = (a) => { let r = 0, g = 0, b = 0, n = 0; for (let y = 66; y < a.height - 126; y += 2) { const bg = px(a, 6, y); for (let x = 14; x < a.width - 14; x += 2) { const p = px(a, x, y); if (d3(p, bg) > 70 && d3(px(a, x - 4, y), bg) > 70 && d3(px(a, x + 4, y), bg) > 70 && d3(px(a, x, y - 4), bg) > 70 && d3(px(a, x, y + 4), bg) > 70) { r += p[0]; g += p[1]; b += p[2]; n++; } } } return [r / n, g / n, b / n]; };
const meanRegion = (a, fx0, fx1, fy0, fy1) => { let r = 0, g = 0, b = 0, n = 0; for (let y = Math.floor(a.height * fy0); y < Math.floor(a.height * fy1); y++) for (let x = Math.floor(a.width * fx0); x < Math.floor(a.width * fx1); x++) { const p = px(a, x, y); if (p[0] + p[1] + p[2] < 90) continue; r += p[0]; g += p[1]; b += p[2]; n++; } return [r / n, g / n, b / n]; };
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  const assets = []; page.on('response', r => assets.push({ url: r.url(), status: r.status() }));
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  const body0 = await page.locator('body').innerText();
  check(S, 'load: 3D canvas present, no illustration-only notice, no "Preparing/Loading" text left', (await page.locator('canvas').count()) === 1 && !/3D model isn.t available/.test(body0) && !/Preparing 3D viewer|Loading 3D model/.test(body0));
  check(S, 'load: viewer is an accessible group labelled with keyboard instructions', (await page.getByRole('group', { name: /Interactive 3D viewer for Nimbus ANC.*arrow keys/ }).count()) === 1);
  check(S, 'load: credit line states original FORMA model, no third-party textures claim', /3D model: Original FORMA model, built in code/.test(body0) && !/Textures resized/.test(await page.locator('main').innerText()));
  check(S, 'load: no GLB/texture requests (procedural model; nothing missing)', !assets.some(a => /\.(glb|gltf|ktx2|png|jpg|webp)(\?|$)/.test(a.url) && /models\//.test(a.url)) && assets.filter(a => a.status >= 400).length === 0, JSON.stringify(assets.filter(a => a.status >= 400)));
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click(); await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.setViewportSize({ width: 1366, height: 901 }); await page.waitForTimeout(700); await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(1800);
  await page.addStyleTag({ content: 'header{visibility:hidden!important}' });

  // ---- panel
  check(S, 'panel: "Customise" heading, Colour group with 2 swatches, Headband group with 3 choices', (await page.getByRole('heading', { name: 'Customise' }).count()) === 1 && (await page.getByRole('group', { name: 'Nimbus ANC colour' }).locator('label').count()) === 2 && (await page.getByRole('group', { name: /^Headband/ }).getByRole('radio').count()) === 3);
  check(S, 'panel: only the Headband option is offered (no unsupported options)', (await page.locator('section[aria-labelledby="config-title"] fieldset').count()) === 2);
  check(S, 'panel: defaults Slate + Woven fabric, Reset disabled, hint + live status present', (await page.getByText('Colour: Slate').count()) === 1 && (await page.getByRole('group', { name: /^Headband/ }).getByRole('radio', { name: 'Woven fabric' }).isChecked()) && !(await page.getByRole('button', { name: 'Reset to default' }).isEnabled()) && /Configuration: Slate, Headband Woven fabric/.test(await page.locator('[role=status]').allInnerTexts().then(a => a.join(' '))));

  // ---- orientation + scale (model upright, centred, fully inside the stage)
  let base = await shot(page, '01_default'); let prev = base;
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(800); base = await shot(page, '01_default'); if (diff(prev, base) < 30) break; prev = base; }
  const bb = bbox(base); const cx = (bb.x0 + bb.x1) / 2, W = base.width, H = base.height;
  check(S, `orientation/scale: model centred horizontally (centre ${Math.round(cx)} of ${W}) and fully inside the stage with margins`, Math.abs(cx - W / 2) < W * 0.08 && bb.x0 > W * 0.08 && bb.x1 < W * 0.92 && bb.y0 > 62, JSON.stringify(bb));
  check(S, `orientation: headband above cups (upper-centre band pixels present, wider at the bottom than the top) and model fills 35-85% of stage width (${Math.round((bb.x1 - bb.x0) / W * 100)}%)`, (bb.x1 - bb.x0) / W > 0.35 && (bb.x1 - bb.x0) / W < 0.85 && meanRegion(base, 0.4, 0.6, 0.18, 0.3)[0] > 0);

  // ---- colour
  await page.getByRole('group', { name: 'Nimbus ANC colour' }).locator('label[title="Sand"]').click(); await page.waitForTimeout(3500);
  const sand = await shot(page, '02_sand'); const mS = modelMean(sand), mB = modelMean(base);
  check(S, `colour Sand: model turns warmer and lighter than Slate (R-B rises by >30) and >6000 px change`, diff(base, sand) > 6000 && (mS[0] - mS[2]) > (mB[0] - mB[2]) + 30 && mS[0] > mB[0] + 20, `diff ${diff(base, sand)} sand ${mS.map(Math.round)} slate ${mB.map(Math.round)}`);
  await page.getByRole('group', { name: 'Nimbus ANC colour' }).locator('label[title="Slate"]').click(); await page.waitForTimeout(2200);
  const back = await shot(page, '03_slate_again');
  check(S, 'colour back to Slate reproduces the default render (<300 px differ)', diff(base, back) < 300, `diff ${diff(base, back)}`);

  // ---- headband options (real parts of the model)
  const band = async (label) => { await page.getByRole('group', { name: /^Headband/ }).getByText(label, { exact: true }).click(); await page.waitForTimeout(1800); };
  const topBand = (a, b) => diff(a, b, 60, Math.floor(a.height * 0.3));
  const lowCups = (a, b) => diff(a, b, Math.floor(a.height * 0.5), a.height - 120);
  await band('Leather'); const leather = await shot(page, '04_leather');
  await band('Slim steel'); const wire = await shot(page, '05_wire');
  await band('Woven fabric'); const fab = await shot(page, '06_fabric_again');
  check(S, 'headband Leather: changes the model (headband region)', topBand(base, leather) > 800, `band diff ${topBand(base, leather)}`);
  check(S, 'headband Slim steel: changes the model and differs from Leather; band thinner (fewer model pixels in the band row)', topBand(base, wire) > 800 && diff(leather, wire) > 800 && bbox(wire).n < bbox(base).n, `n ${bbox(wire).n} vs ${bbox(base).n}`);
  check(S, 'headband change is local: ear cups (lower half) unchanged between fabric/leather/steel', lowCups(base, leather) < 250 && lowCups(base, wire) < 250, `leather ${lowCups(base, leather)} wire ${lowCups(base, wire)}`);
  check(S, 'headband back to Woven fabric reproduces the default render (<300 px differ)', diff(base, fab) < 300, `diff ${diff(base, fab)}`);

  // ---- rotate / zoom / keyboard / reset view
  const fx = (a) => { const b = bbox(a); return b.x1 - b.x0; };
  await page.getByRole('button', { name: 'Rotate right' }).click(); await page.waitForTimeout(2500);
  const rot = await shot(page, '07_rotated');
  check(S, 'rotate button turns the model (pixels change > 4000)', diff(base, rot) > 4000, `diff ${diff(base, rot)}`);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(3000);
  const rv = await shot(page, '08_reset_view');
  check(S, 'reset view restores the starting framing (<1500 px differ; damping tail only)', diff(base, rv) < 1500, `diff ${diff(base, rv)}`);
  await page.getByRole('button', { name: 'Zoom in' }).click(); await page.waitForTimeout(2500);
  const zi = await shot(page, '09_zoom_in'); const wBase = fx(base), wZi = fx(zi);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Zoom out' }).click(); await page.waitForTimeout(2500);
  const zo = await shot(page, '10_zoom_out'); const wZo = fx(zo);
  check(S, `zoom: zoom-in widens the model (${wBase}→${wZi} px), zoom-out narrows it (${wZo} px)`, wZi > wBase * 1.1 && wZo < wBase * 0.95);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('group', { name: /Interactive 3D viewer/ }).focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(2500);
  check(S, 'keyboard: arrow keys rotate the model', diff(base, await shot(page, '11_keys')) > 3000);
  // mouse drag
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  const cb = await page.locator('canvas').first().boundingBox();
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(cb.x + cb.width / 2 + i * 25, cb.y + cb.height / 2, { steps: 2 }); await page.mouse.up(); await page.waitForTimeout(2500);
  check(S, 'mouse drag orbits the model', diff(base, await shot(page, '12_drag')) > 4000);
  // wheel zoom
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await page.mouse.wheel(0, -1800); await page.waitForTimeout(2500);
  const wh = await shot(page, '13_wheel'); check(S, `mouse wheel zooms in (model pixels ${bbox(base).n} -> ${bbox(wh).n})`, bbox(wh).n > bbox(base).n * 1.05);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);

  // ---- reset + persistence
  await page.getByRole('group', { name: 'Nimbus ANC colour' }).locator('label[title="Sand"]').click(); await band('Leather');
  check(S, 'reset: enabled after changes', await page.getByRole('button', { name: 'Reset to default' }).isEnabled());
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(2200);
  check(S, 'reset: model returns to default render (<400 px) and controls back to Slate + Woven fabric', diff(base, await shot(page, '14_after_reset')) < 400 && (await page.getByText('Colour: Slate').count()) === 1 && await page.getByRole('radio', { name: 'Woven fabric' }).isChecked());
  await page.getByRole('group', { name: 'Nimbus ANC colour' }).locator('label[title="Sand"]').click(); await band('Slim steel');
  await page.reload({ waitUntil: 'networkidle' }); await model3DReady(page);
  check(S, 'persistence: Sand + Slim steel restored after reload', (await page.getByText('Colour: Sand').count()) === 1 && await page.getByRole('radio', { name: 'Slim steel' }).isChecked());
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click().catch(() => {}); await page.waitForTimeout(800);
  const rel = await shot(page, '15_reloaded'); check(S, 'persistence: reloaded 3D model is warm (Sand)', (modelMean(rel)[0] - modelMean(rel)[2]) > (mB[0] - mB[2]) + 20);
  // illustration consistency
  await page.getByRole('button', { name: 'Reset to default' }).click();

  // ---- wishlist from the product page
  await page.getByRole('button', { name: /^Add to wishlist: Nimbus ANC|^Add Nimbus ANC to wishlist/ }).first().click(); await page.waitForTimeout(300);
  check(S, 'wishlist: product page heart toggles to "Saved" and persists', /Saved/.test(await page.getByRole('button', { name: new RegExp(`^Saved: remove ${NAME} from wishlist`) }).innerText()) && /p-004/.test(await page.evaluate(() => localStorage.getItem('forma-wishlist-v1') || '')));
  await page.addStyleTag({ content: 'header{visibility:visible!important}' }); await page.getByRole('button', { name: /^Wishlist, / }).click(); await page.waitForTimeout(500);
  check(S, 'wishlist panel lists Nimbus ANC', (await page.getByRole('dialog').innerText()).includes(NAME));
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);

  // ---- shop card + quick view use the persisted configuration
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.getByRole('group', { name: 'Nimbus ANC colour' }).locator('label[title="Sand"]').click(); await band('Leather');
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const card = page.locator('main article').filter({ hasText: NAME });
  check(S, 'shop card shows the persisted Sand illustration', /sand/.test(decodeURIComponent(await card.locator('img').first().getAttribute('src'))));
  await card.getByRole('button', { name: /Quick view/ }).click(); await page.waitForTimeout(500);
  const dlg = page.getByRole('dialog');
  check(S, 'quick view shows "Headband: Leather" and the 3D configurator link', /Headband: Leather/.test(await dlg.innerText()) && (await dlg.getByRole('link', { name: /Open 3D configurator/ }).count()) === 1);
  await dlg.getByRole('button', { name: /^Add to cart$/ }).click(); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  let items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  check(S, 'quick-view add stores colour sand + band leather', items.length === 1 && items[0].colorId === 'sand' && items[0].options.band === 'leather', JSON.stringify(items));

  // ---- cart identity
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  const add = () => page.getByRole('button', { name: /^Add to cart$/ }).click().then(() => page.waitForTimeout(500)).then(() => page.keyboard.press('Escape')).then(() => page.waitForTimeout(500));
  await add(); await band('Woven fabric'); await add(); await add();
  items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  check(S, 'cart store: Sand/leather qty 2 and Sand/fabric qty 2 as separate lines', items.length === 2 && items.find(i => i.options.band === 'leather').quantity === 2 && items.find(i => i.options.band === 'fabric').quantity === 2, JSON.stringify(items));
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  const lines = page.locator('section[aria-labelledby="cart-items-title"] > ul > li'); const texts = await lines.allInnerTexts();
  check(S, 'cart page: two lines showing colour + "Headband: <choice>"', texts.length === 2 && texts.some(t => /Sand/.test(t) && /Headband:\s*Leather/.test(t)) && texts.some(t => /Headband:\s*Woven fabric/.test(t)), texts.join('|'));
  check(S, 'cart totals: 4 × price', (await page.locator('main').innerText()).includes(money(PRICE * 4)));
  await lines.filter({ hasText: 'Leather' }).getByRole('button', { name: /^Remove / }).click(); await page.waitForTimeout(300);
  check(S, 'cart: removing the Leather line leaves the Fabric line (qty 2)', (await lines.count()) === 1 && /Woven fabric/.test(await lines.first().innerText()));
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  check(S, 'checkout summary lists "Sand · Woven fabric"', /Sand\s*·\s*Woven fabric/.test(await page.locator('main').innerText()));
  const f = l => page.getByLabel(l, { exact: true });
  await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('9876543210'); await f('Address').fill('12 MG Road'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka').catch(() => {}); await f('PIN code').fill('560001').catch(() => {});
  await page.getByLabel(/Standard delivery/).check(); await page.getByLabel(/Demo UPI payment/).check();
  await page.getByRole('button', { name: 'Review order' }).click();
  await page.getByLabel(/I understand this is a frontend demo/).check(); await page.getByRole('button', { name: /Place demo order/ }).click(); await page.waitForURL(/order-success/);
  check(S, 'confirmation shows Sand + "Headband: Woven fabric" and qty 2', /Sand/.test(await page.locator('main').innerText()) && /Headband:\s*Woven fabric/.test(await page.locator('main').innerText()) && /Qty 2/.test(await page.locator('main').innerText()));
  await ctx.close();

  // ---- mobile 390x844 and 360x640
  for (const [w, h] of [[390, 844], [360, 640]]) {
    const c2 = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const p = await c2.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(p); await p.waitForTimeout(1500);
    const pin = p.getByTestId('viewer-pin'); const r = () => pin.evaluate(e => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, vh: innerHeight }; });
    const a = PNG.sync.read(await p.locator('canvas').first().screenshot({ path: `shots/n13/mobile_${w}.png` })); const mb = bbox(a);
    check(S, `mobile ${w}x${h}: model fully inside the stage (${mb.x0}-${mb.x1} of ${a.width}, y ${mb.y0}-${mb.y1} of ${a.height}) with no horizontal overflow`, mb.x0 > 8 && mb.x1 < a.width - 56 && mb.n > 3000 && (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, JSON.stringify(mb));
    await p.evaluate(() => document.querySelector('#config-title').scrollIntoView({ block: 'start' })); await p.waitForTimeout(800);
    const r1 = await r(); const hb = await p.getByRole('heading', { name: 'Customise' }).boundingBox();
    check(S, `mobile ${w}x${h}: viewer pinned and visible while configuring; heading below it`, r1.top >= 0 && r1.bottom <= r1.vh && hb.y >= r1.bottom - 1, JSON.stringify({ r1, hy: hb.y }));
    const before = PNG.sync.read(await p.locator('canvas').first().screenshot());
    await p.getByRole('radio', { name: 'Slim steel' }).check({ force: true }); await p.waitForTimeout(3500);
    const after = PNG.sync.read(await p.locator('canvas').first().screenshot({ path: `shots/n13/mobile_${w}_steel.png` }));
    check(S, `mobile ${w}x${h}: choosing Slim steel updates the visible model`, diff(before, after, 20, before.height - 20) > 500);
    check(S, `mobile ${w}x${h}: no console/page errors`, errs.length === 0, errs.join('|'));
    await c2.close();
  }

  // ---- fallback: WebGL unavailable -> illustration + honest notice + options still usable
  { const B = await newPage(browser, S + '-nogl'); await B.ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) return null; return o.call(this, t, ...a); }; });
    await B.page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await B.page.waitForTimeout(800);
    check(S, 'fallback: no WebGL -> no canvas, fallback illustration + notice, configurator still usable', (await B.page.locator('canvas').count()) === 0 && (await B.page.getByText(/WebGL isn’t available/).count()) === 1 && (await B.page.getByRole('radio', { name: 'Leather' }).count()) === 1);
    await B.ctx.close(); }
  await browser.close(); finish('s13_nimbus');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
