const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const CSP = fs.readFileSync('/home/user/secret/haat-android/app/src/store/haat/app/MainActivity.java', 'utf8').match(/CSP = "([^"]+)"/)[1];
const ROOT = '/home/user/secret/haat-android/app/assets';
const T = { html: 'text/html', js: 'application/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/json' };
(async () => { const b = await chromium.launch(), out = {};
  for (const [name, start, dev, clicks] of [['app', 'app.html#/home', devices['Pixel 7'], ['#/orders', '#/order/1086', '#/products', '#/product/p2', '#/customers', '#/live', '#/refund/1050']], ['web', 'index.html#admin', { viewport: { width: 1300, height: 900 } }, ['#admin-orders', '#admin-products', '#shop', '#pos', '#settings-general', '#admin-marketing']]]) {
    const ctx = await b.newContext(dev), errs = [], viol = [], ext = [];
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'appassets.local') { ext.push(u.host); return r.abort(); }
      const f = path.join(ROOT, u.pathname); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', ...(f.endsWith('.html') ? { 'content-security-policy': CSP } : {}) } }); });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) viol.push(m.text().slice(0, 140)); });
    await p.goto('https://appassets.local/' + start); await p.waitForTimeout(600);
    for (const h of clicks) { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(250); }
    out[name] = { rendered: (await p.evaluate(() => document.body.innerText.length)) > 200, errs, cspViolations: [...new Set(viol)], blockedHosts: [...new Set(ext)] }; await ctx.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close(); })();
