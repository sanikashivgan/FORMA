const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const S = 'orders';
const KEY = 'forma-demo-orders-v1';
const readOrders = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
async function checkout(page) {
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  const f = l => page.getByLabel(l, { exact: true });
  await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('9876543210'); await f('Address').fill('12 MG Road, Indiranagar'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka'); await f('PIN code').fill('560038');
  await page.getByLabel(/Standard delivery/).check(); await page.getByLabel(/Demo UPI payment/).check();
  await page.getByRole('button', { name: 'Review order' }).click();
  await page.getByLabel(/I understand this is a frontend demo/).check();
  await page.getByRole('button', { name: /Place demo order/ }).click(); await page.waitForURL(/\/order-success$/); await page.waitForTimeout(400);
}
(async () => {
  const browser = await launch();
  // ---- 1. real order through the UI (product with no released options = pre-upgrade line shape)
  const a = await newPage(browser, S + '-create'); const ap = a.page;
  await ap.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(ap);
  await ap.getByRole('button', { name: /^Add to cart$/ }).click(); await ap.waitForTimeout(500); await ap.keyboard.press('Escape'); await ap.waitForTimeout(500);
  await checkout(ap);
  const st1 = await readOrders(ap);
  check(S, `store key "${KEY}" exists with state.lastOrder and state.history (array of 1)`, st1 && st1.state && st1.state.lastOrder && Array.isArray(st1.state.history) && st1.state.history.length === 1 && st1.state.lastOrder.id === st1.state.history[0].id, JSON.stringify(Object.keys((st1 || {}).state || {})));
  const real = st1.state.lastOrder;
  check(S, 'order id format FORMA-DEMO-YYYYMMDD-XXXXX and isDemo flag', /^FORMA-DEMO-\d{8}-[A-Z0-9]{5}$/.test(real.id) && real.isDemo === true, real.id);
  check(S, 'product with no released options: stored lines carry no options field (matches pre-upgrade shape)', real.lines.every(l => l.options === undefined));
  check(S, 'stored order has no card / CVV / UPI PIN / bank fields', !/cvv|cardnumber|cardNumber|upiPin|iban|accountNumber/i.test(JSON.stringify(st1)));
  await a.ctx.close();

  // ---- 2. seed realistic legacy data: lastOrder + history (3 orders, oldest first in time, newest first in array)
  const clone = o => JSON.parse(JSON.stringify(o));
  const legacyNew = Object.assign(clone(real), { id: 'FORMA-DEMO-20261205-QWE12', createdAt: '2026-12-05T09:30:00.000Z' });
  const legacyOld = Object.assign(clone(real), { id: 'FORMA-DEMO-20261128-ZXC98', createdAt: '2026-11-28T17:05:00.000Z' });
  const seed = { state: { lastOrder: legacyNew, history: [legacyNew, legacyOld] }, version: 0 };
  const b = await newPage(browser, S + '-legacy', { storageState: undefined }); const bp = b.page;
  await bp.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [KEY, JSON.stringify(seed)]);
  await bp.goto(BASE + '/order-success', { waitUntil: 'networkidle' });
  let body = await bp.locator('main').innerText();
  check(S, 'seeded lastOrder restores: confirmation shows its id, item, delivery and total', body.includes(legacyNew.id) && /Stride Variant S1/.test(body) && body.includes(String(real.totals.total.toLocaleString('en-IN'))), body.slice(0, 160).replace(/\n/g, ' '));
  check(S, 'restored confirmation has no "undefined"/"NaN" text and still shows the demo disclaimer', !/undefined|NaN/.test(body) && /demo/i.test(body));
  await bp.reload({ waitUntil: 'networkidle' });
  check(S, 'seeded lastOrder survives a reload', (await bp.locator('main').innerText()).includes(legacyNew.id));

  // ---- 3. place a NEW configured order on top of the legacy history
  await bp.goto(BASE + '/product/aero-one-wireless', { waitUntil: 'networkidle' }); await model3DReady(bp);
  await bp.locator('label[title="Glacier"]').first().click();
  await bp.getByRole('group', { name: /^Ear cushions/ }).getByText('Velour', { exact: true }).click();
  await bp.getByRole('button', { name: /^Add to cart$/ }).click(); await bp.waitForTimeout(500); await bp.keyboard.press('Escape'); await bp.waitForTimeout(500);
  await checkout(bp);
  body = await bp.locator('main').innerText();
  const st2 = await readOrders(bp); const h = st2.state.history;
  check(S, 'new order becomes lastOrder and confirmation shows its colour + cushion choice', st2.state.lastOrder.id !== legacyNew.id && body.includes(st2.state.lastOrder.id) && /Glacier/.test(body) && /Ear cushions:\s*Velour/.test(body));
  check(S, 'history is now 3 entries, newest first, order: new, legacyNew, legacyOld', h.length === 3 && h[0].id === st2.state.lastOrder.id && h[1].id === legacyNew.id && h[2].id === legacyOld.id, h.map(o => o.id).join(','));
  check(S, 'older seeded orders are preserved unchanged (deep-equal to the seed)', JSON.stringify(h[1]) === JSON.stringify(legacyNew) && JSON.stringify(h[2]) === JSON.stringify(legacyOld));
  check(S, 'new order stores options [{label,value}] and the cart was cleared', JSON.stringify(h[0].lines[0].options) === JSON.stringify([{ label: 'Ear cushions', value: 'Velour' }]) && (await bp.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items.length)) === 0);
  await bp.reload({ waitUntil: 'networkidle' });
  check(S, 'new lastOrder survives a reload and history still has 3 entries', (await bp.locator('main').innerText()).includes(st2.state.lastOrder.id) && (await readOrders(bp)).state.history.length === 3);
  await b.ctx.close();

  // ---- 4. history cap: 10 seeded + 1 new -> still 10, oldest dropped
  const many = Array.from({ length: 10 }, (_, i) => Object.assign(clone(real), { id: `FORMA-DEMO-20261101-AAA${String(i).padStart(2, '0')}`, createdAt: `2026-11-${String(10 + i).padStart(2, '0')}T10:00:00.000Z` }));
  const c = await newPage(browser, S + '-cap'); const cp = c.page;
  await cp.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [KEY, JSON.stringify({ state: { lastOrder: many[0], history: many }, version: 0 })]);
  await cp.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(cp);
  await cp.getByRole('button', { name: /^Add to cart$/ }).click(); await cp.waitForTimeout(500); await cp.keyboard.press('Escape'); await cp.waitForTimeout(500);
  await checkout(cp);
  const st3 = await readOrders(cp);
  check(S, 'history cap: 10 seeded + 1 new = 10 kept, newest first, oldest (AAA09) dropped', st3.state.history.length === 10 && st3.state.history[0].id === st3.state.lastOrder.id && !st3.state.history.some(o => o.id === many[9].id) && st3.state.history[9].id === many[8].id, st3.state.history.map(o => o.id.slice(-5)).join(','));
  await c.ctx.close();

  // ---- 5. corrupt / unrelated storage does not crash the confirmation page
  const d = await newPage(browser, S + '-corrupt'); const dp = d.page;
  await dp.addInitScript(([k]) => localStorage.setItem(k, '{not json'), [KEY]);
  await dp.goto(BASE + '/order-success', { waitUntil: 'networkidle' });
  check(S, 'corrupt saved order data: page falls back to the empty state, no crash', /No demo order found/.test(await dp.locator('main').innerText()) && (await dp.locator('h1').count()) === 1);
  await d.ctx.close();
  await browser.close(); finish('s10_orders');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
