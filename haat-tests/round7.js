// Round 7: packing slips print from the app (browser print or the Android print service), share order details, large text
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; setTimeout(() => dispatchEvent(new Event('afterprint')), 600); }; });
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  // hostile text must stay text on the slip
  await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); const o = S.orders.find(x => x.no === 1086); o.note = '<img src=x onerror="window.__pwn=1">'; S.customers.find(c => c.id === o.cid).address = '<svg onload="window.__pwn=2">'; localStorage.setItem('haat-demo-v2', JSON.stringify(S)); }); await p.reload(); await p.waitForTimeout(300);
  const S = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2'))), o = S.orders.find(x => x.no === 1086), c = S.customers.find(x => x.id === o.cid);
  await p.goto(B + 'app.html#/order/1086'); await p.waitForTimeout(300);
  // browser path: print the slip, then go back to normal
  await p.click('.hd [data-a=print], [data-a=print][aria-label=Print]'); await p.waitForTimeout(80);
  ok(await p.evaluate(() => document.body.classList.contains('printing')), 'printing mode on');
  const slip = await p.textContent('#pslip'); ok(slip.includes('Order #1086') && slip.includes(c.name) && o.items.every(i => slip.includes(i.title)), 'slip has order, customer and items');
  ok(!(await p.$('#pslip img, #pslip svg')) && slip.includes('<img src=x'), 'hostile note and address shown as text');
  await p.emulateMedia({ media: 'print' }); await p.screenshot({ path: out + '/r7-slip.png' });
  ok(await p.evaluate(() => document.querySelector('#phone').getClientRects().length === 0 && getComputedStyle(document.querySelector('#pslip')).display === 'block'), 'print shows only the slip');
  await p.emulateMedia({ media: 'screen' }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => window.__printed === 1), 'window.print called once');
  ok(!(await p.evaluate(() => document.body.classList.contains('printing'))), 'printing mode off after print');
  ok(!(await p.evaluate(() => window.__pwn)), 'nothing ran from hostile text');
  // fulfil screen + menu entries print in the app (not the web admin)
  await p.goto(B + 'app.html#/fulfil/1086'); await p.waitForTimeout(300); await p.click('#scr [data-a=print]'); await p.waitForTimeout(700);
  ok(p.url().endsWith('#/fulfil/1086') && (await p.evaluate(() => window.__printed)) === 2, 'fulfil screen prints in place');
  // Android path: the shell prints and reports back
  await p.goto(B + 'app.html#/order/1086'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.Android = { tick() {}, print(t) { window.__aprint = t; }, share(t) { window.__shared = t; } }; });
  await p.click('[data-a=omore]'); await p.waitForTimeout(250); await p.click('#sheet [data-a=print]'); await p.waitForTimeout(150);
  ok((await p.evaluate(() => window.__aprint)) === 'Packing slip #1086', 'Android print called with a title');
  await p.waitForTimeout(1700); ok(await p.evaluate(() => document.body.classList.contains('printing')), 'slip stays ready until Android says printing is done');
  await p.evaluate(() => window.onPrinted()); ok(!(await p.evaluate(() => document.body.classList.contains('printing'))), 'back to normal after Android print');
  // share
  await p.click('[data-a=omore]'); await p.waitForTimeout(250); await p.click('#sheet [data-a=oshare]'); await p.waitForTimeout(150);
  const sh = await p.evaluate(() => window.__shared) || '';
  ok(sh.startsWith('Order #1086') && sh.includes('Total:') && o.items.every(i => sh.includes(i.title)) && sh.includes(c.phone), 'Android share text: ' + sh.slice(0, 80));
  await p.evaluate(() => { delete window.Android; });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.click('[data-a=omore]'); await p.waitForTimeout(250); await p.click('#sheet [data-a=oshare]'); await p.waitForTimeout(250);
  ok(((await p.textContent('#mtoast')) || '').includes('Copied'), 'share falls back to copy');
  // website: slip modal print uses the Android print when inside the app
  const w = await ctx.newPage(); w.on('pageerror', e => errs.push('web: ' + e.message)); await w.setViewportSize({ width: 1280, height: 900 });
  await w.goto(B + 'index.html#order-1086'); await w.waitForTimeout(400);
  await w.evaluate(() => { window.Android = { print(t) { window.__wprint = t; } }; });
  await w.evaluate(() => document.querySelector('[data-act=slip]').click()); await w.waitForTimeout(200);
  ok(((await w.textContent('.slip')) || '').includes('Order #1086'), 'web slip opens');
  await w.click('[data-act=doprint]'); await w.waitForTimeout(150); ok((await w.evaluate(() => window.__wprint)) === 'Packing slip', 'web print goes through the app shell');
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
