const { chromium, devices } = require('playwright');
const SP = process.argv[2], B = 'http://localhost:8765/app.html';
(async () => {
  const b = await chromium.launch(), out = {}, errs = [];
  const d = await b.newPage({ viewport: { width: 1360, height: 900 } }); d.on('pageerror', e => errs.push('D ' + e.message)); d.on('console', m => m.type() === 'error' && errs.push('DC ' + m.text()));
  await d.goto('http://localhost:8765/index.html'); await d.evaluate(() => localStorage.clear());
  await d.goto(B); await d.waitForTimeout(600); await d.screenshot({ path: `${SP}/mob/d-home.png` });
  const m = await b.newPage({ ...devices['iPhone 13'] }); m.on('pageerror', e => errs.push('M ' + e.message));
  const go = async r => { await m.goto(B + '#/' + r); await m.waitForTimeout(350); };
  for (const r of ['home', 'orders', 'order/1050', 'products', 'product/p2', 'menu', 'customers', 'customer/c1', 'analytics', 'discounts', 'inventory', 'drafts', 'checkouts', 'neworder', 'sale']) { await go(r); await m.screenshot({ path: `${SP}/mob/m-${r.replace('/', '-')}.png` }); out[r] = await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#scr').scrollWidth <= innerWidth); }
  // fulfil flow
  await go('orders'); await m.click('[data-a=tab][data-id=unfulfilled]'); await m.waitForTimeout(150);
  const first = await m.locator('#olist a.li').first().getAttribute('href'); const no = first.split('/').pop();
  await m.click('#olist a.li >> nth=0'); await m.waitForTimeout(300); await m.click('a.big[href^="#/fulfil"]'); await m.waitForTimeout(300);
  await m.screenshot({ path: `${SP}/mob/m-fulfil.png` });
  await m.fill('[name=awb]', 'DL1234567'); await m.click('[data-a=carrier]'); await m.waitForTimeout(200); await m.click('#sheet [data-id="Blue Dart"]'); await m.waitForTimeout(200); await m.click('form[data-f=fulfil] button.big'); await m.waitForTimeout(400);
  out.fulfilled = await m.evaluate(n => { const o = JSON.parse(localStorage.getItem('haat-demo-v2')).orders.find(x => x.no === +n); return o.fulfill + ' ' + o.tracking + ' ' + o.carrier; }, no);
  await m.screenshot({ path: `${SP}/mob/m-order-after.png` });
  // new order flow
  await m.click('[data-a=create]'); await m.waitForTimeout(250); await m.screenshot({ path: `${SP}/mob/m-create.png` });
  await m.click('[data-a=neworder]'); await m.waitForTimeout(300); await m.click('[data-a=pick] >> nth=0'); await m.waitForTimeout(300);
  await m.fill('[data-in=pq]', 'mug'); await m.waitForTimeout(150); out.pickFiltered = await m.locator('#pkl .ck').count();
  await m.check('[data-pk="p3|"]'); await m.fill('[data-in=pq]', ''); await m.waitForTimeout(150); await m.check('[data-pk="p2|M"]');
  await m.screenshot({ path: `${SP}/mob/m-pick.png` });
  await m.click('[data-a=pickdone]'); await m.waitForTimeout(250);
  await m.click('[data-a=noq][data-id="0|1"]'); await m.waitForTimeout(150);
  await m.click('[data-a=pickc]'); await m.waitForTimeout(250); await m.fill('[data-in=cq]', 'priya'); await m.waitForTimeout(150); await m.click('#cpl [data-a=setc] >> nth=0'); await m.waitForTimeout(250);
  await m.click('[data-a=nodisc]'); await m.waitForTimeout(250); await m.fill('[name=code]', 'welcome10'); await m.click('button.pb.dk[form=sf]'); await m.waitForTimeout(250);
  await m.screenshot({ path: `${SP}/mob/m-neworder-filled.png`, fullPage: false });
  const st0 = await m.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).products.find(x => x.id === 'p3').stock);
  await m.click('[data-a=nocreate]'); await m.waitForTimeout(400);
  out.newOrder = await m.evaluate(() => { const d = JSON.parse(localStorage.getItem('haat-demo-v2')), o = d.orders.find(x => x.channel === 'Haat app'); return o && [o.no, o.payment, o.code, o.items.map(i => i.title + 'x' + i.qty).join('+'), o.total, d.products.find(x => x.id === 'p3').stock].join(' '); });
  out.st0 = st0; out.url = m.url().split('#')[1];
  // product edit
  await go('product/p3'); await m.fill('[data-pf=title]', 'Terracotta Mug XL'); await m.click('[data-a=stp][data-id="ps|1"]'); await m.waitForTimeout(150);
  out.titleKept = await m.inputValue('[data-pf=title]');
  await m.click('[data-a=psave]'); await m.waitForTimeout(300);
  out.prodSaved = await m.evaluate(() => { const p = JSON.parse(localStorage.getItem('haat-demo-v2')).products.find(x => x.id === 'p3'); return p.title + ' ' + p.stock; });
  // search
  await go('home'); await m.click('[data-a=search]'); await m.waitForTimeout(250); await m.fill('[data-in=sq]', 'kabir'); await m.waitForTimeout(200); await m.screenshot({ path: `${SP}/mob/m-search.png` });
  out.searchRows = await m.locator('#sres .row').count();
  // sync: web admin sees the order
  await d.goto('about:blank'); await d.goto('http://localhost:8765/index.html#admin-orders'); await d.waitForTimeout(500); out.webSees = await d.locator('text=Haat app').count();
  await go('orders'); await m.click('.ttl'); await m.waitForTimeout(200); await m.screenshot({ path: `${SP}/mob/m-drop.png` });
  out.errs = errs; console.log(JSON.stringify(out, null, 1)); await b.close();
})();
