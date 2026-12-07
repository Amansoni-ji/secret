// Round 19: Analytics, Live View, and reading the Home chart by dragging on it (phone app)
// node round19.js   (needs the app served on :8765)
// - the Home chart reads like a native chart: a sideways drag shows the day under the finger and the same day of the period before,
//   the reading follows the finger on every move, stays when the finger lifts and goes with a tap elsewhere; a tap reads the day tapped;
//   an up-or-down swipe that starts on the chart still scrolls the page and shows nothing; it is a slider for keys and screen readers
// - a number's tile switches the chart in place (the tiles, the page and the focus stay)
// - Analytics and Live View are white cards on the grey page; Analytics' tiles switch its chart in place;
//   Live View changes its numbers in place every few seconds and keeps the focus on the same row
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const J = JSON.stringify;
const near = (a, b, d = 1.5) => Math.abs(a - b) <= d;
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (opts = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', hasTouch: true, isMobile: true, ...opts }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.cdp = await ctx.newCDPSession(p); return p; };
  const p = await page();
  const fresh = async (q = p) => { await q.goto(B + 'app.html#/home'); await q.evaluate(() => localStorage.clear()); await q.reload(); await W(q); };
  const go = async (h, q = p) => { await q.goto(B + 'app.html#/' + h); await W(q); };
  // real touch input, as a finger gives it (the browser decides about scrolling, as on a phone)
  const touch = (q, type, x, y) => q.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const drag = async (q, pts, lift = true) => { await touch(q, 'touchStart', ...pts[0]); for (const pt of pts.slice(1)) { await touch(q, 'touchMove', ...pt); await W(q, 16); } if (lift) await touch(q, 'touchEnd'); };
  const box = (q, sel = '#scr .chart .plot') => q.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, sel);
  // bring the chart to the middle of the screen
  const centre = (q, sel = '#scr .chart .plot') => q.evaluate(sel => { const s = document.querySelector('#scr'), r = document.querySelector(sel).getBoundingClientRect(); s.scrollTop += r.top - 300; }, sel).then(() => W(q, 150));
  // what the chart shows now
  const R = (q, sel = '#scr .chart .plot') => q.evaluate(sel => { const pl = document.querySelector(sel), s = pl.querySelector('.scrub'), r = pl.getBoundingClientRect(), t = s.querySelector('.cht').getBoundingClientRect(), gl = s.querySelector('.gl').getBoundingClientRect();
    const pts = [...s.querySelectorAll('.pt')].map(e => { const c = e.getBoundingClientRect(); return { y: c.top + c.height / 2 - r.top, p: e.classList.contains('p') }; });
    return { on: s.classList.contains('on'), op: +getComputedStyle(s).opacity, now: +pl.getAttribute('aria-valuenow'), min: +pl.getAttribute('aria-valuemin'), max: +pl.getAttribute('aria-valuemax'), text: pl.getAttribute('aria-valuetext'), label: pl.getAttribute('aria-label'), role: pl.getAttribute('role'), tab: pl.tabIndex,
      rows: [...s.querySelectorAll('.chr')].map(c => [c.querySelector('small').textContent, c.querySelector('b').textContent]), x: gl.left + gl.width / 2 - r.left, pts, w: r.width, h: r.height, tl: t.left - r.left, tr: t.right - r.left, tt: t.top - r.top, tb: t.bottom - r.top, top: document.querySelector('#scr').scrollTop }; }, sel);
  // what day i should read: its date and value, the same day of the period before, and where the dots go
  const want = (q, i, k = 'sales', days = 30, prev = true) => q.evaluate(([i, k, days, prev]) => { const H = HAAT, s = H.stats(days), p = H.stats(days, days), dd = t => H.fmtd(t, { weekday: 'short', day: 'numeric', month: 'short' });
    const per = st => { const out = st.byDay.map(d => ({ ...d, items: 0, paid: 0 })), t0 = out[0].ds; for (const o of st.os) { const d = out[Math.floor((o.date - t0) / H.DAY)]; if (!d) continue; d.items += H.itemsCount(o); if (o.payment !== 'refunded') d.paid++; } return out; };
    const F = { sales: [d => d.sales, H.money], orders: [d => d.orders, v => Math.round(v).toLocaleString('en-IN')], conv: [d => d.sessions ? d.orders / d.sessions * 100 : 0, v => v.toFixed(1) + '%'] }[k];
    const a = per(s).map(F[0]), b = per(p).map(F[0]), mx = Math.max(1, ...a, ...(prev ? b : []));
    return { rows: [[dd(s.byDay[i].ds), F[1](a[i])], ...(prev ? [[dd(p.byDay[i].ds), F[1](b[i])]] : [])], y: [a[i], b[i]].map(v => (150 - v / mx * 144)), gap: Math.round((s.byDay[i].ds - p.byDay[i].ds) / H.DAY), text: `${dd(s.byDay[i].ds)}: ${F[1](a[i])}` + (prev ? `. ${days === 1 ? 'Yesterday' : 'Period before'}, ${dd(p.byDay[i].ds)}: ${F[1](b[i])}` : '') }; }, [i, k, days, prev]);
  // one reading checked against the data: the day, both values, the line and the dots in the right place, the card inside the chart and clear of the line
  const check = async (q, i, label, k = 'sales', days = 30, prev = true, bar = false, sel) => { const r = await R(q, sel), w = await want(q, i, k, days, prev), n = r.max;
    const x = bar ? (i + .5) * r.w / n : n > 1 ? i / (n - 1) * r.w : r.w / 2, cur = r.pts.find(t => !t.p), pv = r.pts.find(t => t.p);
    ok(r.on && r.op === 1, `${label}: the reading shows`);
    ok(r.now === i + 1 && r.text === w.text, `${label}: the slider is on day ${i + 1}: ${r.now} ${r.text} / ${w.text}`);
    ok(J(r.rows) === J(w.rows), `${label}: the card shows the day and the same day of the period before: ${J(r.rows)} / ${J(w.rows)}`);
    ok(near(r.x, x), `${label}: the line is on the day: ${r.x.toFixed(1)} / ${x.toFixed(1)}`);
    ok(cur && near(cur.y, w.y[0] * r.h / 150) && (!prev || (pv && near(pv.y, w.y[1] * r.h / 150))), `${label}: the dots sit on the lines: ${J(r.pts)} / ${J(w.y)}`);
    ok(r.tl >= -0.5 && r.tr <= r.w + 0.5 && r.tt >= -0.5 && r.tb <= r.h + 0.5, `${label}: the card stays inside the chart: ${J([r.tl, r.tr, r.tt, r.tb, r.w, r.h].map(Math.round))}`);
    ok(r.tr <= r.x - 4 || r.tl >= r.x + 4, `${label}: the card is beside the line, not over it: ${J([r.tl, r.tr, r.x].map(Math.round))}`);
    if (prev) ok(w.gap === days || (days === 1 && w.gap === 1), `${label}: compared with ${days} days before`);
    return r; };
  // a tap on plain text just under the chart (the dates), away from any link
  const away = async q => { const c = await box(q); await q.touchscreen.tap(c.x + c.w / 2, c.y + c.h + 12); };
  const dayAt = (fx, n, bar) => bar ? Math.min(n - 1, Math.floor(fx * n)) : Math.round(fx * (n - 1));

  // 1. Home: the chart is a slider over the days
  await fresh(); await centre(p);
  let r = await R(p), w = await want(p, 29);
  ok(r.role === 'slider' && r.tab === 0 && r.label === 'Total sales by day' && r.min === 1 && r.max === 30 && r.now === 30 && r.text === w.text && !r.on, 'the chart is a slider named for its number, on the last day: ' + J([r.role, r.label, r.min, r.max, r.now, r.text]));
  // a sideways drag reads the day under the finger, on every move
  let bx = await box(p); const y0 = bx.y + bx.h * .6;
  await touch(p, 'touchStart', bx.x + bx.w * .1, y0);
  for (const fx of [.14, .2, .27, .35]) { await touch(p, 'touchMove', bx.x + bx.w * fx, y0 + 1); await W(p, 16); }
  await check(p, dayAt(.35, 30), 'drag, 35%');
  for (const fx of [.42, .5, .58, .62]) { await touch(p, 'touchMove', bx.x + bx.w * fx, y0 - 1); await W(p, 16); }
  await check(p, dayAt(.62, 30), 'drag, 62%');
  // it follows the finger both ways, and the finger may wander up and down a little
  for (const fx of [.55, .47, .4]) { await touch(p, 'touchMove', bx.x + bx.w * fx, y0 + 6); await W(p, 16); }
  await check(p, dayAt(.4, 30), 'drag back, 40%');
  await touch(p, 'touchEnd'); await W(p, 150);
  r = await R(p); ok(r.on && r.now === dayAt(.4, 30) + 1, 'the reading stays when the finger lifts');
  // a tap anywhere else hides it, quickly
  await away(p); await W(p, 60); r = await R(p);
  ok(!r.on, 'a tap elsewhere hides the reading'); await W(p, 150); ok((await R(p)).op === 0, 'and it has faded out');
  // past the ends: the first and the last day
  bx = await box(p); await drag(p, [[bx.x + bx.w * .7, y0], [bx.x + bx.w * .8, y0], [bx.x + bx.w * .95, y0], [bx.x + bx.w + 40, y0], [bx.x + bx.w + 80, y0]], false);
  await check(p, 29, 'dragged past the right end'); await touch(p, 'touchEnd');
  await drag(p, [[bx.x + bx.w * .3, y0], [bx.x + bx.w * .2, y0], [bx.x + 4, y0], [bx.x - 30, y0], [bx.x - 60, y0]], false);
  await check(p, 0, 'dragged past the left end'); await touch(p, 'touchEnd'); await away(p); await W(p, 200);
  // a tap on the chart reads the day tapped
  await p.touchscreen.tap(bx.x + bx.w * .25, y0); await W(p, 150); await check(p, dayAt(.25, 30), 'a tap on the chart');
  await away(p); await W(p, 200);
  // an up swipe that starts on the chart scrolls the page and never shows a reading
  await p.evaluate(() => { window.__shown = 0; const o = new MutationObserver(() => { if (document.querySelector('.scrub.on')) window.__shown++; }); o.observe(document.querySelector('#scr'), { attributes: true, subtree: true, attributeFilter: ['class'] }); window.__so = o; });
  const t0 = (await R(p)).top;
  await drag(p, [[bx.x + bx.w * .5, y0], [bx.x + bx.w * .5 + 1, y0 - 3], [bx.x + bx.w * .5, y0 - 12], ...Array.from({ length: 9 }, (_, i) => [bx.x + bx.w * .5 + (i % 2), y0 - 24 - i * 14])]); await W(p, 400);
  const sw = await p.evaluate(() => { window.__so.disconnect(); return window.__shown; }), t1 = (await R(p)).top;
  ok(t1 - t0 > 60 && sw === 0 && !(await R(p)).on, `an up swipe on the chart scrolls the page (${t1 - t0}px) and shows no reading (${sw})`);
  // keys: a day, a week, the ends; Escape hides it and leaves the focus on the chart
  await centre(p); await p.focus('#scr .chart .plot'); await p.keyboard.press('End'); await W(p, 50); await check(p, 29, 'End key');
  await p.keyboard.press('ArrowLeft'); await check(p, 28, 'Left arrow');
  await p.keyboard.press('ArrowDown'); await check(p, 27, 'Down arrow');
  await p.keyboard.press('PageDown'); await check(p, 20, 'Page Down');
  await p.keyboard.press('Home'); await check(p, 0, 'Home key');
  await p.keyboard.press('ArrowLeft'); await check(p, 0, 'Left arrow at the first day');
  await p.keyboard.press('PageUp'); await check(p, 7, 'Page Up');
  await p.keyboard.press('ArrowRight'); await check(p, 8, 'Right arrow');
  const hash = await p.evaluate(() => location.hash);
  await p.keyboard.press('Escape'); await W(p, 150); r = await R(p);
  ok(!r.on && await p.evaluate(() => document.activeElement.matches('#scr .chart .plot')) && await p.evaluate(() => location.hash) === hash, 'Escape hides the reading; the focus stays on the chart and nothing else closes');
  await p.keyboard.press('ArrowRight'); r = await R(p); ok(r.on && r.now === 9, 'the next key shows the reading again where it was: ' + r.now);
  await p.focus('[data-a=dash]'); await W(p, 150); ok(!(await R(p)).on, 'leaving the chart hides the reading');
  // a number's tile switches the chart in place: the tiles, the page, the focus stay; the chart reads the new number
  await p.evaluate(() => { document.querySelector('.mets').__keep = 1; });
  const top0 = (await R(p)).top; await p.focus('[data-a=metric][data-id=orders]'); await p.keyboard.press('Enter'); await W(p, 200);
  const sw2 = await p.evaluate(() => ({ keep: document.querySelector('.mets').__keep, on: document.querySelector('.met.on').dataset.id, pressed: [...document.querySelectorAll('.met')].map(m => m.getAttribute('aria-pressed')).join(), focus: document.activeElement.dataset.id, top: document.querySelector('#scr').scrollTop, charts: document.querySelectorAll('#scr .chart').length }));
  ok(sw2.keep === 1 && sw2.on === 'orders' && sw2.pressed === 'false,true,false,false' && sw2.focus === 'orders' && sw2.top === top0 && sw2.charts === 1, 'Orders switches the chart in place, keeping the tiles, the place and the focus: ' + J(sw2));
  r = await R(p); ok(r.label === 'Orders by day', 'the chart is now named Orders by day: ' + r.label);
  await centre(p); bx = await box(p); await drag(p, [[bx.x + bx.w * .5, y0], [bx.x + bx.w * .55, y0], [bx.x + bx.w * .66, y0]], false);
  await check(p, dayAt(.66, 30), 'reading orders', 'orders'); await touch(p, 'touchEnd');
  // links: the visitors pill opens Live View; the chart's legend ends with a way to Analytics
  ok(await p.getAttribute('.hrow a.pill', 'href') === '#/live' && /visitors right now$/.test(await p.textContent('.hrow a.pill')), 'the visitors pill opens Live View');
  ok(await p.getAttribute('#scr .chart .lg a', 'href') === '#/analytics' && (await p.textContent('#scr .chart .lg a')) === 'More in Analytics' && await p.locator('#scr .chart .lg span').count() === 2, 'the legend ends with More in Analytics');
  // bars: the reading is on the middle of each bar
  await p.evaluate(() => localStorage.setItem('haat-app-dash', JSON.stringify({ m: ['sales', 'orders', 'sessions', 'conv'], chart: 'bar', prev: true }))); await go('home'); await p.reload(); await W(p); await centre(p);
  bx = await box(p); await drag(p, [[bx.x + bx.w * .3, y0], [bx.x + bx.w * .36, y0], [bx.x + bx.w * .43, y0]], false);
  await check(p, dayAt(.43, 30, true), 'bars', 'sales', 30, true, true); await touch(p, 'touchEnd');
  // compare off: one line in the card and nothing about the period before
  await p.evaluate(() => localStorage.setItem('haat-app-dash', JSON.stringify({ m: ['sales', 'orders', 'sessions', 'conv'], chart: 'line', prev: false }))); await go('home'); await p.reload(); await W(p); await centre(p);
  bx = await box(p); await p.touchscreen.tap(bx.x + bx.w * .8, y0); await W(p, 150);
  r = await check(p, dayAt(.8, 30), 'compare off', 'sales', 30, false); ok(r.rows.length === 1 && !/before/.test(r.text) && r.pts.length === 1, 'compare off: one value and one dot');
  // Today: one day, compared with yesterday
  await p.evaluate(() => localStorage.removeItem('haat-app-dash')); await go('home'); await p.reload(); await W(p);
  await p.click('[data-a=range]'); await W(p); await p.click('#sheet [data-a=setrange][data-id="1"]'); await W(p, 400); await centre(p);
  bx = await box(p); await p.touchscreen.tap(bx.x + bx.w * .3, y0); await W(p, 150);
  r = await check(p, 0, 'Today', 'sales', 1); ok(r.max === 1 && /Yesterday/.test(r.text), 'Today: one day, compared with yesterday: ' + r.text);

  // 2. Analytics: tiles on the grey page, the chosen one drawn below and switched in place
  await fresh(); await go('analytics');
  const A = () => p.evaluate(() => ({ gray: !!document.querySelector('#scr .sh.gray'), tiles: [...document.querySelectorAll('.atile')].map(t => [t.dataset.id, t.querySelector('.an').textContent, t.querySelector('.aval b').textContent, t.getAttribute('aria-pressed')]),
    head: document.querySelector('#achart .cdh h2').textContent, total: document.querySelector('#achart .aval b').textContent, label: document.querySelector('#achart .plot').getAttribute('aria-label'),
    cards: [...document.querySelectorAll('#scr .sec.cd .cdh h2')].map(h => h.textContent) }));
  const vals = days => p.evaluate(days => { const H = HAAT, s = H.stats(days), wh = v => Math.round(v).toLocaleString('en-IN'); return [['sales', 'Total sales', H.money(s.total)], ['orders', 'Orders', wh(s.orders)], ['sessions', 'Sessions', wh(s.sessions)], ['conv', 'Conversion rate', s.conv.toFixed(1) + '%'], ['aov', 'Average order value', H.money(s.aov)], ['items', 'Items sold', wh(s.items)]]; }, days);
  let a = await A(), v = await vals(30);
  ok(a.gray && J(a.tiles.map(t => t.slice(0, 3))) === J(v), 'six tiles with the right numbers for 30 days: ' + J(a.tiles));
  ok(J(a.tiles.map(t => t[3])) === J(['true', 'false', 'false', 'false', 'false', 'false']) && a.head === 'Total sales over time' && a.total === v[0][2] && a.label === 'Total sales by day', 'Total sales is chosen and drawn: ' + J([a.head, a.total, a.label]));
  ok(J(a.cards) === J(['Total sales over time', 'Total sales breakdown', 'Total sales by sales channel', 'Total sales by product']), 'the cards: ' + J(a.cards));
  await p.evaluate(() => { document.querySelector('.atiles').__keep = 1; document.querySelector('#scr').scrollTop = 120; });
  await p.focus('[data-a=amet][data-id=conv]'); await p.keyboard.press('Enter'); await W(p, 200);
  a = await A(); const k2 = await p.evaluate(() => ({ keep: document.querySelector('.atiles').__keep, focus: document.activeElement.dataset.id, top: document.querySelector('#scr').scrollTop }));
  ok(k2.keep === 1 && k2.focus === 'conv' && k2.top === 120 && a.head === 'Conversion rate over time' && a.total === v[3][2] && a.label === 'Conversion rate by day' && a.tiles.filter(t => t[3] === 'true').map(t => t[0]).join() === 'conv', 'Conversion rate switches the chart in place, keeping the tiles, the place and the focus: ' + J([k2, a.head, a.label]));
  await p.focus('#achart .plot'); await p.keyboard.press('Home'); await check(p, 0, 'Analytics conversion chart, first day', 'conv', 30, true, false, '#achart .plot');
  await centre(p, '#achart .plot'); bx = await box(p, '#achart .plot'); await drag(p, [[bx.x + bx.w * .5, bx.y + 60], [bx.x + bx.w * .6, bx.y + 60], [bx.x + bx.w * .7, bx.y + 61]], false);
  await check(p, dayAt(.7, 30), 'Analytics chart, drag', 'conv', 30, true, false, '#achart .plot'); await touch(p, 'touchEnd');
  // no dotted underlines on names that do nothing; the breakdown's names are not link-blue
  const st = await p.evaluate(() => { const c = e => getComputedStyle(e); return { dec: [...document.querySelectorAll('#scr .cdh h2, .atile .an')].map(e => c(e).textDecorationLine).filter(x => x !== 'none'), brk: [...document.querySelectorAll('.brk .kv span:first-child')].map(e => c(e).color), ink: c(document.querySelector('#scr .sh')).color, link: c(document.querySelector('#scr .chart .lg') || document.body).color,
    cbox: [...document.querySelectorAll('#scr .cbox')].map(e => c(e).backgroundColor), page: c(document.querySelector('#scr .sh')).backgroundColor }; });
  ok(!st.dec.length && st.brk.every(x => x === st.ink), 'no dotted underlines, and the breakdown names are plain text: ' + J(st.dec) + ' ' + J([...new Set(st.brk)]));
  ok(st.cbox.length >= 4 && st.cbox.every(x => x === 'rgb(255, 255, 255)') && st.page !== 'rgb(255, 255, 255)', 'white cards on the grey page: ' + J([...new Set(st.cbox)]) + ' ' + st.page);
  await go('home'); await p.evaluate(() => { document.querySelector('#scr').scrollTop = 0; }); const md = await p.evaluate(() => [...document.querySelectorAll('.met span')].map(e => getComputedStyle(e).textDecorationLine).filter(x => x !== 'none').length);
  ok(md === 0, 'Home: the number names are not underlined either');
  // the range changes every tile
  await go('analytics'); await p.click('[data-a=range]'); await W(p); await p.click('#sheet [data-a=setrange][data-id="7"]'); await W(p, 400);
  a = await A(); v = await vals(7); ok(J(a.tiles.map(t => t.slice(0, 3))) === J(v) && (await R(p, '#achart .plot')).max === 7, 'Last 7 days: every tile and the chart follow: ' + J(a.tiles.map(t => t[2])));
  // a store with no orders yet
  await p.evaluate(() => { HAAT.S.orders = []; HAAT.save(); }); await go('home'); await p.reload(); await go('analytics');
  ok(await p.locator('#scr p.none', { hasText: 'No sales in this period' }).count() === 2, 'no orders: the sales cards say there are no sales in this period');

  // 3. Live View: cards, and numbers that change in place
  await fresh(); const no0 = await p.evaluate(() => { const S = HAAT.S, o = JSON.parse(JSON.stringify(S.orders.find(x => x.payment === 'paid'))), no = Math.max(...S.orders.map(x => x.no)) + 1;
    o.no = no; o.date = Date.now() - 2 * 36e5; o.payment = 'paid'; o.cancelled = false; S.orders.push(o); HAAT.save(); return no; });
  await go('home'); await p.reload(); await go('live');
  const L = () => p.evaluate(() => ({ gray: !!document.querySelector('#scr .sh.gray'), hero: !!document.querySelector('.cbox .livehero'), lcards: document.querySelectorAll('.lcard').length, orders: document.querySelector('[data-k=t2]').textContent,
    sales: document.querySelector('[data-k=t0]').textContent, rows: [...document.querySelectorAll('.lro a.row')].map(a => a.getAttribute('href')), now: document.querySelector('.livedot').textContent,
    fun: [...document.querySelectorAll('.funnel > div')].map(d => d.offsetTop), cards: [...document.querySelectorAll('#scr .cdh h2')].map(h => h.textContent) }));
  let l = await L();
  ok(l.gray && l.hero && l.lcards === 4 && /^\d+ now$/.test(l.now) && J(l.cards) === J(['Customer behaviour', 'Sessions by location', 'Recent orders']), 'Live View is cards on the grey page: ' + J(l));
  ok(new Set(l.fun).size === 1, 'the three steps of a visit sit side by side');
  ok(l.rows[0] === '#/order/' + no0, 'today\'s order is listed: ' + J(l.rows));
  // focus that row, then a new order comes in: the numbers change in place, the new order is listed, and the focus stays on the same row
  await p.evaluate(() => { document.querySelector('#scr .sh').__keep = 1; document.querySelector('.lgrid').__keep = 1; });
  await p.focus(`.lro a[href="#/order/${no0}"]`);
  const no1 = await p.evaluate(() => { const S = HAAT.S, o = JSON.parse(JSON.stringify(S.orders[S.orders.length - 1])), no = o.no + 1; o.no = no; o.date = Date.now() - 6e4; o.total = 1000; S.orders.push(o); return no; });
  await W(p, 5600); const l2 = await L();
  const kept = await p.evaluate(() => ({ sh: document.querySelector('#scr .sh').__keep, grid: document.querySelector('.lgrid').__keep, focus: document.activeElement.getAttribute('href') }));
  ok(kept.sh === 1 && kept.grid === 1, 'the screen is not drawn again: ' + J(kept));
  ok(+l2.orders === +l.orders + 1 && l2.sales !== l.sales, 'the numbers change in place: ' + J([l.orders, l2.orders, l.sales, l2.sales]));
  ok(J(l2.rows.slice(0, 2)) === J(['#/order/' + no1, '#/order/' + no0]) && kept.focus === '#/order/' + no0, 'the new order is listed and the focus stays on the same row: ' + J([l2.rows, kept.focus]));

  // 4. text is readable in light and dark: the chart's reading, the tiles, Live View's cards
  for (const scheme of ['light', 'dark']) {
    const d = await page({ colorScheme: scheme }); await fresh(d); const bad = []; let seen = 0;
    const scanC = async (h, sel) => { const res = await d.evaluate(sel => { // the colour behind the text: see-through backgrounds are laid over the first solid one behind them
      const bg = e => { const st = []; for (let x = e; x; x = x.parentElement) { const m = (getComputedStyle(x).backgroundColor.match(/[\d.]+/g) || []).map(Number); if (m.length < 3) continue; const a = m.length > 3 ? m[3] : 1; if (!a) continue; st.push([m[0], m[1], m[2], a]); if (a === 1) break; }
        let c = [255, 255, 255]; for (const [r, g, b2, a] of st.reverse()) c = [r * a + c[0] * (1 - a), g * a + c[1] * (1 - a), b2 * a + c[2] * (1 - a)]; return `rgb(${c.map(Math.round).join(', ')})`; };
      return [...document.querySelectorAll(sel)].filter(e => e.offsetWidth && e.textContent.trim()).map(e => [e.className || e.tagName, getComputedStyle(e).color, bg(e)]); }, sel); seen += res.length; for (const [k, c, g] of res) { const x = ratio(c, g); if (x < 4.5) bad.push(`${h} ${k} ${x.toFixed(2)}`); } };
    await centre(d); const b2 = await box(d); await d.mouse.move(b2.x + b2.w * .5, b2.y + 40); await W(d, 100);
    await scanC('home', '.scrub .chr small, .scrub .chr b, .chart .lg a, .chart .lg span, .chart .yl, .chart .xl span, .met span, .met b');
    await go('analytics', d); await scanC('analytics', '.atile .an, .atile .aval b, .atile .aval i, .cdh h2, .cbox .kv span, .bars .bt span, .ach .aval i');
    await go('live', d); await scanC('live', '.livehero b, .livehero span, .livehero small, .lcard small, .lcard b, .lcard span, .funnel b, .funnel span, .bars .bt span, .lro .row .x, .lro .row small, .lro .row b, p.none, .livedot');
    ok(seen > 60 && !bad.length, `${scheme}: text is readable (${seen} checked): ` + J(bad.slice(0, 8)));
    await d.context().close();
  }

  // 5. reduced motion: the reading goes at once, and Live View's lists change with no fade
  const rm = await page({ reducedMotion: 'reduce' }); await fresh(rm); await centre(rm); bx = await box(rm); await rm.touchscreen.tap(bx.x + bx.w * .5, bx.y + 60); await W(rm, 150);
  const tr0 = await rm.evaluate(() => getComputedStyle(document.querySelector('.scrub')).transitionDuration); await away(rm); await W(rm, 30);
  ok(tr0 === '0s' && (await R(rm)).op === 0, 'reduced motion: the reading goes at once: ' + tr0);
  await rm.evaluate(() => { window.__an = []; const o = Element.prototype.animate; Element.prototype.animate = function (k, t) { window.__an.push(this.className); return o.call(this, k, t); }; });
  await go('live', rm); await rm.evaluate(() => { window.__an = []; const S = HAAT.S, o = JSON.parse(JSON.stringify(S.orders[0])); o.no = Math.max(...S.orders.map(x => x.no)) + 1; o.date = Date.now() - 6e4; o.payment = 'paid'; S.orders.push(o); });
  await W(rm, 5600); ok((await rm.evaluate(() => window.__an.length)) === 0 && (await rm.locator('.lro a.row').count()) >= 1, 'reduced motion: Live View changes with no fade');
  await rm.context().close();

  // 6. at 320 px the reading stays inside the chart at both ends, and Live View's steps still fit side by side
  const n3 = await page({ viewport: { width: 320, height: 700 } }); await fresh(n3); await centre(n3); bx = await box(n3);
  await drag(n3, [[bx.x + bx.w * .5, bx.y + 60], [bx.x + bx.w * .7, bx.y + 60], [bx.x + bx.w + 20, bx.y + 60]], false); await check(n3, 29, '320 px, last day', 'sales', 30, true, false); await touch(n3, 'touchEnd');
  await drag(n3, [[bx.x + bx.w * .5, bx.y + 60], [bx.x + bx.w * .3, bx.y + 60], [bx.x - 20, bx.y + 60]], false); await check(n3, 0, '320 px, first day', 'sales', 30, true, false); await touch(n3, 'touchEnd');
  await go('live', n3); ok(await n3.evaluate(() => new Set([...document.querySelectorAll('.funnel > div')].map(d => d.offsetTop)).size === 1 && document.querySelector('#scr').scrollWidth <= document.querySelector('#scr').clientWidth), '320 px: Live View fits');
  await n3.context().close();

  // 7. smooth with a 4x slower CPU: dragging on the chart, switching the Analytics chart, Live View's update
  const f = await page(); await fresh(f); await W(f, 300);
  await f.click('[data-a=metric][data-id=sessions]', { trial: true }); // the test tool loads its own page script on its first click: do that before the CPU is slowed, so the frames time the app, not the tool
  await centre(f);
  await f.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label, ms = 700) => { await f.evaluate(ms => { window.__fr = []; const t0 = performance.now(); const tick = t => { window.__fr.push(t); if (t - t0 < ms) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, ms);
    await act(); await W(f, ms + 100); const fr = await f.evaluate(() => window.__fr.slice(1)); const gaps = fr.slice(1).map((t, i) => t - fr[i]);
    return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  const res = []; bx = await box(f);
  res.push(await frames(async () => { await touch(f, 'touchStart', bx.x + 20, bx.y + 60); for (let i = 1; i <= 30; i++) { await touch(f, 'touchMove', bx.x + 20 + i * (bx.w - 40) / 30, bx.y + 60 + (i % 3)); await W(f, 16); } await touch(f, 'touchEnd'); }, 'drag across the Home chart', 900));
  res.push(await frames(() => f.click('[data-a=metric][data-id=sessions]'), 'switch the Home chart'));
  await f.goto(B + 'app.html#/analytics'); await W(f, 600);
  res.push(await frames(() => f.click('[data-a=amet][data-id=orders]'), 'switch the Analytics chart'));
  await f.goto(B + 'app.html#/live'); await W(f, 600);
  res.push(await frames(() => W(f, 5200), 'Live View updates in place', 6000));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${J(x)}`);
  console.log('frames at 4x slower CPU:', J(res));

  console.log(J({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
