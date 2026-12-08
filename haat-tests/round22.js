// Round 22, changed in round 25: tabs show a small spinner and then fade in; detail pages open as their skeleton (cards and
// headings in real words, grey bars for the rest). Round 22 first had: The screen being left fades and goes out of focus;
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
  const gone = p => p.locator('.ghst').count();

  // 1. Home -> Orders (round 25): the title shows at once; below it, the screen's own colour with a small spinning ring, then the list fades in
  const p = await page(); await fresh(p);
  const spin = q => q.evaluate(() => { const e = document.querySelector('.ghst.p.spn'); if (!e) return null; const cs = getComputedStyle(e), sv = e.querySelector('svg.spin'), r = sv && sv.getBoundingClientRect(), er = e.getBoundingClientRect();
    return { hidden: e.getAttribute('aria-hidden'), inert: e.inert, pe: cs.pointerEvents, top: Math.round(er.top), bg: cs.backgroundColor, ring: !!sv && getComputedStyle(sv).animationName, mid: r && Math.abs((r.left + r.width / 2) - (er.left + er.width / 2)) < 2, col: sv && getComputedStyle(sv).color, shapes: e.querySelectorAll('i').length }; });
  await p.click('#nav a[href="#/orders"]'); await W(p, 90); let s = await spin(p);
  ok(s && s.hidden === 'true' && s.inert && s.pe === 'none' && s.ring === 'ghspin' && s.mid && s.shapes === 0, 'Orders opens with a centred spinning ring that ignores taps and screen readers: ' + J(s));
  ok(s && s.top >= await p.$eval('#scr > .hd', h => Math.round(h.getBoundingClientRect().bottom) - 1), 'the title row shows at once, above the spinner');
  const anims = await p.evaluate(() => document.getAnimations().map(a => a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : []).flat().filter(k => 'filter' in k || 'backdropFilter' in k).length);
  ok(anims === 0, 'nothing animates a blur while a screen opens: ' + anims);
  ok(await p.$$eval('#olist a', a => a.length) > 3, 'the real rows are already there under it');
  const op = await p.evaluate(() => new Promise(r => { const e = document.querySelector('.ghst.p.spn'), v = []; const t0 = performance.now(); const f = () => { if (!e.isConnected) return r(v); v.push(+getComputedStyle(e).opacity); if (performance.now() - t0 < 900) requestAnimationFrame(f); else r(v); }; f(); }));
  ok(op.length > 3 && op[op.length - 1] < op[0] && op.some(x => x > .05 && x < .95), 'then the list fades in (the cover fades away smoothly): ' + J(op.map(x => +x.toFixed(2))));
  ok(!(await gone(p)), 'the spinner is gone within 0.6 s');
  await p.click('#scr a[href^="#/order/"] >> nth=0'); ok(p.url().includes('#/order/'), 'a row can be opened');
  // 2. an order page (round 25): the top bar at once; below it the page's skeleton: its cards, its headings in real words, grey bars for the rest
  await W(p, 120); s = await gh(p);
  const sk = await p.evaluate(() => { const g = document.querySelector('.ghst.p'); if (!g || g.classList.contains('spn')) return null; const words = [...g.querySelectorAll('.ght i')].map(i => i.textContent.trim()).filter(Boolean);
    const bars = [...g.querySelectorAll('.ght i')].filter(i => !i.textContent.trim() && /^rgba/.test(i.style.background)), h1 = document.querySelector('#scr .dh h1').firstChild.textContent.trim();
    return { words, bars: bars.length, h1, grey: bars.every(i => { const m = i.style.background.match(/[\d.]+/g).map(Number); return m[0] === m[1] && m[1] === m[2] && m[3] < .2; }) }; });
  ok(s && s.top >= await p.$eval('#scr > .tb', t => Math.round(t.getBoundingClientRect().bottom) - 1) && s.cards > 4, 'an order page opens as its skeleton, under the top bar: ' + J(s));
  ok(sk && sk.words.includes(sk.h1) && sk.words.includes('Customer') && sk.bars > 10 && sk.grey, 'the skeleton shows the order number and headings in real words, the rest as plain grey bars: ' + J(sk));
  await W(p, 900); ok(!(await gone(p)), 'everything is cleaned up within a second');
  // a touch hurries it along
  await p.goBack(); await W(p, 600); await p.click('#scr a[href^="#/order/"] >> nth=1'); await W(p, 40); await p.mouse.move(200, 400); await p.mouse.down(); await p.mouse.up();
  await W(p, 260); ok(!(await gone(p)), 'a touch while it comes in hurries the skeleton away');
  // 3. back: the list is there at once, no ghost
  await p.goBack(); await W(p, 40); const fb = await p.evaluate(() => document.querySelector('#scr').getAnimations().length);
  ok(fb > 0 && !(await p.locator('.ghst').count()), 'going back: the list fades up, no ghost: ' + fb);
  await W(p, 700);
  // 4. a list tab: a spinner below the tabs, then the new rows fade in
  await p.goto(B + 'app.html#/products'); await W(p, 900);
  await p.click('#scr .chips [data-id=draft]'); await W(p, 40); s = await spin(p);
  const chipsB = await p.$eval('#scr .chips', c => c.getBoundingClientRect().bottom);
  ok(s && s.top >= chipsB - 1 && s.ring === 'ghspin', 'Draft tab: a spinner below the tabs: ' + J([s, chipsB]));
  ok(await p.$eval('#scr .chips [data-id=draft]', b => b.getAttribute('aria-pressed')) === 'true', 'the tab is chosen at once');
  await W(p, 600); ok(!(await gone(p)), 'tab spinner gone within 0.65 s');
  // a product (round 25): its skeleton keeps the product's name and the section names in real words; photos are grey tiles
  await p.click('#plist a.pr >> nth=0'); await W(p, 120);
  const ps = await p.evaluate(() => { const g = document.querySelector('.ghst.p'); if (!g) return null; return { words: [...g.querySelectorAll('.ght i')].map(i => i.textContent.trim()).filter(Boolean), imgs: g.querySelectorAll('img').length, title: document.querySelector('#scr .ttin').value }; });
  ok(ps && ps.words.includes(ps.title) && ps.words.includes('Product status') && ps.words.includes('Media') && ps.words.includes('Pricing') && ps.imgs === 0, 'a product opens as its skeleton: name and section names in words, no pictures: ' + J(ps));
  const shine = await p.evaluate(() => { const g = document.querySelector('.ghst.p.sk'); if (!g) return null; const b = [...g.querySelectorAll('i.gsh')], a = b[0] && getComputedStyle(b[0], '::after');
    return { bars: b.length, whole: getComputedStyle(g, '::after').display, name: a && a.animationName, loop: a && a.animationIterationCount, clip: b[0] && getComputedStyle(b[0]).overflow, cards: [...g.querySelectorAll('.ghs i:not(.gsh)')].length }; });
  ok(shine && shine.bars > 5 && shine.whole === 'none' && shine.name === 'ghsweep' && shine.loop === 'infinite' && shine.clip === 'hidden' && shine.cards > 3, 'each grey bar and tile has its own looping shine; nothing sweeps over the whole page: ' + J(shine));
  const add = await p.evaluate(() => { const m = document.querySelector('#scr .media'), l = m && m.lastElementChild; return l && [l.matches('label.addp'), l.getAttribute('aria-label'), !!l.querySelector('input[type=file]')]; });
  ok(J(add) === J([true, 'Add photo', true]), 'the media row ends with the add-photo tile: ' + J(add));
  await W(p, 900);
  // 5. dark mode: the spinner sits on the dark sheet and is light; a product's skeleton bars are light
  const d = await page({ colorScheme: 'dark' }); await fresh(d); await d.click('#nav a[href="#/products"]'); await W(d, 50);
  s = await spin(d); const shb = await d.evaluate(() => getComputedStyle(document.querySelector('#scr > .sh')).backgroundColor);
  ok(s && s.bg === shb && /rgb\((2[0-5]\d)/.test(s.col), 'dark: the spinner sits on the dark sheet and is light: ' + J([s, shb]));
  await W(d, 700); await d.click('#plist a.pr >> nth=0'); await W(d, 120);
  const dc = await d.evaluate(() => { const g = document.querySelector('.ghst.p'), w = g && [...g.querySelectorAll('.ght i')].map(i => i.style.background).filter(x => /^rgba/.test(x))[0]; return w; });
  ok(/rgba\((2[0-5]\d|1[6-9]\d)/.test(dc || ''), 'dark: skeleton bars are light: ' + dc);
  // 6. reduced motion: none of it
  const rm = await page({ reducedMotion: 'reduce' }); await fresh(rm); await rm.click('#nav a[href="#/orders"]'); await W(rm, 20);
  ok(!(await gone(rm)), 'reduced motion: no ghost or fade on a new screen');
  await rm.click('#scr .chips button >> nth=1'); await W(rm, 20); ok(!(await gone(rm)), 'reduced motion: none on a tab');
  // the ghost's own styles touch nothing else: Home's setup guide button still shows and opens, with or without reduced motion
  for (const q of [p, rm]) { await q.goto(B + 'app.html#/home'); await W(q, 500); const gb = q.locator('.guide button.gh');
    const a0 = await gb.getAttribute('aria-expanded'); const box = await gb.boundingBox(); await gb.click(); await W(q, 300);
    ok(box && box.height > 30 && (await gb.getAttribute('aria-expanded')) !== a0, 'the setup guide button shows and opens: ' + J([box, a0])); }
  // 7. narrow screen with large text: a product's skeleton follows the real layout there too
  const n = await page({ viewport: { width: 320, height: 640 } }); await fresh(n, 'products'); await n.evaluate(() => document.documentElement.style.fontSize = '150%');
  await n.click('#plist a.pr >> nth=0'); await W(n, 80); s = await gh(n);
  ok(s && s.words > 5 && await n.evaluate(() => { const g = document.querySelector('.ghst.p'); return g.getBoundingClientRect().width <= 320 && [...g.querySelectorAll('i')].every(i => i.getBoundingClientRect().left >= -1); }), '320 px and large text: the skeleton fits: ' + J(s));
  // 8. at 4x slower CPU: the tap itself (one frame: the new screen is drawn and the old one lifted off) within 150 ms, then smooth frames
  const f = await page(); await fresh(f); await f.click('#nav a[href="#/products"]', { trial: true }); // load the test tool's own script before slowing the CPU
  await f.click('#nav a[href="#/orders"]'); await W(f, 900); await f.click('#nav a[href="#/home"]'); await W(f, 900); // the first transition sets up the graphics once; that is not what is measured
  await f.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label, ms = 800) => { await f.evaluate(ms => { window.__fr = []; const t0 = performance.now(); const tick = t => { window.__fr.push(t); if (t - t0 < ms) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, ms);
    await act(); await W(f, ms + 150); const fr = await f.evaluate(() => window.__fr.slice(1)); const g = fr.slice(1).map((t, i) => t - fr[i]), k = g.indexOf(Math.max(...g)), rest = g.filter((x, i) => i !== k);
    return { label, tap: Math.round(g[k]), worst: Math.round(Math.max(...rest)), slow: rest.filter(x => x > 34).length, n: g.length }; };
  const res = [await frames(() => f.click('#nav a[href="#/products"]'), 'open Products'), await frames(() => f.click('#scr .chips [data-id=active]'), 'switch to Active'),
    await frames(() => f.click('#scr a[href^="#/product/"] >> nth=0'), 'open a product'), await frames(() => f.goBack(), 'back')];
  for (const x of res) ok(x.n >= 10 && x.tap <= 150 && x.slow <= 2 && x.worst <= 67, 'at 4x slower CPU the tap is answered within 150 ms and the transition after it is smooth: ' + J(x));
  console.log('frames at 4x slower CPU:', J(res));
  // 9. website (round 26): a list page and a table's tab show a spinner below the title; one order, product or shop item shows its skeleton; none with reduced motion
  const w = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); w.on('pageerror', e => errs.push(String(e)));
  await w.goto(B + 'index.html#admin'); await W(w, 400);
  const wsp = () => w.evaluate(() => { const e = document.querySelector('.ghst.w'); return e && { spin: e.classList.contains('spn') && !!e.querySelector('svg.spin'), sk: e.classList.contains('sk'), hidden: e.getAttribute('aria-hidden'), pe: getComputedStyle(e).pointerEvents, top: Math.round(e.getBoundingClientRect().top),
    words: [...e.querySelectorAll('.ght i')].map(i => i.textContent.trim()).filter(Boolean), bars: e.querySelectorAll('i.gsh').length }; });
  await w.evaluate(() => location.hash = 'admin-orders'); await W(w, 60); s = await wsp();
  const phB = await w.$eval('main.pg > .ph', h => Math.round(h.getBoundingClientRect().bottom));
  ok(s && s.spin && s.hidden === 'true' && s.pe === 'none' && s.top >= phB - 1, 'website: a list page shows a spinner below its title: ' + J([s, phB]));
  ok(await w.$$eval('main.pg table tr', r => r.length) > 2, 'website: the table is there underneath at once');
  await W(w, 700); ok(!(await w.locator('.ghst').count()), 'website: the spinner is gone within 0.8 s');
  await w.click('main .tabs .tab >> nth=1'); await W(w, 30); s = await wsp(); ok(s && s.spin, 'website: a table tab shows a spinner over the rows: ' + J(s));
  await W(w, 700); await w.evaluate(() => location.hash = 'order-1086'); await W(w, 120); s = await wsp();
  ok(s && s.sk && s.words.includes('Customer') && s.bars > 10, 'website: an order page opens as its skeleton, headings in words, shining strips: ' + J(s && [s.words.slice(0, 8), s.bars]));
  await W(w, 1100); await w.evaluate(() => location.hash = 'item-p1'); await W(w, 120); s = await wsp(); ok(s && s.sk && s.bars > 3, 'website: a shop item opens as its skeleton: ' + J(s));
  const wr = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage(); await wr.goto(B + 'index.html#admin'); await W(wr, 300);
  await wr.evaluate(() => location.hash = 'admin-orders'); await W(wr, 40); ok(!(await wr.locator('.ghst').count()), 'website, reduced motion: none');
  // 10. a slow page keeps its skeleton until it has loaded (a picture taking 1.5 s), then fades in; a touch still ends it at once
  const sl = await page(); await sl.route('**/slow-pic.png', async r => { await new Promise(z => setTimeout(z, 1500)); r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') }); });
  await fresh(sl, 'products'); await sl.click('#plist a.pr >> nth=0'); await sl.waitForSelector('.ghst.p', { state: 'attached' }); await sl.evaluate(() => { const i = new Image(); i.src = 'slow-pic.png'; i.style.cssText = 'width:112px;height:112px;flex:none;border-radius:14px'; document.querySelector('#scr .media').prepend(i); });
  await W(sl, 1150); const still = await sl.locator('.ghst.p.sk').count(); await W(sl, 900); const after = await sl.locator('.ghst').count();
  ok(still === 1 && after === 0, 'a slow page keeps its skeleton while it loads, then it goes: ' + J([still, after]));
  await sl.goBack(); await W(sl, 500); await sl.click('#plist a.pr >> nth=1'); await sl.waitForSelector('.ghst.p', { state: 'attached' }); await sl.evaluate(() => { const i = new Image(); i.src = 'slow-pic.png?2'; i.style.cssText = 'width:112px;height:112px;flex:none;border-radius:14px'; document.querySelector('#scr .media').prepend(i); });
  await W(sl, 900); await sl.mouse.move(200, 400); await sl.mouse.down(); await sl.mouse.up(); await W(sl, 250); ok(!(await sl.locator('.ghst').count()), 'a touch ends a long wait at once');
  await b.close();
  console.log(J({ fails, errs }, null, 1)); process.exit(fails.length || errs.length ? 1 : 0);
})();
