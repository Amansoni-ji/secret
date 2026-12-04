const { chromium, devices } = require('playwright');
const PAY = `"'><img src=x onerror=__xss()><svg onload=__xss()>`, ENC = encodeURIComponent(PAY);
(async () => { const b = await chromium.launch(), hits = [], errs = new Set();
  const ctx = await b.newContext(); await ctx.addInitScript(() => { window.__xss = () => (window.__h = (window.__h || 0) + 1); }); await ctx.route(/fonts\./, r => r.abort());
  const p = await ctx.newPage(); p.on('pageerror', e => errs.add('WEB ' + e.message.slice(0, 100)));
  await p.goto('http://localhost:8765/index.html#admin'); await p.waitForTimeout(400);
  const src = require('fs').readFileSync('/home/user/secret/haat/app.js', 'utf8');
  const prefixes = [...new Set([...src.matchAll(/#([a-z]+(?:-[a-z]+)*-)\$\{/g)].map(m => m[1]))];
  for (const pre of prefixes) for (const v of [PAY, ENC]) { await p.evaluate(h => { location.hash = h; }, '#' + pre + v); await p.waitForTimeout(80); const h = await p.evaluate(() => { const x = window.__h || 0; window.__h = 0; return x; }); if (h) hits.push('web #' + pre); }
  const m = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); await m.context().addInitScript(() => { window.__xss = () => (window.__h = (window.__h || 0) + 1); }); m.on('pageerror', e => errs.add('APP ' + e.message.slice(0, 100)));
  await m.goto('http://localhost:8765/app.html#/home'); await m.waitForTimeout(300);
  for (const r of ['order', 'fulfil', 'refund', 'draft', 'product', 'customer', 'nonsense']) for (const v of [PAY, ENC]) { await m.evaluate(h => { location.hash = h; }, '#/' + r + '/' + v); await m.waitForTimeout(80); const h = await m.evaluate(() => { const x = window.__h || 0; window.__h = 0; return x; }); if (h) hits.push('app #/' + r); }
  console.log({ webPrefixesTested: prefixes.length, hits, errs: [...errs] }); await b.close(); })();
