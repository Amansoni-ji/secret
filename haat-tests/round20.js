// Round 20: Discounts, search and alerts (phone app)
// node round20.js   (needs the app served on :8765)
// - Discounts: a search box and All / Active / Paused tabs that change only the rows (the box keeps its text and the keyboard),
//   rows that open the discount's own page, and an empty screen for each case that says why and offers one thing to do
// - a discount's page is white cards on the grey page; turning it on or off and editing its value change only the parts that
//   show them (focus and scroll stay); Show all adds the rest of its orders in place; Delete asks first, with a safe Keep button, and can be undone
// - Create discount: the type is three choices, the value's label follows it, Generate code makes a code, a line underneath says what the
//   code will do, and the new discount opens on its own page and comes first in the list
// - search: chips choose where to look and switch in place; a group's Show all switches to it; a screen reader hears the count once typing pauses
// - alerts: New and Earlier, each alert with an icon for what it is about and no made-up time; Mark all as read moves them in place and clears the bell's dot
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const J = JSON.stringify;
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (opts = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', hasTouch: true, isMobile: true, ...opts }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.cdp = await ctx.newCDPSession(p); return p; };
  const p = await page();
  const fresh = async (q = p) => { await q.goto(B + 'app.html#/home'); await q.evaluate(() => localStorage.clear()); await q.reload(); await W(q); };
  const go = async (h, q = p) => { await q.goto(B + 'app.html#/' + h); await W(q); };
  const db = (q = p) => q.evaluate(() => JSON.parse(localStorage.getItem(HAAT.KEY)) || HAAT.S);
  const toast = (q = p) => q.textContent('#mtoast');
  // mark elements, so a later check can tell whether the screen was drawn again or only changed in place
  const mark = (q, sels) => q.evaluate(sels => sels.forEach(s => { const e = document.querySelector(s); if (e) e.__keep = 1; }), sels);
  const kept = (q, sels) => q.evaluate(sels => sels.map(s => { const e = document.querySelector(s); return e && e.__keep === 1; }), sels);
  const rows = (q = p) => q.$$eval('#dlist a.li', a => a.map(x => x.querySelector('.t b').textContent));

  // 1. the list: rows that open each discount's page, with a status tag and one line of facts
  await fresh(); await go('discounts');
  let L = await p.evaluate(() => [...document.querySelectorAll('#dlist a.li')].map(a => ({ href: a.getAttribute('href'), b: a.querySelector('.t b').textContent, tag: a.querySelector('.t .bd').textContent, facts: [...a.querySelectorAll('.m.ln > span')].map(s => s.textContent), style: !!a.getAttribute('style') || !!a.querySelector('[style]') })));
  ok(L.length === 3 && L[0].href === '#/discount/WELCOME10' && L.every(x => !x.style), 'three rows, each a link to its page, with no inline styles: ' + J(L));
  const used = await p.evaluate(() => HAAT.S.orders.filter(o => o.code === 'WELCOME10' && !o.cancelled).length);
  ok(L[0].tag === 'Active' && L[0].facts[0] === '10% off' && L[0].facts.includes('Used ' + used + ' times'), 'a row says what the code does and how often it was used: ' + J(L[0]));
  ok(L.find(x => x.b === 'DIWALI200').tag === 'Paused' && L.find(x => x.b === 'FREESHIP').facts.includes('Min ₹499'), 'a paused code says so; a minimum shows: ' + J(L));
  ok(await p.$eval('#scr .chips', c => c.getAttribute('role') === 'group' && [...c.querySelectorAll('button')].map(b => b.getAttribute('aria-pressed')).join() === 'true,false,false,false,false'), 'the tabs are a group of toggle buttons');

  // tabs and search change only the rows: the header, the box and the focus stay
  await mark(p, ['#scr .hd', '#scr .tools input', '#dlist']);
  await p.click('#scr .chips [data-id=off]'); await W(p, 200);
  ok(J(await rows()) === J(['DIWALI200']) && J(await kept(p, ['#scr .hd', '#scr .tools input', '#dlist'])) === J([true, true, true]), 'Paused shows the paused code, in place: ' + J(await rows()));
  ok(await p.$eval('#scr .chips [data-id=off]', b => b.classList.contains('on') && b.getAttribute('aria-pressed') === 'true'), 'the chosen tab is marked');
  await p.click('#scr .chips [data-id=all]'); await W(p, 150);
  await p.click('[data-in=discQ]'); await p.keyboard.type('ship', { delay: 30 }); await W(p, 150);
  ok(J(await rows()) === J(['FREESHIP']), 'search matches the code or what it does: ' + J(await rows()));
  ok(await p.evaluate(() => document.activeElement.dataset.in === 'discQ' && document.activeElement.value === 'ship') && J(await kept(p, ['#scr .hd', '#scr .tools input', '#dlist'])) === J([true, true, true]), 'typing keeps the box, its text and the keyboard');
  await p.fill('[data-in=discQ]', 'zzz'); await W(p, 150);
  ok(/No discounts match/.test(await p.textContent('#dlist')) && await p.$('#dlist .empty [data-a=discclear]'), 'no match: says so and offers Clear search');
  await p.click('#dlist [data-a=discclear]'); await W(p, 200);
  ok((await rows()).length === 3 && await p.evaluate(() => document.activeElement.dataset.in === 'discQ' && document.activeElement.value === ''), 'Clear search empties the box, brings the rows back and leaves the focus in the box');
  // an empty tab offers to show all; no discounts at all explains them and offers to create one
  await p.evaluate(() => { HAAT.S.discounts.forEach(d => d.active = true); HAAT.save(); }); await go('home'); await go('discounts'); await p.click('#scr .chips [data-id=off]'); await W(p, 200);
  ok(/No paused discounts/.test(await p.textContent('#dlist')) && await p.$('#dlist .empty [data-a=dtab][data-id=all]'), 'an empty tab says so and offers Show all discounts');
  await p.click('#dlist .empty [data-a=dtab]'); await W(p, 200);
  ok((await rows()).length === 3 && await p.$eval('#scr .chips [data-id=all]', b => b.getAttribute('aria-pressed') === 'true'), 'Show all discounts goes back to All, in place');
  await p.evaluate(() => { HAAT.S.discounts = []; HAAT.save(); }); await go('home'); await go('discounts');
  ok(/Create your first discount/.test(await p.textContent('#dlist')) && (await p.$$('#dlist .empty button, #dlist .empty a')).length === 1, 'no discounts: the screen explains them and offers one action');
  await p.click('#dlist .empty [data-a=newdisc]'); await W(p);
  ok(/Create discount/.test(await p.textContent('#sheet')), 'the empty screen opens Create discount');
  await p.keyboard.press('Escape'); await W(p, 300);

  // 2. a discount's page
  await fresh(); await go('discounts'); await p.click('#dlist a[href="#/discount/WELCOME10"]'); await W(p, 400);
  ok(p.url().endsWith('#/discount/WELCOME10') && await p.$eval('#scr', s => s.classList.contains('cards')), 'a row opens the discount as cards on the grey page');
  const pg = await p.evaluate(() => ({ h1: document.querySelector('#scr .dh h1').textContent, heads: [...document.querySelectorAll('#scr .cdh h2')].map(h => h.textContent.replace(/\s+/g, ' ').trim()), sum: [...document.querySelectorAll('#scr .dsl li')].map(l => l.textContent), copy: !!document.querySelector('#scr .dsm [data-a=copy][data-id=WELCOME10]') }));
  ok(pg.h1 === 'WELCOME10' && pg.copy && pg.sum[0] === '10% off entire order' && pg.sum[1] === 'No minimum purchase', 'the page has the code, a summary and Copy code: ' + J(pg));
  ok(J(pg.heads) === J(['Summary', 'Value', 'Dates and limits', 'Performance', `Orders with this code (${used})`]), 'cards: ' + J(pg.heads));
  // turning it off changes only what shows it; the switch keeps the focus and the page its place
  await p.evaluate(() => { document.querySelector('#scr').scrollTop = 200; }); await mark(p, ['#scr .dh h1', '#scr .dsm', '#dact']);
  await p.focus('#dact'); await p.keyboard.press('Space'); await W(p, 250);
  let st = await p.evaluate(() => ({ bd: document.querySelector('[data-k=dbd]').textContent, last: [...document.querySelectorAll('#scr .dsl li')].pop().textContent, sub: document.querySelector('[data-k=dsub]').textContent, focus: document.activeElement.id, top: document.querySelector('#scr').scrollTop }));
  ok(st.bd === 'Paused' && /^Paused/.test(st.last) && /Paused/.test(st.sub) && !(await db()).discounts.find(d => d.code === 'WELCOME10').active, 'turned off: the tag, the summary and the switch say Paused, and it is saved: ' + J(st));
  ok(J(await kept(p, ['#scr .dh h1', '#scr .dsm', '#dact'])) === J([true, true, true]) && st.focus === 'dact' && st.top === 200, 'only those parts change; the focus and the scroll stay: ' + J(st));
  await p.keyboard.press('Space'); await W(p, 250);
  ok(await p.textContent('[data-k=dbd]') === 'Active', 'turned back on');
  // editing the value: the sheet keeps the code, and the page changes in place
  await p.click('#scr [data-a=dedit]'); await W(p);
  ok(!(await p.$('#sheet [name=code]')) && await p.$eval('#sheet [data-a=dtype][data-id=percent]', b => b.getAttribute('aria-checked') === 'true') && await p.inputValue('#sheet [name=value]') === '10', 'Edit opens with the current value and without the code');
  await p.click('#sheet [data-a=dtype][data-id=fixed]'); await W(p, 100);
  ok(await p.$eval('#dvalw .fld span', s => s.textContent) === 'Amount off (₹)', 'the value label follows the type');
  await p.fill('#sheet [name=value]', '150'); await p.fill('#sheet [name=min]', '1000'); await W(p, 100);
  ok(await p.textContent('#dlive') === 'WELCOME10 · ₹150 off entire order · Minimum purchase of ₹1,000', 'the line underneath says what the code will do: ' + await p.textContent('#dlive'));
  await p.click('#sheet button[form=sf]'); await W(p, 350);
  st = await p.evaluate(() => ({ val: [...document.querySelectorAll('[data-k=dval] .kv')].map(k => k.textContent), hp: document.querySelector('[data-k=dhp]').textContent, sheet: document.querySelector('#sheet').classList.contains('on') }));
  ok(J(st.val) === J(['TypeFixed amount', 'Value₹150', 'Minimum purchase₹1,000']) && st.hp === 'Discount code • ₹150 off' && !st.sheet, 'saved: the page shows the new value: ' + J(st));
  ok(J(await kept(p, ['#scr .dh h1', '#scr .dsm'])) === J([true, true]), 'the page was changed in place, not drawn again');
  const d1 = (await db()).discounts.find(d => d.code === 'WELCOME10'); ok(d1.type === 'fixed' && d1.value === 150 && d1.min === 1000, 'and saved: ' + J(d1));
  await p.click('#scr [data-a=dedit]'); await W(p); await p.fill('#sheet [name=value]', 'abc'); await p.click('#sheet button[form=sf]'); await W(p, 200);
  ok(/value above zero/.test(await toast()) && await p.$eval('#sheet', s => s.classList.contains('on')), 'a value that is not a number is refused and the sheet stays');
  await p.keyboard.press('Escape'); await W(p, 300);
  // orders with the code: five, then Show all adds the rest in place and the focus goes to the first new one
  let n0 = await p.$$eval('#dords a.li', a => a.length); await mark(p, ['#dords a.li']);
  await p.focus('#dords [data-a=dordsall]'); await p.keyboard.press('Enter'); await W(p, 300);
  const sa = await p.evaluate(() => ({ n: document.querySelectorAll('#dords a.li').length, first: document.querySelector('#dords a.li').__keep, btn: !!document.querySelector('[data-a=dordsall]'), focus: document.activeElement === document.querySelectorAll('#dords a.li')[5] }));
  ok(n0 === 5 && sa.n === used && sa.first === 1 && !sa.btn && sa.focus, 'Show all adds the rest in place and moves the focus to the first new order: ' + J([n0, sa]));
  // delete asks first: Keep discount is the safe choice; Delete goes back to the list and can be undone
  await p.click('#scr [data-a=dsmore]'); await W(p); await p.click('#sheet [data-a=dsdel]'); await W(p);
  const cf = await p.evaluate(() => [...document.querySelectorAll('#sheet .confirm button')].map(b => [b.textContent, b.className]));
  ok(/Delete WELCOME10\?/.test(await p.textContent('#sheet h3')) && J(cf.map(x => x[0])) === J(['Delete discount', 'Keep discount']) && /red/.test(cf[0][1]), 'Delete asks first, with a red Delete and a safe Keep discount: ' + J(cf));
  await p.click('#sheet .confirm [data-a=close]'); await W(p, 300);
  ok((await db()).discounts.some(d => d.code === 'WELCOME10') && p.url().endsWith('#/discount/WELCOME10'), 'Keep discount keeps it');
  await p.click('#scr [data-a=dsmore]'); await W(p); await p.click('#sheet [data-a=dsdel]'); await W(p); await p.click('#sheet [data-a=cfok]'); await W(p, 400);
  ok(p.url().endsWith('#/discounts') && !(await rows()).includes('WELCOME10') && !(await db()).discounts.some(d => d.code === 'WELCOME10'), 'Delete goes back to the list without it: ' + J(await rows()));
  ok(await p.$('#mtoast .undo'), 'Undo is offered'); await p.click('#mtoast .undo'); await W(p, 300);
  ok((await rows()).includes('WELCOME10'), 'Undo brings it back');
  await go('discount/NOPE'); ok(/Discount not found/.test(await p.textContent('#scr')) && await p.$('#scr .empty a[href="#/discounts"]'), 'a missing discount says so and offers the way back');

  // 3. Create discount
  await fresh(); await go('discounts'); await p.click('[data-a=newdisc]'); await W(p);
  ok(await p.$$eval('#sheet .dseg [role=radio]', r => r.map(x => x.textContent + ':' + x.getAttribute('aria-checked')).join()) === 'Percentage:true,Fixed amount:false,Free shipping:false', 'the type is three choices, Percentage first');
  await p.click('#dcode'); await p.keyboard.type('save15', { delay: 20 }); await p.fill('#sheet [name=value]', '15'); await p.dispatchEvent('#sheet [name=value]', 'input'); await W(p, 100);
  ok(await p.textContent('#dlive') === 'SAVE15 · 15% off entire order · No minimum purchase' && await p.$eval('#dcode', i => getComputedStyle(i).textTransform === 'uppercase'), 'the code shows in capitals and the line follows what is typed: ' + await p.textContent('#dlive'));
  await p.click('#sheet [data-a=dtype][data-id=ship]'); await W(p, 100);
  ok(await p.$eval('#dvalw', w => w.hidden) && /Free standard shipping/.test(await p.textContent('#dlive')), 'Free shipping needs no value, so the field goes');
  await p.click('#sheet [data-a=dtype][data-id=percent]'); await W(p, 100);
  ok(!(await p.$eval('#dvalw', w => w.hidden)) && await p.$eval('#dvalw .fld span', s => s.textContent) === 'Percentage off (%)', 'back to Percentage, the value comes back');
  await p.click('#sheet [data-a=dgen]'); await W(p, 100); const gen = await p.inputValue('#dcode');
  ok(/^[A-Z2-9]{8}$/.test(gen) && (await p.textContent('#dlive')).startsWith(gen + ' · '), 'Generate code makes an 8-letter code: ' + gen);
  await p.fill('#dcode', 'x'); await p.click('#sheet button[form=sf]'); await W(p, 200); ok(/3 to 20/.test(await toast()), 'a short code is refused');
  await p.fill('#dcode', 'freeship'); await p.click('#sheet button[form=sf]'); await W(p, 200); ok(/already exists/.test(await toast()), 'a code that exists is refused');
  await p.fill('#dcode', 'BIG'); await p.fill('#sheet [name=value]', '150'); await p.click('#sheet button[form=sf]'); await W(p, 200); ok(/at most 100/.test(await toast()), 'more than 100% is refused');
  await p.fill('#sheet [name=value]', '15'); await p.fill('#dcode', 'save15'); await p.click('#sheet button[form=sf]'); await W(p, 450);
  ok(p.url().endsWith('#/discount/SAVE15') && await p.textContent('#scr .dh h1') === 'SAVE15' && !(await p.$eval('#sheet', s => s.classList.contains('on'))), 'the new discount opens on its own page');
  ok((await db()).discounts[0].code === 'SAVE15', 'and comes first in the list');
  await p.goBack(); await W(p, 400); ok(p.url().endsWith('#/discounts') && (await rows())[0] === 'SAVE15', 'Back returns to the list, new code first: ' + J(await rows()));

  // 4. search: chips choose where to look, in place; Show all switches to that group; the count waits for a pause
  await fresh(); await p.click('#nav [data-a=search]'); await W(p);
  ok(await p.$$eval('#sheet .ssc button', bs => bs.map(x => x.textContent + ':' + x.getAttribute('aria-pressed')).join()) === 'All:true,Orders:false,Products:false,Customers:false,Discounts:false', 'chips: All, Orders, Products, Customers, Discounts');
  await p.keyboard.type('a', { delay: 20 }); await W(p, 150);
  const grp = await p.$$eval('#sres .sgh', h => h.map(x => x.textContent));
  ok(J(grp) === J(['Pages', 'Orders', 'Products', 'Customers', 'Discounts']), 'everything is searched under All: ' + J(grp));
  ok(await p.$$eval('#sres a.row[href^="#/order/"]', a => a.length) === 5 && await p.$('#sres [data-a=sscope][data-id=orders]'), 'a group shows its first five and Show all');
  ok(await p.$$eval('#sres a.row .x', x => x.every(e => [...e.childNodes].every(n => n.nodeType === 1))), 'highlighted words stay in one line (each row text is wrapped)');
  await mark(p, ['#sres', '#sheet [data-in=sq]']);
  const allN = await p.evaluate(() => HAAT.S.orders.filter(o => ['#' + o.no, HAAT.cust(o.cid)?.name || 'Guest', HAAT.cust(o.cid)?.email, o.tracking, o.code].some(x => String(x ?? '').toLowerCase().includes('a'))).length);
  await p.click('#sres [data-a=sscope][data-id=orders]'); await W(p, 250);
  const sc = await p.evaluate(() => ({ chip: document.querySelector('#sheet .ssc [data-id=orders]').getAttribute('aria-pressed'), ph: document.querySelector('[data-in=sq]').placeholder, val: document.querySelector('[data-in=sq]').value, heads: [...document.querySelectorAll('#sres .sgh')].map(h => h.textContent), n: document.querySelectorAll('#sres a.row').length, focus: document.activeElement.dataset.id }));
  ok(sc.chip === 'true' && sc.ph === 'Search orders' && sc.val === 'a' && J(sc.heads) === J(['Orders']) && sc.n === Math.min(50, allN), 'Show all switches to Orders in place: ' + J([sc, allN]));
  ok(J(await kept(p, ['#sres', '#sheet [data-in=sq]'])) === J([true, true]) && sc.focus === 'orders', 'the box and the results stay; the focus goes to the chosen chip');
  await W(p, 700); ok(await p.textContent('#scount') === allN + ' results', 'the count is there for a screen reader: ' + await p.textContent('#scount'));
  await p.click('#sheet .ssc [data-id=products]'); await p.fill('[data-in=sq]', 'zzqq'); await W(p, 150);
  ok(/No products match/.test(await p.textContent('#sres')) && await p.$('#sres .empty [data-a=sscope][data-id=all]'), 'no match in one group: says so and offers Search everything');
  await W(p, 700); ok(await p.textContent('#scount') === 'No results', 'a screen reader hears there are no results');
  await p.click('#sres .empty [data-a=sscope]'); await W(p, 200);
  ok(await p.$eval('#sheet .ssc [data-id=all]', b => b.getAttribute('aria-pressed') === 'true') && /No results for/.test(await p.textContent('#sres')), 'Search everything goes back to All');
  await p.fill('[data-in=sq]', 'welcome'); await W(p, 150); await p.click('#sres a[href="#/discount/WELCOME10"]'); await W(p, 400);
  ok(p.url().endsWith('#/discount/WELCOME10') && !(await p.$eval('#sheet', s => s.classList.contains('on'))), 'a discount in the results opens its page');
  await p.click('#nav [data-a=search]'); await W(p); // results are drawn with the next frame, so Enter straight after typing must still open what was typed
  const fast = await p.evaluate(() => { const pr = HAAT.S.products.find(x => x.status === 'active') || HAAT.S.products[0], i = document.querySelector('#sheet [data-in=sq]'); i.value = pr.title; i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return { want: '#/product/' + pr.id, got: location.hash }; });
  ok(fast.got === fast.want, 'Enter straight after typing opens the first result for what was typed: ' + J(fast));

  // 5. alerts: New and Earlier; Mark all as read moves them in place and clears the bell's dot
  await fresh(); ok(await p.$('#scr .hd [data-a=alerts] .dot'), 'the bell has a dot while something is unread');
  await mark(p, ['#scr .hd']); await p.click('#scr [data-a=alerts]'); await W(p);
  let al = await p.evaluate(() => ({ heads: [...document.querySelectorAll('#alist .sgh')].map(h => h.textContent), rows: [...document.querySelectorAll('#alist .alrt')].map(a => ({ un: a.classList.contains('un'), ico: !!a.querySelector('.si svg'), k: a.querySelector('small').textContent, txt: a.textContent })) }));
  ok(J(al.heads) === J(['New']) && al.rows.length >= 2 && al.rows.every(r => r.un && r.ico), 'unread alerts are under New, each with an icon: ' + J(al));
  ok(al.rows.every(r => !/Now/.test(r.txt)), 'no made-up time');
  await p.focus('#sheet [data-a=readall]'); await p.keyboard.press('Enter'); await W(p, 300);
  al = await p.evaluate(() => ({ heads: [...document.querySelectorAll('#alist .sgh')].map(h => h.textContent), un: document.querySelectorAll('#alist .alrt.un').length, n: document.querySelectorAll('#alist .alrt').length, caught: document.querySelector('#alist .caught')?.textContent, btn: !!document.querySelector('[data-a=readall]'), focus: document.activeElement.classList.contains('alrt'), dot: !!document.querySelector('#scr .hd [data-a=alerts] .dot') }));
  ok(J(al.heads) === J(['Earlier']) && al.un === 0 && al.n >= 2 && al.caught === 'You’re all caught up' && !al.btn, 'all moved under Earlier, in place: ' + J(al));
  ok(!al.dot && J(await kept(p, ['#scr .hd'])) === J([true]), 'the bell loses its dot without drawing Home again');
  ok(al.focus, 'the focus moves to the first alert when the button goes');
  await p.keyboard.press('Escape'); await W(p, 300);
  await p.evaluate(() => { const S = HAAT.S; S.products.forEach(x => { x.stock = 50; (x.variants || []).forEach(v => v.stock = 50); }); S.orders.forEach(o => { if (o.payment === 'pending') o.payment = 'paid'; }); S.checkouts.forEach(c => c.recovered = true); HAAT.save(); });
  await go('home'); await p.click('#scr [data-a=alerts]'); await W(p);
  ok(/No alerts/.test(await p.textContent('#alist')) && (await p.$$('#alist .empty a, #alist .empty button')).length === 1 && await p.$('#alist .empty a[href="#/inventory"]'), 'no alerts: explains what shows here and offers one action');
  await p.keyboard.press('Escape'); await W(p, 300);

  // 5b. a backup or an old version with text where a discount's numbers go: the numbers show as numbers and nothing else gets onto the screen
  await fresh();
  const bad = await p.evaluate(() => { const d = JSON.parse(JSON.stringify(HAAT.S)); d.discounts.push({ code: 'ODD1', type: 'weird', value: '<img src=x id=pwn1>', min: '<b id=pwn2>9</b>', active: 1 });
    const r = HAAT.readBackup(JSON.stringify({ app: 'haat', kind: 'backup', saved: Date.now(), data: d })); if (r.err) return r.err; return HAAT.restoreData(r.data) || 'restored'; });
  await go('home'); await go('discounts'); const odd = await p.evaluate(() => HAAT.S.discounts.find(x => x.code === 'ODD1'));
  ok(bad === 'restored' && odd && odd.value === 0 && odd.min === 0 && odd.type === 'percent' && odd.active === true, 'a restored discount gets clean numbers and a known type: ' + J([bad, odd]));
  await go('discount/ODD1'); await p.click('#nav [data-a=search]'); await W(p); await p.fill('[data-in=sq]', 'odd1'); await W(p, 200);
  ok(!(await p.$('#pwn1, #pwn2')), 'nothing from the stored text becomes part of the page');
  await p.keyboard.press('Escape'); await W(p, 300);

  // 6. readable in light and dark
  for (const scheme of ['light', 'dark']) {
    const d = await page({ colorScheme: scheme }); await fresh(d); const bad = []; let seen = 0;
    const scanC = async (h, sel) => { const res = await d.evaluate(sel => {
      const bg = e => { const st = []; for (let x = e; x; x = x.parentElement) { const m = (getComputedStyle(x).backgroundColor.match(/[\d.]+/g) || []).map(Number); if (m.length < 3) continue; const a = m.length > 3 ? m[3] : 1; if (!a) continue; st.push([m[0], m[1], m[2], a]); if (a === 1) break; }
        let c = [255, 255, 255]; for (const [r, g, b2, a] of st.reverse()) c = [r * a + c[0] * (1 - a), g * a + c[1] * (1 - a), b2 * a + c[2] * (1 - a)]; return `rgb(${c.map(Math.round).join(', ')})`; };
      return [...document.querySelectorAll(sel)].filter(e => e.offsetWidth && e.textContent.trim()).map(e => [e.className || e.tagName, getComputedStyle(e).color, bg(e)]); }, sel); seen += res.length; for (const [k, c, g] of res) { const x = ratio(c, g); if (x < 4.5) bad.push(`${h} ${k} ${x.toFixed(2)}`); } };
    await go('discounts', d); await scanC('list', '#dlist .t b, #dlist .bd, #dlist .m.ln span, #dlist .hint, .tools input, #scr .chips button');
    await go('discount/WELCOME10', d); await scanC('page', '.dh h1, .dh p, .dh .bd, .dsl li, .cdh h2, .cbox .kv span, .row.tg .x, .row.tg small, .dsm .ob, .lnk');
    await d.click('#scr [data-a=dedit]'); await W(d); await scanC('edit', '#sheet .dseg button, #sheet .fld span, #sheet .fld input, #dlive'); await d.keyboard.press('Escape'); await W(d, 300);
    await go('home', d); await d.click('#scr [data-a=alerts]'); await W(d); await scanC('alerts', '#alist .sgh, #alist .alrt small, #alist .alrt b, .ph .lnk2'); await d.keyboard.press('Escape'); await W(d, 300);
    await d.click('#nav [data-a=search]'); await W(d); await d.fill('[data-in=sq]', 'sa'); await W(d, 200); await scanC('search', '#sheet .ssc button, #sres .sgh, #sres .lnkb, #sres .row .x span, #sres .row small');
    ok(seen > 60 && !bad.length, `${scheme}: text is readable (${seen} checked): ` + J(bad.slice(0, 8)));
    await d.context().close();
  }

  // 7. reduced motion: tabs, search groups and alerts change with no fade
  const rm = await page({ reducedMotion: 'reduce' }); await fresh(rm);
  await rm.evaluate(() => { window.__an = []; const o = Element.prototype.animate; Element.prototype.animate = function (k, t) { window.__an.push(this.className || this.id); return o.call(this, k, t); }; });
  await go('discounts', rm); await rm.evaluate(() => { window.__an = []; }); await rm.click('#scr .chips [data-id=on]'); await W(rm, 150);
  await rm.click('#nav [data-a=search]'); await W(rm); await rm.fill('[data-in=sq]', 'a'); await rm.click('#sheet .ssc [data-id=products]'); await W(rm, 150); await rm.keyboard.press('Escape'); await W(rm, 200);
  await go('home', rm); await rm.click('#scr [data-a=alerts]'); await W(rm); await rm.evaluate(() => { window.__an = []; }); await rm.click('[data-a=readall]'); await W(rm, 200);
  ok((await rm.evaluate(() => window.__an.length)) === 0, 'reduced motion: nothing fades: ' + J(await rm.evaluate(() => window.__an)));
  await rm.context().close();

  // 8. 320 px: nothing spills sideways
  const n3 = await page({ viewport: { width: 320, height: 700 } }); await fresh(n3);
  const fits = async (q, label, root = '#scr') => { const r = await q.evaluate(root => { const s = document.querySelector(root), out = []; const w = s.getBoundingClientRect().right + 0.5;
      s.querySelectorAll('*').forEach(e => { if (!e.offsetWidth || e.closest('.chips,.rchips')) return; const r = e.getBoundingClientRect(); if (r.right > w) out.push((e.className || e.tagName) + ' ' + Math.round(r.right)); }); return { sw: s.scrollWidth, cw: s.clientWidth, out: out.slice(0, 5) }; }, root);
    ok(r.sw <= r.cw + 1 && !r.out.length, `320 px: ${label} fits: ` + J(r)); };
  await go('discounts', n3); await fits(n3, 'the list');
  await go('discount/FREESHIP', n3); await fits(n3, 'a discount');
  await n3.click('#scr [data-a=dedit]'); await W(n3); await fits(n3, 'the edit sheet', '#sheet .pan'); await n3.keyboard.press('Escape'); await W(n3, 300);
  await go('home', n3); await n3.click('#scr [data-a=alerts]'); await W(n3); await fits(n3, 'alerts', '#sheet .pan'); await n3.keyboard.press('Escape'); await W(n3, 300);
  await n3.click('#nav [data-a=search]'); await W(n3); await n3.fill('[data-in=sq]', 'a'); await W(n3, 150); await fits(n3, 'search', '#sheet .pan');
  await n3.context().close();

  // 9. smooth with a 4x slower CPU: typing in both searches, switching tabs and chips, turning a discount off
  const f = await page(); await fresh(f); await go('discounts', f); await W(f, 300);
  await f.click('#scr .chips [data-id=off]', { trial: true }); // the test tool loads its own page script on its first click: do that before the CPU is slowed, so the frames time the app, not the tool
  await f.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label, ms = 700) => { await f.evaluate(ms => { window.__fr = []; const t0 = performance.now(); const tick = t => { window.__fr.push(t); if (t - t0 < ms) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, ms);
    await act(); await W(f, ms + 100); const fr = await f.evaluate(() => window.__fr.slice(1)); const gaps = fr.slice(1).map((t, i) => t - fr[i]);
    return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  const res = [];
  res.push(await frames(() => f.click('#scr .chips [data-id=off]'), 'switch the Discounts tab'));
  res.push(await frames(async () => { await f.click('[data-in=discQ]'); await f.keyboard.type('ship', { delay: 60 }); }, 'type in the Discounts search', 900));
  await go('discount/WELCOME10', f); await W(f, 300);
  res.push(await frames(() => f.click('#scr .tog'), 'turn a discount off'));
  await go('home', f); await f.click('#nav [data-a=search]'); await W(f, 400);
  res.push(await frames(async () => { await f.keyboard.type('sana', { delay: 80 }); }, 'type in search', 1000));
  res.push(await frames(() => f.click('#sheet .ssc [data-id=customers]'), 'switch the search chips'));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${J(x)}`);
  console.log('frames at 4x slower CPU:', J(res));

  console.log(J({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
