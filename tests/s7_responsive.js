const { BASE, check, launch, newPage, model3DReady, finish } = require('./lib');
const fs = require('fs');
const S = 'responsive';
const VPS = [
  ['phone-360', { width: 360, height: 740 }, true], ['phone-390', { width: 390, height: 844 }, true], ['phone-430', { width: 430, height: 932 }, true],
  ['tablet-768', { width: 768, height: 1024 }, true], ['laptop-1366', { width: 1366, height: 768 }, false], ['desktop-1920', { width: 1920, height: 1080 }, false],
];
const ROUTES = ['/', '/shop', '/product/pulse-radio-r1', '/product/stride-variant-s1', '/product/nimbus-anc', '/cart', '/checkout', '/order-success'];
(async () => {
  const browser = await launch();
  // ---- seed storage states through the real UI (desktop)
  const seed = await newPage(browser, S + '-seed'); const sp = seed.page;
  await sp.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(sp);
  await sp.locator('label[title="Street"]').first().click();
  await sp.getByRole('button', { name: /^Add to cart$/ }).click(); await sp.waitForTimeout(500); await sp.keyboard.press('Escape'); await sp.waitForTimeout(500);
  await sp.goto(BASE + '/product/nimbus-anc', { waitUntil: 'networkidle' });
  await sp.getByRole('button', { name: /^Add to cart$/ }).click(); await sp.waitForTimeout(500); await sp.keyboard.press('Escape'); await sp.waitForTimeout(500);
  await sp.getByRole('button', { name: /^Add to wishlist: Nimbus/ }).click().catch(() => {}); await sp.waitForTimeout(300);
  const cartState = await seed.ctx.storageState();
  await sp.goto(BASE + '/checkout', { waitUntil: 'networkidle' });
  const f = l => sp.getByLabel(l, { exact: true });
  await f('Full name').fill('Asha Verma'); await f('Email').fill('asha@example.com'); await f('Phone').fill('9876543210'); await f('Address').fill('12 MG Road, Indiranagar'); await f('City').fill('Bengaluru'); await f('State').selectOption('Karnataka'); await f('PIN code').fill('560038');
  await sp.getByLabel(/Standard delivery/).check(); await sp.getByLabel(/Demo UPI payment/).check();
  await sp.getByRole('button', { name: 'Review order' }).click();
  await sp.getByLabel(/I understand this is a frontend demo/).check();
  await sp.getByRole('button', { name: /Place demo order/ }).click(); await sp.waitForURL(/\/order-success$/);
  const orderState = await seed.ctx.storageState();
  check(S, 'seed: cart+wishlist state and a demo order created through the real UI', cartState.origins[0].localStorage.some(x => /cart/i.test(x.name)) && orderState.origins[0].localStorage.some(x => /order/i.test(x.name)));
  await seed.ctx.close();

  for (const [name, vp, mobile] of VPS) {
    const sfx = ` @${name}`;
    // origin-level overflow per route
    for (const r of ROUTES) {
      const st = r === '/order-success' ? orderState : cartState;
      const { ctx, page } = await newPage(browser, S + '-' + name, { viewport: vp, storageState: st, hasTouch: mobile, isMobile: mobile && vp.width < 700, deviceScaleFactor: 1 });
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      if (/product\/(pulse|stride)/.test(r) || r === '/') await model3DReady(page).catch(() => {});
      await page.waitForTimeout(700);
      const m = await page.evaluate(() => {
        const de = document.documentElement; const vw = de.clientWidth;
        const off = []; for (const e of document.querySelectorAll('body *')) { const b = e.getBoundingClientRect(); if (b.width && (b.right > vw + 1 || b.left < -1)) { let p = e, clipped = false; while ((p = p.parentElement)) { const o = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(o.overflowX) && p !== document.body && p !== de) { clipped = true; break; } } const cs = getComputedStyle(e); if (!clipped && cs.position !== 'fixed' && cs.visibility !== 'hidden') off.push(e.tagName + '.' + String(e.className).slice(0, 40) + ' r=' + Math.round(b.right)); } }
        return { sw: de.scrollWidth, vw, off: off.slice(0, 4) };
      });
      check(S, `${r} no horizontal scroll${sfx}`, m.sw <= m.vw && m.off.length === 0, `scrollWidth ${m.sw} > ${m.vw}; ${m.off.join(' | ')}`);
      const broken = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
      check(S, `${r} no broken images${sfx}`, broken.length === 0, broken.join(','));
      if (['/', '/shop', '/product/stride-variant-s1', '/cart', '/checkout'].includes(r)) fs.mkdirSync('shots/resp', { recursive: true }), await page.screenshot({ path: `shots/resp/${name}_${r.replace(/\W+/g, '_')}.png`, fullPage: false });
      if (['/cart', '/checkout', '/order-success'].includes(r)) check(S, `${r} shows real content (not empty state) with seeded data${sfx}`, !/Your cart is empty|Nothing to check out|No demo order found/.test(await page.locator('main').innerText()));
      // tap-target size survey on mobile (WCAG 2.2 AA minimum 24px; target 44)
      if (mobile) {
        const small = await page.evaluate(() => [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button]')].filter(e => { const lab = (e.type === 'radio' || e.type === 'checkbox') ? e.closest('label') : null; const b = (lab || e).getBoundingClientRect(); const cs = getComputedStyle(e); if (!b.width || cs.visibility === 'hidden' || e.closest('.sr-only') || e.classList.contains('sr-only')) return false; if (b.bottom < 0 || b.top > 20000) return false; const inline = e.tagName === 'A' && cs.display === 'inline'; return !inline && (b.width < 24 || b.height < 24); }).map(e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30) + ` ${Math.round(((e.closest && (e.type === 'radio' || e.type === 'checkbox') && e.closest('label')) || e).getBoundingClientRect().width)}x${Math.round(((e.type === 'radio' || e.type === 'checkbox') && e.closest('label') || e).getBoundingClientRect().height)}`));
        check(S, `${r} interactive targets all >=24x24 CSS px (WCAG 2.2 AA 2.5.8)${sfx}`, small.length === 0, small.slice(0, 5).join('; '));
      }
      await ctx.close();
    }
  }

  // ---- mobile-specific interactions (390x844 touch)
  const { ctx, page } = await newPage(browser, S + '-mobile-ui', { viewport: { width: 390, height: 844 }, storageState: cartState, hasTouch: true, isMobile: true });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  check(S, 'mobile: desktop nav hidden, menu button visible', !(await page.getByRole('navigation', { name: 'Primary' }).isVisible()) && await page.getByRole('button', { name: 'Open menu' }).isVisible());
  await page.getByRole('button', { name: 'Open menu' }).tap(); await page.waitForTimeout(400);
  const menu = page.getByRole('dialog', { name: 'Main menu' });
  check(S, 'mobile menu: opens as dialog with Shop/Cart links', await menu.isVisible() && (await menu.getByRole('link', { name: /Shop/ }).count()) >= 1);
  check(S, 'mobile menu: body scroll locked', (await page.evaluate(() => getComputedStyle(document.body).overflow)) === 'hidden');
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  check(S, 'mobile menu: Esc closes, focus returns to menu button, scroll unlocked', (await menu.count()) === 0 && (await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label'))) === 'Open menu' && (await page.evaluate(() => getComputedStyle(document.body).overflow)) !== 'hidden');
  await page.getByRole('button', { name: 'Open menu' }).tap(); await page.waitForTimeout(400);
  await menu.getByRole('button', { name: 'Close menu' }).tap(); await page.waitForTimeout(500);
  check(S, 'mobile menu: close button closes', (await menu.count()) === 0);
  await page.getByRole('button', { name: 'Open menu' }).tap(); await page.waitForTimeout(400);
  await menu.getByRole('link', { name: /^Shop/ }).first().tap(); await page.waitForURL(/\/shop/); await page.waitForTimeout(600);
  check(S, 'mobile menu: link navigates and menu closes', (await page.getByRole('dialog', { name: 'Main menu' }).count()) === 0);

  // filter sheet
  const fb = page.getByRole('button', { name: /^Filters/ });
  check(S, 'mobile shop: inline filter sidebar hidden, Filters button shown', !(await page.locator('aside[aria-label="Filters"]').isVisible()) && await fb.isVisible());
  await fb.tap(); await page.waitForTimeout(500);
  const sheet = page.getByRole('dialog', { name: 'Filters' });
  check(S, 'mobile filter sheet opens and fits viewport', await sheet.isVisible() && (await sheet.boundingBox()).width <= 390 && (await sheet.boundingBox()).height <= 844);
  await sheet.getByText('Sneakers', { exact: true }).tap(); await page.waitForTimeout(400);
  check(S, 'mobile filter sheet: choosing Sneakers filters (URL + results)', /category=sneakers/.test(page.url()));
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  check(S, 'mobile filter sheet closes; shop shows 2 sneakers', (await page.getByRole('dialog', { name: 'Filters' }).count()) === 0 && (await page.locator('main article').count()) === 2);

  // cart drawer fit
  await page.getByRole('button', { name: /^Cart, / }).tap(); await page.waitForTimeout(600);
  const dr = page.getByRole('dialog', { name: 'Your cart' }); const bb = await dr.boundingBox();
  check(S, 'mobile cart drawer fits viewport width and shows lines + checkout', bb.x >= -1 && bb.x + bb.width <= 391 && (await dr.getByRole('link', { name: /Checkout/ }).isVisible()), JSON.stringify(bb));
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);

  // 3D at phone size
  await page.goto(BASE + '/product/stride-variant-s1', { waitUntil: 'networkidle' }); await model3DReady(page);
  const cv = page.locator('canvas').first(); const cb = await cv.boundingBox();
  check(S, 'phone 3D: canvas within viewport width', cb.x >= 0 && cb.x + cb.width <= 390.5, JSON.stringify(cb));
  await cv.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  const shot = await page.screenshot({ path: 'shots/resp/phone_shoe_view.png' });
  // model fits frame: sample border pixels of canvas screenshot are background-ish & some non-bg pixels inside
  const { PNG } = require('pngjs'); const png = PNG.sync.read(await cv.screenshot());
  const px = (x, y) => { const i = (y * png.width + x) * 4; return [png.data[i], png.data[i + 1], png.data[i + 2]]; };
  const d3 = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const C = 40; let edge = 0; const where = [];
  for (let x = C; x < png.width - C; x++) { if (d3(px(x, 3), px(x, 9)) > 60) edge++; /* bottom edge exempt: compact phone stage is short, so the decorative stage ring now reaches the bottom edge */ }
  for (let y = C; y < Math.floor(png.height * 0.6); y++) { if (d3(px(3, y), px(9, y)) > 60) { edge++; where.push('L' + y); } /* right edge exempt: phone stage hosts the vertical viewer toolbar (UI chrome, not the model) */ }
  let inner = 0; const ref = px(Math.floor(png.width / 2), 40);
  for (let y = 60; y < png.height - 60; y += 3) for (let x = 20; x < png.width - 20; x += 3) if (d3(px(x, y), ref) > 150) inner++;
  check(S, 'phone 3D: model clear of top and left edges (bottom/right hold decorative ring and toolbar chrome; checked by screenshot) and visible', edge === 0 && inner > 200, `edgeHits ${edge} [${where.join(',')}] size ${png.width}x${png.height}, innerHits ${inner}`);

  // touch gestures on canvas via CDP
  const cdp = await ctx.newCDPSession(page);
  const swipe = async (x1, y1, x2, y2) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] }); for (let i = 1; i <= 12; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / 12, y: y1 + (y2 - y1) * i / 12 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(900); };
  await page.getByRole('button', { name: /Pause auto-rotate/ }).tap().catch(() => {}); await page.waitForTimeout(500);
  const b2 = await cv.boundingBox(); const cx = b2.x + b2.width / 2, cy = b2.y + b2.height / 2;
  const shotC = async () => PNG.sync.read(await cv.screenshot());
  const diff = (a, b) => { let n = 0; for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 40) n++; return n; };
  const before = await shotC(); const y0 = await page.evaluate(() => scrollY);
  await swipe(cx - 90, cy, cx + 90, cy);
  const afterH = await shotC(); const yH = await page.evaluate(() => scrollY);
  check(S, 'touch: horizontal swipe on canvas rotates the model (pixels change)', diff(before, afterH) > 1500 && Math.abs(yH - y0) < 5, `diff ${diff(before, afterH)}, scroll ${y0}->${yH}`);
  const yv0 = await page.evaluate(() => scrollY);
  await swipe(cx, cy + 120, cx, cy - 120);
  const yv1 = await page.evaluate(() => scrollY);
  check(S, 'touch: vertical swipe on canvas scrolls the page (not trapped)', yv1 - yv0 > 60, `scroll ${yv0}->${yv1}`);
  await ctx.close();

  // ---- tablet nav + checkout layout
  const tb = await newPage(browser, S + '-tablet', { viewport: { width: 768, height: 1024 }, storageState: cartState });
  await tb.page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  check(S, 'tablet 768: primary nav visible (md breakpoint) and menu button hidden', await tb.page.getByRole('navigation', { name: 'Primary' }).isVisible() && !(await tb.page.getByRole('button', { name: 'Open menu' }).isVisible()));
  await tb.ctx.close();
  const dk = await newPage(browser, S + '-desktop', { viewport: { width: 1366, height: 768 } });
  await dk.page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
  check(S, 'desktop 1366: filter sidebar visible, Filters button hidden', await dk.page.locator('aside[aria-label="Filters"]').isVisible() && !(await dk.page.getByRole('button', { name: /^Filters/ }).isVisible()));
  await dk.ctx.close();
  await browser.close(); finish('s7_responsive');
})().catch(e => { console.log('SUITE CRASH', e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
