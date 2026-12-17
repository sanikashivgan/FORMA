const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const S = 'home+shop';
(async () => {
  const browser = await launch();
  const { page } = await newPage(browser, S);

  // ---------- HOME
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await model3DReady(page);
  check(S, 'home: title set', /FORMA/.test(await page.title()), await page.title());
  check(S, 'home: h1 headline text', /Beyond\s*Products\.\s*Experience\s*Design\./.test((await page.locator('h1').innerText()).replace(/\s+/g, ' ')));
  check(S, 'home: hero WebGL canvas rendered, loading overlay gone', (await page.locator('canvas').count()) === 1 && (await page.getByText(/Loading 3D model/).count()) === 0);
  const heroBox = await page.locator('canvas').boundingBox();
  check(S, 'home: hero canvas has real size', heroBox && heroBox.width > 300 && heroBox.height > 300, JSON.stringify(heroBox));
  // hero actually drawn (not blank): crop of the viewer has many distinct colours
  const heroShot = await page.locator('[role=group]').first().screenshot({ path: 'shots/home-hero.png' });
  check(S, 'home: hero screenshot non-trivial', heroShot.length > 40000, 'bytes=' + heroShot.length);
  for (const [id, label] of [['featured-title', 'featured'], ['categories-title', 'categories'], ['new-title', 'new arrivals'], ['philosophy-title', 'philosophy'], ['experience-title', 'experience promo'], ['newsletter-title', 'newsletter']])
    check(S, `home: section "${label}" present`, (await page.locator('#' + id).count()) === 1);
  check(S, 'home: footer attribution for both models present', /BoomBox/.test(await page.locator('footer').innerText()) && /Materials Variants Shoe/.test(await page.locator('footer').innerText()) && /CC BY 4\.0/.test(await page.locator('footer').innerText()));
  // hero reveal & hero drag rotates
  const before = await page.locator('[role=group]').first().screenshot();
  const b = heroBox; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 160, b.y + b.height / 2, { steps: 10 }); await page.mouse.up(); await page.waitForTimeout(700);
  const after = await page.locator('[role=group]').first().screenshot();
  check(S, 'home: dragging hero canvas rotates the model (render changed)', Buffer.compare(before, after) !== 0);
  // hero zoom disabled so page scroll is not hijacked
  const y0 = await page.evaluate(() => scrollY); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.wheel(0, 400); await page.waitForTimeout(500);
  check(S, 'home: wheel over hero scrolls the page (zoom does not hijack)', (await page.evaluate(() => scrollY)) > y0);
  // Newsletter validation
  await page.locator('#newsletter-title').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /Subscribe/ }).click();
  check(S, 'newsletter: empty email shows error', (await page.getByRole('alert').filter({ hasText: /email/i }).count()) === 1);
  await page.getByLabel('Email address').fill('not-an-email'); await page.getByRole('button', { name: /Subscribe/ }).click();
  check(S, 'newsletter: invalid email shows error', (await page.getByRole('alert').filter({ hasText: /valid email/i }).count()) === 1);
  await page.getByLabel('Email address').fill('a@b.co'); await page.getByRole('button', { name: /Subscribe/ }).click();
  check(S, 'newsletter: valid email shows demo-only success (no network)', (await page.getByText(/Demo only: thanks, nothing was submitted/).count()) === 1);
  // Category tile navigates with filter applied
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.locator('#categories-title').scrollIntoViewIfNeeded();
  await page.getByRole('link', { name: /Sneakers/ }).first().click(); await page.waitForURL(/\/shop\?category=sneakers/);
  await page.waitForSelector('main article');
  check(S, 'home category tile -> /shop?category=sneakers shows only 2 sneakers', (await page.locator('main article').count()) === 2, 'cards=' + (await page.locator('main article').count()));

  // ---------- SHOP
  const names = async () => (await page.locator('main article h3').allInnerTexts()).map(s => s.trim());
  const count = async () => (await page.locator('[role=status]').filter({ hasText: /product/ }).first().innerText()).trim();
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  check(S, 'shop: lists all 12 products', (await names()).length === 12 && /^12 products/.test(await count()), await count());
  await page.getByLabel('Search products by name').fill('aero');
  check(S, 'shop search "aero" -> Aero One Wireless only', JSON.stringify(await names()) === '["Aero One Wireless"]', JSON.stringify(await names()));
  check(S, 'shop search updates URL (?q=aero)', /q=aero/.test(page.url()), page.url());
  await page.getByLabel('Search products by name').fill('ZZZ nothing');
  check(S, 'shop empty-result state shown', (await page.getByRole('heading', { name: 'No products match' }).count()) === 1 && (await names()).length === 0);
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  check(S, 'shop "clear" restores 12 products', (await names()).length === 12);
  await page.getByLabel('Search products by name').fill('RADIO');
  check(S, 'shop search is case-insensitive', JSON.stringify(await names()) === '["Pulse Radio R1"]', JSON.stringify(await names()));
  await page.getByLabel('Search products by name').fill('');

  await page.locator('aside label', { hasText: 'Headphones' }).click();
  check(S, 'shop category Headphones -> 3 items', (await names()).length === 3, JSON.stringify(await names()));
  await page.locator('aside label', { hasText: 'Smart Watches' }).click();
  check(S, 'shop category Smart Watches -> Orbit S2 + Vector Band', (await names()).sort().join('|') === 'Orbit S2|Vector Band', (await names()).join('|'));
  await page.locator('aside label', { hasText: 'All products' }).click();

  await page.locator('aside input[placeholder=Min]').fill('10000'); await page.locator('aside input[placeholder=Max]').fill('20000');
  const pr = (await names()).sort().join('|');
  check(S, 'shop price 10,000-20,000 -> exactly 4 expected products', pr === 'Apex Runner|Nimbus ANC|Pulse Radio R1|Stride Variant S1', pr);
  await page.locator('aside input[placeholder=Min]').fill('30000'); await page.locator('aside input[placeholder=Max]').fill('20000');
  check(S, 'shop min>max shows validation message and does not filter to nothing', (await page.locator('aside').getByRole('alert').count()) === 1 && (await names()).length === 12);
  await page.locator('aside input[placeholder=Min]').fill(''); await page.locator('aside input[placeholder=Max]').fill('');
  await page.locator('aside input[placeholder=Min]').fill('1ab2');
  check(S, 'shop price field strips non-digits', (await page.locator('aside input[placeholder=Min]').inputValue()) === '12');
  await page.locator('aside input[placeholder=Min]').fill('');

  await page.locator('aside label', { hasText: 'In stock only' }).click();
  check(S, 'shop availability: in-stock hides sold-out Halo Studio (11 left)', (await names()).length === 11 && !(await names()).includes('Halo Studio'), String((await names()).length));
  await page.locator('aside label', { hasText: 'All items' }).click();
  check(S, 'shop availability: all shows sold-out Halo again with "Out of stock"', (await names()).includes('Halo Studio') && (await page.getByText('Out of stock').count()) >= 1);

  await page.getByLabel('Sort products').selectOption('price-asc'); let n = await names();
  check(S, 'shop sort price low->high: first=Grid Deskmat, last=Halo Studio', n[0] === 'Grid Deskmat' && n[11] === 'Halo Studio', n[0] + ' / ' + n[11]);
  await page.getByLabel('Sort products').selectOption('price-desc'); n = await names();
  check(S, 'shop sort price high->low: first=Halo Studio, last=Grid Deskmat', n[0] === 'Halo Studio' && n[11] === 'Grid Deskmat', n[0] + ' / ' + n[11]);
  await page.getByLabel('Sort products').selectOption('newest'); n = await names();
  check(S, 'shop sort newest: first=Lumen Desk Lamp (2026-11-25)', n[0] === 'Lumen Desk Lamp', n[0]);
  await page.getByLabel('Sort products').selectOption('popular'); n = await names();
  check(S, 'shop sort popular: first=Aero One Wireless (98)', n[0] === 'Aero One Wireless', n[0]);

  // URL -> state
  await page.goto(BASE + '/shop?category=sneakers&sort=price-asc&availability=in-stock&min=11000', { waitUntil: 'networkidle' });
  check(S, 'shop deep link filters (category+sort+min+in-stock) -> Stride only', JSON.stringify(await names()) === '["Stride Variant S1"]', JSON.stringify(await names()));
  check(S, 'shop deep link shows removable filter chips', (await page.getByRole('button', { name: /^Remove filter/ }).count()) >= 3);
  // external nav while mounted (footer category link)
  await page.getByRole('contentinfo').getByRole('link', { name: 'Speakers' }).click(); await page.waitForURL(/category=speakers/);
  await page.waitForTimeout(300);
  check(S, 'shop footer link while on /shop updates filters (Speakers = 2)', (await names()).length === 2, (await names()).join('|'));

  // Quick view
  await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Quick view Orbit S2' }).click();
  const dlg = page.getByRole('dialog', { name: /Quick view: Orbit S2/ });
  check(S, 'quick view dialog opens with product details', (await dlg.count()) === 1 && /Orbit S2/.test(await dlg.innerText()));
  await dlg.locator('label[title="Silver"]').click();
  check(S, 'quick view colour change updates image', /orbit-s2-silver/.test(decodeURIComponent((await dlg.locator('img').first().getAttribute('src')) || '')), await dlg.locator('img').first().getAttribute('src'));
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  check(S, 'quick view closes on Escape', (await page.getByRole('dialog').count()) === 0);
  const trigger = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label'));
  check(S, 'quick view returns focus to its trigger button', trigger === 'Quick view Orbit S2', String(trigger));
  await page.getByRole('button', { name: 'Quick view Stride Variant S1' }).click();
  check(S, 'quick view of 3D product offers configurator link', (await page.getByRole('dialog').getByRole('link', { name: /Open 3D configurator/ }).count()) === 1);
  await page.getByRole('dialog').getByRole('link', { name: /Open 3D configurator/ }).click(); await page.waitForURL(/\/product\/stride-variant-s1/); await page.waitForTimeout(700);
  check(S, 'quick view link navigates to product page and dialog closed', (await page.getByRole('dialog').count()) === 0);
  finish('s1');
  await browser.close();
})().catch(e => { console.error('SUITE CRASH', e); process.exit(1); });
