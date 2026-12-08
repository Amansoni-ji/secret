// Round 16: the Orders screens on the phone, laid out and moving like the reference app.
// The orders list puts rows under a heading for each day, with a short facts line and coloured tags; the status tabs
// change the list in place (no full redraw, a 100 ms fade, the chosen tab slides into view); every empty list says
// what would show there and offers one way on. The order and draft pages are white cards on grey with an icon on each
// card's heading; fulfilled orders without tracking offer Add tracking; unpaid orders offer a payment reminder; a
// timeline with a heading for each day takes comments in place while the comment box stays at the bottom.
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (opts = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', ...opts }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); return p; };
  const p = await page();
  const fresh = async (q = p) => { await q.goto(B + 'app.html#/home'); await q.evaluate(() => localStorage.clear()); await q.reload(); await W(q); };
  const go = async (h, q = p) => { await q.goto(B + 'app.html#/' + h); await W(q); };
  // change the stored data the way a store would have it, then open a screen
  const edit = async (fn, h, q = p) => { await q.evaluate(fn => { new Function('S', fn)(HAAT.S); HAAT.save(); }, fn); await q.goto(B + 'app.html#/home'); await q.reload(); await W(q, 150); await go(h, q); };
  const toast = async () => { await W(p, 120); return (await p.textContent('#mtoast')) || ''; };
  // record every element animation the app starts
  const spy = q => q.evaluate(() => { window.__an = []; if (Element.prototype.__spied) return; const o = Element.prototype.animate; Element.prototype.__spied = 1;
    Element.prototype.animate = function (k, t) { window.__an.push({ el: this.id || this.className, ms: typeof t === 'number' ? t : t && t.duration }); return o.call(this, k, t); }; });
  await fresh();

  // 1. the list: a heading for each day, a facts line and coloured tags on every row
  await go('orders');
  const L = await p.evaluate(() => { const S = HAAT.S, o = [...S.orders].sort((a, b) => b.date - a.date)[0], c = HAAT.cust(o.cid), d0 = HAAT.sod(Date.now());
    const row = document.querySelector('#olist .li.o'), kids = [...document.querySelector('#olist').children];
    return { first: kids[0].className, grp: kids[0].textContent, want: o.date >= d0 ? 'Today' : o.date >= d0 - 864e5 ? 'Yesterday' : kids[0].textContent,
      no: row.querySelector('.t b').textContent, sum: row.querySelector('.t span').textContent, wantNo: '#' + o.no, wantSum: HAAT.money(o.total),
      facts: [...row.querySelectorAll('.m.ln span')].map(s => s.textContent), wantFacts: [c.name, HAAT.itemsCount(o) + ' item' + (HAAT.itemsCount(o) === 1 ? '' : 's'), HAAT.tm(o.date), o.ship === 'pickup' ? 'Pickup' : o.ship === 'express' ? 'Express' : 'Shipping'],
      tags: [...row.querySelectorAll('.bd')].map(s => s.className + ':' + s.textContent), groups: document.querySelectorAll('#olist .grp').length, rows: document.querySelectorAll('#olist .li.o').length,
      more: document.querySelector('[data-a=ordmoreload]')?.textContent.replace(/\s+/g, ' ').trim(), n: S.orders.length,
      dupDays: (() => { const g = [...document.querySelectorAll('#olist .grp')].map(x => x.textContent); return g.length - new Set(g).size; })() }; });
  ok(L.first === 'grp' && L.grp === L.want, 'the list starts with a day heading: ' + JSON.stringify([L.first, L.grp, L.want]));
  ok(L.no === L.wantNo && L.sum === L.wantSum, 'newest order first with its total: ' + JSON.stringify([L.no, L.sum, L.wantNo, L.wantSum]));
  ok(JSON.stringify(L.facts) === JSON.stringify(L.wantFacts), 'facts line: customer, items, time, delivery: ' + JSON.stringify([L.facts, L.wantFacts]));
  ok(L.tags.length === 2 && /^bd y:Unfulfilled$/.test(L.tags[0]) && /:Paid$/.test(L.tags[1]), 'status tags on the row: ' + JSON.stringify(L.tags));
  ok(L.groups >= 5 && L.dupDays === 0 && L.rows === 50, 'rows grouped by day, each day once, 50 shown at first: ' + JSON.stringify([L.groups, L.dupDays, L.rows]));
  ok(L.more === `Show more orders · ${L.n - 50} more`, 'show more says how many are left: ' + L.more);
  const chips = await p.evaluate(() => { const g = document.querySelector('.chips'); return { role: g.getAttribute('role'), label: g.getAttribute('aria-label'), pressed: [...g.querySelectorAll('button')].map(x => x.textContent + '=' + x.getAttribute('aria-pressed')) }; });
  ok(chips.role === 'group' && chips.label === 'Show orders' && chips.pressed[0] === 'All=true' && chips.pressed.slice(1).every(x => /=false$/.test(x)), 'status tabs are pressed buttons in a named group: ' + JSON.stringify(chips));

  // 2. a status tab changes the list in place: the header and search stay, the list fades in over 100 ms
  await spy(p); await p.evaluate(() => { document.querySelector('.tools').__keep = 1; document.querySelector('#olist').__keep = 1; });
  await p.click('.chips [data-id=unfulfilled]'); await W(p, 60);
  const T1 = await p.evaluate(() => ({ kept: document.querySelector('.tools').__keep === 1 && document.querySelector('#olist').__keep === 1, an: window.__an,
    pressed: [...document.querySelectorAll('.chips button')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent), on: document.querySelector('.chips .on').textContent,
    rows: [...document.querySelectorAll('#olist .li.o .bs')].every(x => /Unfulfilled/.test(x.textContent)), n: document.querySelectorAll('#olist .li.o').length,
    want: HAAT.S.orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled).length }));
  ok(T1.kept, 'the tab changed the list without redrawing the screen');
  ok(T1.an.some(a => /\bspn\b/.test(a.el) && a.ms === 410), 'the new list comes in after a short spinner, with a fade (round 25): ' + JSON.stringify(T1.an));
  ok(T1.pressed.join() === 'Unfulfilled' && T1.on === 'Unfulfilled', 'only the chosen tab is pressed: ' + JSON.stringify(T1.pressed));
  ok(T1.rows && T1.n === Math.min(50, T1.want), 'the list shows only unfulfilled orders: ' + JSON.stringify([T1.n, T1.want]));
  await p.click('.chips [data-id=all]'); await W(p, 150);

  // the chosen tab slides into view on a narrow phone, and is still in view when the screen is drawn again
  const n320 = await page({ viewport: { width: 320, height: 700 } }); await fresh(n320); await go('orders', n320);
  const last = await n320.evaluate(() => { const r = document.querySelector('.chips'), l = r.lastElementChild.getBoundingClientRect(), a = r.getBoundingClientRect(); return { out: l.right > a.right, id: r.lastElementChild.dataset.id }; });
  ok(last.out, 'on a 320 px phone the last tab starts out of view: ' + JSON.stringify(last));
  await n320.evaluate(id => document.querySelector(`.chips [data-id=${id}]`).click(), last.id); await W(n320, 600);
  const inView = q => q.evaluate(() => { const r = document.querySelector('.chips'), on = r.querySelector('.on').getBoundingClientRect(), a = r.getBoundingClientRect(); return on.left >= a.left - 1 && on.right <= a.right + 1; });
  ok(await inView(n320), 'the chosen tab slides fully into view');
  await go('order/1001', n320); await n320.goBack(); await W(n320, 400);
  ok(await inView(n320), 'coming back to the list, the chosen tab is still in view');
  // nothing is wider than the phone, and the facts line cuts the customer's name instead of spilling
  for (const h of ['orders', 'order/1086', 'drafts', 'draft/D1', 'checkouts']) {
    await go(h, n320);
    const w = await n320.evaluate(() => ({ doc: document.documentElement.scrollWidth, spill: [...document.querySelectorAll('.li .m.ln')].filter(x => x.scrollWidth > x.clientWidth + 1).length }));
    ok(w.doc <= 320 && w.spill === 0, `${h} fits a 320 px phone: ` + JSON.stringify(w));
  }
  await n320.context().close();

  // 3. empty lists explain themselves and offer one way on
  await p.fill('[data-in=ordQ]', 'zzzz nobody'); await W(p, 400);
  const E1 = await p.evaluate(() => ({ t: document.querySelector('#olist .empty b')?.textContent, btn: document.querySelector('#olist .empty [data-a=ordclear]')?.textContent }));
  ok(E1.t === 'No orders match' && E1.btn === 'Clear search and filters', 'a search with no results says so: ' + JSON.stringify(E1));
  await spy(p); await p.click('[data-a=ordclear]'); await W(p, 150);
  const E2 = await p.evaluate(() => ({ q: document.querySelector('[data-in=ordQ]').value, focus: document.activeElement.dataset.in, rows: document.querySelectorAll('#olist .li.o').length, an: window.__an }));
  ok(E2.q === '' && E2.focus === 'ordQ' && E2.rows === 50 && E2.an.some(a => a.el === 'olist'), 'Clear brings every order back and leaves you in the search box: ' + JSON.stringify(E2));
  await edit("S.orders.forEach(o => { if (o.payment === 'pending') o.payment = 'paid'; });", 'orders');
  await p.click('.chips [data-id=unpaid]'); await W(p, 150);
  const E3 = await p.evaluate(() => ({ t: document.querySelector('#olist .empty b')?.textContent, txt: document.querySelector('#olist .empty')?.textContent, btn: document.querySelector('#olist .empty [data-a=tab]')?.textContent }));
  ok(E3.t === 'No unpaid orders' && /cash on delivery/.test(E3.txt) && E3.btn === 'Show all orders', 'an empty tab says what would show there: ' + JSON.stringify(E3));
  await p.click('#olist .empty [data-a=tab]'); await W(p, 150);
  ok(await p.evaluate(() => document.querySelector('.chips .on').dataset.id === 'all' && document.querySelectorAll('#olist .li.o').length === 50), 'Show all orders goes back to All');
  await edit('S.orders = []; S.drafts = []; S.checkouts = [];', 'orders');
  const E4 = await p.evaluate(() => ({ t: document.querySelector('#olist .empty b')?.textContent, btn: document.querySelector('#olist .empty [data-a=neworder]')?.textContent }));
  ok(E4.t === 'No orders yet' && E4.btn === 'Create order', 'a store with no orders is told how to make one: ' + JSON.stringify(E4));
  await go('drafts');
  const E5 = await p.evaluate(() => ({ t: document.querySelector('.empty b')?.textContent, a: document.querySelector('.empty a.pb')?.getAttribute('href') }));
  ok(E5.t === 'No draft orders' && E5.a === 'index.html#draft-new', 'no drafts: explains drafts and links to making one: ' + JSON.stringify(E5));
  await go('checkouts');
  const E6 = await p.evaluate(() => ({ t: document.querySelector('.empty b')?.textContent, a: document.querySelector('.empty a.pb')?.getAttribute('href') }));
  ok(E6.t === 'No abandoned checkouts' && /index\.html#shop$/.test(E6.a || ''), 'no abandoned checkouts: explains them: ' + JSON.stringify(E6));
  await fresh();

  // 4. drafts and abandoned checkouts: the same rows, grouped by day
  await go('drafts');
  const D = await p.evaluate(() => { const r = document.querySelector('.li.o'), d = HAAT.S.drafts[0]; return { grp: document.querySelector('#scr .grp')?.textContent, no: r.querySelector('.t b').textContent, href: r.getAttribute('href'),
    facts: [...r.querySelectorAll('.m.ln span')].map(s => s.textContent), want: [HAAT.cust(d.cid).name, d.items.reduce((a, i) => a + i.qty, 0) + ' items', HAAT.tm(d.created)], tag: r.querySelector('.bd').className + ':' + r.querySelector('.bd').textContent }; });
  ok(D.grp && D.no === '#D1' && D.href === '#/draft/D1' && JSON.stringify(D.facts) === JSON.stringify(D.want) && D.tag === 'bd in:Open', 'draft row: ' + JSON.stringify(D));
  await go('checkouts');
  const C = await p.evaluate(() => ({ lead: document.querySelector('.hint.lead')?.textContent, rows: [...document.querySelectorAll('.li.o')].map(r => r.dataset.id + ':' + [...r.querySelectorAll('.bd')].map(x => x.className + '=' + x.textContent).join('|')), grp: document.querySelectorAll('#scr .grp').length }));
  ok(/left without paying/.test(C.lead || '') && C.grp >= 2, 'checkouts explain themselves and are grouped by day: ' + JSON.stringify(C));
  ok(C.rows.includes('C1003:bd ok=Recovered') && C.rows.some(r => /^C1001:bd=Not recovered/.test(r)), 'checkout tags say recovered or not: ' + JSON.stringify(C.rows));
  await p.click('.li.o[data-id=C1001]'); await W(p, 400);
  await p.evaluate(() => { const a = document.querySelector('#sheet [data-a=chkmail]'); a.setAttribute('href', '#/checkouts'); a.click(); }); await W(p, 400);
  await p.evaluate(() => document.querySelector('#sheet [data-a=close], #sheet .sx')?.click()); await go('checkouts');
  ok(await p.evaluate(() => /Reminder sent/.test(document.querySelector('.li.o[data-id=C1001]').textContent)), 'a sent reminder shows on the checkout row');

  // 5. the order page: white cards on grey, an icon on each card's heading
  await go('order/1086');
  const O = await p.evaluate(() => { const S = HAAT.S, o = S.orders.find(x => x.no === 1086), mine = S.orders.filter(x => x.cid === o.cid).sort((a, b) => a.date - b.date);
    const h = [...document.querySelectorAll('.sec.cd h2')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
    return { cls: document.querySelector('#scr').className, cards: document.querySelectorAll('.sec.cd > .cbox').length, h, ful: document.querySelector('.sec.cd .si.y') !== null, inh: document.querySelectorAll('.sec.cd h2 button, .sec.cd h2 a').length,
      hist: [...document.querySelectorAll('.rows .row')].map(x => (x.querySelector('.x')?.textContent || '') + ' ' + (x.querySelector('.rv')?.textContent || '')), k: mine.indexOf(o) + 1, items: HAAT.itemsCount(o),
      more: [...document.querySelectorAll('.sec.cd .cdh > [data-a]')].map(x => x.dataset.a + ':' + (x.getAttribute('aria-label') || x.textContent)),
      bigs: [...document.querySelectorAll('.cbox .big')].map(x => x.textContent.trim()), bg: getComputedStyle(document.querySelector('#scr')).backgroundColor, card: getComputedStyle(document.querySelector('.cbox')).backgroundColor }; });
  ok(/\bcards\b/.test(O.cls) && O.cards >= 5 && O.bg !== O.card, 'order page is cards on a grey page: ' + JSON.stringify([O.cls, O.cards, O.bg, O.card]));
  ok(JSON.stringify(O.h) === JSON.stringify(['Customer', 'Notes', `Unfulfilled (${O.items})`, 'Paid', 'Timeline']) && O.ful && O.inh === 0, 'card headings are just their words: ' + JSON.stringify([O.h, O.inh]));
  ok(O.more.includes('ocust:Customer actions') && O.more.includes('fulmore:Fulfillment actions') && O.more.includes('paymore:Payment actions') && O.more.includes('onote:Edit'), 'card headings have named actions: ' + JSON.stringify(O.more));
  ok(O.hist.includes(`Customer history ${O.k}${O.k % 100 >= 11 && O.k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][O.k % 10] || 'th'} order`) && O.hist.some(x => /^Order risk (Low|Medium)$/.test(x)), 'customer history and risk rows: ' + JSON.stringify(O.hist));
  ok(O.bigs.join('|') === 'Mark as fulfilled|Refund', 'paid, unfulfilled order: Mark as fulfilled, then Refund: ' + JSON.stringify(O.bigs));
  // which order of the customer's this is: 1st, 2nd, 3rd, 11th, 12th, 13th, 21st ...
  const nths = await p.evaluate(() => { const S = HAAT.S, by = {}; S.orders.forEach(o => (by[o.cid] = by[o.cid] || []).push(o)); const c = Object.values(by).sort((a, b) => b.length - a.length)[0].sort((a, b) => a.date - b.date);
    return [1, 2, 3, 4, 11, 12, 13].filter(k => k <= c.length).map(k => [k, c[k - 1].no]); });
  const want = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 11: '11th', 12: '12th', 13: '13th' };
  for (const [k, no] of nths) { await go('order/' + no); const t = await p.evaluate(() => [...document.querySelectorAll('.rows .row')].map(x => (x.querySelector('.x')?.textContent || '') + ' ' + (x.querySelector('.rv')?.textContent || '')).find(x => /^Customer history/.test(x)));
    ok(t === `Customer history ${want[k]} order`, `order #${no} is the customer's ${want[k]}: ` + t); }
  // a fulfilled order shows when it went out, and offers Add tracking when it has no tracking number
  await edit("const o = S.orders.find(x => x.no === 1050); o.fulfill = 'fulfilled'; o.tracking = ''; o.payment = 'paid'; o.ship = 'standard'; o.events.push({ t: o.date + 864e5, m: 'Marked as fulfilled' });", 'order/1050');
  const F = await p.evaluate(() => { const o = HAAT.S.orders.find(x => x.no === 1050), e = [...o.events].reverse().find(e => /fulfilled|shipped|picked up|handed/i.test(e.m));
    return { h: [...document.querySelectorAll('.sec.cd h2')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), rows: [...document.querySelectorAll('.irow')].map(x => x.textContent.trim()), when: HAAT.fmtd(e.t, { day: 'numeric', month: 'short', year: 'numeric' }) + ' at ' + HAAT.tm(e.t),
      bigs: [...document.querySelectorAll('.cbox .big')].map(x => x.textContent.trim()) }; });
  ok(F.h.some(x => /^Fulfilled \(\d+\)$/.test(x)) && F.rows[0] === F.when, 'fulfilled card shows the date it went out: ' + JSON.stringify(F));
  ok(F.bigs[0] === 'Add tracking', 'a fulfilled order with no tracking offers Add tracking: ' + JSON.stringify(F.bigs));
  await p.click('.cbox [data-a=trk]'); await W(p, 400);
  await p.fill('#sheet [name=awb]', 'DL123456789'); await p.click('#sheet button[form=sf]'); await W(p, 400);
  const F2 = await p.evaluate(() => ({ trk: document.querySelector('.trk')?.textContent, bigs: [...document.querySelectorAll('.cbox .big')].map(x => x.textContent.trim()) }));
  ok(/DL123456789/.test(F2.trk || '') && !F2.bigs.includes('Add tracking'), 'tracking saved and the button goes: ' + JSON.stringify(F2));
  // an unpaid order: the clock icon, Mark as paid and a payment reminder by email
  await edit("const o = S.orders.find(x => x.no === 1085); o.payment = 'pending';", 'order/1085');
  const P = await p.evaluate(() => ({ h: [...document.querySelectorAll('.sec.cd h2')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), or: document.querySelectorAll('.sec.cd .si.or').length,
    bigs: [...document.querySelectorAll('.cbox .big')].map(x => x.textContent.trim()), mail: document.querySelector('.cbox a.big[href^="mailto:"]')?.getAttribute('href') || '' }));
  ok(P.h.includes('Payment pending') && P.or === 1, 'an unpaid order has an orange clock on its payment card: ' + JSON.stringify(P.h));
  ok(P.bigs.includes('Mark as paid') && P.bigs.includes('Send payment reminder') && /subject=Payment%20for%20order%20%231085/.test(P.mail), 'unpaid order offers a payment reminder: ' + JSON.stringify([P.bigs, P.mail.slice(0, 80)]));
  // the draft page uses the same cards, and finishing it shows on the drafts list
  await go('draft/D1');
  const DR = await p.evaluate(() => ({ cls: document.querySelector('#scr').className, h: [...document.querySelectorAll('.sec.cd h2')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), bigs: [...document.querySelectorAll('.cbox .big')].map(x => x.textContent.trim()) }));
  ok(/\bcards\b/.test(DR.cls) && DR.h[0] === 'Products 3 items' && DR.h.includes('Payment') && /^Collect payment · /.test(DR.bigs[0]) && DR.bigs[1] === 'Create order, payment due later' && DR.bigs[2] === 'Send invoice', 'draft page cards: ' + JSON.stringify(DR));
  await p.click('[data-a=dlater]'); await W(p, 400);
  const made = await p.evaluate(() => location.hash);
  await go('drafts');
  const D2 = await p.evaluate(() => { const r = document.querySelector('.li.o'); return { href: r.getAttribute('href'), tags: [...r.querySelectorAll('.bd')].map(x => x.textContent) }; });
  ok(/^#\/order\/\d+$/.test(made) && D2.href === made && D2.tags[0] === 'Completed' && D2.tags[1] === 'Order ' + made.replace('#/order/', '#'), 'a finished draft says so and opens its order: ' + JSON.stringify([made, D2]));
  ok(!(await p.evaluate(() => document.querySelector('#scr').classList.contains('cards'))), 'list pages are not card pages');
  await go('customer/c1'); ok(await p.evaluate(() => document.querySelector('#scr').classList.contains('cards')), 'the customer page is a card page too (round 18)');

  // 6. the timeline: a heading for each day, newest first; a comment is added in place and the box keeps focus
  await fresh(); await go('order/1086');
  const TL = await p.evaluate(() => { const o = HAAT.S.orders.find(x => x.no === 1086), d0 = HAAT.sod(Date.now()); return { d: [...document.querySelectorAll('#tl .tld')].map(x => x.textContent), n: document.querySelectorAll('#tl .te').length, want: o.events.length,
    first: document.querySelector('#tl .te .tx').textContent, newest: [...o.events].sort((a, b) => b.t - a.t)[0].m, times: [...document.querySelectorAll('#tl .te time')].map(x => x.textContent),
    hint: document.querySelector('.tlh')?.textContent, label: document.querySelector('.cmt input').getAttribute('aria-label'), send: document.querySelector('.cmt .send').getAttribute('aria-label'), pos: getComputedStyle(document.querySelector('.cmt')).position }; });
  ok(TL.d.length >= 1 && TL.n === TL.want && TL.first === TL.newest && TL.times.every(t => /^\d{1,2}:\d\d\s?[ap]m$/i.test(t)), 'timeline: day headings, newest first, a time on each: ' + JSON.stringify(TL));
  ok(TL.hint === 'Only you and your staff can see comments.' && TL.label === 'Comment' && TL.send === 'Post comment' && TL.pos === 'sticky', 'comment box is named and stays at the bottom: ' + JSON.stringify([TL.hint, TL.label, TL.send, TL.pos]));
  await p.evaluate(() => { document.querySelector('.dh').__keep = 1; }); await spy(p);
  await p.click('.cmt input'); await p.keyboard.type('Packed with <b>care</b>'); await p.keyboard.press('Enter');
  const msg = await toast(); await W(p, 100);
  const CM = await p.evaluate(() => { const e = document.querySelector('#tl .te'); return { kept: document.querySelector('.dh').__keep === 1, first: { cls: e.className, tx: e.querySelector('.tx').textContent, html: e.querySelector('.tx').innerHTML },
    focus: document.activeElement === document.querySelector('.cmt input'), v: document.querySelector('.cmt input').value, an: window.__an }; });
  ok(msg === 'Comment posted' && CM.kept, 'the comment is added without redrawing the page: ' + JSON.stringify([msg, CM.kept]));
  ok(CM.first.cls === 'te cm' && CM.first.tx === 'Packed with <b>care</b>' && !/<b>/.test(CM.first.html), 'the comment shows first, as plain text, in a bubble: ' + JSON.stringify(CM.first));
  ok(CM.focus && CM.v === '', 'the comment box empties and keeps the keyboard up for the next one: ' + JSON.stringify([CM.focus, CM.v]));
  ok(CM.an.some(a => /\bte\b/.test(a.el) && a.ms === 150), 'the new comment eases in: ' + JSON.stringify(CM.an));
  ok(await p.evaluate(() => HAAT.S.orders.find(x => x.no === 1086).events.some(e => e.c === 1 && e.m === 'Packed with <b>care</b>')), 'the comment is stored on the order');
  await p.keyboard.press('Enter'); await W(p, 150);
  ok(await p.evaluate(() => HAAT.S.orders.find(x => x.no === 1086).events.filter(e => e.c === 1).length) === 1, 'an empty comment is not posted');
  // the comment box rides above the tab bar while the timeline is on screen
  await p.evaluate(() => { const t = document.querySelector('.tlsec'); window.scrollTo(0, 0); const s = document.scrollingElement; s.scrollTop = t.getBoundingClientRect().top + s.scrollTop - 300; }); await W(p, 200);
  const ST = await p.evaluate(() => { const c = document.querySelector('.cmt').getBoundingClientRect(), n = document.querySelector('#nav').getBoundingClientRect(); return { cb: Math.round(c.bottom), nt: Math.round(n.top), vh: innerHeight }; });
  ok(ST.cb <= ST.nt && ST.cb > ST.vh - 140, 'the comment box sits just above the tab bar: ' + JSON.stringify(ST));
  // the customer page has the same timeline, and a customer joins no later than their first order
  await go('customer/c10');
  const CU = await p.evaluate(() => { const S = HAAT.S, c = HAAT.cust('c10'), first = Math.min(...S.orders.filter(o => o.cid === 'c10').map(o => o.date));
    const tx = [...document.querySelectorAll('#tl .te .tx')].map(x => x.textContent);
    return { ok: c.created <= first, last: tx[tx.length - 1], since: document.querySelector('.dh p').textContent, d: document.querySelectorAll('#tl .tld').length,
      bad: S.customers.filter(c => S.orders.some(o => o.cid === c.id && o.date < c.created)).map(c => c.id) }; });
  ok(CU.ok && CU.bad.length === 0 && CU.last === 'Customer was created' && CU.d >= 2, 'customer timeline ends with joining, which is never after an order: ' + JSON.stringify(CU));
  await p.fill('.cmt input', 'Prefers WhatsApp'); await p.press('.cmt input', 'Enter'); await W(p, 200);
  ok(await p.evaluate(() => document.querySelector('#tl .te.cm .tx')?.textContent === 'Prefers WhatsApp' && document.activeElement === document.querySelector('.cmt input')), 'a customer comment is added in place too');
  // stores saved before this round get their join dates corrected when they load
  await p.evaluate(() => { const k = HAAT.KEY, d = JSON.parse(localStorage.getItem(k)); d.customers.forEach(c => { c.created = Date.now(); }); localStorage.setItem(k, JSON.stringify(d)); }); await p.reload(); await W(p);
  ok(await p.evaluate(() => HAAT.S.customers.every(c => !HAAT.S.orders.some(o => o.cid === c.id && o.date < c.created))), 'join dates are fixed for saved stores');

  // 7. show more adds rows without fading the ones already there
  await fresh(); await go('orders'); await spy(p);
  await p.click('[data-a=ordmoreload]'); await W(p, 300);
  const M = await p.evaluate(() => ({ rows: document.querySelectorAll('#olist .li.o').length, n: HAAT.S.orders.length, an: window.__an.filter(a => /\bli\b/.test(a.el)).length, foot: document.querySelector('#olist .hint')?.textContent }));
  ok(M.rows === M.n && M.an === M.n - 50 && M.foot === M.n + ' orders', 'show more: only the new rows ease in: ' + JSON.stringify(M));

  // 8. dark mode: every tag and heading stays readable; reduced motion: nothing fades
  for (const scheme of ['light', 'dark']) {
    const d = await page({ colorScheme: scheme }); await fresh(d);
    await edit("S.orders.find(x => x.no === 1085).payment = 'pending'; S.orders.find(x => x.no === 1084).payment = 'refunded'; S.orders.find(x => x.no === 1083).cancelled = true;", 'orders', d);
    const bad = [];
    for (const h of ['orders', 'checkouts', 'drafts', 'order/1085', 'order/1086']) {
      await go(h, d);
      const r = await d.evaluate(() => { const bg = e => { while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(e).backgroundColor)) e = e.parentElement; return e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)'; };
        return [...document.querySelectorAll('#scr .bd, #scr .si, #scr .grp, #scr .tld, #scr .te time, #scr .m.ln span, #scr .hm, .kv small')].filter(e => e.offsetParent).map(e => [e.className + ':' + e.textContent.trim().slice(0, 20), getComputedStyle(e).color, bg(e)]); });
      for (const [k, c, g] of r) { const x = ratio(c, g); if (x < 4.5) bad.push(`${h} ${k} ${x.toFixed(2)}`); }
    }
    ok(bad.length === 0, `${scheme}: tags, headings and small text are readable: ` + JSON.stringify(bad.slice(0, 8)));
    if (scheme === 'dark') { await go('orders', d); const tones = await d.evaluate(() => [...new Set([...document.querySelectorAll('#olist .bd')].map(e => getComputedStyle(e).backgroundColor))].length);
      ok(tones >= 3, 'dark mode tags keep their colours: ' + tones); }
    await d.context().close();
  }
  const r = await page({ reducedMotion: 'reduce' }); await fresh(r); await go('orders', r); await spy(r);
  await r.click('.chips [data-id=fulfilled]'); await W(r, 100);
  await go('order/1086', r); await spy(r); await r.fill('.cmt input', 'Calm'); await r.press('.cmt input', 'Enter'); await W(r, 150);
  ok((await r.evaluate(() => window.__an.length)) === 0, 'reduced motion: the tab and comment change with no fade');
  await r.context().close();

  // 9. smooth with a 4x slower CPU
  const f = await page(); const cdp = await f.context().newCDPSession(f); await fresh(f); await go('orders', f); await W(f, 300);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label) => { await f.evaluate(() => { window.__fr = []; window.__mut = 0; const t0 = performance.now();
      const o = new MutationObserver(() => { window.__mut = performance.now(); }); o.observe(document.querySelector('#scr'), { childList: true, subtree: true }); window.__mo = o;
      const tick = t => { window.__fr.push(t); if (t - t0 < 700) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await act(); await W(f, 800);
    const fr = await f.evaluate(() => { window.__mo.disconnect(); const m = window.__mut || 0; return window.__fr.filter(t => t > m).slice(1); });
    const gaps = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  await f.click('#olist .grp'); await W(f, 400); // the first tap pays a one-off start-up cost
  const res = [];
  res.push(await frames(() => f.click('.chips [data-id=unfulfilled]'), 'tab change'));
  res.push(await frames(() => f.click('.chips [data-id=all]'), 'back to all'));
  await f.goto(B + 'app.html#/order/1086'); await W(f, 600);
  await f.fill('.cmt input', 'Called the customer');
  res.push(await frames(() => f.press('.cmt input', 'Enter'), 'comment posted'));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${JSON.stringify(x)}`);
  console.log('frames at 4x slower CPU:', JSON.stringify(res));

  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
