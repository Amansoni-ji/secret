// Round 18: the Customers screens on the phone, laid out and moving like the reference app.
// Customer rows have no lines between them: the name, a marketing tag (Subscribed or No marketing) and a facts line
// (city, total spent, number of orders), plus the note when there is one. The money and the order count always stay
// whole; on a narrow screen or with large text the city shortens first and then steps aside. Search changes the list
// in place, an empty list explains itself and offers one way on, and Show more eases in only the new rows.
// The customer page is white cards on grey: Insights, Contact information, Note, Tags and Email marketing, Order
// history and the Timeline. Order history shows the five newest orders and Show all adds the rest in place; the name
// moves up into the top bar once it scrolls away.
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const J = JSON.stringify;
const BULK = "for (let i = 0; i < 120; i++) { const b = S.customers[i % 12]; S.customers.push({ ...b, id: 'cx' + i, name: 'Bulk Buyer ' + i, email: 'bulk' + i + '@mail.example', phone: '97' + String(10000000 + i).slice(-8), note: '', tags: [], events: [] }); }";
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (opts = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', ...opts }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); return p; };
  const p = await page();
  const fresh = async (q = p) => { await q.goto(B + 'app.html#/home'); await q.evaluate(() => localStorage.clear()); await q.reload(); await W(q); };
  const go = async (h, q = p) => { await q.goto(B + 'app.html#/' + h); await W(q); };
  // change the stored data the way a store would have it, then open a screen
  const edit = async (fn, h, q = p) => { await q.evaluate(fn => { new Function('S', fn)(HAAT.S); HAAT.save(); }, fn); await q.goto(B + 'app.html#/home'); await q.reload(); await W(q, 150); await go(h, q); };
  const toast = async (q = p) => { await W(q, 120); return (await q.textContent('#mtoast')) || ''; };
  // record every element animation the app starts
  const spy = q => q.evaluate(() => { window.__an = []; if (Element.prototype.__spied) return; const o = Element.prototype.animate; Element.prototype.__spied = 1;
    Element.prototype.animate = function (k, t) { window.__an.push({ el: this.id || this.className, ms: typeof t === 'number' ? t : t && t.duration }); return o.call(this, k, t); }; });
  const empty = (sel, q = p) => q.evaluate(sel => { const e = document.querySelector(sel + ' .empty'); if (!e) return null; const btn = e.querySelector('button');
    return { title: e.querySelector('b').textContent, text: e.textContent, btn: btn && [btn.textContent, btn.dataset.a, btn.dataset.id || '', btn.className].join('|') }; }, sel);
  const rows = (q = p) => q.evaluate(() => [...document.querySelectorAll('#clist .li.cu')].map(r => ({ name: r.querySelector('.t b').textContent, tag: r.querySelector('.t .bd').textContent, tagc: r.querySelector('.t .bd').className,
    facts: [...r.querySelectorAll('.m.ln > span')].map(s => s.textContent), note: r.querySelector('.m.cn span')?.textContent || '', href: r.getAttribute('href'), line: getComputedStyle(r).borderBottomWidth, w: getComputedStyle(r.querySelector('.t b')).fontWeight })));

  // 1. customer rows: no lines, the name and a marketing tag, then city | spent | orders, highest spenders first
  await fresh(); await go('customers');
  let R = await rows();
  const want = await p.evaluate(() => HAAT.S.customers.map(c => { const st = HAAT.custStats(c); return { name: c.name, spent: st.spent, facts: [c.city, HAAT.money(st.spent), st.n + (st.n === 1 ? ' order' : ' orders')], href: '#/customer/' + c.id }; }).sort((a, b) => b.spent - a.spent));
  ok(R.length === 12 && R.length === want.length, 'every customer has a row: ' + R.length);
  ok(J(R.map(r => r.name)) === J(want.map(w => w.name)), 'the biggest spenders come first: ' + J(R.slice(0, 3).map(r => r.name)));
  ok(R.every((r, i) => J(r.facts) === J(want[i].facts) && r.href === want[i].href), 'each row says where they are, what they spent and how many orders: ' + J(R.slice(0, 2).map(r => r.facts)));
  ok(R.every(r => r.line === '0px' && +r.w >= 600 && r.tag === 'Subscribed' && r.tagc === 'bd ok' && !r.note), 'rows have no lines, a bold name and a Subscribed tag: ' + J(R[0]));
  ok((await p.textContent('#clist > .hint')) === '12 customers', 'the list ends with how many customers there are');
  // a customer who said no to marketing email, and one with a note
  await edit("S.customers[0].unsub = true; S.customers[0].note = 'Prefers WhatsApp.\\nCalls after 6 pm.';", 'customers');
  R = await rows(); const c0 = await p.evaluate(() => HAAT.S.customers[0].name);
  const r0 = R.find(r => r.name === c0);
  ok(r0 && r0.tag === 'No marketing' && r0.tagc === 'bd' && /^Prefers WhatsApp\.\s+Calls after 6 pm\.$/.test(r0.note), 'No marketing tag and the note on its own line: ' + J(r0));
  ok(await p.evaluate(() => { const s = document.querySelector('#clist .m.cn span'); return getComputedStyle(s).whiteSpace === 'nowrap' && getComputedStyle(s).textOverflow === 'ellipsis'; }), 'a long note stays on one line');

  // 2. on a narrow screen with large text the money and order count stay whole; the city shortens, then steps aside
  const n = await page({ viewport: { width: 320, height: 700 } }); await fresh(n); await go('customers', n);
  const fit = px => n.evaluate(px => { let st = document.querySelector('#bigfacts'); if (!st) { st = document.createElement('style'); st.id = 'bigfacts'; document.head.append(st); } st.textContent = `.li .m.ln{font-size:${px}px}`;
    return [...document.querySelectorAll('#clist .li.cu .m.ln')].map(l => { const s = [...l.children]; return { city: getComputedStyle(s[0]).display === 'none' ? 'hidden' : s[0].scrollWidth > s[0].clientWidth + 1 ? 'short' : 'whole',
      cut: s.slice(1).filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent), sep: getComputedStyle(s[1], '::before').display, over: l.scrollWidth > l.clientWidth + 1 }; }); }, px);
  let F = await fit(14);
  ok(F.every(x => x.city === 'whole' && !x.cut.length && !x.over), '320 px: every fact is whole at normal size: ' + J(F.filter(x => x.city !== 'whole' || x.cut.length)));
  F = await fit(18.2);
  ok(F.every(x => !x.cut.length && !x.over && x.city !== 'hidden') && F.some(x => x.city === 'short'), '320 px with large text: only the city shortens: ' + J(F.slice(0, 3)));
  F = await fit(21);
  ok(F.every(x => !x.cut.length && !x.over && x.city === 'hidden' && x.sep === 'none'), '320 px with very large text: the city steps aside and no stray line is left: ' + J(F.slice(0, 2)));
  // list titles: a long one wraps on the left with its chevron beside it; with very large text it grows a little less, so it fits beside its buttons
  const TT = (h, px) => n.evaluate(px => { document.body.style.fontSize = px + 'px'; const t = document.querySelector('.hd .ttl'), hd = document.querySelector('.hd'), ic = t.querySelector('.ic'), r = hd.getBoundingClientRect();
    return { fs: getComputedStyle(t).fontSize, ta: getComputedStyle(t).textAlign, ic: ic ? getComputedStyle(ic).flexShrink : '', fit: [...hd.children].every(x => x.getBoundingClientRect().right <= r.right + 1) }; }, px);
  await go('checkouts', n); let T = await TT('checkouts', 15);
  ok(J(T) === J({ fs: '26px', ta: 'left', ic: '0', fit: true }), 'a list title at normal size: ' + J(T));
  T = await TT('checkouts', 30);
  ok(T.fs === '20px' && T.fit, 'with very large text a list title grows less and still fits: ' + J(T));
  await go('customers', n); T = await TT('customers', 30);
  ok(T.fs === '20px' && T.fit, 'the Customers title fits beside Back and Add with very large text: ' + J(T));
  await n.context().close();

  // 3. search changes the list in place; an empty list explains itself and offers one way on
  await fresh(); await go('customers');
  await p.evaluate(() => { document.querySelector('#clist').__keep = 1; document.querySelector('.tools').__keep = 1; });
  await p.fill('[data-in=custQ]', 'neha'); await W(p, 150);
  ok((await p.evaluate(() => [document.querySelectorAll('#clist .li.cu').length, document.querySelector('#clist').__keep, document.querySelector('.tools').__keep, document.activeElement.dataset.in].join())) === '1,1,1,custQ', 'search narrows the list in place and keeps the keyboard up');
  await p.fill('[data-in=custQ]', 'zzzz'); await W(p, 150);
  let E = await empty('#clist');
  ok(E && E.title === 'No customers match' && /another name, email, phone number or city/.test(E.text) && E.btn === 'Clear search|custclear||pb', 'no match: says so and offers Clear search: ' + J(E));
  await spy(p); await p.click('#clist .empty button'); await W(p, 200);
  const CL = await p.evaluate(() => ({ v: document.querySelector('[data-in=custQ]').value, f: document.activeElement.dataset.in, n: document.querySelectorAll('#clist .li.cu').length, an: window.__an, keep: document.querySelector('#clist').__keep }));
  ok(CL.v === '' && CL.f === 'custQ' && CL.n === 12 && CL.keep === 1, 'Clear search empties the box, keeps it focused and brings every row back in place: ' + J(CL));
  ok(CL.an.some(a => a.el === 'clist' && a.ms === 100), 'the list fades back in: ' + J(CL.an));
  await edit('S.customers = [];', 'customers');
  E = await empty('#clist');
  ok(E && E.title === 'Add your first customer' && /what they have bought/.test(E.text) && E.btn === 'Add customer|newcust||pb dk', 'no customers: explains the screen and offers Add customer: ' + J(E));
  await p.click('#clist .empty button'); await W(p, 400);
  ok(await p.evaluate(() => !!document.querySelector('#sf [name=name]')), 'Add customer opens the new customer form');

  // 4. Show more eases in only the new rows; the count shows once every row is there
  await fresh(); await edit(BULK, 'customers');
  ok((await p.locator('#clist .li.cu').count()) === 50 && /Show more customers\s*·\s*82 more/.test(await p.textContent('#clist [data-a=cmoreload]')), 'a long list shows 50 and says how many are left');
  await p.evaluate(() => { document.querySelector('#clist .li.cu').__keep = 1; }); await spy(p);
  await p.click('#clist [data-a=cmoreload]'); await W(p, 300);
  let M = await p.evaluate(() => ({ n: document.querySelectorAll('#clist .li.cu').length, keep: document.querySelector('#clist .li.cu').__keep, an: window.__an, f: document.activeElement === document.querySelectorAll('#clist .li.cu')[50] }));
  ok(M.n === 100 && M.keep === 1 && M.an.length === 50 && M.an.every(a => a.el === 'li cu' && a.ms === 150), 'Show more adds 50 rows and eases in only those: ' + J({ n: M.n, keep: M.keep, an: M.an.length, first: M.an[0] }));
  ok(M.f, 'the first new row takes the focus');
  await p.click('#clist [data-a=cmoreload]'); await W(p, 300);
  ok((await p.locator('#clist .li.cu').count()) === 132 && (await p.textContent('#clist > .hint')) === '132 customers' && !(await p.$('#clist [data-a=cmoreload]')), 'when every row is shown the count takes the place of the button');

  // 5. the customer page: white cards on grey, the name in the top bar once it scrolls away
  await fresh(); await go('customer/c10');
  const cp = () => p.evaluate(() => { const tb = document.querySelector('#scr > .tb'), mt = tb.querySelector('.c .mt');
    return { cls: document.querySelector('#scr').className, h1: document.querySelector('.dh h1').textContent, since: document.querySelector('.dh p').textContent, tags: [...document.querySelectorAll('.dh .bs .bd')].map(x => x.textContent + '|' + x.className),
      heads: [...document.querySelectorAll('#scr .cdh h2')].map(h => h.textContent), kv: [...document.querySelectorAll('#scr .cbox .kv')].map(k => [...k.children].map(x => x.textContent)),
      mt: mt && mt.textContent, mini: tb.classList.contains('mini'), op: mt && getComputedStyle(mt).opacity,
      edits: [...document.querySelectorAll('#scr .cdh .lnk, #scr .cbox .lbl .lnk')].map(x => [x.dataset.a, x.textContent, x.getAttribute('aria-label') || ''].join('|')),
      ords: [...document.querySelectorAll('#cords .li.o')].map(a => a.getAttribute('href')), all: document.querySelector('[data-a=cordsall]')?.textContent || '',
      tagrow: document.querySelector('[data-a=ctags] .x').textContent, mk: document.querySelector('.row.tg small').textContent, tl: document.querySelector('.tlsec h2')?.textContent }; });
  let C = await cp();
  const st = await p.evaluate(() => { const c = HAAT.cust('c10'), s = HAAT.custStats(c); return { name: c.name, city: c.city, spent: HAAT.money(s.spent), n: s.n, avg: HAAT.money(Math.round(s.spent / s.n)),
    ords: HAAT.S.orders.filter(o => o.cid === 'c10').sort((a, b) => b.date - a.date).map(o => '#/order/' + o.no) }; });
  ok(/\bcards\b/.test(C.cls) && C.h1 === st.name && new RegExp('^Since \\d{1,2} \\w+ \\d{4} • ' + st.city + ', India$').test(C.since), 'the customer page is cards on grey under the name: ' + J([C.cls, C.h1, C.since]));
  ok(J(C.tags) === J(['Subscribed|bd ok', 'Loyal customer|bd in']), 'tags under the name: ' + J(C.tags));
  ok(J(C.heads) === J(['Insights', 'Contact information', 'Note', 'Order history (8)']) && C.tl === 'Timeline', 'card headings: ' + J([C.heads, C.tl]));
  ok(J(C.kv) === J([['Total spend', st.spent], ['Last order', C.kv[1] && C.kv[1][1]], ['Total orders', String(st.n)], ['Average order', st.avg]]) && C.kv[1][1] !== '—', 'Insights add up: ' + J(C.kv));
  ok(J(C.edits) === J(['cedit|Edit|Edit contact information', 'caddr|Edit|Edit default address', 'cnote|Add note|', 'custorder|Create order|']), 'every Edit link says what it edits, and an empty note offers Add note: ' + J(C.edits));
  ok(C.tagrow === 'TagsAdd tags' && C.mk === 'Subscribed to email', 'tags and email marketing rows: ' + J([C.tagrow, C.mk]));
  ok(J(C.ords) === J(st.ords.slice(0, 5)) && C.all === 'Show all 8 orders', 'order history shows the five newest and offers the rest: ' + J([C.ords, C.all]));
  ok(C.mt === st.name && !C.mini && C.op === '0', 'the top bar name waits at the top of the page: ' + J([C.mt, C.mini, C.op]));
  await p.evaluate(() => { document.querySelector('#scr').scrollTop = 600; }); await W(p, 300);
  C = await cp();
  ok(C.mini && C.op === '1', 'the name shows in the top bar after scrolling past it: ' + J([C.mini, C.op]));
  // Show all adds the older orders in place and eases in only those
  await p.evaluate(() => { document.querySelector('#cords .li.o').__keep = 1; }); await spy(p);
  const top0 = await p.evaluate(() => { const b = document.querySelector('[data-a=cordsall]'); b.focus(); b.click(); return document.querySelector('#scr').scrollTop; }); await W(p, 300);
  const SA = await p.evaluate(() => ({ focus: document.activeElement.getAttribute('href'), ords: [...document.querySelectorAll('#cords .li.o')].map(a => a.getAttribute('href')), keep: document.querySelector('#cords .li.o').__keep, btn: !!document.querySelector('[data-a=cordsall]'), an: window.__an, top: document.querySelector('#scr').scrollTop }));
  ok(J(SA.ords) === J(st.ords) && SA.keep === 1 && !SA.btn && SA.top === top0, 'Show all lists every order newest first, in place: ' + J([SA.ords.length, SA.keep, SA.btn, SA.top, top0]));
  ok(SA.focus === st.ords[5], 'the first added order takes the focus from the button that went away: ' + SA.focus);
  SA.an = SA.an.filter(a => !/\bghst\b/.test(a.el)); ok(SA.an.length === 3 && SA.an.every(a => a.el === 'li o' && a.ms === 150), 'only the added orders ease in: ' + J(SA.an));
  // email marketing: the words toggle the switch too, and the tag under the name follows
  await go('customer/c10');
  await p.click('label.x[for="csub-c10"]'); const t1 = await toast(); await W(p, 200);
  C = await cp(); let un = await p.evaluate(() => HAAT.cust('c10').unsub);
  ok(un === true && C.mk === 'Not subscribed' && C.tags[0] === 'No marketing|bd y' && /Unsubscribed/.test(t1) && !(await p.isChecked('#csub-c10')), 'tapping Email marketing unsubscribes them: ' + J([un, C.mk, C.tags[0], t1]));
  await p.click('label.x[for="csub-c10"]'); await W(p, 200);
  C = await cp(); un = await p.evaluate(() => HAAT.cust('c10').unsub);
  ok(un === false && C.mk === 'Subscribed to email' && C.tags[0] === 'Subscribed|bd ok', 'and tapping again subscribes them: ' + J([un, C.mk, C.tags[0]]));
  // a note keeps its lines and its link says Edit; tags show as chips
  await edit("const c = HAAT.cust('c10'); c.note = 'Prefers WhatsApp.\\nCalls after 6 pm.'; c.tags = ['vip', 'wholesale'];", 'customer/c10');
  const NT = await p.evaluate(() => ({ nt: document.querySelector('.cbox .nt').textContent, ws: getComputedStyle(document.querySelector('.cbox .nt')).whiteSpace, h: document.querySelector('.cbox .nt').getBoundingClientRect().height,
    lnk: [...document.querySelectorAll('[data-a=cnote]')].map(x => x.textContent + '|' + (x.getAttribute('aria-label') || '')), chips: [...document.querySelectorAll('[data-a=ctags] .tags .bd')].map(x => x.textContent) }));
  ok(NT.nt === 'Prefers WhatsApp.\nCalls after 6 pm.' && NT.ws === 'pre-wrap' && NT.h > 30 && J(NT.lnk) === J(['Edit|Edit note']) && J(NT.chips) === J(['vip', 'wholesale']), 'a note keeps its lines, and tags show as chips: ' + J(NT));
  // a customer with no orders yet
  await edit("S.orders = S.orders.filter(o => o.cid !== 'c1');", 'customer/c1');
  C = await cp(); const none = await p.evaluate(() => document.querySelector('.co .cbox').textContent);
  ok(C.heads[3] === 'Order history (0)' && /^No orders yet\. Orders this customer places show here\.$/.test(none) && C.kv[1][1] === '—' && C.kv[3][1] === '—' && C.edits.includes('custorder|Create order|'), 'no orders yet: says so and still offers Create order: ' + J([C.heads[3], none, C.kv]));

  // 6. light and dark: tags, facts, headings, links and small text pass 4.5:1
  for (const scheme of ['light', 'dark']) {
    const d = await page({ colorScheme: scheme }); await fresh(d);
    await edit("S.customers[1].unsub = true; S.customers[1].note = 'Wholesale buyer'; const c = HAAT.cust('c10'); c.tags = ['vip'];", 'customers', d);
    const bad = []; let seen = 0;
    for (const h of ['customers', 'customer/c10', 'customer/' + await d.evaluate(() => HAAT.S.customers[1].id)]) {
      await go(h, d);
      const r = await d.evaluate(() => { const bg = e => { while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(e).backgroundColor)) e = e.parentElement; return e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)'; };
        return [...document.querySelectorAll('#scr .bd, #scr .m.ln > span, #scr .m.cn span, #scr .hint, #scr .cdh h2, #scr .hm, #scr .lnk, #scr .lbl, #scr .dh p, #scr .kv span, #scr .row small, #scr .tlh, #scr .li.cu b')].filter(e => e.offsetParent && e.textContent.trim())
          .map(e => [e.className + ':' + e.textContent.trim().slice(0, 20), getComputedStyle(e).color, bg(e)]); });
      seen += r.length; for (const [k, c, g] of r) { const x = ratio(c, g); if (x < 4.5) bad.push(`${h} ${k} ${x.toFixed(2)}`); }
    }
    ok(seen > 60 && bad.length === 0, `${scheme}: tags, facts, headings, links and small text are readable (${seen} checked): ` + J(bad.slice(0, 8)));
    await d.context().close();
  }

  // 7. reduced motion: clearing a search, Show more and Show all change with no fade
  const r = await page({ reducedMotion: 'reduce' }); await fresh(r); await edit(BULK, 'customers', r); await spy(r);
  await r.fill('[data-in=custQ]', 'zzzz'); await W(r, 100); await r.click('#clist .empty button'); await W(r, 100);
  await r.click('#clist [data-a=cmoreload]'); await W(r, 150);
  await go('customer/c10', r); await spy(r); await r.click('[data-a=cordsall]'); await W(r, 150);
  ok((await r.evaluate(() => window.__an.length)) === 0 && (await r.locator('#cords .li.o').count()) === 8, 'reduced motion: the lists change with no fade');
  await r.context().close();

  // 8. smooth with a 4x slower CPU
  const f = await page(); const cdp = await f.context().newCDPSession(f); await fresh(f); await edit(BULK, 'customers', f); await W(f, 300);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label) => { await f.evaluate(() => { window.__fr = []; window.__mut = 0; const t0 = performance.now();
      const o = new MutationObserver(() => { window.__mut = performance.now(); }); o.observe(document.querySelector('#scr'), { childList: true, subtree: true }); window.__mo = o;
      const tick = t => { window.__fr.push(t); if (t - t0 < 700) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await act(); await W(f, 800);
    const fr = await f.evaluate(() => { window.__mo.disconnect(); const m = window.__mut || 0; return window.__fr.filter(t => t > m).slice(1); });
    const gaps = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  await f.fill('[data-in=custQ]', 'q'); await W(f, 300); await f.fill('[data-in=custQ]', ''); await W(f, 300); // the first search pays a one-off start-up cost
  const res = [];
  res.push(await frames(() => f.fill('[data-in=custQ]', 'zzzz'), 'search with no match'));
  res.push(await frames(() => f.click('#clist .empty button'), 'clear search'));
  res.push(await frames(() => f.click('#clist [data-a=cmoreload]'), 'show more customers'));
  await f.goto(B + 'app.html#/customer/c10'); await W(f, 600); await f.mouse.move(180, 400);
  res.push(await frames(() => f.mouse.wheel(0, 700), 'customer page scrolled past the name'));
  res.push(await frames(() => f.click('[data-a=cordsall]'), 'show all orders'));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${J(x)}`);
  console.log('frames at 4x slower CPU:', J(res));

  console.log(J({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
