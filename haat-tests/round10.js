// Round 10: website with a big shop (inventory search and pages, shop "Load more"), storage meter and near-full warning on web and app, Admin pill clear of the footer
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const grow = async (np, pad) => { await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(([np, pad]) => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); const P0 = S.products.length;
      for (let i = P0; i < np; i++) { const b = S.products[i % P0]; S.products.push({ ...JSON.parse(JSON.stringify(b)), id: 'px' + i, title: 'Bulk item ' + i, sku: 'BK-' + i, status: 'active', created: 1 + i }); }
      if (pad) S.customers[0].note = 'x'.repeat(pad); localStorage.setItem('haat-demo-v2', JSON.stringify(S)); }, [np, pad]); };
  await grow(300, 0);
  // inventory
  await p.goto(B + 'index.html#admin-inventory'); await p.waitForTimeout(300);
  const rows = () => p.$$eval('#itbl tbody tr', x => x.length);
  ok(await rows() === 50, 'inventory: 50 rows a page, got ' + await rows());
  ok(/1–50 of \d+/.test(await p.textContent('#itbl .pager')), 'inventory: pager shows range');
  await p.click('[data-act=invpg][data-id="1"]'); await p.waitForTimeout(150);
  ok(/51–100 of/.test(await p.textContent('#itbl .pager')), 'inventory: next page');
  await p.fill('[data-q=inv]', 'BK-299'); await p.waitForTimeout(150);
  ok(await rows() === 1 && (await p.textContent('#itbl')).includes('Bulk item 299'), 'inventory: search by SKU');
  ok(await p.evaluate(() => document.activeElement.dataset.q === 'inv'), 'inventory: typing keeps focus');
  await p.fill('#itbl input[data-inv]', '7'); await p.press('#itbl input[data-inv]', 'Tab'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).products.find(x => x.id === 'px299').stock === 7), 'inventory: edit on a searched row saves');
  await p.fill('[data-q=inv]', 'zzzz-nothing'); await p.waitForTimeout(150); ok((await p.textContent('#itbl')).includes('No products match'), 'inventory: empty search message');
  // committed numbers still right
  await p.fill('[data-q=inv]', ''); await p.waitForTimeout(150);
  const cm = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); const r = [...document.querySelectorAll('#itbl input[data-inv]')].slice(0, 12).map(i => { const [pid, vn] = i.dataset.inv.split('|'); const want = S.orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded').reduce((a, o) => a + o.items.filter(x => x.pid === pid && (x.variant || '') === vn).reduce((s, x) => s + x.qty, 0), 0); return +i.dataset.cm === want; }); return r; });
  ok(cm.every(Boolean), 'inventory: committed counts match orders ' + cm);
  // shop catalogue
  await p.goto(B + 'index.html#catalog'); await p.waitForTimeout(300);
  const cards = () => p.$$eval('.sf .grid .pcard', x => x.length);
  ok(await cards() === 24, 'shop: 24 products first, got ' + await cards());
  ok(/Showing 24 of \d+ products/.test(await p.textContent('.sf .cmore')), 'shop: says how many');
  await p.click('[data-act=catmore]'); await p.waitForTimeout(200); ok(await cards() === 48, 'shop: Load more adds 24');
  ok(await p.evaluate(() => document.activeElement.classList.contains('pcard')), 'shop: focus moves to first new product');
  await p.selectOption('#sortsel', 'low'); await p.waitForTimeout(200); ok(await cards() === 24, 'shop: sorting starts again at 24');
  // Admin pill does not cover footer text
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(200);
  const cover = await p.evaluate(() => { const a = document.querySelector('.backpill').getBoundingClientRect(); return [...document.querySelectorAll('.sff *')].filter(e => e.children.length === 0 && e.textContent.trim()).some(e => { const r = e.getBoundingClientRect(); return r.width && !(r.right < a.left || r.left > a.right || r.bottom < a.top || r.top > a.bottom); }); });
  ok(!cover, 'shop: Admin button covers footer text');
  // storage meter, normal
  await p.goto(B + 'index.html#settings-demo'); await p.waitForTimeout(300);
  ok(!!(await p.$('.smeter:not(.warn) [role=progressbar]')), 'web: storage meter shown');
  // near full
  await grow(40, 4300000);
  await p.goto(B + 'index.html#settings-demo'); await p.waitForTimeout(300);
  ok(!!(await p.$('.smeter.warn')), 'web: meter turns to warning when almost full');
  ok(/8\d%|9\d%/.test(await p.textContent('.smeter')), 'web: shows percent');
  await p.click('[data-act=bkup]').catch(() => {}); // any save path; then make a change that saves
  await p.goto(B + 'index.html#admin-inventory'); await p.waitForTimeout(300); await p.fill('#itbl input[data-inv]', '3'); await p.press('#itbl input[data-inv]', 'Tab'); await p.waitForTimeout(1600);
  ok((await p.textContent('#toast')).includes('almost full'), 'web: warning toast after a save');
  await p.screenshot({ path: out + '/r10-web-full.png' });
  // phone app
  const m = p; await m.setViewportSize({ width: 390, height: 844 });
  await m.goto(B + 'app.html#/menu'); await m.waitForTimeout(300); await m.click('[data-a=backup]'); await m.waitForTimeout(300);
  ok(!!(await m.$('#sheet .smeter.warn')), 'app: meter warns in Back up sheet');
  await m.screenshot({ path: out + '/r10-app-meter.png' });
  await m.keyboard.press('Escape'); await m.goto(B + 'app.html#/customer/c1'); await m.waitForTimeout(300);
  await m.click('[data-a=cedit]'); await m.waitForSelector('#sf'); await m.click('button[form=sf]'); await m.waitForTimeout(300);
  ok((await m.textContent('#mtoast')).includes('almost full'), 'app: warning toast after a save');
  await m.evaluate(() => localStorage.clear());
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
