// Round 3: search everything (app), WhatsApp contact links (app + web), stricter create forms (app + web)
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(400);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const s0 = await S();
  const openSearch = async () => { await p.click('#nav [data-a=search]'); await p.waitForSelector('[data-in=sq]'); };
  const q = async v => { await p.fill('[data-in=sq]', v); await p.waitForTimeout(80); return p.$$eval('#sres a.row', a => a.map(x => x.getAttribute('href') + ' | ' + x.innerText.replace(/\s+/g, ' ')))};
  await openSearch();
  const prod = s0.products[2], cust = s0.customers[3], ord = s0.orders.find(o => o.tracking);
  let r = await q(prod.sku.toLowerCase()); ok(r.some(x => x.startsWith('#/product/' + prod.id)), 'SKU search finds product: ' + r);
  r = await q(cust.phone.slice(-6)); ok(r.some(x => x.startsWith('#/customer/' + cust.id)), 'phone search finds customer: ' + r);
  r = await q(ord.tracking); ok(r.some(x => x.startsWith('#/order/' + ord.no)), 'tracking search finds order: ' + r);
  r = await q('welcome'); ok(r.some(x => x.includes('WELCOME10')), 'discount code search: ' + r);
  r = await q('analy'); ok(r.some(x => x.startsWith('#/analytics')), 'page search: ' + r);
  const mk = await p.$$eval('#sres mark', m => m.map(x => x.textContent)); ok(mk.some(x => x.toLowerCase() === 'analy'), 'match highlighted: ' + mk);
  r = await q('<img src=x onerror=alert(1)>'); ok(await p.$('#sres img') === null, 'search query rendered as text');
  ok((await p.textContent('#sres')).includes('No results'), 'empty state shown');
  // Enter opens the first result and remembers the search
  await q(prod.sku); await p.press('[data-in=sq]', 'Enter'); await p.waitForTimeout(300);
  ok(p.url().endsWith('#/product/' + prod.id), 'Enter opens first result: ' + p.url());
  await p.goto(B + 'app.html#/home'); await p.waitForTimeout(300); await openSearch();
  const chips = await p.$$eval('.rchips [data-a=srecent]', a => a.map(x => x.textContent)); ok(chips[0] === prod.sku, 'recent search saved: ' + chips);
  await p.click('.rchips [data-a=srecent]'); await p.waitForTimeout(100); ok(await p.inputValue('[data-in=sq]') === prod.sku, 'recent chip fills search');
  await p.fill('[data-in=sq]', ''); await p.waitForTimeout(80); await p.click('.sgr .clr'); await p.waitForTimeout(80); ok(!(await p.$('.rchips')), 'clear recent searches');
  // discount result opens the discount sheet
  await q('welcome10'); await p.click('#sres a[href="#/discount/WELCOME10"]'); await p.waitForTimeout(400);
  ok(p.url().endsWith('#/discount/WELCOME10') && (await p.textContent('#scr')).includes('Copy code'), 'discount result opens its page');
  await p.keyboard.press('Escape');
  // WhatsApp on order + customer
  await p.goto(B + 'app.html#/order/' + ord.no); await p.waitForTimeout(400);
  let wa = await p.$eval('a[href^="https://wa.me/"]', a => a.href).catch(() => '');
  const oc = s0.customers.find(c => c.id === ord.cid);
  ok(wa.startsWith('https://wa.me/91' + oc.phone.replace(/\D/g, '').slice(-10) + '?text='), 'order WhatsApp link: ' + wa);
  ok(decodeURIComponent(wa.split('text=')[1] || '').includes('#' + ord.no), 'order message names the order');
  await p.screenshot({ path: out + '/r3-order.png' });
  await p.goto(B + 'app.html#/customer/' + cust.id); await p.waitForTimeout(300);
  ok(!!(await p.$('a[href^="https://wa.me/"]')), 'customer WhatsApp link');
  // customer without phone: no Call / WhatsApp
  await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); S.customers[0].phone = ''; localStorage.setItem('haat-demo-v2', JSON.stringify(S)); });
  await p.goto(B + 'app.html#/menu'); await p.reload(); await p.goto(B + 'app.html#/customer/' + s0.customers[0].id); await p.waitForTimeout(300);
  ok(!(await p.$('a[href^="tel:"]')) && !(await p.$('a[href^="https://wa.me/"]')), 'no call/WhatsApp without a phone');
  // forms
  const sheetMsg = async () => { await p.waitForTimeout(150); return (await p.textContent('#mtoast').catch(() => '')) || ''; };
  await p.goto(B + 'app.html#/customers'); await p.waitForTimeout(300); await p.click('[data-a=newcust]'); await p.waitForSelector('#sf');
  await p.fill('#sf [name=name]', 'Test Dup'); await p.fill('#sf [name=email]', s0.customers[1].email.toUpperCase()); await p.fill('#sf [name=city]', 'Pune'); await p.click('button[form=sf]');
  ok((await sheetMsg()).includes('already exists'), 'app: duplicate email refused');
  await p.fill('#sf [name=email]', 'new.person@mail.example'); await p.fill('#sf [name=phone]', '98abc76543'); await p.click('button[form=sf]');
  ok((await sheetMsg()).includes('digits'), 'app: bad phone refused');
  await p.fill('#sf [name=phone]', '+91 98765 43210'); await p.click('button[form=sf]'); await p.waitForTimeout(300);
  ok(p.url().includes('#/customer/'), 'app: valid customer added');
  await p.goto(B + 'app.html#/discounts'); await p.waitForTimeout(300); await p.click('[data-a=newdisc]'); await p.waitForSelector('#sf');
  await p.fill('#sf [name=code]', 'NEGMIN'); await p.fill('#sf [name=value]', '10'); await p.fill('#sf [name=min]', '-50'); await p.click('button[form=sf]');
  ok((await sheetMsg()).includes('below zero'), 'app: negative minimum refused');
  await p.keyboard.press('Escape');
  await p.goto(B + 'app.html#/product/' + prod.id); await p.waitForTimeout(300);
  await p.fill('[data-pf=compare]', String(prod.price - 1)); await p.waitForTimeout(100); await p.click('[data-a=psave]');
  ok((await sheetMsg()).includes('Compare-at'), 'app: compare-at below price refused');
  // website
  const w = await ctx.newPage(); w.on('pageerror', e => errs.push('web: ' + e.message));
  await w.setViewportSize({ width: 1280, height: 900 });
  await w.goto(B + 'index.html#order-' + ord.no); await w.waitForTimeout(500);
  wa = await w.$eval('a[href^="https://wa.me/"]', a => a.href).catch(() => ''); ok(wa.includes('text='), 'web order WhatsApp link: ' + wa);
  ok(!!(await w.$('a[href^="mailto:"]')), 'web order email link');
  await w.screenshot({ path: out + '/r3-web-order.png' });
  await w.goto(B + 'index.html#customer-' + cust.id); await w.waitForTimeout(400); ok(!!(await w.$('a[href^="https://wa.me/"]')), 'web customer WhatsApp link');
  await w.goto(B + 'index.html#admin-customers'); await w.waitForTimeout(400); await w.click('[data-act=new-cust]');
  await w.fill('#nc1', 'Web Test'); await w.fill('[name=email]', 'web.test@mail.example'); await w.fill('[name=phone]', 'call me'); await w.click('form[data-form=cust] .btn.acc');
  await w.waitForTimeout(200); ok(((await w.textContent('#ncerr')) || '').includes('digits'), 'web: bad phone refused');
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
