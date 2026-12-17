const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const S = 'cards-quickview-legacy';
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  // configure Aero on its product page
  await page.goto(BASE + '/product/aero-one-wireless', { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.locator('label[title="Glacier"]').first().click();
  await page.getByRole('group', { name: /^Ear cushions/ }).getByText('Breathable mesh', { exact: true }).click();
  // product card on /shop uses the persisted configuration
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const card = page.locator('main article').filter({ hasText: 'Aero One Wireless' });
  check(S, 'product card shows the persisted Glacier swatch image', /glacier/.test(decodeURIComponent(await card.locator('img').first().getAttribute('src'))));
  await card.getByRole('button', { name: 'Add Aero One Wireless to cart' }).click(); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  let items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  check(S, 'card add-to-cart stores the configured options (glacier + mesh)', items.length === 1 && items[0].colorId === 'glacier' && items[0].options.cushion === 'mesh', JSON.stringify(items));
  // quick view
  await card.getByRole('button', { name: /Quick view/ }).click(); await page.waitForTimeout(500);
  const dlg = page.getByRole('dialog');
  check(S, 'quick view shows current configuration text and 3D configurator link', /Ear cushions: Breathable mesh/.test(await dlg.innerText()) && (await dlg.getByRole('link', { name: /Open 3D configurator/ }).count()) === 1);
  await dlg.getByRole('button', { name: /^Add to cart$/ }).click(); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  check(S, 'quick-view add merges into the same configured line (qty 2, still one line)', items.length === 1 && items[0].quantity === 2, JSON.stringify(items));
  // a product WITHOUT released options must not get an options field
  const nim = page.locator('main article').filter({ hasText: 'Apex Runner' });
  await nim.getByRole('button', { name: 'Add Apex Runner to cart' }).click(); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  items = await page.evaluate(() => JSON.parse(localStorage.getItem('forma-cart-v1')).state.items);
  const n = items.find(i => i.productId !== items[0].productId);
  check(S, 'product without released options gets no options field and no invented option text in the cart', n && n.options === undefined);
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  const t = (await page.locator('section[aria-labelledby="cart-items-title"] > ul > li').allInnerTexts()).join(' || ').replace(/\n+/g, ' ');
  check(S, 'cart: Aero line shows Glacier + Breathable mesh; Apex line shows only colour', /Aero One Wireless.*Colour: Glacier.*Ear cushions:\s*Breathable mesh/.test(t) && /Apex Runner.*Colour: Volt/.test(t) && !/Apex Runner.*(Midsole|Laces):/.test(t), t);
  // 3D page of an unreleased-model product: honest illustration, no option controls
  await page.goto(BASE + '/product/apex-runner', { waitUntil: 'networkidle' });
  check(S, 'unreleased 3D product (Apex Runner): illustration notice, no canvas, no option groups (colour only)', (await page.locator('canvas').count()) === 0 && (await page.getByText(/Illustration\. A 3D model isn’t available/).count()) === 1 && (await page.getByRole('group', { name: /^(Midsole|Laces)/ }).count()) === 0);
  await ctx.close();
  // older saved ORDER (no options on lines) still renders on the confirmation page
  const o = await newPage(browser, S + '-legacy-order'); const op = o.page;
  await op.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); const ord = { id: 'FORMA-DEMO-20261201-AAAAA', createdAt: '2026-12-01T10:00:00.000Z', lines: [{ productId: 'p-003', slug: 'aero-one-wireless', name: 'Aero One Wireless', colorName: 'Cobalt', colorHex: '#397BFF', image: '/images/products/aero-one-wireless-cobalt.svg', quantity: 1, unitPrice: 24999, lineTotal: 24999 }], shipping: { fullName: 'A B', email: 'a@b.co', phone: '9876543210', address: '1 Road', city: 'X', state: 'Karnataka', pin: '560001' }, deliveryMethod: 'standard', deliveryLabel: 'Standard delivery', paymentMethod: 'demo-upi', paymentLabel: 'Demo UPI payment', couponCode: null, totals: { mrpTotal: 29999, productDiscount: 5000, subtotal: 24999, couponDiscount: 0, deliveryFee: 0, total: 24999 }, isDemo: true }; localStorage.setItem('forma-demo-orders-v1', JSON.stringify({ state: { lastOrder: ord, history: [ord] }, version: 0 })); } });
  await op.goto(BASE + '/order-success', { waitUntil: 'networkidle' });
  const body = await op.locator('main').innerText();
  check(S, 'legacy order (lines without options) renders confirmation: id, name, colour, total', /FORMA-DEMO-20261201-AAAAA/.test(body) && /Aero One Wireless/.test(body) && /Cobalt/.test(body) && /24,999/.test(body), body.slice(0, 200).replace(/\n/g, ' '));
  await o.ctx.close();
  await browser.close(); finish('s9_cards');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
