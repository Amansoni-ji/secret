// Round 21: screens and tabs open with a short shining outline (skeleton) of what is coming, in the phone app and on the website.
// The real content is there underneath at once (clickable, read by screen readers); the outline goes within 0.7 s; none with reduced motion.
const { chromium } = require('playwright');
const B = 'http://127.0.0.1:8765/', fails = [], errs = [], J = JSON.stringify, W = (p, ms = 300) => p.waitForTimeout(ms);
const ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch();
  const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ...o }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); p.cdp = await ctx.newCDPSession(p); return p; };
  const fresh = async (p, h = 'home') => { await p.goto(B + 'app.html#/' + h); await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p, 400); };
  const sk = (p, sel = '.skw') => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); return { hidden: e.getAttribute('aria-hidden'), pe: cs.pointerEvents, shapes: e.querySelectorAll('i').length, top: Math.round(e.getBoundingClientRect().top), anim: !!getComputedStyle(e, '::after').animationName && getComputedStyle(e, '::after').animationName !== 'none' }; }, sel);

  // 1. phone: a new screen shows the outline over its content, under its header; the real rows are there at once and clickable
  const p = await page(); await fresh(p);
  await p.click('#nav a[href="#/orders"]'); await W(p, 40); let s = await sk(p);
  ok(s && s.hidden === 'true' && s.pe === 'none' && s.shapes > 10 && s.anim, 'Orders opens with a shining outline that ignores taps and screen readers: ' + J(s));
  ok(s && s.top >= await p.$eval('#scr .chips', c => c.getBoundingClientRect().bottom), 'the search box and tabs show at once; the outline covers only the rows');
  ok(await p.$$eval('#olist a', a => a.length) > 3, 'the real rows are already there under the outline');
  await p.click('#scr a[href^="#/order/"] >> nth=0'); ok(p.url().includes('#/order/'), 'a row can be tapped through the outline');
  await W(p, 40); s = await sk(p); ok(s && s.shapes > 5, 'an order page opens with card outlines: ' + J(s));
  await W(p, 750); ok(!(await p.locator('.skw').count()), 'the outline is gone within 0.7 s');
  await p.goBack(); await W(p, 30); ok(!(await p.locator('.skw').count()), 'going back shows the list straight away, no outline');
  // 2. phone: switching a list's tabs (Active, Draft...) shows the outline over the list only
  await p.goto(B + 'app.html#/products'); await W(p, 800);
  await p.click('#scr .chips [data-id=draft]'); await W(p, 40); s = await sk(p);
  const chipsB = await p.$eval('#scr .chips', c => c.getBoundingClientRect().bottom);
  ok(s && s.top >= chipsB - 1 && s.shapes > 5, 'Draft tab: an outline over the list, below the tabs: ' + J([s, chipsB]));
  ok(await p.$eval('#scr .chips [data-id=draft]', b => b.getAttribute('aria-pressed')) === 'true', 'the tab is chosen at once');
  await W(p, 750); ok(!(await p.locator('.skw').count()), 'tab outline gone within 0.7 s');
  // 3. dark mode colours
  const d = await page({ colorScheme: 'dark' }); await fresh(d); await d.click('#nav a[href="#/products"]'); await W(d, 40);
  const dc = await d.evaluate(() => getComputedStyle(document.querySelector('.skw .sk')).backgroundColor); ok(dc === 'rgb(46, 46, 46)', 'dark outlines are dark grey: ' + dc);
  // 4. reduced motion: no outline
  const rm = await page({ reducedMotion: 'reduce' }); await fresh(rm); await rm.click('#nav a[href="#/orders"]'); await W(rm, 20);
  ok(!(await rm.locator('.skw').count()), 'reduced motion: no outline on a new screen');
  await rm.click('#scr .chips button >> nth=1'); await W(rm, 20); ok(!(await rm.locator('.skw').count()), 'reduced motion: no outline on a tab');
  // 5. smooth at 4x slower CPU while the outline shines
  const f = await page(); await fresh(f); await f.click('#nav a[href="#/products"]', { trial: true }); // load the test tool's own script before slowing the CPU
  await f.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label, ms = 700) => { await f.evaluate(ms => { window.__fr = []; const t0 = performance.now(); const tick = t => { window.__fr.push(t); if (t - t0 < ms) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, ms);
    await act(); await W(f, ms + 100); const fr = await f.evaluate(() => window.__fr.slice(1)); const g = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...g)), slow: g.filter(x => x > 34).length, n: g.length }; };
  const res = [await frames(() => f.click('#nav a[href="#/products"]'), 'open Products'), await frames(() => f.click('#scr .chips [data-id=active]'), 'switch to Active')];
  for (const x of res) ok(x.n >= 10 && x.slow <= 2 && x.worst <= 67, 'smooth at 4x slower CPU: ' + J(x));
  console.log('frames at 4x slower CPU:', J(res));
  // 6. website: a new admin page, a table tab and a product page open with an outline; none with reduced motion
  const w = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); w.on('pageerror', e => errs.push(String(e)));
  await w.goto(B + 'index.html#admin'); await W(w, 400);
  await w.evaluate(() => location.hash = 'admin-orders'); await W(w, 60); s = await sk(w, '.wskw');
  ok(s && s.hidden === 'true' && s.pe === 'none' && s.shapes > 10, 'website: a new admin page opens with an outline: ' + J(s));
  ok(await w.$$eval('main.pg table tr', r => r.length) > 2, 'website: the table is there underneath at once');
  await W(w, 750); ok(!(await w.locator('.wskw').count()), 'website: the outline is gone within 0.7 s');
  await w.click('main .tabs .tab >> nth=1'); await W(w, 30); s = await sk(w, '.wskw'); ok(s && s.shapes > 5, 'website: a table tab shows an outline over the rows');
  await w.evaluate(() => location.hash = 'item-p1'); await W(w, 60); ok(await w.locator('.wskw.store').count() === 1, 'website: a product page opens with an outline');
  const wr = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage(); await wr.goto(B + 'index.html#admin'); await W(wr, 300);
  await wr.evaluate(() => location.hash = 'admin-orders'); await W(wr, 40); ok(!(await wr.locator('.wskw').count()), 'website, reduced motion: no outline');
  await b.close();
  console.log(J({ fails, errs }, null, 1)); process.exit(fails.length || errs.length ? 1 : 0);
})();
