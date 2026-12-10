// Round 17: the Products screens on the phone, laid out and moving like the reference app.
// Product rows have no lines between them, the name on up to two lines and a facts line under it (how many are
// available, amber when low and red when none, and how many variants); an active product has a green dot (and the
// word Active for screen readers), a draft or archived one a tag. The status tabs change the list in place with a
// 100 ms fade; every empty list explains itself and offers one way on. Inventory puts its how-it-saves hint first,
// gives each row its option, SKU and a Low stock / Out of stock word, and a saved count changes its own row in place.
// The product page is white cards on grey: status, media, the name and description, pricing, publishing, stock and
// details; the name box grows to show a long name, and the name moves up into the top bar once it scrolls away.
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const J = JSON.stringify;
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
  await fresh();

  // 1. the list: rows without lines, the name on up to two lines, a facts line, a dot or a tag
  await go('products');
  const L = await p.evaluate(() => [...document.querySelectorAll('#plist a.pr')].map(r => { const id = r.getAttribute('href').split('/').pop(), x = HAAT.prod(id), n = HAAT.stockOf(x), sp = [...r.querySelectorAll('.m.ln > span')], v = x.variants.length;
    return { id, status: x.status, facts: sp.map(s => s.textContent), want: [n.toLocaleString('en-IN') + ' available', ...(v ? [v + ' variant' + (v === 1 ? '' : 's')] : [])], cls: sp[0].className, wantCls: n === 0 ? 'zero' : n < 10 ? 'low' : '',
      mark: r.querySelector('.sdot') ? ['dot', r.querySelector('.sdot').getAttribute('aria-hidden'), (r.querySelector('.sro') || {}).textContent].join(':') : (r.querySelector('.bd') || {}).textContent,
      line: getComputedStyle(r).borderBottomWidth, clamp: getComputedStyle(r.querySelector('b')).webkitLineClamp }; }));
  ok(L.length === 8, 'every product is listed: ' + L.length);
  for (const r of L) {
    ok(J(r.facts) === J(r.want) && r.cls === r.wantCls, `facts line for ${r.id}: ` + J([r.facts, r.want, r.cls, r.wantCls]));
    ok(r.mark === (r.status === 'active' ? 'dot:true:Active' : r.status === 'draft' ? 'Draft' : 'Archived'), `status mark for ${r.id}: ` + J([r.status, r.mark]));
    ok(r.line === '0px' && String(r.clamp) === '2', `no line under the row, name on up to two lines (${r.id}): ` + J([r.line, r.clamp]));
  }
  ok(L.some(r => r.cls === 'low'), 'a product with few left is marked low: ' + J(L.map(r => r.cls)));
  ok((await p.textContent('#plist .hint')) === '8 products', 'the list ends with how many products it shows');

  // 2. the tabs change the list in place: the header, search and list box stay, only the rows change, with a 100 ms fade
  await spy(p);
  await p.evaluate(() => { ['#scr .hd', '#plist', '[data-in=prodQ]'].forEach(s => { document.querySelector(s).__keep = 1; }); });
  const kept = () => p.evaluate(() => ['#scr .hd', '#plist', '[data-in=prodQ]'].map(s => (document.querySelector(s) || {}).__keep || 0).join(''));
  await p.click('.chips [data-id=draft]'); await W(p, 40); const spun = await p.evaluate(() => !!document.querySelector('.ghst.p.spn svg.spin')); await W(p, 160);
  const T = await p.evaluate(() => ({ rows: [...document.querySelectorAll('#plist a.pr b')].map(x => x.textContent), foot: (document.querySelector('#plist .hint') || {}).textContent,
    pressed: [...document.querySelectorAll('.chips [data-a=ptab]')].map(x => x.dataset.id + ':' + x.getAttribute('aria-pressed')).join(' '),
    group: [document.querySelector('.chips').getAttribute('role'), document.querySelector('.chips').getAttribute('aria-label')].join('|'), an: window.__an.filter(a => a.el === 'plist' || /\bghst\b/.test(a.el)).map(a => a.ms) }));
  ok((await kept()) === '111', 'the header, search and list stay in place on a tab change: ' + (await kept()));
  ok(J(T.rows) === J(['Handloom Cotton Kurta']) && T.foot === '1 product', 'the Draft tab shows the draft: ' + J([T.rows, T.foot]));
  ok(T.pressed === 'all:false active:false draft:true archived:false' && T.group === 'group|Show products', 'tabs are pressed buttons in a named group: ' + J([T.pressed, T.group]));
  ok(spun, 'the rows come in after a short spinner, with a fade (round 25)');

  // 3. every empty list explains itself and offers one way on
  await p.click('.chips [data-id=archived]'); await W(p, 200);
  const E1 = await empty('#plist');
  ok(E1 && E1.title === 'No archived products' && /no longer sell/.test(E1.text) && E1.btn === 'Show all products|ptab|all|pb', 'empty Archived tab: ' + J(E1));
  await p.click('#plist .empty button'); await W(p, 200);
  ok((await p.evaluate(() => [document.querySelector('.chips [data-id=all]').getAttribute('aria-pressed'), document.querySelectorAll('#plist a.pr').length].join())) === 'true,8' && (await kept()) === '111', 'Show all products goes back to All in place');
  await p.fill('[data-in=prodQ]', 'zzzz'); await W(p, 150);
  const E2 = await empty('#plist');
  ok(E2 && E2.title === 'No products match' && E2.btn === 'Clear search and filters|prodclear||pb', 'no match: ' + J(E2));
  await p.click('#plist .empty button'); await W(p, 300);
  ok((await p.evaluate(() => [document.querySelector('[data-in=prodQ]').value, document.activeElement.dataset.in, document.querySelectorAll('#plist a.pr').length].join())) === ',prodQ,8', 'Clear search and filters empties the search, keeps it focused and shows every product');
  await edit('S.products = [];', 'products');
  const E3 = await empty('#plist');
  ok(E3 && E3.title === 'Add your first product' && E3.btn === 'Add product|newprod||pb dk', 'no products yet: ' + J(E3));
  await go('inventory');
  const E4 = await empty('#ilist');
  ok(E4 && E4.title === 'Nothing to count yet' && E4.btn === 'Add product|newprod||pb dk', 'nothing to count yet: ' + J(E4));
  await go('products'); await p.click('#plist .empty button'); await W(p);
  ok((await p.evaluate(() => location.hash)) === '#/product/new', 'Add product opens a new product');

  // 4. inventory: the hint first, a facts line on every row, a saved count changes its own row in place
  await fresh(); await go('inventory');
  const I = await p.evaluate(() => { const h = document.querySelector('#scr .hint.lead'), l = document.querySelector('#ilist'), want = [];
    HAAT.S.products.filter(x => x.status !== 'archived').forEach(x => { const word = n => n === 0 ? ['Out of stock'] : n < 10 ? ['Low stock'] : [];
      if (x.variants.length) x.variants.forEach(v => want.push([x.title, [v.name, x.sku, ...word(+v.stock)]])); else want.push([x.title, [x.sku, ...word(+x.stock)]]); });
    return { hint: h && h.textContent, first: !!(h && l && (h.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING)), want,
      rows: [...document.querySelectorAll('#ilist .pr.iv')].map(r => [r.querySelector('b').textContent, [...r.querySelectorAll('.m.ln > span')].map(s => s.textContent)]), foot: (l.querySelector('.hint') || {}).textContent }; });
  ok(I.hint === 'Type a new count over the old one. It saves when you leave the box.' && I.first, 'the hint comes before the list: ' + J([I.hint, I.first]));
  ok(J(I.rows) === J(I.want), 'inventory rows: option, SKU and a stock word: ' + J([I.rows.slice(0, 6), I.want.slice(0, 6)]));
  ok(I.foot === I.want.length + ' items', 'the list ends with how many items: ' + I.foot);
  const box = '[data-inv="p2|3"]';
  await p.evaluate(b => { document.querySelector(b).closest('.pr').__keep = 1; }, box);
  const row = () => p.evaluate(b => { const i = document.querySelector(b), r = i.closest('.pr'), sp = [...r.querySelectorAll('.m.ln > span')], x = HAAT.prod('p2');
    return { keep: r.__keep || 0, val: i.value, facts: sp.map(s => s.textContent), last: sp[sp.length - 1].className, stock: x.variants[3].stock, total: x.stock }; }, box);
  const setCount = async v => { await p.fill(box, v); await p.press(box, 'Tab'); await W(p, 150); return row(); };
  let C = await setCount('0');
  ok(C.keep === 1 && C.val === '0' && J(C.facts) === J(['XL', 'KC-102', 'Out of stock']) && C.last === 'zero' && C.stock === 0 && C.total === 73, 'a count of 0 says Out of stock in place: ' + J(C));
  ok(/Changes saved/.test(await toast()), 'the saved count is confirmed');
  C = await setCount('5.6');
  ok(C.keep === 1 && C.val === '6' && J(C.facts) === J(['XL', 'KC-102', 'Low stock']) && C.last === 'low' && C.stock === 6, 'a count is rounded and says Low stock: ' + J(C));
  C = await setCount('40');
  ok(C.keep === 1 && J(C.facts) === J(['XL', 'KC-102']) && C.stock === 40, 'a healthy count has no word: ' + J(C));
  C = await setCount('-3');
  ok(C.val === '0' && C.stock === 0, 'a count never goes below 0: ' + J(C));
  await p.reload(); await W(p);
  ok((await p.inputValue(box)) === '0', 'the count is kept after a reload');
  await p.fill('[data-in=invQ]', 'zzzz'); await W(p, 150);
  const E5 = await empty('#ilist');
  ok(E5 && E5.title === 'No stock matches' && E5.btn === 'Clear search|invclear||pb', 'inventory no match: ' + J(E5));
  await p.click('#ilist .empty button'); await W(p, 200);
  ok((await p.evaluate(() => [document.querySelector('[data-in=invQ]').value, document.activeElement.dataset.in, document.querySelectorAll('#ilist .pr.iv').length].join())) === ',invQ,' + I.want.length, 'Clear search shows every item again with the search focused');

  // 5. Show more adds rows under the others; only the new ones ease in
  await fresh();
  await edit("const t = S.products[0]; for (let i = 0; i < 60; i++) S.products.push(Object.assign(JSON.parse(JSON.stringify(t)), { id: 'px' + i, title: 'Extra jar ' + i, created: t.created - i - 1 }));", 'products');
  await spy(p); await p.click('[data-a=pmoreload]'); await W(p, 300);
  const M = await p.evaluate(() => ({ rows: document.querySelectorAll('#plist a.pr').length, n: HAAT.S.products.length, an: window.__an.filter(a => /\bpr\b/.test(a.el)).map(a => a.ms), foot: (document.querySelector('#plist .hint') || {}).textContent }));
  ok(M.rows === M.n && M.an.length === M.n - 50 && M.an.every(ms => ms === 150) && M.foot === M.n + ' products', 'Show more: only the new rows ease in: ' + J([M.rows, M.n, M.an.length, M.foot]));

  // big counts are grouped the Indian way, on the list and on the product page
  await edit("HAAT.prod('p1').stock = 330000;", 'products');
  ok((await p.textContent('#plist a.pr[href$="/p1"] .m.ln > span')) === '3,30,000 available', 'a big count is grouped: ' + (await p.textContent('#plist a.pr[href$="/p1"] .m.ln > span')));
  await go('product/p1');
  ok((await p.textContent('#pf .cdh .cdn')) === '3,30,000 available', 'and on the product page');

  // 6. the product page: white cards on grey, the name in its own card and in the top bar once it scrolls away
  await fresh(); await go('product/p2');
  const pg = () => p.evaluate(() => { const tb = document.querySelector('#scr > .tb'), mt = tb.querySelector('.c .mt');
    return { cls: document.querySelector('#scr').className, bar: tb.querySelector('.c').textContent, mt: mt && mt.textContent, mini: tb.classList.contains('mini'), op: mt && getComputedStyle(mt).opacity,
      h1: (document.querySelector('#ptl') || {}).textContent, sro: (document.querySelector('#ptl') || {}).className, heads: [...document.querySelectorAll('#pf .cdh h2')].map(h => h.textContent),
      cdn: (document.querySelector('#pf .cdh .cdn') || {}).textContent, cards: document.querySelectorAll('#pf .cbox').length, ta: document.querySelector('[data-pf=title]').tagName,
      del: !!document.querySelector('[data-a=pdel]'), l: tb.querySelector('.l').textContent.trim() || tb.querySelector('.l [aria-label]')?.getAttribute('aria-label'), r: tb.querySelector('.r').textContent.trim() || [...tb.querySelectorAll('.r [aria-label]')].map(x => x.getAttribute('aria-label')).join(' + ') }; });
  let P = await pg();
  ok(P.cls === 'wh cards' && P.cards === 6, 'the product page is cards on grey (media sits on the grey): ' + J([P.cls, P.cards]));
  ok(J(P.heads) === J(['Media', 'Pricing', 'Publishing', 'Variants']) && P.cdn === '82 available', 'card headings: ' + J([P.heads, P.cdn]));
  ok(P.h1 === 'Indigo Block-Print Tee' && P.sro === 'sro' && P.ta === 'TEXTAREA' && P.del, 'a hidden page heading, a growing name box and Delete: ' + J([P.h1, P.sro, P.ta, P.del]));
  ok(P.mt === 'Indigo Block-Print Tee' && !P.mini && P.op === '0' && P.l === 'Back' && P.r === 'Share product + More actions', 'the top bar name waits at the top of the page: ' + J(P));
  await p.evaluate(() => { document.querySelector('#scr').scrollTop = 600; }); await W(p, 300);
  P = await pg();
  ok(P.mini && P.op === '1', 'the name shows in the top bar after scrolling past it: ' + J([P.mini, P.op]));
  await p.evaluate(() => { document.querySelector('#scr').scrollTop = 0; }); await W(p, 300);
  ok(!(await pg()).mini, 'and goes again at the top');
  await p.fill('[data-pf=title]', 'Indigo Tee, renamed'); await W(p, 100);
  P = await pg();
  ok(P.mt === 'Indigo Tee, renamed' && P.h1 === 'Indigo Tee, renamed' && P.l === 'Cancel' && P.r === 'Save', 'typing a name changes the top bar name and offers Cancel and Save: ' + J([P.mt, P.h1, P.l, P.r]));
  const h1 = await p.evaluate(() => document.querySelector('[data-pf=title]').getBoundingClientRect().height);
  const LONG = 'Indigo Block-Print Tee in soft organic cotton, hand printed in Bagru, Rajasthan';
  await p.fill('[data-pf=title]', LONG); await W(p, 100);
  const h2 = await p.evaluate(() => document.querySelector('[data-pf=title]').getBoundingClientRect().height);
  ok(h2 > h1 * 1.8, 'the name box grows to show a long name: ' + J([h1, h2]));
  await p.focus('[data-pf=title]'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await W(p, 100);
  ok((await p.evaluate(() => [document.activeElement.dataset.pf || '', document.querySelector('[data-pf=title]').value.includes('\n')].join())) === ',false', 'Enter finishes the name without a line break');
  await p.click('[data-a=psave]'); await W(p, 300);
  P = await pg();
  ok((await p.evaluate(() => HAAT.prod('p2').title)) === LONG && P.l === 'Back' && P.r === 'Share product + More actions', 'Save keeps the long name: ' + J([P.l, P.r]));
  await p.click('[data-a=stp][data-id="pv0|1"]'); await W(p, 150);
  ok((await pg()).cdn === '83 available', 'the stepper changes the count in the Variants heading');
  await go('product/p6'); P = await pg();
  ok(J(P.heads) === J(['Media', 'Pricing', 'Publishing', 'Inventory']) && P.cdn === '62 available' && (await p.locator('#pf .vr').count()) === 1, 'a product without variants: ' + J([P.heads, P.cdn]));
  await go('product/new'); P = await pg();
  ok(P.bar === 'Add product' && !P.h1 && !P.del && P.l === 'Cancel' && P.r === 'Save' && P.cdn === '0 available', 'a new product: ' + J([P.bar, P.h1, P.del, P.l, P.r, P.cdn]));
  // on a 320 px phone the top bar buttons stay whole while a name is being changed
  const n = await page({ viewport: { width: 320, height: 700 } }); await fresh(n); await go('product/p2', n); await n.fill('[data-pf=title]', LONG); await W(n, 100);
  const tbs = await n.evaluate(() => [...document.querySelectorAll('#scr > .tb .l > *, #scr > .tb .r > *')].map(e => e.scrollWidth - e.clientWidth));
  ok(tbs.length === 2 && tbs.every(d => d <= 1), 'Cancel and Save are not cut on a 320 px phone: ' + J(tbs));
  await n.context().close();

  // 7. light and dark: tags, facts, headings and small text pass 4.5:1, the green dot 3:1
  for (const scheme of ['light', 'dark']) {
    const d = await page({ colorScheme: scheme }); await fresh(d);
    await edit("HAAT.prod('p5').stock = 0;", 'products', d);
    const bad = [];
    for (const h of ['products', 'inventory', 'product/p2', 'product/p8']) {
      await go(h, d);
      const r = await d.evaluate(() => { const bg = e => { while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(e).backgroundColor)) e = e.parentElement; return e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)'; };
        const txt = [...document.querySelectorAll('#scr .bd, #scr .m.ln > span, #scr .cdn, #scr .hint, #scr .cdh h2, #scr .descrow small, #scr .pft, #scr .row small, #scr .pr b')].filter(e => e.offsetParent && e.textContent.trim()).map(e => [e.className + ':' + e.textContent.trim().slice(0, 20), getComputedStyle(e).color, bg(e), 4.5]);
        const dots = [...document.querySelectorAll('#scr .sdot')].map(e => ['sdot', getComputedStyle(e).backgroundColor, bg(e.parentElement), 3]);
        return [...txt, ...dots]; });
      for (const [k, c, g, need] of r) { const x = ratio(c, g); if (x < need) bad.push(`${h} ${k} ${x.toFixed(2)}`); }
      if (h === 'products') ok(r.some(([k]) => /^zero:0 available/.test(k)) && r.some(([k]) => /^low:/.test(k)), `${scheme}: out-of-stock and low facts are shown: ` + J(r.filter(([k]) => /zero|low/.test(k)).map(x => x[0])));
    }
    ok(bad.length === 0, `${scheme}: tags, facts, headings and small text are readable: ` + J(bad.slice(0, 8)));
    await d.context().close();
  }

  // 8. reduced motion: tabs and Show more change with no fade
  const r = await page({ reducedMotion: 'reduce' }); await fresh(r); await go('products', r); await spy(r);
  await r.click('.chips [data-id=draft]'); await W(r, 100); await r.click('.chips [data-id=all]'); await W(r, 100);
  await go('inventory', r); await spy(r); await r.fill('[data-in=invQ]', 'zzzz'); await W(r, 100); await r.click('#ilist .empty button'); await W(r, 100);
  ok((await r.evaluate(() => window.__an.length)) === 0, 'reduced motion: tabs and clearing a search change with no fade');
  await r.context().close();

  // 9. smooth with a 4x slower CPU
  const f = await page(); const cdp = await f.context().newCDPSession(f); await fresh(f); await go('products', f); await W(f, 300);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label) => { await f.evaluate(() => { window.__fr = []; window.__mut = 0; const t0 = performance.now();
      const o = new MutationObserver(() => { window.__mut = performance.now(); }); o.observe(document.querySelector('#scr'), { childList: true, subtree: true }); window.__mo = o;
      const tick = t => { window.__fr.push(t); if (t - t0 < 700) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await act(); await W(f, 800);
    const fr = await f.evaluate(() => { window.__mo.disconnect(); const m = window.__mut || 0; return window.__fr.filter(t => t > m).slice(1); });
    const gaps = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  await f.click('.chips [data-id=active]'); await W(f, 400); // the first tap pays a one-off start-up cost
  const res = [];
  res.push(await frames(() => f.click('.chips [data-id=draft]'), 'tab change'));
  res.push(await frames(() => f.click('.chips [data-id=all]'), 'back to all'));
  await f.goto(B + 'app.html#/product/p2'); await W(f, 600); await f.mouse.move(180, 400);
  res.push(await frames(() => f.mouse.wheel(0, 700), 'product page scrolled past its name'));
  await f.goto(B + 'app.html#/inventory'); await W(f, 600); await f.fill('[data-inv="p2|0"]', '3');
  res.push(await frames(() => f.press('[data-inv="p2|0"]', 'Tab'), 'a count saved'));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${J(x)}`);
  console.log('frames at 4x slower CPU:', J(res));

  console.log(J({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
