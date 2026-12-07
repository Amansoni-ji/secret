// Round 9: big shops. Long lists show 50 at a time, search finds rows past the first 50, look-ups stay correct, screens stay fast
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); const P0 = S.products.length, C0 = S.customers.length, O0 = S.orders.length;
    for (let i = P0; i < 600; i++) { const b = S.products[i % P0]; S.products.push({ ...JSON.parse(JSON.stringify(b)), id: 'px' + i, title: 'Bulk item ' + i, sku: 'BK-' + i }); }
    for (let i = C0; i < 800; i++) { const b = S.customers[i % C0]; S.customers.push({ ...b, id: 'cx' + i, name: 'Bulk Buyer ' + i, email: 'bulk' + i + '@mail.example', phone: '97' + String(10000000 + i).slice(-8) }); }
    let no = Math.max(...S.orders.map(o => o.no)); for (let i = O0; i < 2500; i++) { const b = S.orders[i % O0]; S.orders.push({ ...JSON.parse(JSON.stringify(b)), no: ++no, cid: S.customers[i % S.customers.length].id }); }
    localStorage.setItem('haat-demo-v2', JSON.stringify(S)); });
  await p.reload(); await p.waitForTimeout(300);
  const count = sel => p.$$eval(sel, x => x.length);
  // products
  await p.goto(B + 'app.html#/products'); await p.waitForTimeout(300);
  ok(await count('#plist a.pr') === 50, 'products: 50 shown first, got ' + await count('#plist a.pr'));
  ok(((await p.textContent('#plist .more')) || '').includes('550 more'), 'products: says how many more');
  await p.click('[data-a=pmoreload]'); await p.waitForTimeout(150); ok(await count('#plist a.pr') === 100, 'products: show more adds 50');
  await p.fill('[data-in=prodQ]', 'Bulk item 599'); await p.waitForTimeout(150);
  ok(await count('#plist a.pr') === 1 && (await p.textContent('#plist')).includes('Bulk item 599'), 'products: search finds the last one');
  ok(await p.evaluate(() => document.activeElement && document.activeElement.dataset.in === 'prodQ'), 'products: typing keeps focus');
  // customers
  await p.goto(B + 'app.html#/customers'); await p.waitForTimeout(300);
  ok(await count('#clist a.li') === 50, 'customers: 50 shown first');
  ok(((await p.textContent('#clist [data-a=cmoreload]')) || '').includes('750 more'), 'customers: Show more says how many are left');
  await p.fill('[data-in=custQ]', 'Bulk Buyer 799'); await p.waitForTimeout(150); ok(await count('#clist a.li') === 1, 'customers: search past the first 50');
  await p.fill('[data-in=custQ]', '10000799'); await p.waitForTimeout(150); ok((await p.textContent('#clist')).includes('Bulk Buyer 799'), 'customers: search by phone');
  // customer totals match a plain count
  const check = await p.evaluate(() => { const H = window.HAAT, c = H.S.customers[5], os = H.S.orders.filter(o => o.cid === c.id), st = H.custStats(c); return [st.n === os.length, Math.abs(st.spent - os.filter(o => o.payment !== 'refunded').reduce((a, o) => a + o.total, 0)) < 0.01, st.last === Math.max(0, ...os.map(o => o.date))]; });
  ok(check.every(Boolean), 'customer totals correct: ' + check);
  // inventory
  await p.goto(B + 'app.html#/inventory'); await p.waitForTimeout(300); ok(await count('#ilist .pr') === 50, 'inventory: 50 shown first');
  await p.fill('[data-in=invQ]', 'BK-599'); await p.waitForTimeout(150); ok(await count('#ilist .pr') >= 1 && (await p.textContent('#ilist')).includes('Bulk item 599'), 'inventory: search by SKU');
  await p.click('[data-a=imoreload]').catch(() => {}); // nothing more to show is fine
  // look-ups survive lists changing under them
  const lk = await p.evaluate(() => { const H = window.HAAT, S = H.S, r = [];
    const id = S.products[10].id; r.push(H.prod(id) === S.products[10]);
    S.products.reverse(); r.push(H.prod(id) && H.prod(id).id === id);
    S.products = S.products.filter(x => x.id !== id); r.push(H.prod(id) === undefined);
    const c = S.customers[3]; S.customers[3] = { ...c, name: 'Swapped' }; r.push(H.cust(c.id).name === 'Swapped');
    S.customers.push({ id: 'new1', name: 'New', email: 'n@x.y' }); r.push(H.cust('new1') && H.cust('new1').name === 'New');
    r.push(H.cust('nobody') === undefined); H.reload(); return r; });
  ok(lk.every(Boolean), 'look-ups stay correct when lists change: ' + lk);
  // timing guard: list screens must not draw thousands of rows again
  const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  for (const r of ['products', 'customers', 'inventory', 'orders']) {
    await p.goto(B + 'app.html#/menu'); await p.waitForTimeout(200);
    const t = await p.evaluate(r => new Promise(res => { const a = performance.now(); location.hash = '#/' + r; requestAnimationFrame(() => res(performance.now() - a)); }), r);
    ok(t < 600, r + ' opens in ' + Math.round(t) + ' ms with 4x slower CPU');
  }
  await p.screenshot({ path: out + '/r9-orders-big.png' });
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
