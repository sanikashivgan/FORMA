const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.FORMA_BASE_URL || 'http://localhost:3100';
const GL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const results = []; const issues = [];
// Library/driver noise that is not an application error (recorded separately, never hidden).
const NOISE = [/GL Driver Message/, /THREE\.Clock: This module has been deprecated/];
function check(suite, name, ok, detail = '') {
  results.push({ suite, name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${suite}] ${name}${detail && !ok ? '  -> ' + detail : ''}`);
}
async function launch(extra = []) { return chromium.launch({ args: [...GL_ARGS, ...extra] }); }
async function newPage(browser, suite, ctxOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, ...ctxOpts });
  const page = await ctx.newPage();
  page.on('console', m => {
    const t = m.text();
    if (m.type() === 'error' || m.type() === 'warning') {
      if (NOISE.some(r => r.test(t))) return issues.push({ suite, kind: 'noise', text: t.slice(0, 160) });
      issues.push({ suite, kind: 'console-' + m.type(), text: t.slice(0, 300), url: page.url() });
    }
  });
  page.on('pageerror', e => issues.push({ suite, kind: 'pageerror', text: e.message.slice(0, 300), url: page.url() }));
  page.on('requestfailed', r => issues.push({ suite, kind: 'requestfailed', text: r.url() + ' ' + (r.failure() && r.failure().errorText), url: page.url() }));
  page.on('response', r => { if (r.status() >= 400) issues.push({ suite, kind: 'http-' + r.status(), text: r.url(), url: page.url() }); });
  return { ctx, page };
}
async function model3DReady(page, timeout = 40000) {
  await page.waitForFunction(() => document.querySelector('canvas') && !document.body.innerText.includes('Loading 3D model') && !document.body.innerText.includes('Preparing 3D viewer'), null, { timeout });
  await page.waitForTimeout(1200);
}
const money = n => '₹' + n.toLocaleString('en-IN');
function finish(name) {
  fs.mkdirSync('results', { recursive: true }); fs.writeFileSync(`results/${name}.json`, JSON.stringify({ results, issues }, null, 1));
  const f = results.filter(r => !r.ok).length;
  console.log(`\n== ${name}: ${results.length - f}/${results.length} passed, ${f} failed`);
  const real = issues.filter(i => i.kind !== 'noise');
  console.log(`== console/network issues (excluding known GL/three noise): ${real.length}`);
  real.forEach(i => console.log('   ', i.kind, '|', i.text, '|', i.url || ''));
  console.log(`== known library/driver noise messages: ${issues.length - real.length}`);
}
module.exports = { BASE, check, launch, newPage, model3DReady, money, finish, results, issues };
