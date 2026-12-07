// Round 24: touch feedback like the reference app. Besides the existing ones (saved, error, a switch on or off, a sheet snapping,
// something deleted), the app now gives a light tick when a tab or option is chosen, a light tap on Create and quantity steps,
// and a fine tick for each day passed while dragging along a chart. Plain taps that only open a screen stay silent.
// The Android app is stood in for by recording what it would be asked to play.
const { chromium } = require('playwright');
const B = 'http://127.0.0.1:8765/', fails = [], errs = [], J = JSON.stringify, W = (p, ms = 300) => p.waitForTimeout(ms);
const ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__hz = []; window.Android = { haptic: k => window.__hz.push(k) }; });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p, 500);
  const felt = async act => { await p.evaluate(() => { window.__hz = []; }); await act(); await W(p, 250); return p.evaluate(() => window.__hz.slice()); };

  let h = await felt(() => p.click('#nav a[href="#/orders"]'));
  ok(J(h) === J(['select']), 'a bottom tab gives a light tick: ' + J(h));
  h = await felt(() => p.click('#nav a[href="#/orders"]'));
  ok(J(h) === J(['select']), 'tapping the tab you are on (back to the top) ticks too: ' + J(h));
  h = await felt(() => p.click('#scr .chips [data-id=unfulfilled]'));
  ok(J(h) === J(['select']), 'a list tab gives a light tick: ' + J(h));
  await p.click('[data-a=ordsort]'); await W(p, 400);
  h = await felt(() => p.click('#sheet [data-a=setsort] >> nth=1'));
  ok(h.includes('select'), 'choosing a sort order ticks: ' + J(h));
  await p.click('#sheet [data-a=close]'); await W(p, 400);
  h = await felt(() => p.click('#olist a.li >> nth=0'));
  ok(h.length === 0, 'opening an order (a plain tap) is silent: ' + J(h));
  await p.goBack(); await W(p, 500);
  h = await felt(() => p.click('#nav [data-a=create]'));
  ok(h[0] === 'tap', 'Create gives a light tap: ' + J(h));
  await p.click('#sheet [data-a=close]'); await W(p, 400);

  // a product's stock steps
  await p.goto(B + 'app.html#/products'); await W(p, 500); await p.click('#plist a.pr >> nth=1'); await W(p, 600);
  const st = p.locator('#scr [data-a=stp]:not([disabled])').last();
  if (await st.count()) { await st.scrollIntoViewIfNeeded(); h = await felt(() => st.click()); ok(h.includes('tap'), 'a quantity step gives a light tap: ' + J(h)); }
  else fails.push('no stock stepper found on the product page');

  // dragging along the Home chart: one fine tick per day passed, none for the first touch
  await p.goto(B + 'app.html#/home'); await W(p, 600);
  await p.evaluate(() => { const s = document.querySelector('#scr'), r = document.querySelector('#scr .chart .plot').getBoundingClientRect(); s.scrollTop += r.top - 300; }); await W(p, 200);
  const r = await p.evaluate(() => { const r = document.querySelector('#scr .chart .plot').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await p.evaluate(() => { window.__hz = []; });
  await p.mouse.move(r.x + r.w * .2, r.y + r.h / 2); await p.mouse.down(); await W(p, 60);
  for (let i = 1; i <= 10; i++) { await p.mouse.move(r.x + r.w * (.2 + i * .04), r.y + r.h / 2); await W(p, 45); }
  await p.mouse.up(); await W(p, 150);
  h = await p.evaluate(() => window.__hz.slice());
  ok(h.length >= 4 && h.every(k => k === 'scrub'), 'dragging along the chart ticks lightly as it passes the days: ' + J(h));

  // the Android side knows every kind the page asks for
  const java = require('fs').readFileSync(__dirname + '/../haat-android/app/src/store/haat/app/MainActivity.java', 'utf8');
  for (const k of ['confirm', 'reject', 'on', 'off', 'tick', 'heavy', 'select', 'tap', 'scrub']) ok(java.includes(`case "${k}":`), 'the Android app plays ' + k);
  await b.close();
  console.log(J({ fails, errs }, null, 1)); process.exit(fails.length || errs.length ? 1 : 0);
})();
