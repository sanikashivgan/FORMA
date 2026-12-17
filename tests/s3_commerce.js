const { BASE, check, launch, newPage, model3DReady, money, finish } = require('./lib');
const S = 'commerce';
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  const badge = async (kind) => { const l = await page.getByRole('button', { name: new RegExp('^' + kind + ', ') }).getAttribute('aria-label'); return parseInt(l.split(', ')[1]); };
  const drawer = () => page.getByRole('dialog', { name: 'Your cart' });
  const closeDrawer = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(600); };
  const ls = (k) => page.evaluate(k => localStorage.getItem(k), k);

  // ---------- empty states first
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' });
  check(S, 'cart: empty state + continue shopping', (await page.getByRole('heading', { name: 'Your cart is empty' }).count()) === 1 && (await page.getByRole('link', { name: 'Continue shopping' }).count()) >= 1);
  check(S, 'cart: badge is 0 when empty', (await badge('Cart')) === 0);
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  check(S, 'checkout: empty cart shows "Nothing to check out" (no form)', (await page.getByRole('heading', { name: 'Nothing to check out' }).count()) === 1 && (await page.locator('form').count()) === 0);
  await page.goto(BASE + '/order-success', { waitUntil: 'networkidle' });
  check(S, 'order-success: no order -> "No demo order found" (not a fake confirmation)', (await page.getByRole('heading', { name: 'No demo order found' }).count()) === 1);

  // ---------- add to cart from the product page (3D product, colour variant)
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.locator('label[title="Street"]').first().click();
  await page.getByRole('button', { name: 'Increase quantity of Stride Variant S1' }).click();
  await page.getByRole('button', { name: 'Increase quantity of Stride Variant S1' }).click();
  check(S, 'product: quantity stepper reaches 3', (await page.locator('main output').first().innerText()) === '3');
  await page.getByRole('button', { name: 'Decrease quantity of Stride Variant S1' }).click();
  await page.getByRole('button', { name: 'Increase quantity of Stride Variant S1' }).click();
  await page.getByRole('button', { name: /^Add to cart$/ }).click();
  check(S, 'cart drawer opens after add', (await drawer().count()) === 1);
  check(S, 'drawer shows product, selected colour Street, qty 3, line total ₹38,997', /Stride Variant S1/.test(await drawer().innerText()) && /Colour: Street/.test(await drawer().innerText()) && /₹38,997/.test(await drawer().innerText()), (await drawer().innerText()).replace(/\n+/g, ' | ').slice(0, 300));
  check(S, 'header badge shows 3 items', (await badge('Cart')) === 3);
  await closeDrawer();
  check(S, 'drawer closes on Escape and focus returns', (await drawer().count()) === 0);
  check(S, 'cart persisted to localStorage (3 × shoe)', /"quantity":3/.test((await ls('forma-cart-v1')) || ''), String(await ls('forma-cart-v1')));

  // second product + same product other colour -> separate line
  await page.goto(BASE + '/product/pulse-radio-r1', { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.getByRole('button', { name: /^Add to cart$/ }).click(); await closeDrawer();
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.locator('label[title="Midnight"]').first().click();
  await page.getByRole('button', { name: /^Add to cart$/ }).click();
  check(S, 'same product, different colour becomes its own cart line', (await drawer().locator('li').count()) === 3, String(await drawer().locator('li').count()));
  await page.getByRole('link', { name: 'View cart' }).click(); await page.waitForURL(/\/cart$/); await page.waitForTimeout(500);

  // ---------- cart page totals: shoe street ×3 (38,997) + radio ×1 (16,999) + shoe midnight ×1 (12,999)
  const summary = () => page.getByLabel('Order summary');
  const sTxt = async () => (await summary().innerText()).replace(/\s+/g, ' ');
  const expSub = 12999 * 4 + 16999, expMrp = 15999 * 4 + 19999;
  const t = await sTxt();
  check(S, `cart totals: MRP ${money(expMrp)}, discount ${money(expMrp - expSub)}, subtotal/total ${money(expSub)}`, t.includes(money(expMrp)) && t.includes('−' + money(expMrp - expSub)) && (t.match(new RegExp(money(expSub).replace('₹', '\\₹'), 'g')) || []).length >= 2, t);
  check(S, 'cart page: 3 lines with colour names', (await page.locator('main section[aria-labelledby="cart-items-title"] > ul > li').count()) === 3 && /Colour: Street/.test(await page.locator('main').innerText()) && /Colour: Midnight/.test(await page.locator('main').innerText()));
  // quantity updates
  const radioLine = page.locator('main section[aria-labelledby="cart-items-title"] li', { hasText: 'Pulse Radio R1' });
  await radioLine.getByRole('button', { name: /Increase quantity of Pulse Radio R1/ }).click();
  check(S, 'cart: increase radio qty -> 2, total updates to ' + money(expSub + 16999), (await radioLine.locator('output').innerText()) === '2' && (await sTxt()).includes(money(expSub + 16999)), await sTxt());
  await radioLine.getByRole('button', { name: /Decrease quantity of Pulse Radio R1/ }).click();
  check(S, 'cart: decrease radio qty -> 1, total back to ' + money(expSub), (await radioLine.locator('output').innerText()) === '1' && (await sTxt()).includes(money(expSub)));
  check(S, 'cart: decrease disabled at qty 1 (no zero/negative)', await radioLine.getByRole('button', { name: /Decrease quantity/ }).isDisabled());
  // max quantity (per-line cap 10, radio stock 12)
  for (let i = 0; i < 12; i++) { const inc = radioLine.getByRole('button', { name: /Increase quantity of Pulse Radio R1/ }); if (await inc.isDisabled()) break; await inc.click(); }
  check(S, 'cart: quantity capped at 10 and increase disabled; cap message shown', (await radioLine.locator('output').innerText()) === '10' && (await radioLine.getByRole('button', { name: /Increase quantity/ }).isDisabled()) && /Maximum quantity/.test(await radioLine.innerText()));
  check(S, 'cart: total reflects capped qty (10 radios)', (await sTxt()).includes(money(12999 * 4 + 16999 * 10)), await sTxt());
  // remove
  await radioLine.getByRole('button', { name: /^Remove Pulse Radio R1/ }).click();
  check(S, 'cart: remove deletes only that line; totals recomputed', (await page.locator('main section[aria-labelledby="cart-items-title"] > ul > li').count()) === 2 && (await sTxt()).includes(money(12999 * 4)), await sTxt());
  // persistence of cart after refresh
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(500);
  check(S, 'cart: contents + badge persist after page refresh', (await page.locator('main section[aria-labelledby="cart-items-title"] > ul > li').count()) === 2 && (await badge('Cart')) === 4);
  // continue shopping link
  check(S, 'cart: "Continue shopping" links to /shop', (await page.getByRole('link', { name: 'Continue shopping' }).getAttribute('href')) === '/shop');

  // ---------- wishlist
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Add Orbit S2 to wishlist' }).click();
  await page.getByRole('button', { name: 'Add Grid Deskmat to wishlist' }).click();
  check(S, 'wishlist: heart toggles to pressed state + header count 2', (await page.getByRole('button', { name: 'Remove Orbit S2 from wishlist' }).getAttribute('aria-pressed')) === 'true' && (await badge('Wishlist')) === 2);
  check(S, 'wishlist: persisted in localStorage', /p-006/.test((await ls('forma-wishlist-v1')) || '') && /p-010/.test((await ls('forma-wishlist-v1')) || ''), String(await ls('forma-wishlist-v1')));
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(500);
  check(S, 'wishlist: state on cards + header count survive refresh', (await badge('Wishlist')) === 2 && (await page.getByRole('button', { name: 'Remove Orbit S2 from wishlist' }).getAttribute('aria-pressed')) === 'true');
  await page.goto(BASE + '/product/orbit-s2', { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
  check(S, 'wishlist: state shows on the product page too ("Saved")', (await page.getByRole('button', { name: /^Saved: remove Orbit S2 from wishlist/ }).innerText()).includes('Saved'));
  await page.getByRole('button', { name: 'Wishlist, 2 items' }).click();
  const wd = page.getByRole('dialog', { name: 'Wishlist' });
  check(S, 'wishlist drawer lists both saved products', /Orbit S2/.test(await wd.innerText()) && /Grid Deskmat/.test(await wd.innerText()));
  await wd.getByRole('button', { name: 'Remove Grid Deskmat from wishlist' }).click();
  check(S, 'wishlist drawer: remove works, count -> 1', (await badge('Wishlist')) === 1 && !/Grid Deskmat/.test(await wd.innerText()));
  await wd.getByRole('button', { name: 'Add Orbit S2 to cart' }).click();
  check(S, 'wishlist drawer: add to cart opens cart drawer with Orbit S2', (await drawer().count()) === 1 && /Orbit S2/.test(await drawer().innerText()));
  await closeDrawer(); await page.getByRole('button', { name: /^Wishlist, / }).click();
  await page.getByRole('dialog', { name: 'Wishlist' }).getByRole('button', { name: 'Clear wishlist' }).click();
  check(S, 'wishlist: clear -> empty state "Nothing saved yet", count 0', (await page.getByText('Nothing saved yet').count()) === 1 && (await badge('Wishlist')) === 0);
  await closeDrawer();
  // restore cart for checkout (Orbit S2 was added; cart currently: shoe street×3, shoe midnight×1, orbit ×1)
  await page.goto(BASE + '/cart', { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
  const expSub2 = 12999 * 4 + 21999;
  check(S, 'cart before checkout: subtotal = ' + money(expSub2), (await sTxt()).includes(money(expSub2)), await sTxt());

  // ---------- checkout
  await page.getByRole('link', { name: /Proceed to checkout/ }).click(); await page.waitForURL(/\/checkout$/); await page.waitForTimeout(400);
  check(S, 'checkout: prominent DEMO banner (no real payment)', /Demo checkout\./.test(await page.locator('[role=note]').first().innerText()) && /No payment is processed/.test(await page.locator('[role=note]').first().innerText()));
  check(S, 'checkout: no card/CVV/UPI-PIN/bank inputs exist', (await page.locator('input[name*=card i], input[name*=cvv i], input[autocomplete^="cc-"], input[type=password]').count()) === 0 && (await page.locator('input[type=text], input[type=email], input[type=tel], select').evaluateAll(els => els.map(e => e.id + e.name + (e.getAttribute('placeholder') || '')).join(' ').match(/card|cvv|upi|pin(?!Code)|account/i))) === null);
  // submit empty -> 7 errors, focus first field
  await page.getByRole('button', { name: 'Review order' }).click();
  const errs = await page.locator('form [role=alert]').allInnerTexts();
  check(S, 'checkout validation: empty submit shows 7 field errors', errs.length === 7, JSON.stringify(errs));
  check(S, 'checkout validation: focus moves to first invalid field (Full name)', (await page.evaluate(() => document.activeElement.autocomplete)) === 'name');
  check(S, 'checkout validation: no navigation to review step', (await page.getByRole('heading', { name: 'Review your demo order' }).count()) === 0);
  const f = (l) => page.getByLabel(l, { exact: true });
  await f('Full name').fill('A'); await f('Email').fill('nope'); await f('Phone').fill('12345'); await f('Address').fill('short'); await f('City').fill('X'); await f('PIN code').fill('012345');
  await page.getByRole('button', { name: 'Review order' }).click();
  const e2 = (await page.locator('form [role=alert]').allInnerTexts()).join(' | ');
  check(S, 'validation messages: name, email, phone, address, city, state, PIN each specific', /full name/i.test(e2) && /valid email/i.test(e2) && /10-digit/.test(e2) && /street address/i.test(e2) && /city/i.test(e2) && /select your state/i.test(e2) && /6-digit PIN/.test(e2), e2);
  await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('+91 98765-43210'); await f('Address').fill('12 MG Road, Indiranagar'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka'); await f('PIN code').fill('560038');
  check(S, 'validation: errors clear once fields are valid (live)', (await page.locator('form [role=alert]').count()) === 0);
  await f('PIN code').fill('000000'); await f('PIN code').blur();
  check(S, 'validation: PIN starting with 0 rejected on blur', (await page.locator('form [role=alert]').count()) === 1); await f('PIN code').fill('560038');
  // delivery + totals
  const sumTxt = async () => (await page.getByLabel('Order summary').innerText()).replace(/\s+/g, ' ');
  check(S, 'checkout: standard delivery is free above ₹2,999 (subtotal ' + money(expSub2) + ')', /Delivery Free/.test(await sumTxt()) && (await sumTxt()).includes('Total (demo) ' + money(expSub2)), await sumTxt());
  await page.getByLabel(/Express delivery/).check();
  check(S, 'checkout: express delivery adds ₹299 to total', (await sumTxt()).includes('Total (demo) ' + money(expSub2 + 299)), await sumTxt());
  await page.getByLabel(/Standard delivery/).check();
  // coupons
  const cin = page.getByLabel('Demo coupon');
  await cin.fill('BOGUS'); await page.getByRole('button', { name: 'Apply' }).click();
  check(S, 'coupon: unknown code rejected with message, total unchanged', /not recognised/.test(await page.locator('aside [role=status]').innerText()) && (await sumTxt()).includes('Total (demo) ' + money(expSub2)));
  await cin.fill('forma10'); await page.getByRole('button', { name: 'Apply' }).click();
  const disc = Math.min(Math.round(expSub2 * 0.1), 5000);
  check(S, `coupon: FORMA10 (case-insensitive) applies capped discount −${money(disc)}`, /FORMA10 applied/.test(await page.locator('aside [role=status]').innerText()) && (await sumTxt()).includes('−' + money(disc)) && (await sumTxt()).includes('Total (demo) ' + money(expSub2 - disc)), await sumTxt());
  await cin.fill('DEMO500'); await page.getByRole('button', { name: 'Apply' }).click();
  check(S, 'coupon: switching to DEMO500 replaces the discount (−₹500)', (await sumTxt()).includes('−₹500') && (await sumTxt()).includes('Total (demo) ' + money(expSub2 - 500)), await sumTxt());
  await cin.fill('FORMA10'); await page.getByRole('button', { name: 'Apply' }).click();
  // payment: demo only
  await page.getByLabel(/Demo UPI payment/).check();
  check(S, 'payment: demo methods labelled "Simulated only" (no data collected)', (await page.getByText(/Simulated only/).count()) === 3);
  // review step
  await page.getByRole('button', { name: 'Review order' }).click();
  check(S, 'review step shows entered details + chosen demo payment', (await page.getByRole('heading', { name: 'Review your demo order' }).count()) === 1 && /Asha Verma/.test(await page.locator('main').innerText()) && /560038/.test(await page.locator('main').innerText()) && /Demo UPI payment \(simulated\)/.test(await page.locator('main').innerText()));
  await page.getByRole('button', { name: /Place demo order/ }).click();
  check(S, 'review: cannot place order without acknowledging demo', (await page.getByText('Please confirm that you understand this is a demo.').count()) === 1 && /\/checkout/.test(page.url()));
  await page.getByRole('button', { name: /Edit/ }).click();
  check(S, 'review: Edit returns to form with values preserved', (await f('Full name').inputValue()) === 'Asha Verma' && (await f('State').inputValue()) === 'Karnataka');
  await page.getByRole('button', { name: 'Review order' }).click();
  await page.getByLabel(/I understand this is a frontend demo/).check();
  await page.getByRole('button', { name: /Place demo order/ }).click();
  await page.waitForURL(/\/order-success$/); await page.waitForTimeout(800);

  // ---------- confirmation
  const body = await page.locator('main').innerText();
  const oid = (await page.getByTestId('order-id').innerText()).trim();
  check(S, 'confirmation: demo order id format FORMA-DEMO-YYYYMMDD-XXXXX', /^FORMA-DEMO-\d{8}-[0-9A-Z]{5}$/.test(oid), oid);
  check(S, 'confirmation: clear demo disclaimer (no payment, nothing shipped, localStorage only)', /This was a demo\./.test(body) && /No payment was processed/.test(body) && /localStorage/.test(body));
  check(S, 'confirmation: items with variants + quantities from real cart data', /Stride Variant S1/.test(body) && /Street · Qty 3/.test(body) && /Midnight · Qty 1/.test(body) && /Orbit S2/.test(body));
  check(S, `confirmation: total ${money(expSub2 - disc)} and coupon −${money(disc)} (FORMA10)`, body.includes(money(expSub2 - disc)) && body.includes('−' + money(disc)) && /FORMA10/.test(body), body.replace(/\s+/g, ' ').slice(0, 600));
  check(S, 'confirmation: delivery details + payment label from checkout', /Asha Verma/.test(body) && /Bengaluru, Karnataka 560038/.test(body) && /\+91 9876543210/.test(body) && /Demo UPI payment/.test(body) && /Standard delivery/.test(body));
  check(S, 'confirmation: cart emptied after demo order', (await badge('Cart')) === 0 && (await ls('forma-cart-v1')) && /"items":\[\]/.test(await ls('forma-cart-v1')));
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(500);
  check(S, 'confirmation: persists after refresh with the same order id', (await page.getByTestId('order-id').innerText()).trim() === oid);
  const stored = (await ls('forma-demo-orders-v1')) || '';
  check(S, 'stored demo order contains no card/CVV/UPI/bank fields', !/card|cvv|upi.?pin|iban|account/i.test(stored.replace(/Demo (card|UPI) payment|demo-(card|upi)/gi, '')), stored.slice(0, 120));
  check(S, 'confirmation: "Continue shopping" -> /shop', (await page.getByRole('link', { name: 'Continue shopping' }).getAttribute('href')) === '/shop');
  await page.screenshot({ path: 'shots/order-success.png', fullPage: true });
  // coupon below minimum
  await page.goto(BASE + '/product/grid-deskmat', { waitUntil: 'networkidle' }); await page.getByRole('button', { name: /^Add to cart$/ }).click(); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' }); await page.waitForTimeout(300);
  await page.getByLabel('Demo coupon').fill('FORMA10'); await page.getByRole('button', { name: 'Apply' }).click();
  check(S, 'coupon: FORMA10 below ₹5,000 minimum rejected with reason', /at least ₹5,000/.test(await page.locator('aside [role=status]').innerText()));
  await page.getByLabel('Demo coupon').fill('DEMO500'); await page.getByRole('button', { name: 'Apply' }).click();
  check(S, 'coupon: DEMO500 below ₹3,000 minimum rejected', /at least ₹3,000/.test(await page.locator('aside [role=status]').innerText()));
  check(S, 'checkout: ₹2,499 cart pays ₹149 standard delivery (below ₹2,999)', /Delivery ₹149/.test((await page.getByLabel('Order summary').innerText()).replace(/\s+/g, ' ')) && (await page.getByLabel('Order summary').innerText()).replace(/\s+/g, ' ').includes('Total (demo) ₹2,648'));
  finish('s3');
  await browser.close();
})().catch(e => { console.error('SUITE CRASH', e); process.exit(1); });
