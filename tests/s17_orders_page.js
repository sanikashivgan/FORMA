const { BASE, check, launch, newPage, model3DReady, finish, money } = require('./lib');
const S = 'orders-page';
(async () => {
  const browser = await launch();
  // ---- empty state
  { const { ctx, page } = await newPage(browser, S);
    const r = await page.goto(BASE + '/orders', { waitUntil: 'networkidle' });
    check(S, 'empty: /orders returns 200 with title "Demo order history" and one h1', r.status() === 200 && /Demo order history/.test(await page.title()) && (await page.locator('h1').count()) === 1);
    check(S, 'empty: useful empty state with link to the shop, demo notice shown, no order cards', /No demo orders yet/.test(await page.locator('main').innerText()) && (await page.getByRole('link', { name: 'Continue shopping' }).count()) === 1 && /Demo orders only/.test(await page.locator('main').innerText()) && (await page.getByTestId('order-card').count()) === 0);
    await ctx.close(); }
  // ---- populated through the real checkout (two orders)
  const { ctx, page } = await newPage(browser, S);
  const f = l => page.getByLabel(l, { exact: true });
  const place = async () => {
    await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
    await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('9876543210'); await f('Address').fill('12 MG Road'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka').catch(() => {}); await f('PIN code').fill('560001').catch(() => {});
    await page.getByLabel(/Standard delivery/).check(); await page.getByLabel(/Demo UPI payment/).check();
    await page.getByRole('button', { name: 'Review order' }).click();
    await page.getByLabel(/I understand this is a frontend demo/).check(); await page.getByRole('button', { name: /Place demo order/ }).click(); await page.waitForURL(/order-success/);
    return (await page.getByTestId('order-id').innerText()).trim();
  };
  // order 1: Vector Band configured (Volt / Large / Clock)
  await page.goto(BASE + '/product/vector-band', { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.addStyleTag({ content: 'header{visibility:hidden!important}' });
  await page.getByRole('group', { name: 'Vector Band colour' }).locator('label[title="Volt"]').click();
  await page.getByRole('group', { name: /^Band size/ }).locator('label').filter({ hasText: 'Large' }).click();
  await page.getByRole('group', { name: /^Screen/ }).locator('label').filter({ hasText: 'Clock' }).click();
  await page.getByRole('button', { name: /^Add to cart$/ }).click(); await page.waitForTimeout(500);
  const id1 = await place();
  // order 2: plain product without options
  await page.goto(BASE + '/product/dock-one', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /^Add to cart$/ }).click(); await page.waitForTimeout(500);
  const id2 = await place();
  check(S, 'checkout still ends on /order-success with a FORMA-DEMO order id (unchanged behaviour)', /^FORMA-DEMO-/.test(id1) && /^FORMA-DEMO-/.test(id2) && id1 !== id2, id1 + ' ' + id2);
  await page.goto(BASE + '/orders', { waitUntil: 'networkidle' });
  const cards = page.getByTestId('order-card');
  check(S, 'populated: two order cards, newest first', (await cards.count()) === 2 && (await cards.nth(0).innerText()).includes(id2) && (await cards.nth(1).innerText()).includes(id1));
  const c1 = await cards.nth(1).innerText();
  check(S, 'populated: order shows id, date, item name, colour, quantity and the saved configuration (Band size: Large, Screen: Clock)', c1.includes(id1) && /Vector Band/.test(c1) && /Volt/.test(c1) && /Qty 1/.test(c1) && /Band size: Large/.test(c1) && /Screen: Clock/.test(c1) && /\b20\d\d\b/.test(c1));
  check(S, 'populated: totals show subtotal, delivery and demo total (Vector Band ₹9,999 + delivery)', /Subtotal/.test(c1) && c1.includes(money(9999)) && /Delivery/.test(c1) && /Total \(demo\)/.test(c1) && /Simulated, no money moved/.test(c1));
  const c0 = await cards.nth(0).innerText();
  check(S, 'populated: option-less product shows no option text', /Dock One/.test(c0) && !/Band size|Screen:/.test(c0));
  // reload persistence + heading semantics
  await page.reload({ waitUntil: 'networkidle' });
  check(S, 'persistence: both orders survive a reload; headings are h1 > h2 (one h1)', (await page.getByTestId('order-card').count()) === 2 && (await page.locator('h1').count()) === 1 && (await page.locator('main article h2').count()) === 2);
  check(S, 'order-success for the latest order is unaffected (shows lastOrder)', await page.goto(BASE + '/order-success', { waitUntil: 'networkidle' }).then(async () => (await page.getByTestId('order-id').innerText()).trim() === id2));
  // robustness: corrupt / legacy data
  await page.evaluate(() => localStorage.setItem('forma-demo-orders-v1', JSON.stringify({ state: { lastOrder: null, history: [null, { id: 'bad' }, 'x'] }, version: 0 })));
  await page.goto(BASE + '/orders', { waitUntil: 'networkidle' });
  check(S, 'robustness: malformed saved history is ignored (empty state, no crash)', /No demo orders yet/.test(await page.locator('main').innerText()));
  await page.evaluate(() => localStorage.setItem('forma-demo-orders-v1', JSON.stringify({ state: { lastOrder: null, history: [{ id: 'FORMA-DEMO-20261201-AAAAA', createdAt: '2026-12-01T10:00:00.000Z', lines: [{ productId: 'p-003', slug: 'aero-one-wireless', name: 'Aero One Wireless', colorName: 'Cobalt', colorHex: '#397BFF', image: '/images/products/aero-one-wireless-cobalt.svg', quantity: 1, unitPrice: 24999, lineTotal: 24999 }], shipping: { fullName: 'A', email: 'a@b.c', phone: '1', address: 'x', city: 'y', state: 'z', pinCode: '1' }, deliveryMethod: 'standard', deliveryLabel: 'Standard delivery', paymentMethod: 'upi', paymentLabel: 'Demo UPI payment', couponCode: null, totals: { mrpTotal: 24999, productDiscount: 0, subtotal: 24999, couponDiscount: 0, deliveryFee: 0, total: 24999 }, isDemo: true }] }, version: 0 })));
  await page.goto(BASE + '/orders', { waitUntil: 'networkidle' });
  check(S, 'legacy order (no options field) still renders', /Aero One Wireless/.test(await page.locator('main').innerText()) && (await page.getByTestId('order-card').count()) === 1);
  // footer link + mobile layout
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.locator('footer').getByRole('link', { name: 'Demo order history' }).click(); await page.waitForURL(/\/orders/);
  check(S, 'footer link "Demo order history" navigates to /orders', /\/orders$/.test(page.url()));
  await ctx.close();
  for (const [w, h] of [[390, 844], [360, 640], [768, 1024]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 700 }); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('forma-demo-orders-v1', JSON.stringify({ state: { lastOrder: null, history: [{ id: 'FORMA-DEMO-20261201-BBBBB', createdAt: '2026-12-01T10:00:00.000Z', lines: [{ productId: 'p-007', slug: 'vector-band', name: 'Vector Band', colorName: 'Volt', colorHex: '#A5F07A', options: [{ label: 'Band size', value: 'Large' }, { label: 'Screen', value: 'Clock' }], image: '/images/products/vector-band-volt.svg', quantity: 2, unitPrice: 9999, lineTotal: 19998 }], shipping: { fullName: 'A', email: 'a@b.c', phone: '1', address: 'x', city: 'y', state: 'z', pinCode: '1' }, deliveryMethod: 'standard', deliveryLabel: 'Standard delivery', paymentMethod: 'upi', paymentLabel: 'Demo UPI payment', couponCode: null, totals: { mrpTotal: 19998, productDiscount: 0, subtotal: 19998, couponDiscount: 0, deliveryFee: 0, total: 19998 }, isDemo: true }] }, version: 0 })); } });
    await p.goto(BASE + '/orders', { waitUntil: 'networkidle' });
    check(S, `layout ${w}x${h}: order card visible, no horizontal overflow, no console errors`, (await p.getByTestId('order-card').count()) === 1 && (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0 && errs.length === 0, errs.join('|'));
    await c.close();
  }
  await browser.close(); finish('s17_orders_page');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
