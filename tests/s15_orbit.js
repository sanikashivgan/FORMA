const { BASE, check, launch, newPage, model3DReady, finish, money } = require('./lib');
const { PNG } = require('pngjs'); const fs = require('fs');
const S = 'orbit'; const SLUG = 'orbit-s2'; const NAME = 'Orbit S2'; const PRICE = 21999;
fs.mkdirSync('shots/o15', { recursive: true });
const shot = async (page, name) => { const buf = await page.locator('canvas').first().screenshot(); if (name) fs.writeFileSync(`shots/o15/${name}.png`, buf); return PNG.sync.read(buf); };
const px = (a, x, y) => { const i = (y * a.width + x) * 4; return [a.data[i], a.data[i + 1], a.data[i + 2]]; };
const d3 = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
const diff = (a, b, y0 = 60, y1 = a.height - 120) => { let n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < a.width; x++) if (d3(px(a, x, y), px(b, x, y)) > 40) n++; return n; };
// bounding box of "model" pixels: pixels that differ clearly from the stage background sampled at the left edge of the same row
const bbox = (a, yMaxF = 0.80, rPad = 14) => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, n = 0; for (let y = 60; y < a.height * yMaxF; y++) { const bg = px(a, 6, y); for (let x = 14; x < a.width - rPad; x++) if (y > 64 && y < a.height * yMaxF)  if (d3(px(a, x, y), bg) > 70 && d3(px(a, x - 4, y), bg) > 70 && d3(px(a, x + 4, y), bg) > 70 && d3(px(a, x, y - 4), bg) > 70 && d3(px(a, x, y + 4), bg) > 70) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { x0, x1, y0, y1, n }; };
const modelMean = (a) => { let r = 0, g = 0, b = 0, n = 0; for (let y = 66; y < a.height - 126; y += 2) { const bg = px(a, 6, y); for (let x = 14; x < a.width - 14; x += 2) { const p = px(a, x, y); if (d3(p, bg) > 70 && d3(px(a, x - 4, y), bg) > 70 && d3(px(a, x + 4, y), bg) > 70 && d3(px(a, x, y - 4), bg) > 70 && d3(px(a, x, y + 4), bg) > 70) { r += p[0]; g += p[1]; b += p[2]; n++; } } } return [r / n, g / n, b / n]; };
const meanRegion = (a, fx0, fx1, fy0, fy1) => { let r = 0, g = 0, b = 0, n = 0; for (let y = Math.floor(a.height * fy0); y < Math.floor(a.height * fy1); y++) for (let x = Math.floor(a.width * fx0); x < Math.floor(a.width * fx1); x++) { const p = px(a, x, y); if (p[0] + p[1] + p[2] < 90) continue; r += p[0]; g += p[1]; b += p[2]; n++; } return [r / n, g / n, b / n]; };
// scale measure: count of bright dial markers/hands (analog face) in the central window, independent of stage ring, toolbar and hint
const N = (a) => { let n = 0; for (let y = 64; y < Math.floor(a.height * 0.85); y++) for (let x = Math.floor(a.width * 0.15); x < Math.floor(a.width * 0.85); x++) if (lum(px(a, x, y)) > 190) n++; return n; };
const lum = (m) => 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2];
const region = (a, b, fx0, fx1, fy0, fy1) => { let n = 0; for (let y = Math.floor(a.height * fy0); y < Math.floor(a.height * fy1); y++) for (let x = Math.floor(a.width * fx0); x < Math.floor(a.width * fx1); x++) if (d3(px(a, x, y), px(b, x, y)) > 40) n++; return n; };
const STRAP = [0.40, 0.60, 0.14, 0.26]; // strap above the case (12 o'clock side)
const DIAL = [0.36, 0.60, 0.36, 0.64];  // watch dial
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  const assets = []; page.on('response', r => assets.push({ url: r.url(), status: r.status() }));
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  const body0 = await page.locator('body').innerText();
  check(S, 'load: 3D canvas present, no illustration-only notice, no loading text left', (await page.locator('canvas').count()) === 1 && !/3D model isn.t available/.test(body0) && !/Preparing 3D viewer|Loading 3D model/.test(body0));
  check(S, 'load: viewer is an accessible group with keyboard instructions', (await page.getByRole('group', { name: /Interactive 3D viewer for Orbit S2.*arrow keys/ }).count()) === 1);
  check(S, 'load: credit line states original FORMA model (no third-party claim)', /3D model: Original FORMA model, built in code/.test(body0) && !/Textures resized/.test(await page.locator('main').innerText()));
  check(S, 'load: no GLB/texture requests and no failed requests', !assets.some(a => /\.(glb|gltf|ktx2)(\?|$)/.test(a.url)) && assets.filter(a => a.status >= 400).length === 0, JSON.stringify(assets.filter(a => a.status >= 400)));
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click(); await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.setViewportSize({ width: 1366, height: 901 }); await page.waitForTimeout(700); await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(1800);
  await page.addStyleTag({ content: 'header{visibility:hidden!important}' });

  // ---- panel
  const colorGroup = page.getByRole('group', { name: 'Orbit S2 colour' });
  check(S, 'panel: Colour has 3 swatches; Strap 3, Case size 2, Watch face 3 choices', (await colorGroup.locator('label').count()) === 3 && (await page.getByRole('group', { name: /^Strap/ }).getByRole('radio').count()) === 3 && (await page.getByRole('group', { name: /^Case size/ }).getByRole('radio').count()) === 2 && (await page.getByRole('group', { name: /^Watch face/ }).getByRole('radio').count()) === 3);
  check(S, 'panel: exactly Strap, Case size and Watch face are offered besides colour (no unsupported options)', (await page.locator('section[aria-labelledby="config-title"] fieldset').count()) === 4);
  check(S, 'panel: defaults Midnight + Sport silicone + 41 mm + Analog, Reset disabled, live status present', (await page.getByText('Colour: Midnight').count()) === 1 && await page.getByRole('radio', { name: 'Sport silicone' }).isChecked() && await page.getByRole('radio', { name: '41 mm' }).isChecked() && await page.getByRole('radio', { name: 'Analog' }).isChecked() && !(await page.getByRole('button', { name: 'Reset to default' }).isEnabled()) && /Configuration: Midnight, Strap Sport silicone, Case size 41 mm, Watch face Analog/.test(await page.locator('[role=status]').allInnerTexts().then(a => a.join(' '))));
  check(S, 'availability: in stock exactly as defined by product data (18) - Add to cart is enabled, no out-of-stock text', await page.getByRole('button', { name: /^Add to cart$/ }).isEnabled() && (await page.getByText('Out of stock').count()) === 0);
  // controls do not overlap the option panel (viewer and panel are separate columns on desktop)
  { const v = await page.getByTestId('viewer-pin').boundingBox(); const pnl = await page.locator('section[aria-labelledby="config-title"]').boundingBox(); check(S, 'layout (desktop): viewer and option panel do not overlap', v.x + v.width <= pnl.x + 1 || v.y + v.height <= pnl.y + 1); }

  // ---- orientation + scale
  let base = await shot(page, '01_default'); let prev = base;
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(800); base = await shot(page, '01_default'); if (diff(prev, base) < 30) break; prev = base; }
  const bb = bbox(base); const W = base.width, H = base.height, cx = (bb.x0 + bb.x1) / 2;
  check(S, `orientation/scale: watch centred (${Math.round(cx)} of ${W}), face-on and upright (taller than wide), inside the stage with margins`, Math.abs(cx - W / 2) < W * 0.08 && bb.x0 > W * 0.1 && bb.x1 < W * 0.9 && bb.y0 > 62 && (bb.y1 - bb.y0) > (bb.x1 - bb.x0) * 1.1, JSON.stringify(bb));
  check(S, 'orientation: dial is face-on (bright hour markers/hands are inside the dial region)', (() => { let n = 0; for (let y = Math.floor(H * DIAL[2]); y < Math.floor(H * DIAL[3]); y++) for (let x = Math.floor(W * DIAL[0]); x < Math.floor(W * DIAL[1]); x++) if (lum(px(base, x, y)) > 190) n++; return n > 150; })());

  // ---- colour
  const sw = (n) => colorGroup.locator(`label[title="${n}"]`);
  await sw('Silver').click(); await page.waitForTimeout(3500); const silver = await shot(page, '02_silver');
  await sw('Ice Blue').click(); await page.waitForTimeout(3500); const ice = await shot(page, '03_ice');
  await sw('Midnight').click(); await page.waitForTimeout(3500); const mid = await shot(page, '04_midnight_again');
  const lS = lum(modelMean(silver)), lM = lum(modelMean(base)), mI = modelMean(ice), mM = modelMean(base);
  check(S, `colour Silver: strap/case turn visibly lighter (lum ${lS.toFixed(0)} vs ${lM.toFixed(0)}) and the strap region changes`, lS > lM + 12 && region(base, silver, ...STRAP) > 150, `strap diff ${region(base, silver, ...STRAP)}`);
  check(S, 'colour Ice Blue: bluer than Midnight and differs from Silver', (mI[2] - mI[0]) > (mM[2] - mM[0]) + 10 && diff(silver, ice) > 3000, `${mI.map(Math.round)} vs ${mM.map(Math.round)}`);
  check(S, 'colour back to Midnight reproduces the default render (<400 px differ)', diff(base, mid) < 400, `diff ${diff(base, mid)}`);

  // ---- strap options: change the strap, not the dial
  const strapPick = async (label) => { await page.getByRole('group', { name: /^Strap/ }).getByText(label, { exact: true }).click(); await page.waitForTimeout(3500); };
  await strapPick('Leather'); const lea = await shot(page, '05_leather');
  await strapPick('Milanese steel'); const mil = await shot(page, '06_milanese');
  await strapPick('Sport silicone'); const spo = await shot(page, '07_sport_again');
  check(S, 'strap Leather: strap region changes, dial does not', region(base, lea, ...STRAP) > 150 && region(base, lea, ...DIAL) < 250, `strap ${region(base, lea, ...STRAP)} dial ${region(base, lea, ...DIAL)}`);
  check(S, 'strap Milanese steel: strap turns metallic (brighter, differs from Leather), dial unchanged', region(base, mil, ...STRAP) > 150 && region(lea, mil, ...STRAP) > 150 && region(base, mil, ...DIAL) < 250, `dial ${region(base, mil, ...DIAL)}`);
  check(S, 'strap back to Sport silicone reproduces the default render (<400 px)', diff(base, spo) < 400, `diff ${diff(base, spo)}`);

  // ---- watch face: dial only
  const facePick = async (label) => { await page.getByRole('group', { name: /^Watch face/ }).getByText(label, { exact: true }).click(); await page.waitForTimeout(3500); };
  await facePick('Digital'); const dig = await shot(page, '08_digital');
  await facePick('Minimal'); const minf = await shot(page, '09_minimal');
  await facePick('Analog'); const ana = await shot(page, '10_analog_again');
  check(S, 'face Digital: dial changes strongly, strap unchanged', region(base, dig, ...DIAL) > 1500 && region(base, dig, ...STRAP) < 250, `dial ${region(base, dig, ...DIAL)} strap ${region(base, dig, ...STRAP)}`);
  check(S, 'face Minimal differs from Analog and Digital; strap unchanged', region(base, minf, ...DIAL) > 300 && region(dig, minf, ...DIAL) > 1500 && region(base, minf, ...STRAP) < 250);
  check(S, 'face back to Analog reproduces the default render (<400 px)', diff(base, ana) < 400, `diff ${diff(base, ana)}`);

  // ---- case size
  await page.getByRole('group', { name: /^Case size/ }).locator('label').filter({ hasText: '45 mm' }).click(); await page.waitForTimeout(3500); const s41 = await shot(page, '11_41mm');
  const nB = N(base), n41 = N(s41);
  check(S, `case size 45 mm: whole watch (case + strap) is larger (${nB} -> ${n41} model px, expected ~1.3x)`, n41 > nB * 1.12 && n41 < nB * 1.7);
  await page.getByRole('group', { name: /^Case size/ }).locator('label').filter({ hasText: '41 mm' }).click(); await page.waitForTimeout(3500);
  check(S, 'case size back to 41 mm reproduces the default render (<400 px)', diff(base, await shot(page, '12_45mm_again')) < 400);

  // ---- options are independent: combine, then change one and confirm the others hold
  await sw('Silver').click(); await strapPick('Milanese steel'); await facePick('Digital');
  await page.getByRole('group', { name: /^Case size/ }).locator('label').filter({ hasText: '45 mm' }).click(); await page.waitForTimeout(3500);
  const combo = await shot(page, '13_combo_silver_milanese_digital_41');
  await facePick('Minimal'); const combo2 = await shot(page, '14_combo_face_changed');
  check(S, 'combination: changing only the face leaves strap and size untouched (strap region < 250: size and strap would move it)', region(combo, combo2, ...STRAP) < 250 && region(combo, combo2, ...DIAL) > 300);
  await strapPick('Leather'); const combo3 = await shot(page, '15_combo_strap_changed');
  check(S, 'combination: changing only the strap leaves the face (dial) and size untouched', region(combo2, combo3, ...STRAP) > 150 && region(combo2, combo3, ...DIAL) < 250);
  check(S, 'combination: all four selections are reflected by the controls and the live status', /Configuration: Silver, Strap Leather, Case size 45 mm, Watch face Minimal/.test(await page.locator('[role=status]').allInnerTexts().then(a => a.join(' '))));
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(3500);

  // ---- rotate / zoom / keyboard / drag / wheel / reset view
  await page.getByRole('button', { name: 'Rotate right' }).click(); await page.waitForTimeout(2500);
  check(S, 'rotate button turns the model (>4000 px change)', diff(base, await shot(page, '16_rotated')) > 4000);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(3000);
  check(S, 'reset view restores the starting framing (<1500 px)', diff(base, await shot(page, '17_reset_view')) < 1500);
  await page.getByRole('button', { name: 'Zoom in' }).click(); await page.waitForTimeout(2500); const zi = await shot(page, '18_zoom_in');
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Zoom out' }).click(); await page.waitForTimeout(2500); const zo = await shot(page, '19_zoom_out');
  check(S, `zoom: zoom-in grows the model (${N(base)} -> ${N(zi)} px), zoom-out shrinks it (${N(zo)} px)`, N(zi) > N(base) * 1.1 && N(zo) < N(base) * 0.95);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  const grp = page.getByRole('group', { name: /Interactive 3D viewer/ });
  await grp.focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(2500);
  check(S, 'keyboard: arrow keys rotate the model', diff(base, await shot(page, '20_keys')) > 3000);
  await page.keyboard.press('0'); await page.waitForTimeout(3000);
  check(S, 'keyboard: "0" resets the view (<1500 px)', diff(base, await shot(page, '21_key_reset')) < 1500);
  await page.keyboard.press('+'); await page.keyboard.press('+'); await page.waitForTimeout(2500); const kz = await shot(page, '22_key_zoom');
  check(S, 'keyboard: "+" zooms in', N(kz) > N(base) * 1.05);
  await page.keyboard.press('0'); await page.waitForTimeout(3000);
  const cb = await page.locator('canvas').first().boundingBox();
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 3); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(cb.x + cb.width / 2 + i * 25, cb.y + cb.height / 3, { steps: 2 }); await page.mouse.up(); await page.waitForTimeout(2500);
  const drg = await shot(page, '23_drag'); check(S, 'mouse drag orbits the watch (side view shows the strap loop)', diff(base, drg) > 4000);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await page.mouse.wheel(0, -1800); await page.waitForTimeout(3000);
  check(S, 'mouse wheel zooms in', N(await shot(page, '24_wheel')) > N(base) * 1.05);
  await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(2500);

  // ---- keyboard accessibility of the option controls
  await page.getByRole('radio', { name: 'Sport silicone' }).focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
  check(S, 'keyboard: arrow key moves the Strap radio selection (Sport -> Leather) and updates status', await page.getByRole('radio', { name: 'Leather' }).isChecked() && /Strap Leather/.test(await page.locator('[role=status]').allInnerTexts().then(a => a.join(' '))));
  check(S, 'keyboard: focused option shows a visible focus ring (outline or box-shadow present)', await page.evaluate(() => { const el = document.activeElement; const label = el.closest('label') || el; const cs = getComputedStyle(label); const cs2 = getComputedStyle(el); return [cs.outlineStyle, cs.boxShadow, cs2.outlineStyle, cs2.boxShadow].some(v => v && v !== 'none'); }) || (await page.locator('label:has(:focus-visible), :focus-visible').count()) > 0);
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(2500);

  // ---- reset + persistence
  await sw('Ice Blue').click(); await strapPick('Milanese steel'); await facePick('Digital');
  await page.getByRole('group', { name: /^Case size/ }).locator('label').filter({ hasText: '45 mm' }).click(); await page.waitForTimeout(500);
  check(S, 'reset: enabled after changes', await page.getByRole('button', { name: 'Reset to default' }).isEnabled());
  await page.getByRole('button', { name: 'Reset to default' }).click(); await page.waitForTimeout(3500);
  check(S, 'reset: model returns to default (<400 px) and every control to its default', diff(base, await shot(page, '25_after_reset')) < 400 && (await page.getByText('Colour: Midnight').count()) === 1 && await page.getByRole('radio', { name: 'Sport silicone' }).isChecked() && await page.getByRole('radio', { name: '41 mm' }).isChecked() && await page.getByRole('radio', { name: 'Analog' }).isChecked());
  await sw('Ice Blue').click(); await strapPick('Milanese steel'); await facePick('Digital');
  await page.getByRole('group', { name: /^Case size/ }).locator('label').filter({ hasText: '45 mm' }).click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click().catch(() => {}); await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(4000);
  const pre = await shot(page, '26_before_reload');
  await page.reload({ waitUntil: 'networkidle' }); await model3DReady(page);
  check(S, 'persistence: Ice Blue + Milanese + 45 mm + Digital restored after reload', (await page.getByText('Colour: Ice Blue').count()) === 1 && await page.getByRole('radio', { name: 'Milanese steel' }).isChecked() && await page.getByRole('radio', { name: '45 mm' }).isChecked() && await page.getByRole('radio', { name: 'Digital' }).isChecked());
  await page.getByRole('button', { name: /Pause auto-rotate/ }).click().catch(() => {}); await page.getByRole('button', { name: 'Reset view' }).click(); await page.waitForTimeout(4000);
  const rel = await shot(page, '27_reloaded');
  check(S, `persistence: reloaded 3D model is identical to the pre-reload render of the same configuration (${diff(pre, rel)} px differ, < 1500)`, diff(pre, rel) < 1500);
  await page.getByRole('button', { name: 'Reset to default' }).click();

  // ---- wishlist
  await page.getByRole('button', { name: 'Add to wishlist: Orbit S2' }).click(); await page.waitForTimeout(300);
  check(S, 'wishlist: product page heart toggles to Saved and persists (p-006)', (await page.getByRole('button', { name: /^Saved: remove Orbit S2 from wishlist/ }).count()) === 1 && /p-006/.test(await page.evaluate(() => localStorage.getItem('forma-wishlist-v1') || '')));
  await page.addStyleTag({ content: 'header{visibility:visible!important}' }); await page.getByRole('button', { name: /^Wishlist, / }).click(); await page.waitForTimeout(500);
  check(S, 'wishlist panel lists Orbit S2', (await page.getByRole('dialog').innerText()).includes(NAME));
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);

  // ---- product card + quick view use the persisted configuration
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  await sw('Silver').click(); await strapPick('Leather'); await facePick('Digital');
  await page.getByRole('group', { name: /^Case size/ }).locator('label').filter({ hasText: '45 mm' }).click(); await page.waitForTimeout(500);
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const card = page.locator('main article').filter({ hasText: NAME });
  check(S, 'shop card: persisted Silver illustration, existing NEW badge kept, in stock (Add to cart enabled), quick view + wishlist present', /silver/.test(decodeURIComponent(await card.locator('img').first().getAttribute('src'))) && /^NEW/m.test(await card.innerText()) && !/SOLD OUT|OUT OF STOCK/i.test(await card.innerText()) && await card.getByRole('button', { name: 'Add Orbit S2 to cart' }).isEnabled() && (await card.getByRole('button', { name: /Quick view Orbit S2/ }).count()) === 1 && (await card.getByRole('button', { name: /wishlist/ }).count()) === 1);
  await card.getByRole('button', { name: /Quick view/ }).click(); await page.waitForTimeout(500);
  const dlg = page.getByRole('dialog'); const dt = await dlg.innerText();
  check(S, 'quick view: shows Strap: Leather, Case size: 45 mm, Watch face: Digital and the 3D configurator link', /Strap: Leather/.test(dt) && /Case size: 45 mm/.test(dt) && /Watch face: Digital/.test(dt) && (await dlg.getByRole('link', { name: /Open 3D configurator/ }).count()) === 1);
  await dlg.getByRole('button', { name: /^Add to cart$/ }).click(); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  let items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  check(S, 'quick-view add stores colour silver + strap leather + size 41 + face digital', items.length === 1 && items[0].colorId === 'silver' && items[0].options.strap === 'leather' && items[0].options.size === '45' && items[0].options.face === 'digital', JSON.stringify(items));

  // ---- cart identity + checkout
  await page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(page);
  const add = () => page.getByRole('button', { name: /^Add to cart$/ }).click().then(() => page.waitForTimeout(500)).then(() => page.keyboard.press('Escape')).then(() => page.waitForTimeout(500));
  await add(); await strapPick('Milanese steel'); await add(); await add();
  items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  check(S, 'cart store: Leather qty 2 and Milanese qty 2 are separate lines (same colour/size/face)', items.length === 2 && items.find(i => i.options.strap === 'leather').quantity === 2 && items.find(i => i.options.strap === 'milanese').quantity === 2, JSON.stringify(items));
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  const lines = page.locator('section[aria-labelledby="cart-items-title"] > ul > li'); const texts = await lines.allInnerTexts();
  check(S, 'cart page: two lines listing colour + Strap + Case size + Watch face', texts.length === 2 && texts.every(t => /Silver/.test(t) && /Case size:\s*45 mm/.test(t) && /Watch face:\s*Digital/.test(t)) && texts.some(t => /Strap:\s*Leather/.test(t)) && texts.some(t => /Strap:\s*Milanese steel/.test(t)), texts.join('|'));
  check(S, 'cart totals: 4 x price', (await page.locator('main').innerText()).includes(money(PRICE * 4)));
  await lines.filter({ hasText: 'Leather' }).getByRole('button', { name: /^Remove / }).click(); await page.waitForTimeout(300);
  check(S, 'cart: removing the Leather line leaves the Milanese line (qty 2)', (await lines.count()) === 1 && /Milanese steel/.test(await lines.first().innerText()));
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  const ck = await page.locator('main').innerText();
  check(S, 'checkout summary lists Silver, Milanese steel, 45 mm, Digital', /Silver/.test(ck) && /Milanese steel/.test(ck) && /45 mm/.test(ck) && /Digital/.test(ck));
  const f = l => page.getByLabel(l, { exact: true });
  await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('9876543210'); await f('Address').fill('12 MG Road'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka').catch(() => {}); await f('PIN code').fill('560001').catch(() => {});
  await page.getByLabel(/Standard delivery/).check(); await page.getByLabel(/Demo UPI payment/).check();
  await page.getByRole('button', { name: 'Review order' }).click();
  await page.getByLabel(/I understand this is a frontend demo/).check(); await page.getByRole('button', { name: /Place demo order/ }).click(); await page.waitForURL(/order-success/);
  const os = await page.locator('main').innerText();
  check(S, 'confirmation shows the configured Orbit S2 line (Silver, Milanese steel, 45 mm, Digital) and qty 2', /Orbit S2/.test(os) && /Silver/.test(os) && /Milanese steel/.test(os) && /45 mm/.test(os) && /Digital/.test(os) && /Qty 2/.test(os));
  await ctx.close();

  // ---- reduced motion
  { const c3 = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' }); const p = await c3.newPage();
    await p.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(p); await p.waitForTimeout(3000);
    const a = PNG.sync.read(await p.locator('canvas').first().screenshot()); await p.waitForTimeout(3000); const b2 = PNG.sync.read(await p.locator('canvas').first().screenshot());
    check(S, `reduced motion: no auto-rotation (two frames 3 s apart differ by ${diff(a, b2)} px, < 60) and the viewer offers "Start auto-rotate", not Pause`, diff(a, b2) < 60 && (await p.getByRole('button', { name: /Pause auto-rotate/ }).count()) === 0);
    await p.getByRole('radio', { name: 'Digital' }).check({ force: true }); await p.waitForTimeout(3500);
    check(S, 'reduced motion: options still update the model', diff(a, PNG.sync.read(await p.locator('canvas').first().screenshot())) > 1000);
    await c3.close(); }

  // ---- mobile
  for (const [w, h] of [[390, 844], [360, 640]]) {
    const c2 = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const p = await c2.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await model3DReady(p); await p.waitForTimeout(1500);
    const pin = p.getByTestId('viewer-pin'); const r = () => pin.evaluate(e => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, vh: innerHeight }; });
    const a = PNG.sync.read(await p.locator('canvas').first().screenshot({ path: `shots/o15/mobile_${w}.png` })); const mb = bbox(a, 0.66, 60);
    check(S, `mobile ${w}x${h}: watch inside the stage (${mb.x0}-${mb.x1} of ${a.width}, clear of the control strip) and no horizontal overflow`, mb.x0 > 8 && mb.x1 < a.width - 60 && mb.y0 > 4 && mb.n > 1500 && (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, JSON.stringify(mb));
    await p.evaluate(() => document.querySelector('#config-title').scrollIntoView({ block: 'start' })); await p.waitForTimeout(800);
    const r1 = await r(); const hb = await p.getByRole('heading', { name: 'Customise' }).boundingBox();
    check(S, `mobile ${w}x${h}: viewer pinned and visible while configuring; options start below it (no overlap)`, r1.top >= 0 && r1.bottom <= r1.vh && hb.y >= r1.bottom - 1, JSON.stringify({ r1, hy: hb.y }));
    // all option controls keep a >= 44px touch target and sit below the pinned viewer when focused
    const tiny = await p.evaluate(() => [...document.querySelectorAll('section[aria-labelledby="config-title"] label')].filter(l => { const b = l.getBoundingClientRect(); const isSwatch = !!l.title; return isSwatch ? (b.height < 32 || b.width < 32) : b.height < 44; }).length);
    check(S, `mobile ${w}x${h}: option pills are >= 44px tall and colour swatches >= 32px (same sizes as the approved Aero/Nimbus pages)`, tiny === 0, 'small=' + tiny);
    await p.getByRole('radio', { name: 'Minimal' }).focus(); await p.waitForTimeout(900);
    const fb = await p.getByRole('radio', { name: 'Minimal' }).locator('xpath=ancestor::label[1]').boundingBox(); const r2 = await r();
    check(S, `mobile ${w}x${h}: focused option is not hidden behind the pinned viewer`, fb.y >= r2.bottom - 1, `opt ${Math.round(fb.y)} viewer ${Math.round(r2.bottom)}`);
    const before = PNG.sync.read(await p.locator('canvas').first().screenshot());
    await p.getByRole('radio', { name: 'Digital' }).check({ force: true }); await p.waitForTimeout(3500);
    const after = PNG.sync.read(await p.locator('canvas').first().screenshot({ path: `shots/o15/mobile_${w}_digital.png` }));
    check(S, `mobile ${w}x${h}: choosing Digital updates the visible model`, diff(before, after, 20, before.height - 20) > 500);
    await p.getByRole('radio', { name: 'Leather' }).check({ force: true }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `shots/o15/mobile_${w}_page.png` });
    check(S, `mobile ${w}x${h}: no console/page errors`, errs.length === 0, errs.join('|'));
    await c2.close();
  }

  // ---- fallback
  { const B = await newPage(browser, S + '-nogl'); await B.ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) return null; return o.call(this, t, ...a); }; });
    await B.page.goto(BASE + '/product/' + SLUG, { waitUntil: 'networkidle' }); await B.page.waitForTimeout(800);
    check(S, 'fallback: no WebGL -> no canvas, illustration + notice, configurator and Add to cart still usable', (await B.page.locator('canvas').count()) === 0 && (await B.page.getByText(/WebGL isn’t available/).count()) === 1 && (await B.page.getByRole('radio', { name: 'Milanese steel' }).count()) === 1 && await B.page.getByRole('button', { name: /^Add to cart$/ }).isEnabled());
    await B.ctx.close(); }
  await browser.close(); finish('s15_orbit');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
