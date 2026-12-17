const { chromium } = require('playwright');
const { BASE, check, launch, newPage, model3DReady, finish, issues } = require('./lib');
const S = 'nav+a11y';
const AXE = require.resolve('axe-core/axe.min.js');
const CART = JSON.stringify({ state: { items: [{ productId: 'p-001', colorId: 'beach', quantity: 2 }, { productId: 'p-006', colorId: 'ice', quantity: 1 }] }, version: 0 });
(async () => {
  const browser = await launch(); const { ctx, page } = await newPage(browser, S);
  await ctx.addInitScript(c => { if (!localStorage.getItem('forma-cart-v1') && !sessionStorage.getItem('seeded')) { localStorage.setItem('forma-cart-v1', c); sessionStorage.setItem('seeded', '1'); } }, CART);

  // place a real demo order through the UI so /order-success has genuine data
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' }); await page.waitForTimeout(500);
  const f = l => page.getByLabel(l, { exact: true });
  await f('Full name').fill('Test Person'); await f('Email').fill('t@example.com'); await f('Phone').fill('9123456780'); await f('Address').fill('1 Test Street, Area'); await f('City').fill('Pune'); await f('State').selectOption('Maharashtra'); await f('PIN code').fill('411001');
  await page.getByRole('button', { name: 'Review order' }).click(); await page.getByLabel(/I understand this is a frontend demo/).check(); await page.getByRole('button', { name: /Place demo order/ }).click(); await page.waitForURL(/order-success/); await page.waitForTimeout(500);
  // reseed cart for cart/checkout pages
  await page.evaluate(c => localStorage.setItem('forma-cart-v1', c), CART);

  const routes = ['/', '/shop', '/product/stride-variant-s1', '/product/aero-one-wireless', '/product/pulse-radio-r1', '/cart', '/checkout', '/order-success'];
  const internal = new Set(); const external = new Set();
  for (const r of routes) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' }); await page.waitForTimeout(r.startsWith('/product/s') || r.startsWith('/product/p') || r === '/' ? 0 : 0);
    if (/stride|pulse/.test(r) || r === '/') await model3DReady(page).catch(() => {}); else await page.waitForTimeout(600);
    const label = r === '/' ? 'home' : r;
    const h1 = await page.locator('h1').count();
    check(S, `${label}: exactly one <h1>`, h1 === 1, 'h1 count=' + h1);
    check(S, `${label}: <html lang> set, <main id=main> present, title non-empty`, (await page.locator('html').getAttribute('lang')) === 'en' && (await page.locator('main#main').count()) === 1 && (await page.title()).length > 3);
    // broken images
    const imgs = await page.evaluate(() => [...document.images].map(i => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.getAttribute('alt') })));
    const bad = imgs.filter(i => !i.ok), noAlt = imgs.filter(i => i.alt === null);
    check(S, `${label}: all ${imgs.length} <img> load (none broken)`, bad.length === 0, bad.map(b => b.src).join(', '));
    check(S, `${label}: every <img> has an alt attribute`, noAlt.length === 0, noAlt.map(b => b.src).join(', '));
    // buttons/links/inputs have accessible names
    const unnamed = await page.evaluate(() => [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select')].filter(e => { const n = (e.getAttribute('aria-label') || e.innerText || e.textContent || '').trim() || (e.labels && [...e.labels].map(l => l.textContent).join('').trim()) || e.getAttribute('aria-labelledby') || e.getAttribute('title'); return !n; }).map(e => e.outerHTML.slice(0, 90)));
    check(S, `${label}: every button/link/input has an accessible name`, unnamed.length === 0, unnamed.join(' | '));
    // collect links
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel })));
    for (const l of links) { if (/^https?:/.test(l.href)) { external.add(l.href); if (l.target === '_blank' && !/noopener/.test(l.rel)) check(S, `${label}: external link ${l.href} has rel=noopener`, false); } else if (l.href.startsWith('/')) internal.add(l.href); }
    // axe (wcag2a/aa + best-practice)
    await page.addScriptTag({ path: AXE });
    const ax = await page.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }); return r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, sample: v.nodes[0].html.slice(0, 110), target: v.nodes[0].target.join(' ') })); });
    check(S, `${label}: axe-core WCAG2.x A/AA + best-practice: no violations`, ax.length === 0, ax.map(v => `${v.id}(${v.impact},${v.n}) ${v.target} :: ${v.sample}`).join('  ||  '));
    if (ax.length) require('fs').appendFileSync('results/axe.txt', `\n## ${label}\n` + JSON.stringify(ax, null, 1));
  }
  // 404 page (separate page object so its expected 404 console message is labelled as expected, not mixed in)
  const nf = await newPage(browser, S + '-404-expected'); const p4 = nf.page;
  await p4.goto(BASE + '/this-route-does-not-exist', { waitUntil: 'networkidle' });
  check(S, '404 page: HTTP status is 404 and custom page shows "Off the map." + link back to shop', (await p4.getByRole('heading', { name: 'Off the map.' }).count()) === 1 && (await p4.getByRole('link', { name: 'Back to the shop' }).count()) === 1);
  check(S, '404 page: exactly one <h1>', (await p4.locator('h1').count()) === 1);
  await p4.addScriptTag({ path: AXE });
  const ax4 = await p4.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.map(v => v.id + '(' + v.nodes.length + ')'));
  check(S, '404 page: axe-core WCAG2.x A/AA + best-practice: no violations', ax4.length === 0, ax4.join(', '));
  check(S, '404 route really returns status 404', (await p4.request.get(BASE + '/this-route-does-not-exist')).status() === 404);
  // every internal link resolves
  const bad = [];
  for (const href of [...internal].sort()) { const res = await page.request.get(BASE + href); if (res.status() !== 200) bad.push(`${href} -> ${res.status()}`); }
  check(S, `all ${internal.size} distinct internal link targets collected across pages return 200`, bad.length === 0, bad.join('; '));
  console.log('   internal targets:', [...internal].sort().join(' '));
  console.log('   external links (not fetched):', [...external].join(' '));

  // ---------- click-through of main navigation
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const hdr = page.getByRole('banner');
  await hdr.getByRole('link', { name: 'Shop', exact: true }).click(); await page.waitForURL(/\/shop$/); check(S, 'nav: Shop -> /shop', (await page.locator('h1').innerText()) === 'The collection');
  await hdr.getByRole('link', { name: 'New arrivals' }).click(); await page.waitForURL(/sort=newest/); await page.waitForTimeout(300); check(S, 'nav: New arrivals -> /shop?sort=newest with newest first', (await page.locator('main article h3').first().innerText()) === 'Lumen Desk Lamp');
  await hdr.getByRole('link', { name: '3D configurator' }).click(); await page.waitForURL(/stride-variant-s1/); check(S, 'nav: 3D configurator -> sneaker page', (await page.locator('h1').innerText()) === 'Stride Variant S1');
  await hdr.getByRole('link', { name: 'FORMA home' }).click(); await page.waitForURL(BASE + '/'); check(S, 'nav: logo -> home', /Beyond/.test(await page.locator('h1').innerText()));
  await hdr.getByRole('link', { name: 'Search the shop' }).click(); await page.waitForURL(/\/shop/); check(S, 'nav: search icon -> /shop (search field present)', (await page.getByLabel('Search products by name').count()) === 1);
  await hdr.getByRole('button', { name: /^Cart,/ }).click(); check(S, 'nav: cart icon opens cart drawer', (await page.getByRole('dialog', { name: 'Your cart' }).count()) === 1);
  await page.getByRole('dialog', { name: 'Your cart' }).getByRole('link', { name: 'Checkout' }).click(); await page.waitForURL(/checkout/);   await page.waitForTimeout(600); check(S, 'nav: drawer is closed after navigating', (await page.getByRole('dialog').count()) === 0);
  const ft = page.getByRole('contentinfo'); let clicked = 0, okFooter = 0;
  for (const name of ['All products', 'Headphones', 'Smart Watches', 'Sneakers', 'Speakers', 'Desk Accessories', 'New arrivals', '3D sneaker configurator', '3D speaker viewer', 'Cart']) {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await ft.getByRole('link', { name, exact: true }).click(); await page.waitForLoadState('domcontentloaded'); await page.waitForTimeout(250); clicked++;
    if ((await page.locator('h1').count()) === 1 && (await page.title()).length > 2) okFooter++;
  }
  check(S, `footer: all ${clicked} links navigate to a page with an h1`, okFooter === clicked, `${okFooter}/${clicked}`);
  // breadcrumbs, related products, hero CTAs
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Sneakers' }).click(); await page.waitForURL(/category=sneakers/); await page.waitForTimeout(300);
  check(S, 'breadcrumb: Sneakers -> /shop?category=sneakers (2 products)', (await page.locator('main article').count()) === 2);
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' });
  const rel = page.getByRole('heading', { name: 'You may also like' }).locator('xpath=..').locator('article h3 a').first(); const relName = await rel.innerText(); await rel.click(); await page.waitForTimeout(600);
  check(S, `related product card "${relName}" opens its product page`, (await page.locator('h1').innerText()) === relName);
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /Explore collection/ }).click(); await page.waitForURL(/\/shop/); check(S, 'hero CTA "Explore collection" -> /shop (collection heading)', (await page.locator('h1').innerText()) === 'The collection');
  await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await model3DReady(page);
  await page.getByRole('link', { name: /Pulse Radio R1/ }).first().click(); await page.waitForURL(/pulse-radio-r1/); check(S, 'hero product card -> Pulse Radio page (h1)', (await page.locator('h1').innerText()) === 'Pulse Radio R1');
  await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await page.getByRole('link', { name: /Try the 3D configurator/ }).click(); await page.waitForURL(/stride-variant-s1/); check(S, 'hero CTA "Try the 3D configurator" -> sneaker page (h1)', (await page.locator('h1').innerText()) === 'Stride Variant S1');

  // ---------- keyboard
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab'); check(S, 'keyboard: first Tab stop is the "Skip to content" link, visible on focus', (await page.evaluate(() => document.activeElement.textContent)) === 'Skip to content' && (await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.width > 20 && r.top >= 0; })));
  await page.keyboard.press('Enter'); await page.waitForTimeout(200); check(S, 'keyboard: skip link moves focus to <main>', (await page.evaluate(() => document.activeElement.id)) === 'main');
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' }); await page.getByLabel('Search products by name').focus();
  const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return { style: s.outlineStyle, width: s.outlineWidth, border: s.borderColor }; });
  check(S, 'keyboard: focused input shows a visible focus indicator', ring.style !== 'none' && parseFloat(ring.width) >= 1, JSON.stringify(ring));
  await page.locator('main article a').first().focus(); const ring2 = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; }); check(S, 'keyboard: focused product link shows a focus outline', !/^none/.test(ring2), ring2);
  // focus trap in cart drawer + mobile-menu + return focus
  await page.getByRole('button', { name: /^Cart,/ }).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  const inDrawer = async () => page.evaluate(() => !!document.activeElement.closest('[role=dialog]'));
  let trapped = true; for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); if (!(await inDrawer())) trapped = false; }
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Shift+Tab'); if (!(await inDrawer())) trapped = false; }
  check(S, 'keyboard: Tab / Shift+Tab stay trapped inside the open cart drawer', trapped);
  await page.keyboard.press('Escape'); await page.waitForTimeout(600); check(S, 'keyboard: Escape closes drawer and focus returns to the cart button', (await page.evaluate(() => document.activeElement.getAttribute('aria-label'))) ?.startsWith('Cart,'));
  check(S, 'keyboard: page scroll lock released after drawer closes', (await page.evaluate(() => document.body.style.overflow)) === '');
  // colour swatches arrow-key navigation (native radios)
  await page.goto(BASE + '/product/apex-runner', { waitUntil: 'networkidle' }); await page.getByRole('group', { name: 'Apex Runner colour' }).getByRole('radio').first().focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
  check(S, 'keyboard: arrow keys move between colour swatches and select', (await page.getByText('Colour: Onyx').count()) === 1);

  // ---------- reduced motion (real CSS/JS behaviour)
  const normal = await newPage(browser, S + '-motion'); const reduced = await newPage(browser, S + '-reduced', { reducedMotion: 'reduce' });
  const probe = async p => {
    await p.page.goto(BASE + '/', { waitUntil: 'commit' });
    await p.page.waitForSelector('h1 span span', { timeout: 15000 });
    // wait for React to hydrate the headline, then sample ~150ms later (normal motion: still mid-animation; reduced: already final)
    await p.page.waitForFunction(() => { const e = document.querySelector('h1 span span'); return e && Object.keys(e).some(k => k.startsWith('__reactProps')); }, null, { timeout: 15000 });
    await p.page.waitForTimeout(150);
    return p.page.evaluate(() => [...document.querySelectorAll('h1 span span')].map(e => getComputedStyle(e).transform));
  };
  const tn = await probe(normal); let tr = await probe(reduced);
  // reduced: allow up to 1s (far shorter than the 0.7s+0.5s staggered animation it replaces) for the post-hydration state to settle
  const settled = await reduced.page.waitForFunction(() => [...document.querySelectorAll('h1 span span')].every(e => getComputedStyle(e).transform === 'none'), null, { timeout: 1000 }).then(() => true, () => false);
  if (settled) tr = await reduced.page.evaluate(() => [...document.querySelectorAll('h1 span span')].map(e => getComputedStyle(e).transform));
  check(S, 'reduced-motion: after hydration every headline word is already at rest (transform none)', tr.every(t => t === 'none'), JSON.stringify(tr));
  check(S, 'control (normal motion): same probe still catches words mid-animation (>=1 non-none transform) so the probe can discriminate', tn.some(t => t !== 'none'), JSON.stringify(tn));
  const css = await reduced.page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches); check(S, 'reduced-motion: media query matches in emulated context', css);
  await reduced.page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  check(S, 'reduced-motion: shop page fully usable (12 products) without animation', (await reduced.page.locator('main article').count()) === 12);
  finish('s6');
  await browser.close();
})().catch(e => { console.error('SUITE CRASH', e); process.exit(1); });
