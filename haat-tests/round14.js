// Round 14: the Menu as a full-screen dark page, Quick sale on the phone, and Back that never bounces.
// The menu fades in over the app and out again (a lifeless copy of the old screen fades away), its sections slide open and
// stay open, Settings / Quick sale / Close sit at the bottom, and Close returns to where it was opened from. Quick sale rings
// up products, options, custom amounts, discounts and notes, takes cash with change due or records UPI and card, makes a
// Point of Sale order, takes stock, and refuses stale stock, hostile text and a full phone without leaving half a sale.
// On-screen back arrows, Cancel, and links to the screen just left now go back in history, so the phone's Back button never
// returns to a screen you just left.
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (opts = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ...opts }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); return p; };
  const p = await page();
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p);
  const go = async h => { await p.goto(B + 'app.html#/' + h); await W(p); };
  const hash = () => p.evaluate(() => location.hash);
  const hlen = () => p.evaluate(() => history.length);
  const toast = async () => { await W(p, 120); return (await p.textContent('#mtoast')) || ''; };
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));

  // 1. the menu fades in over the screen it was opened from
  await go('orders'); await p.evaluate(() => { document.querySelector('#scr').scrollTop = 400; }); await W(p, 100);
  await p.click('#nav a[href="#/menu"]'); await p.waitForSelector('.xc', { state: 'attached', timeout: 1000 }).catch(() => {});
  const cp = await p.evaluate(() => { const c = document.querySelector('.xc'); return c && { inert: c.inert, hidden: c.getAttribute('aria-hidden'), reach: c.querySelectorAll('[data-a],[id],[href],[role],[tabindex],[name]').length, kids: c.children.length }; });
  ok(cp && cp.inert && cp.hidden === 'true' && cp.reach === 0 && cp.kids > 0, 'fading copy of the old screen is lifeless: ' + JSON.stringify(cp));
  await W(p, 60); const op = await p.evaluate(() => { const c = document.querySelector('.xc'); return c ? +getComputedStyle(c).opacity : -1; });
  ok(op > 0 && op < 1, 'the old screen is part way through fading at 60 ms: ' + op);
  await W(p, 350); ok(!(await p.locator('.xc').count()), 'fading copy removed afterwards');
  ok(await p.evaluate(() => document.querySelector('#scr').classList.contains('mn') && document.querySelector('#nav').hidden), 'menu is a full-screen page: tab bar hidden');
  const look = await p.evaluate(() => { const cs = el => getComputedStyle(el); const bg = cs(document.querySelector('#scr')).backgroundColor;
    return { bg, label: cs(document.querySelector('.mi .x')).color, meta: cs(document.querySelector('.mi small')).color, sub: cs(document.querySelector('.msub a')).color, warn: cs(document.querySelector('.mwarn small')).color }; });
  ok(look.bg === 'rgb(17, 17, 17)', 'menu is dark: ' + look.bg);
  for (const k of ['label', 'meta', 'sub', 'warn']) ok(ratio(look[k], look.bg) >= 4.5, `menu ${k} text readable: ${look[k]} on ${look.bg} = ${ratio(look[k], look.bg).toFixed(2)}`);
  ok((await p.textContent('.mbar')).includes('Quick sale') && await p.locator('.mbar [data-a=msettings][aria-label=Settings]').count() === 1 && await p.locator('.mbar [data-a=mclose][aria-label="Close menu"]').count() === 1, 'Settings, Quick sale and Close at the bottom');
  ok(await p.locator('h1.sro').textContent() === 'Menu', 'the menu has a heading for screen readers');

  // 2. sections slide open, are reachable only when open, and stay open next time
  const sec = id => p.evaluate(id => { const b = document.querySelector(`[aria-controls="ms-${id}"]`), s = document.getElementById('ms-' + id), a = s.querySelector('a');
    return { exp: b.getAttribute('aria-expanded'), on: s.classList.contains('on'), vis: getComputedStyle(a).visibility, h: s.getBoundingClientRect().height, full: s.firstElementChild.scrollHeight }; }, id);
  let s0 = await sec('orders'); ok(s0.exp === 'false' && !s0.on && s0.vis === 'hidden' && s0.h < 1, 'Orders section starts shut and its links are out of reach: ' + JSON.stringify(s0));
  await p.click('[aria-controls="ms-orders"]'); await W(p, 90); const s1 = await sec('orders');
  ok(s1.exp === 'true' && s1.h > 4 && s1.h < s1.full - 4, 'Orders section is sliding open at 90 ms: ' + JSON.stringify(s1));
  await W(p, 300); const s2 = await sec('orders'); ok(s2.vis === 'visible' && Math.abs(s2.h - s2.full) < 2, 'Orders section open with its links: ' + JSON.stringify(s2));
  ok((await p.textContent('#ms-orders')).includes('Draft orders') && (await p.textContent('#ms-orders')).includes('Abandoned checkouts'), 'Orders section holds drafts and checkouts');
  // keyboard: Tab never lands inside a shut section
  await p.keyboard.press('Escape'); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  const tabs = []; for (let i = 0; i < 24; i++) { await p.keyboard.press('Tab'); tabs.push(await p.evaluate(() => { const a = document.activeElement, s = a && a.closest('.msub'); return s ? (s.classList.contains('on') ? 'open' : 'SHUT') : a ? a.className || a.tagName : ''; })); }
  ok(!tabs.includes('SHUT') && tabs.includes('open'), 'Tab reaches open sections only: ' + tabs.join(','));
  await p.reload(); await W(p); ok((await sec('orders')).exp === 'true', 'open section remembered after a reload');
  await p.click('[aria-controls="ms-orders"]'); await W(p, 350); ok((await sec('orders')).exp === 'false', 'section shuts again');
  await p.click('[aria-controls="ms-channels"]'); await W(p, 350); ok(((await p.textContent('#ms-channels')) || '').includes('Online Store'), 'Sales channels opens from its whole row');

  // 3. Close goes back to the screen the menu came from, keeping its place; the copy covers the returning tab bar
  await go('home'); await go('orders'); await p.evaluate(() => { document.querySelector('#scr').scrollTop = 500; }); await W(p, 100);
  const y0 = await p.evaluate(() => document.querySelector('#scr').scrollTop), L0 = await hlen();
  await p.click('#nav a[href="#/menu"]'); await W(p, 350);
  await p.click('[data-a=mclose]'); await W(p, 40);
  const up = await p.evaluate(() => { const c = document.querySelector('.xc'); return c ? [c.classList.contains('up'), getComputedStyle(c).zIndex] : null; });
  ok(up && up[0] && +up[1] > 20, 'leaving the menu, its copy fades above the tab bar: ' + JSON.stringify(up));
  await W(p, 400); ok(await hash() === '#/orders', 'Close returns to Orders: ' + await hash());
  ok(Math.abs(await p.evaluate(() => document.querySelector('#scr').scrollTop) - y0) < 2, 'Orders kept its place');
  ok(await hlen() === L0 + 1, 'Close went back in history instead of adding to it');
  await p.goBack(); await W(p); ok(await hash() === '#/home', 'phone Back from Orders goes Home, not to the menu: ' + await hash());
  // opened as the very first screen: Close goes Home
  const q = await page(); await q.goto(B + 'app.html#/menu'); await W(q); await q.click('[data-a=mclose]'); await W(q);
  ok(await q.evaluate(() => location.hash) === '#/home', 'menu as the first screen closes to Home');
  await q.close();
  // Android back from the menu
  await go('products'); await p.click('#nav a[href="#/menu"]'); await W(p);
  ok(await p.evaluate(() => window.onBack()) === false, 'Android back on the menu leaves it to the app shell (history back)');

  // 4. Settings and the backup reminder
  await go('menu'); await p.click('[data-a=msettings]'); await W(p);
  const st = await p.textContent('#sheet'); ok(['Store settings', 'Appearance', 'Reset demo data'].every(t => st.includes(t)), 'Settings sheet: store settings, appearance, reset');
  await p.click('#sheet [data-a=theme]'); await W(p); ok(await p.locator('#sheet [role=radio]').count() === 3, 'Appearance opens from Settings');
  await p.keyboard.press('Escape'); await W(p);
  ok(await p.locator('.mi.mwarn[data-a=backup]').count() === 1 && (await p.textContent('[data-a=backup]')).includes('Not backed up yet'), 'menu warns when the store was never backed up');
  await p.evaluate(() => window.HAAT.markBackup()); await go('home'); await go('menu');
  ok(await p.locator('.mi.mwarn').count() === 0 && (await p.textContent('[data-a=backup]')).includes('Last backup'), 'warning goes once there is a recent backup');

  // 5. Back never bounces: arrows, links to the screen just left, a finished form
  await go('home'); await go('orders'); await p.click('#olist a.li >> nth=0'); await W(p);
  let L = await hlen(); await p.click('.tb a.cb[aria-label=Back]'); await W(p);
  ok(await hash() === '#/orders' && await hlen() === L, 'back arrow goes back instead of adding a screen');
  await p.goBack(); await W(p); ok(await hash() === '#/home', 'then the phone Back goes Home: ' + await hash());
  await go('orders'); L = await hlen(); await p.click('#nav a[href="#/home"]'); await W(p);
  ok(await hash() === '#/home' && await hlen() === L, 'tab link to the screen just left goes back');
  // a new order replaces its form in history
  await go('orders'); await p.click('[data-a=neworder]'); await W(p); await p.click('[data-a=pick]'); await W(p);
  await p.click('#sheet input[data-pk] >> nth=0'); await p.click('#sheet [data-a=pickdone]'); await W(p);
  await p.click('[data-a=pickc]'); await W(p); await p.click('#sheet [data-a=setc] >> nth=0'); await W(p);
  await p.click('[data-a=nocreate]'); await W(p, 500); ok(/^#\/order\/\d+$/.test(await hash()), 'order created: ' + await hash());
  await p.goBack(); await W(p); ok(await hash() === '#/orders', 'Back from a new order skips the finished form: ' + await hash());
  // Cancel on a new order goes back to where it was opened
  await go('home'); await p.click('#nav [data-a=create]'); await W(p); await p.click('#sheet [data-a=neworder]'); await W(p);
  await p.click('[data-a=nocancel]'); await W(p); ok(await hash() === '#/home', 'Cancel returns to Home where the order was started: ' + await hash());
  // fulfilling returns to the order, and Back then leaves the order
  const unf = (await S()).orders.find(o => o.fulfill === 'unfulfilled' && o.payment === 'paid' && !o.cancelled);
  await go('orders'); await go('order/' + unf.no); await p.click(`a[href="#/fulfil/${unf.no}"], [data-a=fulfil]`); await W(p);
  if (await hash() === '#/fulfil/' + unf.no) { await p.click('form[data-f=fulfil] button.big'); await W(p, 500);
    ok(await hash() === '#/order/' + unf.no, 'fulfilled: back on the order'); await p.goBack(); await W(p); ok(await hash() === '#/orders', 'then Back goes to Orders, not the fulfil form: ' + await hash()); }
  else ok(false, 'could not open the fulfil screen: ' + await hash());
  // adding a discount on the discounts screen shows it at once
  await go('discounts'); await p.click('[data-a=newdisc]'); await W(p); await p.fill('#sheet [name=code]', 'TESTNOW'); await p.fill('#sheet [name=value]', '5'); await p.click('#sheet button[form=sf]'); await W(p);
  ok((await p.textContent('#scr')).includes('TESTNOW'), 'new discount shows on the discounts screen straight away');

  // 6. Quick sale: from the menu, products, options, stock limits
  await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p);
  await go('home'); await go('menu'); await p.click('.mbar a.mq'); await W(p);
  ok(await hash() === '#/sale' && (await p.textContent('.tb .c')).includes('Quick sale') && await p.evaluate(() => document.querySelector('#nav').hidden), 'Quick sale opens from the menu, full screen');
  const db = await S(), plain = db.products.filter(x => x.status === 'active' && !x.variants.length && x.stock >= 5), opt = db.products.find(x => x.status === 'active' && x.variants.length > 1);
  const [p1, p2] = plain;
  await p.click(`[data-a=qsadd][data-id="${p1.id}"]`); await W(p, 150); await p.click(`[data-a=qsadd][data-id="${p1.id}"]`); await W(p, 150); await p.click(`[data-a=qsadd][data-id="${p2.id}"]`); await W(p, 150);
  ok((await p.textContent(`[data-a=qsadd][data-id="${p1.id}"] .qn`)) === '2 in this sale', 'count shows on a product added twice');
  ok((await p.textContent('.qsbar')).includes('3 items'), 'review bar counts the items: ' + await p.textContent('.qsbar'));
  ok(await p.evaluate(id => { const q = document.querySelector(`[data-a=qsadd][data-id="${id}"] .qn .sro`); return !!q && getComputedStyle(q).position === 'absolute' && q.textContent.trim() === 'in this sale'; }, p1.id), 'screen readers hear how many are in the sale');
  // an option product asks which one; sold-out options cannot be picked
  await p.evaluate(id => { const S = window.HAAT.S, x = S.products.find(y => y.id === id); x.variants[0].stock = 0; }, opt.id);
  await p.click(`[data-a=qsadd][data-id="${opt.id}"]`); await W(p);
  ok(await p.locator('#sheet [data-a=qsvar]').count() === opt.variants.length && await p.locator('#sheet [data-a=qsvar][disabled]').count() >= 1, 'options sheet lists every option, sold-out ones disabled');
  await p.click('#sheet [data-a=qsvar]:not([disabled]) >> nth=0'); await W(p);
  ok((await p.textContent('.qsbar')).includes('4 items'), 'option added');
  // stock limit: a product with 1 left can only go in once
  const one = plain[2]; await p.evaluate(id => { window.HAAT.S.products.find(y => y.id === id).stock = 1; }, one.id); await go('sale');
  await p.click(`[data-a=qsadd][data-id="${one.id}"]`); await W(p, 150); await p.click(`[data-a=qsadd][data-id="${one.id}"]`);
  ok((await toast()).includes('Only 1 in stock'), 'cannot sell more than is in stock');
  // custom amount: refused when empty, added with its name
  await p.click('[data-a=qscustom]'); await W(p); await p.click('#sheet button[form=sf]'); ok((await toast()).includes('above zero'), 'empty custom amount refused');
  await p.fill('#sheet [name=amt]', '150'); await p.fill('#sheet [name=what]', '<img src=x onerror="window.__pwn=1">Gift wrap'); await p.click('#sheet button[form=sf]'); await W(p);
  ok((await p.textContent('.qsbar')).includes('6 items'), 'custom amount added');
  // search: an exact SKU and Enter adds it and clears the search (how a barcode scanner types)
  await p.fill('[data-in=qsQ]', p2.sku); await p.press('[data-in=qsQ]', 'Enter'); await W(p);
  ok((await p.textContent('.qsbar')).includes('7 items') && (await p.inputValue('[data-in=qsQ]')) === '' && await p.evaluate(() => document.activeElement.dataset.in === 'qsQ'), 'SKU + Enter adds the product and readies the search for the next one');
  await p.fill('[data-in=qsQ]', 'zzznothing'); await p.press('[data-in=qsQ]', 'Enter'); ok((await toast()).includes('No product matches'), 'Enter with no match says so');
  ok((await p.textContent('#qslist')).includes('No products match'), 'empty search result explains itself');
  await p.fill('[data-in=qsQ]', ''); await W(p, 100);

  // 7. review: quantities, customer, discount, note, payment
  await p.click('[data-a=qsreview]'); await W(p);
  ok((await p.textContent('.tb .c')).includes('Review sale') && await hash() === '#/sale', 'review screen, same address');
  ok(await p.evaluate(() => window.onBack()) === true && (await p.textContent('.tb .c')).includes('Quick sale'), 'Android back on review returns to the products, not out of the sale');
  await p.click('[data-a=qsreview]'); await W(p);
  ok(((await p.textContent('#scr')) || '').includes('<img src=x onerror="window.__pwn=1">Gift wrap'), 'custom amount name shown as plain text');
  await p.click('[data-a=qsq][data-id="0|1"]'); await W(p, 150); ok((await p.inputValue('[data-qsq="0"]')) === '3', 'plus adds one');
  await p.click('[data-a=qsq][data-id="0|-1"]'); await W(p, 150); ok((await p.inputValue('[data-qsq="0"]')) === '2', 'minus takes one');
  await p.fill('[data-qsq="0"]', '99999'); await p.press('[data-qsq="0"]', 'Tab'); await W(p, 200);
  ok(+(await p.inputValue('[data-qsq="0"]')) === (await p.evaluate(id => window.HAAT.stockOf(window.HAAT.prod(id)), p1.id)) && (await toast()).includes('in stock'), 'typed quantity capped at the stock');
  await p.fill('[data-qsq="0"]', '2'); await p.press('[data-qsq="0"]', 'Tab'); await W(p, 200);
  // customer
  await p.click('[data-a=qspickc]'); await W(p); ok((await p.textContent('#sheet')).includes('Walk-in customer'), 'customer list offers Walk-in');
  const cu = db.customers[1]; await p.fill('#sheet [data-in=cq]', cu.name.split(' ')[0]); await W(p, 150); await p.click(`#sheet [data-a=qssetc][data-id="${cu.id}"]`); await W(p);
  ok((await p.textContent('[data-a=qspickc]')).includes(cu.name), 'customer chosen');
  // discount: percent, too much, a code, removed
  await p.click('[data-a=qsdisc]'); await W(p); await p.click('#sheet [data-a=qspct][data-id="1"]');
  ok(await p.getAttribute('#sheet [data-a=qspct][data-id="1"]', 'aria-checked') === 'true' && (await p.textContent('#sheet .fld span')).includes('Percent'), 'percent chosen');
  await p.fill('#qsoff', '150'); await p.click('#sheet button[form=sf]'); ok((await toast()).includes('100%'), 'over 100% refused');
  await p.fill('#qsoff', '10'); await p.click('#sheet button[form=sf]'); await W(p);
  let T = await p.evaluate(() => { const t = [...document.querySelectorAll('.sec .kv')].map(k => k.textContent); return t; });
  ok(T.some(x => x.startsWith('Discount')) && (await p.textContent('[data-a=qsdisc]')).includes('10% off'), 'hand discount applied: ' + T.join(' | '));
  await p.click('[data-a=qsdisc]'); await W(p); await p.click('#sheet [data-a=qspct][data-id="0"]'); await p.fill('#qsoff', '9999999'); await p.click('#sheet button[form=sf]'); ok((await toast()).includes('more than the subtotal'), 'discount above the subtotal refused');
  const code = db.discounts.find(d => d.active && d.type !== 'ship');
  if (code) { await p.click(`#sheet [data-a=qscode][data-id="${code.code}"]`); await W(p); ok((await p.textContent('[data-a=qsdisc]')).includes(code.code), 'discount code applied'); }
  // note
  await p.click('[data-a=qsnote]'); await W(p); await p.fill('#sheet textarea[name=note]', 'Paid at the Sunday market'); await p.click('#sheet button[form=sf]'); await W(p);
  ok((await p.textContent('[data-a=qsnote]')).includes('Sunday market'), 'note saved');
  // UPI and card are recorded as paid; cash needs the money received
  await p.click('[data-a=qsm][data-id=upi]'); await W(p, 150);
  ok((await p.textContent('#qsdo')).includes('Record UPI payment') && (await p.textContent('.qhint')).includes('UPI app'), 'UPI: recorded as paid once checked');
  await p.click('[data-a=qsm][data-id=cash]'); await W(p, 150);
  ok(await p.getAttribute('[data-a=qsm][data-id=cash]', 'aria-checked') === 'true' && await p.getAttribute('[data-a=qsm][data-id=upi]', 'aria-checked') === 'false', 'payment choice is a radio group');
  await p.click('#qsdo'); ok((await toast()).includes('Enter the cash received') && await p.evaluate(() => document.activeElement.dataset.in === 'qsten'), 'no cash entered: says so and goes to the field');
  const tot = await p.evaluate(() => [...document.querySelectorAll('.sec .kv.tot')].find(k => k.textContent.startsWith('Total')).lastElementChild.textContent);
  await p.fill('[data-in=qsten]', '1'); await p.click('#qsdo'); ok((await toast()).includes('less than the total'), 'too little cash refused');
  await p.click('[data-a=qsten] >> nth=0'); await W(p, 150); ok((await p.textContent('#qschg')) === '₹0', 'Exact: no change');
  const big = await p.evaluate(() => Math.ceil(parseFloat(document.querySelector('[data-a=qsten]').dataset.id) / 500) * 500 + 500);
  await p.fill('[data-in=qsten]', String(big)); await W(p, 100);
  const chg = await p.textContent('#qschg'); ok(chg !== '₹0', 'change due updates as you type: ' + chg);

  // 8. a stock change elsewhere is caught before the sale is made
  const before = await S(); await p.evaluate(id => { window.HAAT.S.products.find(y => y.id === id).stock = 1; }, p1.id);
  await p.click('#qsdo'); ok((await toast()).includes('left in stock'), 'sale refused when stock ran out meanwhile');
  ok((await p.evaluate(() => window.HAAT.S.orders.length)) === before.orders.length, 'no order made');
  await p.evaluate(([id, n]) => { window.HAAT.S.products.find(y => y.id === id).stock = n; }, [p1.id, before.products.find(x => x.id === p1.id).stock]);

  // 9. a full phone: nothing half-saved
  await p.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'haat-demo-v2') throw new Error('QuotaExceededError'); return window.__set.call(this, k, v); }; });
  const n0 = await p.evaluate(() => window.HAAT.S.orders.length), st0 = await p.evaluate(id => window.HAAT.stockOf(window.HAAT.prod(id)), p1.id);
  await p.click('#qsdo'); await W(p);
  ok((await p.evaluate(() => window.HAAT.S.orders.length)) === n0 && (await p.evaluate(id => window.HAAT.stockOf(window.HAAT.prod(id)), p1.id)) === st0, 'storage full: no order and stock put back');
  ok((await p.textContent('#mtoast')).includes('Not saved'), 'storage full: says so');
  await p.evaluate(() => { Storage.prototype.setItem = window.__set; });

  // 10. the sale
  await p.click('#qsdo'); await W(p, 500);
  ok((await p.textContent('.qsdone h1')) === 'Sale complete' && (await p.textContent('.qamt small')) === 'Change to give', 'done: sale complete with the change to give');
  const after = await S(), o = after.orders[after.orders.length - 1];
  ok(o.channel === 'Point of Sale' && o.payment === 'paid' && o.fulfill === 'fulfilled' && o.ship === 'pickup' && o.cid === cu.id, 'Point of Sale order, paid and handed over, on the customer');
  ok(o.pos && o.pos.method === 'cash' && o.pos.tendered === big && Math.abs(o.pos.change - (big - o.total)) < 0.01, 'cash and change kept on the order: ' + JSON.stringify(o.pos));
  ok(Math.abs(o.sub - o.disc + o.tax - o.total) < 0.01 && o.shipping === 0, 'totals add up');
  ok(o.note === 'Paid at the Sunday market' && o.events.some(e => /Quick sale/.test(e.m)) && o.events.some(e => /received by Cash/.test(e.m)), 'note and history on the order');
  const cl = o.items.find(i => i.custom); ok(cl && cl.kind === 'custom' && cl.price === 150 && !cl.pid, 'custom amount is a line of its own');
  const sold = o.items.filter(i => i.pid === p1.id).reduce((a, i) => a + i.qty, 0);
  ok(after.products.find(x => x.id === p1.id).stock === before.products.find(x => x.id === p1.id).stock - sold, 'stock taken for what was sold');
  ok(tot && o.total > 0, 'total shown before paying: ' + tot);
  // the order screen, and the web admin's Point of Sale page
  await p.click('.qsdone a.big'); await W(p); ok(await hash() === '#/order/' + o.no && (await p.textContent('#scr')).includes('Gift wrap'), 'View order opens it, custom line included');
  await p.goBack(); await W(p); ok(await hash() === '#/sale' && !(await p.locator('.qsdone').count()) && (await p.textContent('.tb .c')).includes('Quick sale'), 'back to a fresh sale, not the finished one');
  const w = await p.context().newPage(); await w.setViewportSize({ width: 1280, height: 900 }); await w.goto(B + 'index.html#admin-pos'); await W(w, 500);
  ok((await w.textContent('body')).includes('#' + o.no), 'web admin lists the phone sale under Point of Sale');
  await w.goto(B + 'index.html#order-' + o.no); await W(w, 500); ok((await w.textContent('body')).includes('Gift wrap'), 'web admin order shows the custom line');
  await w.close();
  ok(!(await p.evaluate(() => window.__pwn)), 'hostile text never ran');

  // 11. leaving keeps an unfinished sale; Clear asks first
  await go('sale'); await p.click(`[data-a=qsadd][data-id="${p2.id}"]`); await W(p, 150); await p.click('[data-a=qsclose]');
  ok((await toast()).includes('Sale kept'), 'closing with items says the sale is kept');
  await go('sale'); ok((await p.textContent('.qsbar')).includes('1 item'), 'kept sale is there when Quick sale opens again');
  await p.click('.tb [data-a=qsclear]'); await W(p); const cf = await p.textContent('#sheet');
  ok(cf.includes('Clear this sale?') && cf.includes('Keep sale') && cf.includes('can’t be undone'), 'Clear asks first, with a Keep sale choice');
  await p.click('#sheet [data-a=cfok]'); await W(p); ok(!(await p.locator('.qsbar').count()), 'sale cleared');
  // Create sheet starts a quick sale too
  await go('home'); await p.click('#nav [data-a=create]'); await W(p); await p.click('#sheet [data-a=qsale]'); await W(p); ok(await hash() === '#/sale', 'Create > Quick sale');

  // 12. dark theme and reduced motion
  const d = await page({ colorScheme: 'dark' }); await d.goto(B + 'app.html#/sale'); await W(d);
  await d.click('[data-a=qsadd]:not([disabled]) >> nth=0'); await W(d, 150); await d.click('[data-a=qsreview]'); await W(d);
  const dk = await d.evaluate(() => { const cs = el => getComputedStyle(el); const on = document.querySelector('[data-a=qsm][aria-checked=true]'), off = document.querySelector('[data-a=qsm][aria-checked=false]');
    return { scr: cs(document.querySelector('#scr')).backgroundColor, on: [cs(on).color, cs(on).backgroundColor], off: [cs(off).color, cs(document.querySelector('.seg')).backgroundColor] }; });
  ok(dk.scr === 'rgb(31, 31, 31)', 'Quick sale is dark in dark mode: ' + dk.scr);
  ok(ratio(...dk.on) >= 4.5 && ratio(...dk.off) >= 4.5, 'payment choices readable in dark: ' + JSON.stringify(dk));
  await d.close();
  const r = await page({ reducedMotion: 'reduce' }); await r.goto(B + 'app.html#/orders'); await W(r);
  await r.click('#nav a[href="#/menu"]'); await r.waitForSelector('#scr.mn', { timeout: 2000 }); ok(!(await r.locator('.xc').count()), 'reduced motion: no fade');
  const tr = await r.evaluate(() => getComputedStyle(document.querySelector('.msub')).transitionDuration); ok(/^0s/.test(tr), 'reduced motion: sections snap open: ' + tr);
  await r.close();

  // 13. smooth with a 4x slower CPU
  const f = await page(); const cdp = await f.context().newCDPSession(f); await f.goto(B + 'app.html#/orders'); await W(f, 500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label) => { await f.evaluate(() => { window.__fr = []; window.__mut = 0; const t0 = performance.now();
      const o = new MutationObserver(() => { window.__mut = performance.now(); }); ['#scr', '#sheet'].forEach(q => o.observe(document.querySelector(q), { childList: true })); window.__mo = o;
      const tick = t => { window.__fr.push(t); if (t - t0 < 700) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await act(); await W(f, 800);
    const fr = await f.evaluate(() => { window.__mo.disconnect(); const m = window.__mut || 0; return window.__fr.filter(t => t > m).slice(1); });
    const gaps = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  const res = [];
  res.push(await frames(() => f.click('#nav a[href="#/menu"]'), 'menu fades in'));
  res.push(await frames(() => f.click('[aria-controls="ms-products"]'), 'section slides open'));
  res.push(await frames(() => f.click('[data-a=mclose]'), 'menu fades out'));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${JSON.stringify(x)}`);
  console.log('frames at 4x slower CPU:', JSON.stringify(res));

  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
