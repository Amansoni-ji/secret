// Round 22: screens and tabs change the way the reference recording shows. The screen being left fades and goes out of focus;
// the new one shows first as a soft ghost traced from its own real layout (cards, tags, lines in place; words and pictures as
// blurred blobs), which breathes under a shine and melts into the real screen. The real screen is there underneath at once
// (tappable, read by screen readers); a touch hurries the rest; none of it with reduced motion. Same on the website.
const { chromium } = require('playwright');
const B = 'http://127.0.0.1:8765/', fails = [], errs = [], J = JSON.stringify, W = (p, ms = 300) => p.waitForTimeout(ms);
const ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch();
  const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ...o }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); p.cdp = await ctx.newCDPSession(p); return p; };
  const fresh = async (p, h = 'home') => { await p.goto(B + 'app.html#/' + h); await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p, 400); };
  const gh = (p, sel = '.ghst.p') => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e), t = e.querySelector('.ght');
    return { hidden: e.getAttribute('aria-hidden'), inert: e.inert, pe: cs.pointerEvents, shapes: e.querySelectorAll('i').length, cards: e.querySelectorAll('.ghs i').length, words: e.querySelectorAll('.ght i').length,
      top: Math.round(e.getBoundingClientRect().top), bg: cs.backgroundColor, blur: t ? getComputedStyle(t).filter : '', shine: getComputedStyle(e, '::after').animationName }; }, sel);
  const left = p => p.evaluate(() => { const e = document.querySelector('.xo'); return e && { hidden: e.getAttribute('aria-hidden'), inert: e.inert, filter: getComputedStyle(e).filter, op: +getComputedStyle(e).opacity, ids: e.querySelectorAll('[id]').length }; });
  const gone = p => p.locator('.ghst, .xo, .xr').count();

  // 1. Home -> Orders: the old screen fades and blurs; the title shows at once; below it a ghost of the real list
  const p = await page(); await fresh(p);
  await p.click('#nav a[href="#/orders"]'); await W(p, 90); let s = await gh(p), o = await left(p);
  ok(s && s.hidden === 'true' && s.inert && s.pe === 'none' && s.words > 20 && s.cards > 5 && s.shine === 'ghshine', 'Orders opens as a ghost that ignores taps and screen readers: ' + J(s));
  ok(s && s.top >= await p.$eval('#scr > .hd', h => Math.round(h.getBoundingClientRect().bottom) - 1), 'the title row shows at once, above the ghost');
  ok(o && o.hidden === 'true' && o.inert && /blur/.test(o.filter) && o.op < 1 && o.ids === 0, 'the screen being left fades and goes out of focus, lifeless: ' + J(o));
  ok(s && /blur/.test(s.blur), 'the words in the ghost are soft blurred blobs: ' + (s && s.blur));
  // the ghost is traced from the real rows: each row's status tags are in the ghost, in place and in their own colour
  const traced = await p.evaluate(() => { const g = document.querySelector('.ghst.p'), gr = g.getBoundingClientRect(), tag = [...document.querySelectorAll('#olist .bs > *, #olist .bd')].find(x => x.getBoundingClientRect().top > gr.top + 10);
    if (!tag) return 'no tag'; const r = tag.getBoundingClientRect(), bg = getComputedStyle(tag).backgroundColor;
    return [...g.querySelectorAll('.ghs i')].some(i => { const q = i.getBoundingClientRect(); return Math.abs(q.left - r.left) < 1.5 && Math.abs(q.top - r.top) < 1.5 && Math.abs(q.width - r.width) < 1.5 && i.style.background.replace(/\s/g, '') === bg.replace(/\s/g, ''); }) || J([r, bg]); });
  ok(traced === true, 'the ghost is traced from the real layout (a status tag in place, in its colour): ' + traced);
  ok(await p.$$eval('#olist a', a => a.length) > 3, 'the real rows are already there under the ghost');
  await p.click('#scr a[href^="#/order/"] >> nth=0'); ok(p.url().includes('#/order/'), 'a row can be tapped through the ghost');
  // 2. an order page: the top bar shows at once, the ghost of its cards below it, gone within a second
  await W(p, 70); s = await gh(p);
  ok(s && s.top >= await p.$eval('#scr > .tb', t => Math.round(t.getBoundingClientRect().bottom) - 1) && s.cards > 4 && s.words > 10, 'an order page opens as the ghost of its cards, under the top bar: ' + J(s));
  await W(p, 900); ok(!(await gone(p)), 'everything is cleaned up within a second');
  // a touch hurries it along
  await p.goBack(); await W(p, 600); await p.click('#scr a[href^="#/order/"] >> nth=1'); await W(p, 40); await p.mouse.move(200, 400); await p.mouse.down(); await p.mouse.up();
  await W(p, 260); ok(!(await gone(p)), 'a touch while it comes in hurries the ghost away');
  // 3. back: the screen being left fades out of focus; the list is there at once, no ghost
  await p.goBack(); await W(p, 40); o = await left(p);
  ok(o && !(await p.locator('.ghst').count()), 'going back: the order fades out of focus over the list, no ghost: ' + J(o));
  await W(p, 700);
  // 4. a list tab: the old rows fade out of focus, the new rows show as their ghost below the tabs
  await p.goto(B + 'app.html#/products'); await W(p, 900);
  await p.click('#scr .chips [data-id=draft]'); await W(p, 40); s = await gh(p);
  const xr = await p.evaluate(() => { const e = document.querySelector('.xr'); return e && { hidden: e.getAttribute('aria-hidden'), inert: e.inert, z: getComputedStyle(e).zIndex }; });
  const chipsB = await p.$eval('#scr .chips', c => c.getBoundingClientRect().bottom);
  ok(s && s.top >= chipsB - 1 && s.words > 2, 'Draft tab: the new rows show as a ghost below the tabs: ' + J([s, chipsB]));
  ok(xr && xr.hidden === 'true' && xr.inert, 'the rows being left fade away, lifeless: ' + J(xr));
  ok(await p.$eval('#scr .chips [data-id=draft]', b => b.getAttribute('aria-pressed')) === 'true', 'the tab is chosen at once');
  await W(p, 750); ok(!(await gone(p)), 'tab ghost gone within 0.8 s');
  // 5. dark mode: the ghost takes the dark screen's colours
  const d = await page({ colorScheme: 'dark' }); await fresh(d); await d.click('#nav a[href="#/products"]'); await W(d, 50);
  const dc = await d.evaluate(() => { const g = document.querySelector('.ghst.p'), w = g && [...g.querySelectorAll('.ght i')].map(i => i.style.background).filter(x => /^rgba/.test(x)).sort((a, b) => +b.slice(5).split(',')[0] - +a.slice(5).split(',')[0])[0]; return g && [getComputedStyle(g).backgroundColor, getComputedStyle(document.querySelector('#scr > .sh')).backgroundColor, w]; });
  ok(dc && dc[0] === dc[1] && /rgba\((2[0-5]\d|1[6-9]\d)/.test(dc[2]), 'dark: the ghost sits on the dark sheet and its words are light blobs: ' + J(dc));
  // 6. reduced motion: none of it
  const rm = await page({ reducedMotion: 'reduce' }); await fresh(rm); await rm.click('#nav a[href="#/orders"]'); await W(rm, 20);
  ok(!(await gone(rm)), 'reduced motion: no ghost or fade on a new screen');
  await rm.click('#scr .chips button >> nth=1'); await W(rm, 20); ok(!(await gone(rm)), 'reduced motion: none on a tab');
  // the ghost's own styles touch nothing else: Home's setup guide button still shows and opens, with or without reduced motion
  for (const q of [p, rm]) { await q.goto(B + 'app.html#/home'); await W(q, 500); const gb = q.locator('.guide button.gh');
    const a0 = await gb.getAttribute('aria-expanded'); const box = await gb.boundingBox(); await gb.click(); await W(q, 300);
    ok(box && box.height > 30 && (await gb.getAttribute('aria-expanded')) !== a0, 'the setup guide button shows and opens: ' + J([box, a0])); }
  // 7. narrow screen with large text: the ghost follows the real layout there too
  const n = await page({ viewport: { width: 320, height: 640 } }); await fresh(n); await n.evaluate(() => document.documentElement.style.fontSize = '150%');
  await n.click('#nav a[href="#/products"]'); await W(n, 50); s = await gh(n);
  ok(s && s.words > 5 && await n.evaluate(() => { const g = document.querySelector('.ghst.p'); return g.getBoundingClientRect().width <= 320 && [...g.querySelectorAll('i')].every(i => i.getBoundingClientRect().left >= -1); }), '320 px and large text: the ghost fits: ' + J(s));
  // 8. at 4x slower CPU: the tap itself (one frame: the new screen is drawn and the old one lifted off) within 150 ms, then smooth frames
  const f = await page(); await fresh(f); await f.click('#nav a[href="#/products"]', { trial: true }); // load the test tool's own script before slowing the CPU
  await f.click('#nav a[href="#/orders"]'); await W(f, 900); await f.click('#nav a[href="#/home"]'); await W(f, 900); // the page's first blur sets up the graphics once; that is not what is measured
  await f.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label, ms = 800) => { await f.evaluate(ms => { window.__fr = []; const t0 = performance.now(); const tick = t => { window.__fr.push(t); if (t - t0 < ms) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, ms);
    await act(); await W(f, ms + 150); const fr = await f.evaluate(() => window.__fr.slice(1)); const g = fr.slice(1).map((t, i) => t - fr[i]), k = g.indexOf(Math.max(...g)), rest = g.filter((x, i) => i !== k);
    return { label, tap: Math.round(g[k]), worst: Math.round(Math.max(...rest)), slow: rest.filter(x => x > 34).length, n: g.length }; };
  const res = [await frames(() => f.click('#nav a[href="#/products"]'), 'open Products'), await frames(() => f.click('#scr .chips [data-id=active]'), 'switch to Active'),
    await frames(() => f.click('#scr a[href^="#/product/"] >> nth=0'), 'open a product'), await frames(() => f.goBack(), 'back')];
  for (const x of res) ok(x.n >= 10 && x.tap <= 150 && x.slow <= 2 && x.worst <= 67, 'at 4x slower CPU the tap is answered within 150 ms and the transition after it is smooth: ' + J(x));
  console.log('frames at 4x slower CPU:', J(res));
  // 9. website: a new admin page, a table tab and a shop page open as their ghost; none with reduced motion
  const w = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); w.on('pageerror', e => errs.push(String(e)));
  await w.goto(B + 'index.html#admin'); await W(w, 400);
  await w.evaluate(() => location.hash = 'admin-orders'); await W(w, 60); s = await gh(w, '.ghst.w');
  ok(s && s.hidden === 'true' && s.pe === 'none' && s.words > 20 && s.cards > 5, 'website: a new admin page opens as its ghost: ' + J(s));
  ok(await w.$$eval('main.pg table tr', r => r.length) > 2, 'website: the table is there underneath at once');
  await W(w, 800); ok(!(await w.locator('.ghst').count()), 'website: the ghost is gone within 0.8 s');
  await w.click('main .tabs .tab >> nth=1'); await W(w, 30); s = await gh(w, '.ghst.w'); ok(s && s.words > 5, 'website: a table tab shows the ghost of the new rows: ' + J(s));
  await W(w, 700); await w.evaluate(() => location.hash = 'item-p1'); await W(w, 60); s = await gh(w, '.ghst.w'); ok(s && s.words > 5, 'website: a product page opens as its ghost: ' + J(s));
  const wr = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage(); await wr.goto(B + 'index.html#admin'); await W(wr, 300);
  await wr.evaluate(() => location.hash = 'admin-orders'); await W(wr, 40); ok(!(await wr.locator('.ghst').count()), 'website, reduced motion: no ghost');
  await b.close();
  console.log(J({ fails, errs }, null, 1)); process.exit(fails.length || errs.length ? 1 : 0);
})();
