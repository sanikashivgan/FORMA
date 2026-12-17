const { BASE, check, launch, newPage, model3DReady, finish, money } = require('./lib');
const { PNG } = require('pngjs'); const fs = require('fs');
const S = 'aero-configurator'; const SLUG = 'aero-one-wireless'; const PRICE = 24999;
fs.mkdirSync('shots/aero8', { recursive: true });
const shotCanvas = async (page, name) => { const buf = await page.locator('canvas').first().screenshot(); if (name) fs.writeFileSync(`shots/aero8/${name}.png`, buf); return PNG.sync.read(buf); };
// pixels differing, ignoring the overlay chip (top 60px) and toolbar (bottom 120px)
const diff = (a, b) => { let n = 0; for (let y = 60; y < a.height - 120; y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 36) n++; } return n; };
const mean = (a) => { let r = 0, g = 0, b = 0, n = 0; for (let y = 60; y < a.height - 120; y += 2) for (let x = 0; x < a.width; x += 2) { const i = (y * a.width + x) * 4; r += a.data[i]; g += a.data[i + 1]; b += a.data[i + 2]; n++; } return [r / n, g / n, b / n]; };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
// mean colour of the headband region (upper centre) for hue checks
const bandRGB = (a) => { const px = []; for (let y = Math.floor(a.height * 0.15); y < Math.floor(a.height * 0.32); y++) for (let x = Math.floor(a.width * 0.3); x < Math.floor(a.width * 0.7); x++) { const i = (y * a.width + x) * 4; px.push([a.data[i], a.data[i + 1], a.data[i + 2]]); } px.sort((p, q) => (q[0] + q[1] + q[2]) - (p[0] + p[1] + p[2])); const top = px.slice(0, Math.floor(px.length * 0.1)); return [0, 1, 2].map(c => top.reduce((s, p) => s + p[c], 0) / top.length); };
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click(); await page.waitForTimeout(1500);
  // R3F renders on demand: force one redraw so any pending orbit-damping residual is applied before the baseline
  await page.setViewportSize({ width: 1366, height: 901 }); await page.waitForTimeout(700); await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(1800);
  await page.addStyleTag({ content: 'header{visibility:hidden!important}' });

  // ---- panel structure
  check(S, 'panel: "Customise" heading, colour group with 3 swatches, "Ear cushions" group with 3 choices', (await page.getByRole('heading', { name: 'Customise' }).count()) === 1 && (await page.getByRole('group', { name: 'Aero One Wireless colour' }).getByRole('radio').count()) === 3 && (await page.getByRole('group', { name: /^Ear cushions/ }).getByRole('radio').count()) === 3);
  check(S, 'panel: defaults are Obsidian + Protein leather and Reset is disabled', (await page.getByText('Colour: Obsidian').count()) === 1 && (await page.getByRole('group', { name: /^Ear cushions/ }).getByRole('radio', { name: 'Protein leather' }).isChecked()) && await page.getByRole('button', { name: 'Reset to default' }).isDisabled());
  check(S, 'panel: option hint text and live "Configuration:" status present', (await page.getByText('Changes cushion material, colour and plushness.').count()) === 1 && /Configuration: Obsidian, Ear cushions Protein leather/.test(await page.locator('[role=status]').filter({ hasText: 'Configuration:' }).innerText()));
  const sizeBefore = await page.locator('canvas').first().boundingBox();

  // ---- 3D updates (camera paused; pixel evidence from the real canvas)
  // warm-up round trip flushes the orbit-damping residual (R3F renders on demand); then wait for two identical consecutive shots
  await page.locator('label[title="Cobalt"]').click(); await page.waitForTimeout(2500); await page.locator('label[title="Obsidian"]').click(); await page.waitForTimeout(2500);
  let prev = await shotCanvas(page); let base = prev;
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(800); base = await shotCanvas(page); if (diff(prev, base) < 30) break; prev = base; }
  fs.writeFileSync('shots/aero8/01_default.png', PNG.sync.write(base));
  await page.locator('label[title="Cobalt"]').click(); await page.waitForTimeout(1800);
  const cobalt = await shotCanvas(page, '02_cobalt');
  const bc = bandRGB(cobalt);
  check(S, 'colour Cobalt: model pixels change (headband turns blue)', diff(base, cobalt) > 6000 && bc[2] > bc[0] + 50, `diff ${diff(base, cobalt)} band rgb ${bc.map(Math.round)}`);
  await page.locator('label[title="Glacier"]').click(); await page.waitForTimeout(1800);
  const glacier = await shotCanvas(page, '03_glacier'); const bg = bandRGB(glacier);
  check(S, 'colour Glacier: headband becomes light (all channels > 150) and differs from Cobalt', bg.every(v => v > 150) && diff(cobalt, glacier) > 6000, `band rgb ${bg.map(Math.round)}`);
  await page.locator('label[title="Obsidian"]').click(); await page.waitForTimeout(1800);
  const obs2 = await shotCanvas(page, '04_obsidian_again');
  check(S, 'colour back to Obsidian reproduces the default render (<300 px differ)', diff(base, obs2) < 300, `diff ${diff(base, obs2)}`);

  const cush = async (label) => { await page.getByRole('group', { name: /^Ear cushions/ }).getByText(label, { exact: true }).click(); await page.waitForTimeout(1800); };
  await cush('Velour'); const velour = await shotCanvas(page, '05_velour');
  await cush('Breathable mesh'); const mesh = await shotCanvas(page, '06_mesh');
  await cush('Protein leather'); const leather = await shotCanvas(page, '07_leather_again');
  check(S, 'cushion Velour changes the model', diff(base, velour) > 2500, `diff ${diff(base, velour)}`);
  check(S, 'cushion Mesh changes the model and differs from Velour', diff(base, mesh) > 2500 && diff(velour, mesh) > 2500, `base-mesh ${diff(base, mesh)} velour-mesh ${diff(velour, mesh)}`);
  check(S, 'cushion back to Protein leather reproduces the default render (<300 px differ)', diff(base, leather) < 300, `diff ${diff(base, leather)}`);
  // cushion change is local: headband (top 30%) identical when only the cushion changes
  const top = (a, b) => { let n = 0; for (let y = 60; y < Math.floor(a.height * 0.22); y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 36) n++; } return n; };
  check(S, 'cushion change is local: upper headband region unchanged', top(base, velour) < 150, `upper region diff ${top(base, velour)}`);
  const sizeAfter = await page.locator('canvas').first().boundingBox();
  check(S, 'camera/framing stays put during configuration (canvas box unchanged)', JSON.stringify(sizeBefore) === JSON.stringify(sizeAfter));

  // ---- transition animation: sample real animation frames inside the page (WebGL buffer kept readable for this probe only)
  const probe = await newPage(browser, S + '-transition'); const pp = probe.page;
  await pp.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { return g.call(this, t, /webgl/.test(String(t)) ? { ...(a || {}), preserveDrawingBuffer: true } : a); }; });
  await pp.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(pp);
  await pp.getByRole('button', { name: /Pause auto-rotate/ }).click(); await pp.waitForTimeout(2500);
  const run = (sel) => pp.evaluate(async (sel) => {
    const c = document.querySelector('canvas'); const t = document.createElement('canvas'); t.width = t.height = 64; const x = t.getContext('2d', { willReadFrequently: true });
    const mean = () => { x.drawImage(c, 0, 0, 64, 64); const d = x.getImageData(0, 14, 64, 30).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return [r / n, g / n, b / n]; };
    const start = mean(); const t0 = performance.now(); document.querySelector(sel).click(); const out = [];
    while (performance.now() - t0 < 3200) { await new Promise(requestAnimationFrame); out.push({ t: Math.round(performance.now() - t0), m: mean() }); }
    return { start, out };
  }, sel);
  const r1 = await run('label[title="Cobalt"]');
  const dd = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const fin = r1.out[r1.out.length - 1].m; const tot = dd(r1.start, fin);
  const prog = r1.out.map(o => ({ t: o.t, p: dd(r1.start, o.m) / tot }));
  const midFrames = prog.filter(o => o.p > 0.1 && o.p < 0.9);
  const tDone = (prog.find(o => o.p > 0.95) || { t: 9999 }).t; const framesTo95 = prog.findIndex(o => o.p > 0.95) + 1 || 999;
  check(S, 'transition: colour change is animated (>= 3 distinct in-between frames, not a snap)', midFrames.length >= 3 && tot > 10, `total change ${tot.toFixed(1)}, in-between frames ${midFrames.length}`);
  const fps = Math.round(r1.out.length / 3.2);
  check(S, `transition: reaches 95% of the change within 14 rendered frames (${framesTo95}), then holds still`, framesTo95 <= 14 && prog.slice(-3).every(o => Math.abs(o.p - 1) < 0.05), `95% reached at ${tDone} ms, ${fps} fps`);
  check(S, 'transition: monotonic (no flicker/overshoot) within 5% tolerance', prog.every((o, i) => i === 0 || o.p >= prog[i - 1].p - 0.05));
  const r2 = await run('label[title="Obsidian"]');
  const fin2 = r2.out[r2.out.length - 1].m; const tot2 = dd(r2.start, fin2);
  check(S, 'transition: reverse change also animates and returns to the original appearance', r2.out.filter(o => dd(r2.start, o.m) / tot2 > 0.1 && dd(r2.start, o.m) / tot2 < 0.9).length >= 3 && dd(fin2, r1.start) < 6, `end vs original dist ${dd(fin2, r1.start).toFixed(2)}`);
  await probe.ctx.close();

  // ---- reset
  await cush('Velour');
  check(S, 'reset: enabled after changes', await page.getByRole('button', { name: 'Reset to default' }).isEnabled());
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(1800);
  const afterReset = await shotCanvas(page, '08_after_reset');
  check(S, 'reset: model returns to the default render (<300 px differ)', diff(base, afterReset) < 300, `diff ${diff(base, afterReset)}`);
  check(S, 'reset: controls back to Obsidian + Protein leather, Reset disabled again', (await page.getByText('Colour: Obsidian').count()) === 1 && await page.getByRole('group', { name: /^Ear cushions/ }).getByRole('radio', { name: 'Protein leather' }).isChecked() && await page.getByRole('button', { name: 'Reset to default' }).isDisabled());

  // ---- persistence of choices
  await page.locator('label[title="Cobalt"]').click(); await cush('Velour');
  await page.reload({ waitUntil: 'networkidle' }); await model3DReady(page);
  check(S, 'persistence: Cobalt + Velour restored after reload (controls)', (await page.getByText('Colour: Cobalt').count()) === 1 && await page.getByRole('group', { name: /^Ear cushions/ }).getByRole('radio', { name: 'Velour' }).isChecked());
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click().catch(() => {}); await page.waitForTimeout(800);
  const reloaded = await shotCanvas(page, '09_reloaded');
  check(S, 'persistence: reloaded 3D model shows blue headband', bandRGB(reloaded)[2] > bandRGB(reloaded)[0] + 50);

  // ---- cart: configuration identity
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(400);
  await page.locator('label[title="Cobalt"]').click(); await cush('Velour');
  const addBtn = () => page.getByRole('button', { name: /^Add to cart$/ });
  await addBtn().click(); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await cush('Breathable mesh'); await addBtn().click(); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await cush('Velour'); await addBtn().click(); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  const stored = await page.evaluate(() => { const k = Object.keys(localStorage).find(k => /cart/.test(k)); return JSON.parse(localStorage.getItem(k)).state.items; });
  check(S, 'cart store: 2 distinct lines (Velour qty 2, Mesh qty 1), each saving colour + cushion', stored.length === 2 && stored.find(i => i.options && i.options.cushion === 'velour').quantity === 2 && stored.find(i => i.options.cushion === 'mesh').quantity === 1 && stored.every(i => i.colorId === 'cobalt'), JSON.stringify(stored));
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  const lines = page.locator('section[aria-labelledby="cart-items-title"] > ul > li');
  check(S, 'cart page: two separate lines', (await lines.count()) === 2);
  const texts = await lines.allInnerTexts();
  check(S, 'cart page: each line shows colour and "Ear cushions: <choice>"', texts.some(t => /Colour: Cobalt/.test(t) && /Ear cushions:\s*Velour/.test(t)) && texts.some(t => /Ear cushions:\s*Breathable mesh/.test(t)), texts.join(' || ').replace(/\n/g, ' '));
  check(S, 'cart totals: 3 × price', (await page.locator('main').innerText()).includes(money(PRICE * 3)));
  const velourLine = lines.filter({ hasText: 'Velour' }); const meshLine = lines.filter({ hasText: 'Breathable mesh' });
  await velourLine.getByRole('button', { name: /Increase quantity/ }).click(); await page.waitForTimeout(300);
  check(S, 'cart: quantity change affects only its own configured line (Velour 3, Mesh 1)', /\b3\b/.test(await velourLine.innerText()) && /\b1\b/.test(await meshLine.innerText()) && (await page.locator('main').innerText()).includes(money(PRICE * 4)));
  await meshLine.getByRole('button', { name: /^Remove / }).click(); await page.waitForTimeout(300);
  check(S, 'cart: removing the Mesh line leaves the Velour line (qty 3)', (await lines.count()) === 1 && /Velour/.test(await lines.first().innerText()));
  // checkout display
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  check(S, 'checkout summary lists "Cobalt · Velour"', /Cobalt\s*·\s*Velour/.test(await page.locator('main').innerText()));
  const f = l => page.getByLabel(l, { exact: true });
  await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('9876543210'); await f('Address').fill('12 MG Road'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka'); await f('PIN code').fill('560038');
  await page.getByLabel(/Standard delivery/).check(); await page.getByLabel(/Demo UPI payment/).check();
  await page.getByRole('button', { name: 'Review order' }).click();
  check(S, 'checkout review step still shows the configured item', /Velour/.test(await page.locator('main').innerText()));
  await page.getByLabel(/I understand this is a frontend demo/).check(); await page.getByRole('button', { name: /Place demo order/ }).click(); await page.waitForURL(/order-success/);
  const body = await page.locator('main').innerText();
  check(S, 'confirmation shows colour + "Ear cushions: Velour" and qty 3', /Cobalt/.test(body) && /Ear cushions:\s*Velour/.test(body) && /Qty 3/.test(body));
  const ord = await page.evaluate(() => { const k = Object.keys(localStorage).find(k => /order/.test(k)); return JSON.stringify(JSON.parse(localStorage.getItem(k))); });
  check(S, 'stored order keeps the option summary and has no card/bank fields', /"label":"Ear cushions","value":"Velour"/.test(ord) && !/cvv|cardNumber|upiPin|iban/i.test(ord));
  await ctx.close();

  // ---- older saved carts (no options field) still load and merge with defaults
  const legacy = await newPage(browser, S + '-legacy'); const lp = legacy.page;
  await lp.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('forma-cart-v1', JSON.stringify({ state: { items: [{ productId: 'p-003', colorId: 'glacier', quantity: 2 }] }, version: 0 })); } });
  await lp.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  const keys = await lp.evaluate(() => Object.keys(localStorage));
  const lt = await lp.locator('section[aria-labelledby="cart-items-title"] > ul > li').allInnerTexts();
  check(S, 'legacy cart (no options field): line loads with colour Glacier and default cushion "Protein leather"', lt.length === 1 && /Glacier/.test(lt[0]) && /Ear cushions:\s*Protein leather/.test(lt[0]) && /\b2\b/.test(lt[0]), lt.join('|') + ' keys ' + keys);
  await lp.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' });
  await lp.locator('label[title="Glacier"]').click(); await lp.getByRole('button', { name: /^Add to cart$/ }).click(); await lp.waitForTimeout(500); await lp.keyboard.press('Escape');
  await lp.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  const lt2 = await lp.locator('section[aria-labelledby="cart-items-title"] > ul > li').allInnerTexts();
  check(S, 'legacy line merges with the same default configuration added now (one line, qty 3)', lt2.length === 1 && /\b3\b/.test(lt2[0]), lt2.join('|'));
  await legacy.ctx.close();
  await browser.close(); finish('s8_aero');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
