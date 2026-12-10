// Round 28: what a careful look at the reference app's screens on Mobbin added (phone app, with the website where they meet)
// node round28.js   (needs the app served on :8765)
// - every search box has a clear button inside it once something is typed; it empties the box and keeps the keyboard up
// - search: each place to look shows how many it found once something is typed, and a place with none is dimmed
// - a product's page has Share in its top bar (a link to its page in the store; a draft asks to be made active first) and a
//   Search engine listing row: a sheet that previews the result as it is typed and counts the characters; the store uses it
// - discounts can start on a day, end on a day, be used a set number of times in all and once per customer; the list has
//   Active, Scheduled, Expired and Paused; the till, a new order and the store's checkout all say why a code can't be used
// - an order's more sheet sends the customer a full receipt on WhatsApp or by email
// - segments on the phone: a list with how many customers each holds, and the customers list narrowed to one
// - Analytics: each number in the sales breakdown explains itself and shows this period's sum
// - empty screens show their icon in a soft circle; Vibration can be turned off in Settings
// - also checked: dark mode, 320 px with large text, reduced motion, smooth frames with a 4x slower CPU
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
  const sib = async q => { const n = await q.context().newPage(); n.on('pageerror', e => errs.push(e.message)); n.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); return n; };
  const wdb = q => q.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const fresh = async (q = p) => { await q.goto(B + 'app.html#/home'); await q.evaluate(() => localStorage.clear()); await q.reload(); await W(q); };
  const go = async (h, q = p) => { await q.goto(B + 'app.html#/' + h); await W(q); };
  const db = (q = p) => q.evaluate(() => JSON.parse(localStorage.getItem(HAAT.KEY)) || HAAT.S);
  const toast = async (q = p) => (await q.textContent('#mtoast')).replace(/^!/, '');
  const sheetOpen = (q = p) => q.evaluate(() => !!document.querySelector('#sheet .pan'));
  const shut = async (q = p) => { await q.keyboard.press('Escape'); await W(q, 350); };
  /* the store's discounts set up for the checks: FREESHIP starts in three days, DIWALI200 is on but ended yesterday */
  const setDisc = (q = p) => q.evaluate(() => { const S = HAAT.S, t = HAAT.sod(Date.now()); const f = S.discounts.find(x => x.code === 'FREESHIP'); f.starts = t + 3 * HAAT.DAY;
    const w = S.discounts.find(x => x.code === 'DIWALI200'); w.active = true; w.ends = t; w.starts = t - 20 * HAAT.DAY; HAAT.save(); });

  // 1. a clear button inside each search box
  await fresh(); await go('orders');
  const sxs = (k, q = p) => q.evaluate(k => { const i = document.querySelector(`[data-in="${k}"]`), x = i && i.parentElement.querySelector('.sx'); if (!x) return null; const c = getComputedStyle(x);
    return { shown: c.display !== 'none' && c.visibility !== 'hidden' && x.offsetWidth > 0, label: x.getAttribute('aria-label'), tab: x.tabIndex, type: x.type, val: i.value, focus: document.activeElement === i }; }, k);
  let X = await sxs('ordQ');
  ok(X && !X.shown && X.label === 'Clear search' && X.tab === -1 && X.type === 'button', 'an empty search box has no clear button showing: ' + J(X));
  const nOrd = await p.$$eval('#olist a.li', a => a.length);
  await p.click('[data-in=ordQ]'); await p.keyboard.type('neha'); await W(p, 400);
  X = await sxs('ordQ'); const nNeha = await p.$$eval('#olist a.li', a => a.length);
  ok(X.shown && X.val === 'neha' && nNeha > 0 && nNeha < nOrd, 'typing shows the clear button and narrows the list: ' + J({ X, nNeha, nOrd }));
  await p.click('#scr .srch .sx'); await W(p, 400);
  X = await sxs('ordQ');
  ok(X.val === '' && X.focus && !X.shown && (await p.$$eval('#olist a.li', a => a.length)) === nOrd, 'the clear button empties the box, keeps the keyboard up and brings every order back: ' + J(X));
  for (const [r, k] of [['products', 'prodQ'], ['inventory', 'invQ'], ['customers', 'custQ'], ['discounts', 'discQ']]) {
    await go(r); await p.fill(`[data-in=${k}]`, 'zz'); await W(p, 300); const a = await sxs(k); await p.click('#scr .srch .sx'); await W(p, 300); const z = await sxs(k);
    ok(a && a.shown && z.val === '' && z.focus && !z.shown, `${r}: the search box clears with its own button: ` + J([a, z])); }
  await go('home'); await p.click('#nav [data-a=search]'); await W(p, 400);
  await p.click('[data-in=sq]'); await p.keyboard.type('sana'); await W(p, 500);
  X = await sxs('sq');
  // 2. the places to look show how many each found; a place with none is dimmed
  let C = await p.$$eval('#sheet .ssc [data-a=sscope]', a => a.map(x => ({ k: x.dataset.id, n: x.querySelector('.cn') ? +x.querySelector('.cn').textContent : null, none: x.classList.contains('none') })));
  ok(X && X.shown && C.length >= 4 && C.every(c => c.n !== null && c.none === (c.n === 0)) && C.find(c => c.k === 'customers').n >= 1 && C.find(c => c.k === 'all').n >= Math.max(...C.filter(c => c.k !== 'all').map(c => c.n)),
    'search: each chip shows its count and an empty one is dimmed: ' + J(C));
  await p.click('#sheet .srch .sx'); await W(p, 400);
  C = await p.$$eval('#sheet .ssc [data-a=sscope]', a => a.map(x => !!x.querySelector('.cn') || x.classList.contains('none')));
  ok(C.every(x => !x) && (await sxs('sq')).focus, 'search: clearing the box takes the counts away and keeps the keyboard: ' + J(C));
  await shut();
  // the quick sale and the customer pickers have one too
  await go('sale'); ok(!!(await sxs('qsQ')), 'quick sale: the product search has a clear button');
  await go('neworder'); await p.click('#scr [data-a=pickc]').catch(() => {}); await W(p, 400);
  if (await sheetOpen()) { ok(!!(await sxs('cq')), 'new order: the customer search has a clear button'); await shut(); }

  // 3. a product: Share in the top bar, and the search engine listing
  await fresh(); await go('product/p1');
  await p.evaluate(() => { window.__sh = []; navigator.share = d => { window.__sh.push(d); return Promise.resolve(); }; });
  const pr = await p.evaluate(() => { const q = HAAT.prod('p1'); return { title: q.title, link: HAAT.prodLink(q), host: HAAT.storeHost(), desc: q.desc }; });
  ok(/^https:\/\/[a-z0-9-]+\.haat\.store\/products\/kesari-chai-masala$/.test(pr.link), 'a product link is the store address and the product name: ' + pr.link);
  ok((await p.getAttribute('#scr [data-a=pshare]', 'aria-label')) === 'Share product', 'the top bar has a Share button with a name');
  await p.click('#scr [data-a=pshare]'); await W(p, 300);
  let SH = await p.evaluate(() => window.__sh);
  ok(SH.length === 1 && SH[0].url === pr.link && SH[0].title === pr.title && /₹/.test(SH[0].text), 'Share sends the product name, its price and its link: ' + J(SH));
  await p.evaluate(() => { window.Android = { share: t => (window.__ash = t), haptic: () => {} }; });
  await p.click('#scr [data-a=pshare]'); await W(p, 300);
  ok((await p.evaluate(() => window.__ash || '')).endsWith('\n' + pr.link), 'in the Android app, Share uses the phone\'s own share sheet');
  await p.evaluate(() => { delete window.Android; const q = HAAT.prod('p2'); q.status = 'draft'; HAAT.save(); });
  await go('product/p2'); await p.evaluate(() => { window.__sh = []; navigator.share = d => { window.__sh.push(d); return Promise.resolve(); }; });
  await p.click('#scr [data-a=pshare]'); await W(p, 400);
  const cf = await p.evaluate(() => { const s = document.querySelector('#sheet .confirm'); return s ? [s.querySelector('h3').textContent, s.querySelector('[data-a=cfok]').textContent, (window.__sh || []).length] : null; });
  ok(cf && / is a draft$/.test(cf[0]) && cf[1] === 'Make active and share' && cf[2] === 0, 'a draft asks to be made active before it is shared: ' + J(cf));
  await p.click('#sheet [data-a=cfok]'); await W(p, 500);
  ok((await db()).products.find(x => x.id === 'p2').status === 'active' && (await p.evaluate(() => window.__sh.length)) === 1, 'Make active and share makes it active and shares it');
  // the listing row and its sheet
  await go('product/p1'); await p.evaluate(() => document.querySelector('#scr').scrollTo(0, 5000)); await W(p, 200);
  const row = await p.evaluate(() => { const r = document.querySelector('#scr [data-a=pseo]'); return r ? r.innerText.replace(/\s+/g, ' ').trim() : ''; });
  ok(/^Search engine listing Kesari Chai Masala/.test(row), 'the product page has a Search engine listing row with the title it will use: ' + row);
  await p.click('#scr [data-a=pseo]'); await W(p, 450);
  const serp = () => p.evaluate(() => ({ url: document.querySelector('#serp small').textContent, t: document.querySelector('#serp b').textContent, d: document.querySelector('#serp span').textContent, tn: document.querySelector('#seotn').textContent, dn: document.querySelector('#seodn').textContent, h: document.querySelector('#seohv').textContent }));
  let S = await serp();
  ok(S.t === pr.title && S.url === pr.host + ' › products › kesari-chai-masala' && S.tn === `${pr.title.length} of 70 characters used` && S.d === pr.desc.replace(/\s+/g, ' ').trim().slice(0, 160) && S.h === 'kesari-chai-masala',
    'the listing sheet starts with the product\'s own title, description and address: ' + J(S));
  ok((await p.getAttribute('#seot', 'placeholder')) === pr.title && (await p.getAttribute('#seot', 'maxlength')) === '70' && (await p.getAttribute('#seod', 'maxlength')) === '160', 'empty fields show what will be used, and stop at the search engine\'s lengths');
  await p.fill('#seot', 'Kesari Chai Masala — hand-ground spice blend'); await p.fill('#seod', 'Cardamom, clove and saffron, ground each week.'); await p.fill('#seoh', 'Chai Masala!! 250 g'); await W(p, 200);
  S = await serp();
  ok(S.t === 'Kesari Chai Masala — hand-ground spice blend' && S.tn === '44 of 70 characters used' && S.d === 'Cardamom, clove and saffron, ground each week.' && S.dn === '46 of 160 characters used' && S.h === 'chai-masala-250-g' && /chai-masala-250-g$/.test(S.url),
    'the preview and the counts follow the typing, and the address is made web-safe: ' + J(S));
  await p.click('#sheet [data-a=pseook]'); await W(p, 400);
  ok(await p.evaluate(() => !!document.querySelector('#scr [data-a=psave]')), 'Done keeps the listing as an unsaved change of the product');
  await p.click('#scr [data-a=psave]'); await W(p, 500);
  let seo = (await db()).products.find(x => x.id === 'p1').seo;
  ok(J(seo) === J({ title: 'Kesari Chai Masala — hand-ground spice blend', desc: 'Cardamom, clove and saffron, ground each week.', handle: 'chai-masala-250-g' }), 'saving the product keeps its listing: ' + J(seo));
  ok((await p.evaluate(() => HAAT.prodLink(HAAT.prod('p1')))).endsWith('/products/chai-masala-250-g'), 'the shared link follows the new web address');
  // the store page uses the listing for its title and description
  const w = await sib(p); await w.setViewportSize({ width: 1280, height: 860 });
  await w.goto(B + 'index.html#shop'); await W(w, 400); await w.goto(B + 'index.html#item-p1'); await W(w, 500);
  let meta = await w.evaluate(() => ({ t: document.title, d: (document.querySelector('meta[name=description]') || {}).content || null }));
  const store = (await db()).store.name;
  ok(meta.t === 'Kesari Chai Masala — hand-ground spice blend · ' + store && meta.d === 'Cardamom, clove and saffron, ground each week.', 'the store\'s product page takes its title and description from the listing: ' + J(meta));
  await w.goto(B + 'index.html#item-p3'); await W(w, 400);
  meta = await w.evaluate(() => ({ t: document.title, d: (document.querySelector('meta[name=description]') || {}).content || null }));
  const p3 = (await db()).products.find(x => x.id === 'p3');
  ok(meta.t === p3.title + ' · ' + store && meta.d === String(p3.desc).replace(/\s+/g, ' ').trim().slice(0, 160), 'a product with no listing uses its own title and description: ' + J(meta));
  await w.goto(B + 'index.html#shop'); await W(w, 400);
  ok((await w.evaluate(() => [document.title, !!document.querySelector('meta[name=description]')])).join() === store + ',false', 'leaving the product page takes its description away');
  // the web admin edits the same listing
  await w.goto(B + 'index.html#edit-p1'); await W(w, 500);
  const wa = await w.evaluate(() => ({ t: document.querySelector('[name=seot]').value, h: document.querySelector('[name=seoh]').value, serp: document.querySelector('#serp').textContent }));
  ok(wa.t === seo.title && wa.h === seo.handle && wa.serp.includes(seo.title), 'the web admin shows the same listing with its preview: ' + J(wa));
  await w.fill('[name=seot]', ''); await w.fill('[name=seod]', ''); await w.fill('[name=seoh]', ''); await W(w, 150);
  await w.evaluate(() => document.querySelector('#pform').requestSubmit()); await W(w, 500);
  ok((await wdb(w)).products.find(x => x.id === 'p1').seo === undefined, 'emptying every field there goes back to the product\'s own words');
  await w.close();

  // 4. discounts: dates, limits, states and the reason a code can't be used
  await fresh(); await setDisc();
  await go('discounts');
  const tabs = await p.$$eval('#scr .chips [data-a=dtab]', a => a.map(x => x.dataset.id + ':' + x.textContent));
  ok(J(tabs) === J(['all:All', 'on:Active', 'sched:Scheduled', 'exp:Expired', 'off:Paused']), 'the list has All, Active, Scheduled, Expired and Paused: ' + J(tabs));
  const drows = () => p.$$eval('#dlist a.li', a => a.map(x => [x.querySelector('.t b').textContent, x.querySelector('.t .bd').textContent, [...x.querySelectorAll('.m.ln')].map(l => [...l.children].map(s => s.textContent).join('|'))]));
  let D = await drows(); const day = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const T0 = await p.evaluate(() => HAAT.sod(Date.now()));
  const fs = D.find(x => x[0] === 'FREESHIP'), dw = D.find(x => x[0] === 'DIWALI200'), wl = D.find(x => x[0] === 'WELCOME10');
  ok(fs && fs[1] === 'Scheduled' && fs[2][1] === 'Starts ' + day(T0 + 3 * 864e5) && dw && dw[1] === 'Expired' && dw[2][1] === 'Ended ' + day(T0 - 1) && wl && wl[1] === 'Active' && wl[2].length === 1,
    'each row says its state, and its dates on a line of their own: ' + J(D));
  for (const [k, want] of [['on', ['WELCOME10']], ['sched', ['FREESHIP']], ['exp', ['DIWALI200']]]) { await p.click(`#scr .chips [data-id=${k}]`); await W(p, 450); const got = (await drows()).map(x => x[0]);
    ok(J(got) === J(want), `the ${k} tab shows only its codes: ` + J(got)); }
  await p.click('#scr .chips [data-id=off]'); await W(p, 450);
  ok(/No paused discounts/.test(await p.textContent('#dlist')), 'an empty tab says so');
  // what each code would say now
  const why = await p.evaluate(() => { const it = [{ price: 300, qty: 1 }]; return ['FREESHIP', 'DIWALI200', 'WELCOME10', 'NOPE'].map(c => HAAT.discWhy(c, it, '')); });
  ok(why[0] === 'FREESHIP starts on ' + day(T0 + 3 * 864e5) && why[1] === 'DIWALI200 ended on ' + day(T0 - 1) && why[2] === '' && why[3] === 'There is no discount with that code', 'each code says why it can\'t be used now: ' + J(why));
  const tot = await p.evaluate(() => { const it = [{ price: 2000, qty: 1 }]; return [HAAT.totals(it, 'FREESHIP').code, HAAT.totals(it, 'DIWALI200').code, HAAT.totals(it, 'WELCOME10').code]; });
  ok(J(tot) === J(['', '', 'WELCOME10']), 'a scheduled or expired code takes nothing off: ' + J(tot));
  // make a code with an end date, a limit and one use per customer
  await p.click('#scr .chips [data-id=all]'); await W(p, 300);
  await p.click('#scr .hd [data-a=newdisc]'); await W(p, 450);
  const form0 = await p.evaluate(() => ({ st: document.querySelector('#sf [name=starts]').value, endHidden: document.querySelector('#dendw').hidden, limHidden: document.querySelector('#dlimw').hidden, once: document.querySelector('#sf [name=once]').checked }));
  ok(form0.st === await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }) && form0.endHidden && form0.limHidden && !form0.once, 'a new code starts today, with no end date and no limits: ' + J(form0));
  await p.fill('#sf [name=code]', 'diwali25'); await p.fill('#sf [name=value]', '25');
  await p.click('#sf .tgrow:has([name=hasEnd]) .tog'); await W(p, 150);
  const endV = await p.inputValue('#sf [name=ends]');
  await p.click('#sf .tgrow:has([name=hasLimit]) .tog'); await W(p, 150);
  const limF = await p.evaluate(() => [document.querySelector('#sf [name=limit]').value, document.activeElement === document.querySelector('#sf [name=limit]')]);
  await p.click('#sf .tgrow:has([name=once]) .tog'); await W(p, 200);
  const live = await p.textContent('#dlive');
  ok(endV === await p.evaluate(T => { const d = new Date(T + 7 * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }, T0) && J(limF) === J(['100', true]),
    'turning on an end date offers a week from now; turning on a limit offers 100 and puts the cursor there: ' + J({ endV, limF }));
  ok(live === `DIWALI25 · 25% off entire order · No minimum purchase · Until ${day(T0 + 7 * 864e5)} · 100 uses in all · One use per customer`, 'the line underneath says the dates and limits too: ' + live);
  await p.fill('#sf [name=limit]', '0'); await p.click('#sheet .ph [form=sf]'); await W(p, 300);
  ok(/whole number, 1 or more/.test(await toast()) && await sheetOpen(), 'a limit of 0 is refused, with how to fix it: ' + await toast());
  await p.fill('#sf [name=limit]', '100'); await p.fill('#sf [name=ends]', await p.evaluate(T => { const d = new Date(T - 2 * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }, T0));
  await p.click('#sheet .ph [form=sf]'); await W(p, 300);
  ok(/end date must be on or after the start date/.test(await toast()), 'an end before the start is refused: ' + await toast());
  await p.fill('#sf [name=ends]', endV); await W(p, 700); await p.click('#sheet .ph [form=sf]'); await W(p, 700);
  const nd = (await db()).discounts.find(x => x.code === 'DIWALI25');
  ok(nd && !nd.starts && nd.ends === T0 + 8 * 864e5 && nd.limit === 100 && nd.once === true && nd.active === true, 'the new code keeps its end, its limit and one use per customer: ' + J(nd));
  ok(/#\/discount\/DIWALI25$/.test(p.url()), 'the new code opens on its own page');
  const card = await p.evaluate(() => [...document.querySelectorAll('[data-k=dlim] .kv')].map(r => r.innerText.replace(/\s+/g, ' ').trim()));
  ok(J(card) === J(['Start date When it was made', 'End date ' + new Date(T0 + 7 * 864e5).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }), 'Uses in all 0 of 100', 'Per customer One use']),
    'its page has a Dates and limits card: ' + J(card));
  // a limit can't go below what was used already
  await go('discount/WELCOME10'); const used = await p.evaluate(() => HAAT.discUses('WELCOME10'));
  await p.click('#scr [data-a=dedit]'); await W(p, 450); await p.click('#sf .tgrow:has([name=hasLimit]) .tog'); await W(p, 150);
  await p.fill('#sf [name=limit]', String(Math.max(1, used - 1))); await p.click('#sheet .ph [form=sf]'); await W(p, 300);
  ok(used > 1 && (await toast()) === `It has been used ${used} times already. Set a limit above ${used}`, 'a limit below the uses so far is refused: ' + await toast());
  await p.fill('#sf [name=limit]', String(used + 1)); await p.click('#sheet .ph [form=sf]'); await W(p, 600);
  ok(!(await sheetOpen()) && (await db()).discounts.find(x => x.code === 'WELCOME10').limit === used + 1 && (await p.textContent('[data-k=dlim]')).includes(`${used} of ${used + 1}`), 'a limit above the uses so far is kept and shown');
  await p.evaluate(() => { const S = HAAT.S, o = S.orders.find(x => !x.cancelled && x.code !== 'WELCOME10'); o.code = 'WELCOME10'; HAAT.save(); });
  ok(await p.evaluate(() => HAAT.discState(HAAT.S.discounts.find(x => x.code === 'WELCOME10'))) === 'expired', 'a code used as many times as its limit becomes Expired');
  ok((await p.evaluate(() => HAAT.discWhy('WELCOME10', [{ price: 900, qty: 1 }], ''))) === 'WELCOME10 has been used as many times as it can be', 'and says so');
  // one use per customer, at the till
  await fresh(); await p.evaluate(() => { const S = HAAT.S, o = S.orders.find(x => x.cid === 'c1' && !x.cancelled); o.code = 'WELCOME10'; S.discounts.find(x => x.code === 'WELCOME10').once = true; HAAT.save(); });
  const once = await p.evaluate(() => { const it = [{ price: 1000, qty: 1 }], S = HAAT.S, other = S.customers.find(c => !S.orders.some(o => o.cid === c.id && o.code === 'WELCOME10' && !o.cancelled)); /* in the sample store most have used it: else someone new */
    return [HAAT.totals(it, 'WELCOME10', 'standard', 'c1').code, HAAT.totals(it, 'WELCOME10', 'standard', other ? other.id : 'c-new').code, HAAT.discWhy('WELCOME10', it, 'c1')]; });
  ok(J(once) === J(['', 'WELCOME10', 'This customer has already used WELCOME10']), 'one use per customer: a customer who used it gets nothing off, another does: ' + J(once));
  await go('sale'); await p.click('#scr [data-a=qsadd] >> nth=0'); await W(p, 200); await p.click('#scr [data-a=qsreview]'); await W(p, 500); await p.click('#scr [data-a=qspickc]'); await W(p, 400);
  if (await sheetOpen()) { await p.fill('#sheet [data-in=cq]', await p.evaluate(() => HAAT.cust('c1').name)); await W(p, 300); await p.click('#sheet [data-a=qssetc] >> nth=0'); await W(p, 400); }
  await p.click('#scr [data-a=qsdisc]'); await W(p, 450);
  const qsd = await p.$$eval('#sheet [data-a=qscode]', a => a.map(x => [x.dataset.id, x.disabled, x.querySelector('small').textContent]));
  const qw = qsd.find(x => x[0] === 'WELCOME10');
  ok(qw && qw[1] === true && qw[2] === 'This customer has already used WELCOME10' && !qsd.some(x => x[0] === 'DIWALI200'), 'quick sale: a code this customer used is shown off, with why, and paused codes are not offered: ' + J(qsd));
  if (await sheetOpen()) await shut();
  // at the store's checkout: FREESHIP is still to start, DIWALI200 has ended, and the customer c1 has used WELCOME10, which is once per customer
  await fresh(); await setDisc(); await p.evaluate(() => { const S = HAAT.S, o = S.orders.find(x => x.cid === 'c1' && !x.cancelled); o.code = 'WELCOME10'; S.discounts.find(x => x.code === 'WELCOME10').once = true; HAAT.save(); });
  const em = await p.evaluate(() => HAAT.cust('c1').email);
  const s = await sib(p); await s.setViewportSize({ width: 1280, height: 900 });
  await s.goto(B + 'index.html#item-p2'); await W(s, 500); await s.click('[data-act=add]'); await W(s, 300); await s.click('a[href="#checkout"]'); await W(s, 600);
  const wt = () => s.textContent('#toast');
  await s.fill('#code', 'freeship'); await s.click('[data-act=apply-code]'); await W(s, 250);
  const st1 = [await wt(), await s.locator('#csum').innerText()];
  ok(st1[0] === 'FREESHIP starts on ' + day(T0 + 3 * 864e5) && !/FREESHIP/.test(st1[1]), 'the store says when a code starts, and does not take it: ' + J(st1));
  await s.fill('#code', 'diwali200'); await s.click('[data-act=apply-code]'); await W(s, 250);
  ok((await wt()) === 'DIWALI200 ended on ' + day(T0 - 1), 'and when it ended: ' + await wt());
  await s.fill('#code', 'nope'); await s.click('[data-act=apply-code]'); await W(s, 250);
  ok((await wt()) === 'That code is not valid for this order', 'an unknown code is not valid: ' + await wt());
  await s.fill('#co-email', em); await s.fill('#co-name', 'Test Buyer'); await s.fill('#co-phone', '9876543210'); await s.fill('#co-address', '5 Lake Road'); await s.fill('#co-city', 'Pune'); await s.fill('#co-pin', '411001');
  await s.fill('#code', 'welcome10'); await s.click('[data-act=apply-code]'); await W(s, 250);
  ok((await wt()) === 'Discount applied' && /WELCOME10/.test(await s.locator('#csum').innerText()), 'a code anyone may still use is taken: ' + await wt());
  const n0 = (await wdb(s)).orders.length; await s.click('button.pay'); await W(s, 500);
  ok((await s.textContent('#cerr')) === 'You have already used WELCOME10. Remove the code to place your order.' && (await wdb(s)).orders.length === n0, 'checkout: a customer who used a once-only code is told, and no order is made: ' + await s.textContent('#cerr'));
  await s.fill('#co-email', 'someone.new@mail.example'); await s.click('button.pay'); await W(s, 700);
  const no = (await wdb(s)).orders.find(o => o.code === 'WELCOME10' && o.date > Date.now() - 6e4);
  ok(/thanks-/.test(s.url()) && no && no.disc > 0, 'a new customer can use it: ' + s.url());
  // the web admin's list says each state
  await s.goto(B + 'index.html#admin-discounts'); await W(s, 500);
  const wp = await s.$$eval('[data-act=dtoggle]', a => a.map(x => x.getAttribute('aria-label') + ' / ' + x.textContent));
  ok(wp.some(x => x === 'Scheduled, pause FREESHIP / Scheduled') && wp.some(x => x === 'Expired, pause DIWALI200 / Expired'), 'the web admin shows Scheduled and Expired too: ' + J(wp));
  ok(/Starts /.test(await s.textContent('tr:has([data-id=FREESHIP]) .sm')), 'with its dates beside the code');
  await s.close();

  // 5. a receipt for the customer
  await fresh(); await go('order/1086'); await p.click('#scr [data-a=omore]'); await W(p, 450);
  const rc = await p.evaluate(() => { const h = [...document.querySelectorAll('#sheet h3')].map(x => x.textContent), a = [...document.querySelectorAll('#sheet a')].filter(x => /receipt/i.test(x.textContent)); return { h, a: a.map(x => [x.textContent.trim(), x.getAttribute('href')]) }; });
  const R = await p.evaluate(() => HAAT.receiptText(HAAT.S.orders.find(o => o.no === 1086))), o1086 = (await db()).orders.find(o => o.no === 1086);
  ok(rc.h.includes('Receipt') && rc.a.length === 2 && rc.a[0][0] === 'Send receipt on WhatsApp' && rc.a[0][1].startsWith('https://wa.me/') && decodeURIComponent(rc.a[0][1].split('?text=')[1]) === R
    && rc.a[1][0] === 'Email receipt' && rc.a[1][1].startsWith('mailto:') && /subject=Your%20receipt%20for%20order%20%231086/.test(rc.a[1][1]) && decodeURIComponent(rc.a[1][1].split('&body=')[1]) === R, 'the order\'s more sheet sends the receipt on WhatsApp or by email: ' + J(rc));
  ok(R.startsWith('Hi ') && R.includes('Order #1086') && o1086.items.every(i => R.includes(`${i.qty} × ${i.title}`)) && R.includes('Total: ' + await p.evaluate(t => HAAT.money(t), o1086.total)) && /\n(Paid|Payment pending|Refunded)\n/.test(R) && R.endsWith('Thank you for shopping with us!'),
    'the receipt has every line, the total and whether it is paid: ' + R.slice(0, 200));
  await shut();

  // 6. segments
  await go('menu');
  const mrow = await p.evaluate(() => { const a = document.querySelector('#scr a[href="#/segments"]'); return a ? a.textContent.trim() : ''; });
  ok(/Segments/.test(mrow), 'the menu offers Segments under Customers: ' + mrow);
  await go('segments');
  const sg = await p.$$eval('#scr a.li.sg', a => a.map(x => [x.getAttribute('href'), x.querySelector('.t b').textContent, x.querySelector('.sgn').textContent]));
  const want = await p.evaluate(() => (HAAT.S.segments || []).map(g => { const r = HAAT.parseSeg(g.q); const n = r.err ? 0 : HAAT.segMatch(r.conds).length; return ['#/customers/' + g.id, g.name, n + (n === 1 ? ' customer' : ' customers')]; }));
  ok(sg.length >= 3 && J(sg) === J(want), 'Segments lists each one with how many customers it holds: ' + J(sg));
  const s1 = want[0];
  await p.click('#scr a.li.sg >> nth=0'); await W(p, 600);
  const inSeg = await p.evaluate(() => ({ chip: (document.querySelector('.segbar .segchip') || {}).textContent, n: document.querySelectorAll('#clist .li.cu').length, words: (document.querySelector('.segbar .segw') || {}).textContent }));
  ok(inSeg.chip === s1[1] && inSeg.n === parseInt(s1[2]) && /orders/.test(inSeg.words), 'a segment opens the customers list narrowed to it, with a chip that says so: ' + J(inSeg));
  const all = await p.evaluate(() => HAAT.S.customers.length);
  await p.click('.segbar .segchip'); await W(p, 600);
  ok(!(await p.$('.segbar')) && (await p.$$eval('#clist .li.cu', a => a.length)) === Math.min(all, 50), 'the chip\'s x shows every customer again');
  await p.evaluate(() => { HAAT.S.segments.push({ id: 'sgz', name: 'Nobody', q: 'number_of_orders >= 999', created: Date.now() }); HAAT.save(); });
  await go('customers/sgz');
  ok(/Nobody in this segment yet/.test(await p.textContent('#clist')), 'an empty segment says nobody is in it yet');
  await p.click('#scr .hd .ttl'); await W(p, 350); const dd = await p.$$eval('.drop a', a => a.map(x => x.textContent.trim()));
  ok(dd.includes('Customers') && dd.includes('Segments'), 'the Customers title menu has Segments: ' + J(dd)); await p.keyboard.press('Escape'); await W(p, 300);

  // 7. analytics: each number explains itself
  await fresh(); await go('analytics');
  const defs = await p.$$eval('#scr button.def', a => a.map(x => x.dataset.id + ':' + x.textContent));
  ok(J(defs) === J(['gross:Gross sales', 'disc:Discounts', 'ret:Returns', 'net:Net sales', 'ship:Shipping charges', 'tax:Taxes', 'total:Total sales']), 'each line of the breakdown can be tapped: ' + J(defs));
  await p.click('#scr button.def[data-id=net]'); await W(p, 450);
  const df = await p.evaluate(() => ({ h: document.querySelector('#sheet .ph .c').textContent, t: document.querySelector('#sheet .defp').textContent, n: document.querySelector('#sheet .defn b').textContent, s: document.querySelector('#sheet .defn small').textContent }));
  const sum = await p.evaluate(() => { const s = HAAT.stats(30), m = HAAT.money; return `${m(s.gross)} − ${m(s.disc)} − ${m(s.ret)} = ${m(s.net)}`; });
  ok(df.h === 'Net sales' && /discounts and returns/.test(df.t) && df.n === sum && df.s === 'Last 30 days', 'Net sales says what it is and shows this period\'s sum: ' + J(df));
  await shut();

  // 8. empty screens: the icon sits in a soft circle
  await go('customers'); await p.fill('[data-in=custQ]', 'zzzz'); await W(p, 350);
  const ec = await p.evaluate(() => { const i = document.querySelector('#clist .empty > svg.ic:first-child'); if (!i) return null; const c = getComputedStyle(i); return { w: i.getBoundingClientRect().width, r: c.borderRadius, bg: c.backgroundColor }; });
  ok(ec && Math.round(ec.w) === 72 && ec.r === '50%' && ec.bg !== 'rgba(0, 0, 0, 0)', 'an empty screen\'s icon sits in a 72 px circle: ' + J(ec));

  // 9. Vibration can be turned off
  const v = await page(); await v.context().addInitScript(() => { window.__hz = []; window.Android = { haptic: k => window.__hz.push(k) }; });
  await fresh(v); await go('menu', v); await v.click('[data-a=msettings]'); await W(v, 450);
  ok(await v.isChecked('#vibt'), 'Vibration is on at first');
  await v.evaluate(() => { window.__hz = []; }); await v.click('#sheet .row.tg:has(#vibt) .tog'); await W(v, 300);
  ok((await v.evaluate(() => localStorage.getItem('haat-app-vibrate'))) === '0' && (await toast(v)) === 'Vibration is off' && J(await v.evaluate(() => window.__hz.filter(k => k !== 'off'))) === '[]', 'turning it off is kept and said: ' + J(await v.evaluate(() => window.__hz)));
  await shut(v); await go('orders', v); await v.evaluate(() => { window.__hz = []; }); await v.click('#scr .chips button >> nth=1'); await W(v, 300);
  ok((await v.evaluate(() => window.__hz.length)) === 0, 'with Vibration off, choosing a tab is silent');
  await v.reload(); await W(v, 400); await v.evaluate(() => { window.__hz = []; }); await v.click('#scr .chips button >> nth=0'); await W(v, 300);
  ok((await v.evaluate(() => window.__hz.length)) === 0, 'and stays off after the app is opened again');
  await go('menu', v); await v.click('[data-a=msettings]'); await W(v, 450); await v.click('#sheet .row.tg:has(#vibt) .tog'); await W(v, 300);
  ok((await v.evaluate(() => [localStorage.getItem('haat-app-vibrate'), window.__hz.slice(-1)[0]])).join() === '1,on' && (await toast(v)) === 'Vibration is on', 'turning it on gives one tap to show it works');
  await v.context().close();

  // 10. dark mode: the new parts are readable
  const dk = await page({ colorScheme: 'dark' }); await fresh(dk);
  await go('customers/sg1', dk); await W(dk, 300);
  const chip = await dk.evaluate(() => { const c = getComputedStyle(document.querySelector('.segchip')); return [c.color, c.backgroundColor]; });
  ok(ratio(chip[0], chip[1]) >= 4.5, 'dark: the segment chip is readable: ' + J(chip));
  await go('product/p1', dk); await dk.evaluate(() => document.querySelector('#scr').scrollTo(0, 5000)); await W(dk, 200); await dk.click('#scr [data-a=pseo]'); await W(dk, 450);
  const sp = await dk.evaluate(() => { const s = document.querySelector('#serp'), g = e => getComputedStyle(e).color; return { bg: getComputedStyle(s).backgroundColor, t: g(s.querySelector('b')), d: g(s.querySelector('span')), u: g(s.querySelector('small')) }; });
  ok(lum(sp.bg) < 0.05 && ratio(sp.t, sp.bg) >= 4.5 && ratio(sp.d, sp.bg) >= 4.5 && ratio(sp.u, sp.bg) >= 4.5, 'dark: the search preview is dark, with readable words: ' + J(sp));
  await shut(dk); await go('discounts', dk);
  const bd = await dk.$$eval('#dlist .bd', a => a.map(x => { const c = getComputedStyle(x); return [x.textContent, c.color, c.backgroundColor]; }));
  ok(bd.length && bd.every(([, c, g]) => g === 'rgba(0, 0, 0, 0)' || ratio(c, g) >= 4.5), 'dark: each state badge is readable: ' + J(bd));
  await go('customers', dk); await dk.fill('[data-in=custQ]', 'zzzz'); await W(dk, 300);
  const sx2 = await dk.evaluate(() => { const x = document.querySelector('#scr .srch .sx svg'), c = getComputedStyle(x); return [c.color, c.backgroundColor]; });
  ok(ratio(sx2[0], sx2[1]) >= 3, 'dark: the clear button stands out: ' + J(sx2));
  await dk.context().close();

  // 11. 320 px with large text: nothing spills sideways or is cut
  const n3 = await page({ viewport: { width: 320, height: 700 } });
  await n3.addInitScript(Z => { const scale = () => { for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } const walk = rs => { for (const r of rs) { if (r.cssRules) walk(r.cssRules); if (r.style && r.style.fontSize && !r.__z) { const m = r.style.fontSize.match(/^([\d.]+)px$/); if (m) { r.style.fontSize = (m[1] * Z) + 'px'; r.__z = 1; } } } }; walk(rs); } document.documentElement.style.fontSize = 16 * Z + 'px'; };
    addEventListener('load', () => { scale(); new MutationObserver(scale).observe(document.body, { childList: true, subtree: true }); }); }, 1.3);
  await fresh(n3); await setDisc(n3);
  const fits = async (label, root = '#scr') => { const r = await n3.evaluate(root => { const s = document.querySelector(root), out = []; const w = s.getBoundingClientRect().right + 0.5;
      s.querySelectorAll('*').forEach(e => { if (!e.offsetWidth || e.closest('.chips,.rchips,.ssc,.media')) return; const r = e.getBoundingClientRect(); if (r.right > w) out.push((e.className || e.tagName) + ' ' + Math.round(r.right)); });
      const cut = [...s.querySelectorAll('.sgn,.bd,.pb,.def')].filter(e => e.offsetWidth && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent); return { sw: s.scrollWidth, cw: s.clientWidth, out: out.slice(0, 5), cut }; }, root);
    ok(r.sw <= r.cw + 1 && !r.out.length && !r.cut.length, `320 px, large text: ${label} fits: ` + J(r)); };
  await go('segments', n3); await fits('Segments');
  await go('customers/sg1', n3); await fits('a segment\'s customers');
  await go('discounts', n3); await fits('Discounts');
  await go('discount/FREESHIP', n3); await fits('a scheduled discount');
  await n3.click('#scr [data-a=dedit]'); await W(n3, 450); await n3.click('#sf .tgrow:has([name=hasEnd]) .tog'); await n3.click('#sf .tgrow:has([name=hasLimit]) .tog'); await W(n3, 200); await fits('the dates and limits form', '#sheet .pan'); await shut(n3);
  await go('product/p1', n3); await n3.evaluate(() => document.querySelector('#scr').scrollTo(0, 5000)); await W(n3, 200); await n3.click('#scr [data-a=pseo]'); await W(n3, 450); await fits('the listing sheet', '#sheet .pan');
  const hd = await n3.evaluate(() => { const c = document.querySelector('#sheet .ph .c'), r = document.querySelector('#sheet .ph .r').getBoundingClientRect(), t = c.getBoundingClientRect(); return { overlap: t.right > r.left + 0.5, ell: getComputedStyle(c).textOverflow }; });
  ok(!hd.overlap && hd.ell === 'ellipsis', 'a long sheet title never runs under its button: ' + J(hd)); await shut(n3);
  await go('analytics', n3); await n3.evaluate(() => document.querySelector('#scr').scrollTo(0, 900)); await W(n3, 200); await n3.click('#scr button.def[data-id=total]').catch(() => n3.click('#scr button.def[data-id=net]')); await W(n3, 450); await fits('a definition', '#sheet .pan'); await shut(n3);
  await go('order/1086', n3); await n3.click('#scr [data-a=omore]'); await W(n3, 450); await fits('the order\'s more sheet', '#sheet .pan'); await shut(n3);
  await n3.context().close();

  // 12. reduced motion: the new sheets and lists change with no fade
  const rm = await page({ reducedMotion: 'reduce' }); await fresh(rm); await setDisc(rm);
  await rm.evaluate(() => { window.__an = []; const o = Element.prototype.animate; Element.prototype.animate = function (k, t) { window.__an.push(this.className || this.id); return o.call(this, k, t); }; });
  await go('discounts', rm); await rm.evaluate(() => { window.__an = []; }); await rm.click('#scr .chips [data-id=sched]'); await W(rm, 200); await rm.click('#scr .chips [data-id=exp]'); await W(rm, 200);
  await rm.click('#nav [data-a=search]'); await W(rm); await rm.fill('[data-in=sq]', 'sana'); await W(rm, 300); await rm.click('#sheet .srch .sx'); await W(rm, 200); await shut(rm);
  ok((await rm.evaluate(() => window.__an.length)) === 0, 'reduced motion: nothing fades: ' + J(await rm.evaluate(() => window.__an)));
  const pan = async () => { await rm.waitForSelector('#sheet .pan'); return rm.evaluate(() => { const c = getComputedStyle(document.querySelector('#sheet .pan')); return c.animationName === 'none' || parseFloat(c.animationDuration) === 0; }); };
  await go('analytics', rm); await rm.click('#scr button.def[data-id=gross]'); ok(await pan(), 'reduced motion: a definition opens at once'); await shut(rm);
  await rm.context().close();

  // 13. smooth with a 4x slower CPU: typing a listing, switching discount tabs, typing a search with its counts, opening a segment
  const f = await page(); await fresh(f); await setDisc(f); await go('discounts', f); await W(f, 300);
  await f.click('#scr .chips [data-id=on]', { trial: true }); // the test tool loads its own page script on its first click: do that before the CPU is slowed, so the frames time the app, not the tool
  await f.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label, ms = 700) => { await f.evaluate(ms => { window.__fr = []; const t0 = performance.now(); const tick = t => { window.__fr.push(t); if (t - t0 < ms) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, ms);
    await act(); await W(f, ms + 100); const fr = await f.evaluate(() => window.__fr.slice(1)); const gaps = fr.slice(1).map((t, i) => t - fr[i]);
    return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  const res = [];
  res.push(await frames(() => f.click('#scr .chips [data-id=sched]'), 'switch to Scheduled'));
  res.push(await frames(() => f.click('#scr .chips [data-id=exp]'), 'switch to Expired'));
  await go('home', f); await f.click('#nav [data-a=search]'); await W(f, 400);
  res.push(await frames(async () => { await f.keyboard.type('sana', { delay: 80 }); }, 'type in search, with counts', 1000));
  res.push(await frames(() => f.click('#sheet .srch .sx'), 'clear the search'));
  await shut(f); await go('product/p1', f); await f.evaluate(() => document.querySelector('#scr').scrollTo(0, 5000)); await W(f, 300); await f.click('#scr [data-a=pseo]'); await W(f, 600);
  res.push(await frames(async () => { await f.click('#seot'); await f.keyboard.type(' — fresh', { delay: 70 }); }, 'type a page title', 1000));
  await shut(f);
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${J(x)}`);
  console.log('frames at 4x slower CPU:', J(res));

  console.log(J({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
