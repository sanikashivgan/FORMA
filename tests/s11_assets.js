const { BASE, check, launch, newPage, finish } = require('./lib');
const S = 'illustrations';
(async () => {
  const browser = await launch();
  const { ctx, page } = await newPage(browser, S);
  const resp = new Map();
  page.on('response', r => { const u = new URL(r.url()); if (u.pathname.startsWith('/images/products/')) resp.set(u.pathname, { status: r.status(), type: r.headers()['content-type'] }); });
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  const cards = page.locator('main article');
  const n = await cards.count();
  const bad = [];
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i);
    const name = (await card.locator('h3').first().innerText()).trim();
    const slug = (await card.locator('a[href^="/product/"]').first().getAttribute('href')).split('/').pop();
    const swatches = card.locator('label[title]');
    const sc = await swatches.count();
    const src0 = decodeURIComponent(await card.locator('img').first().getAttribute('src'));
    const m0 = src0.match(/\/images\/products\/([a-z0-9-]+?)-([a-z]+)\.svg/);
    if (!m0 || !src0.includes(slug)) bad.push(`${name}: default image ${src0}`);
    for (let k = 0; k < sc; k++) {
      await swatches.nth(k).click(); await page.waitForTimeout(150);
      const title = await swatches.nth(k).getAttribute('title');
      const s = decodeURIComponent(await card.locator('img').first().getAttribute('src'));
      if (!s.endsWith(`${slug}-${title.toLowerCase().replace(/\s+/g, '-')}.svg`) && !new RegExp(`${slug}-[a-z-]+\\.svg$`).test(s)) bad.push(`${name}/${title}: ${s}`);
      else if (k > 0 && s === src0) bad.push(`${name}/${title}: image did not change`);
    }
  }
  check(S, `shop: all ${n} cards show their own product image, and every swatch swaps to a different image`, n === 12 && bad.length === 0, bad.join(' ; '));
  await page.waitForTimeout(600);
  const entries = [...resp.entries()];
  const failed = entries.filter(([, v]) => v.status !== 200 || !/image\/svg\+xml/.test(v.type || ''));
  check(S, `every /images/products request returned 200 image/svg+xml (${entries.length} files requested on /shop)`, entries.length >= 12 && failed.length === 0, JSON.stringify(failed));
  const broken = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
  check(S, 'shop: no broken <img> (naturalWidth > 0 for all loaded images)', broken.length === 0, broken.join());
  // radio colours (new files)
  const radio = cards.filter({ hasText: 'Pulse Radio R1' });
  const rsw = await radio.locator('label[title]').evaluateAll(els => els.map(e => e.title));
  check(S, 'Pulse Radio card offers Graphite, Sand, Ember, Ice', JSON.stringify(rsw) === JSON.stringify(['Graphite', 'Sand', 'Ember', 'Ice']), JSON.stringify(rsw));
  for (const c of ['sand', 'ember', 'ice']) { await radio.locator(`label[title="${c[0].toUpperCase() + c.slice(1)}"]`).click(); await page.waitForTimeout(200); const s = await radio.locator('img').first().getAttribute('src'); check(S, `Pulse Radio ${c}: card image is pulse-radio-r1-${c}.svg and it loads`, s.endsWith(`pulse-radio-r1-${c}.svg`) && (await radio.locator('img').first().evaluate(i => i.complete && i.naturalWidth > 0))); }
  // other screens: cart, checkout, wishlist drawer, quick view, order success
  await radio.locator('label[title="Ember"]').click();
  await radio.getByRole('button', { name: 'Add Pulse Radio R1 to cart' }).click(); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await radio.getByRole('button', { name: /wishlist/i }).first().click(); await page.waitForTimeout(300);
  await radio.getByRole('button', { name: /Quick view/ }).click(); await page.waitForTimeout(500);
  const qv = decodeURIComponent(await page.getByRole('dialog').locator('img').first().getAttribute('src'));
  check(S, 'quick view shows the selected (Ember) radio image', /pulse-radio-r1-ember\.svg/.test(qv), qv);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  for (const [route, label] of [['/cart', 'cart'], ['/checkout', 'checkout summary']]) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    const srcs = await page.locator('main img').evaluateAll(els => els.map(e => [decodeURIComponent(e.getAttribute('src')), e.complete && e.naturalWidth > 0]));
    check(S, `${label}: line image is the Ember radio illustration and loaded`, srcs.some(([s, ok]) => /pulse-radio-r1-ember\.svg/.test(s) && ok), JSON.stringify(srcs));
  }
  await page.getByRole('button', { name: /^Open wishlist|Wishlist/ }).first().click().catch(() => {}); await page.waitForTimeout(500);
  const wl = await page.getByRole('dialog').locator('img').evaluateAll(els => els.map(e => [decodeURIComponent(e.getAttribute('src')), e.complete && e.naturalWidth > 0]));
  check(S, 'wishlist drawer: item image loads and belongs to Pulse Radio', wl.length >= 1 && wl.every(([s, ok]) => /pulse-radio-r1/.test(s) && ok), JSON.stringify(wl));
  await page.keyboard.press('Escape');
  // product pages: every one of the 12 shows its own illustration or canvas, no broken images
  const slugs = await (async () => { await page.goto(BASE + '/shop', { waitUntil: 'networkidle' }); return page.locator('main article a[href^="/product/"]').evaluateAll(a => [...new Set(a.map(x => x.getAttribute('href')))]); })();
  const prob = [];
  for (const href of slugs) { await page.goto(BASE + href, { waitUntil: 'networkidle' }); await page.waitForTimeout(400); const b = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)); if (b.length) prob.push(href + ' ' + b.join()); const has = (await page.locator('canvas').count()) + (await page.locator(`main img[src*="${href.split('/').pop()}"]`).count()); if (!has) prob.push(href + ' shows neither canvas nor its illustration'); }
  check(S, `all ${slugs.length} product pages: own illustration or 3D canvas present, no broken images`, slugs.length === 12 && prob.length === 0, prob.join(' ; '));
  await ctx.close(); await browser.close(); finish('s11_assets');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
