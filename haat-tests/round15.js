// Round 15: Home on the phone. A greeting for the time of day with today's sales; a setup guide that shares its steps
// with the web admin, ticks steps off as they are done (on the phone or the web), opens and closes with a slide, shows the
// next step while closed, and can be hidden and brought back; Edit Home chooses which numbers show, line or bars, and
// whether the period before is drawn; one tip at a time that can be dismissed, put off for three days, or marked helpful.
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
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p);
  const go = async h => { await p.goto(B + 'app.html#/' + h); await W(p); };
  const toast = async () => { await W(p, 120); return (await p.textContent('#mtoast')) || ''; };
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const LS = k => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
  const fresh = async () => { await p.evaluate(() => localStorage.clear()); await p.goto(B + 'app.html#/home'); await p.reload(); await W(p); };

  // 1. a greeting for the time of day, and today's sales in plain words
  for (const [hh, want] of [[8, 'Good morning'], [14, 'Good afternoon'], [20, 'Good evening'], [2, 'Working late?']]) {
    const g = await page(); await g.clock.setFixedTime(new Date(`2026-12-06T${String(hh).padStart(2, '0')}:30:00+05:30`));
    await g.goto(B + 'app.html#/home'); await W(g);
    ok((await g.textContent('.hello h1')) === want, `greeting at ${hh}:30 is "${want}": ` + await g.textContent('.hello h1'));
    await g.context().close();
  }
  const today = await p.evaluate(() => { const t = HAAT.stats(1), n = t.os.filter(o => o.payment !== 'refunded').length; return n ? `${HAAT.money(t.total)} in sales today from ${n} order${n === 1 ? '' : 's'}.` : 'No sales yet today.'; });
  ok((await p.textContent('.hello p')) === today, 'today line: ' + await p.textContent('.hello p') + ' / ' + today);
  ok(await p.locator('h1:visible').count() === 1, 'Home has one main heading on a phone');

  // 2. the setup guide: shared steps, closed by default with the next step showing
  const g0 = await p.evaluate(() => { const bar = document.querySelector('.gbar'); return { n: document.querySelectorAll('.gs').length, now: bar && bar.getAttribute('aria-valuenow'), max: bar && bar.getAttribute('aria-valuemax'),
    open: document.querySelector('.gh').getAttribute('aria-expanded'), next: document.querySelector('#gd-n.on .gnext')?.textContent.trim(), small: document.querySelector('.gh small').textContent }; });
  ok(g0.n === 7 && g0.now === '0' && g0.max === '7' && g0.small === '0 of 7 done', 'guide has 7 steps, none done: ' + JSON.stringify(g0));
  ok(g0.open === 'false' && /Next step\s*Add a product/.test(g0.next || ''), 'guide starts closed, showing the next step: ' + JSON.stringify(g0));
  // Tab goes from the guide's header to the next step, skipping the closed list
  await p.focus('.gh'); await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.classList.contains('gnext')), 'Tab skips the closed list: ' + await p.evaluate(() => document.activeElement.outerHTML.slice(0, 80)));
  // the next step does the step: Add a product opens a new product
  await p.click('.gnext'); await W(p); ok(await p.evaluate(() => location.hash) === '#/product/new', 'next step opens a new product: ' + await p.evaluate(() => location.hash));
  await p.fill('[data-pf=title]', 'Guide test jar'); await p.fill('[data-pf=price]', '250'); await W(p, 100); await p.click('[data-a=psave]'); await W(p, 400);
  ok((await S()).flags.product === true, 'a product saved on the phone ticks off the first step');
  await go('home');
  ok((await p.textContent('.gh small')) === '1 of 7 done' && /Make your online store yours/.test(await p.textContent('#gd-n')), 'guide shows 1 of 7 and moves on to the next step: ' + await p.textContent('.gh small'));
  ok(await p.getAttribute('#gd-n .gnext', 'target') === '_blank' && /index\.html#admin-online$/.test(await p.getAttribute('#gd-n .gnext', 'href')), 'a web-admin step opens the web admin');
  // open the guide: it slides, remembers, and one step opens at a time
  await p.click('.gh'); await W(p, 60);
  const mid = await p.evaluate(() => getComputedStyle(document.querySelector('#gd-b')).gridTemplateRows);
  await W(p, 300);
  ok(await p.getAttribute('.gh', 'aria-expanded') === 'true' && await p.evaluate(() => document.querySelector('#gd-b').classList.contains('on') && !document.querySelector('#gd-n').classList.contains('on')), 'guide opens and the next-step row closes');
  ok(/px/.test(mid), 'the guide slides open: ' + mid);
  ok(await LS('haat-app-guide') === true, 'open guide is remembered');
  ok(await p.getAttribute('[aria-controls=gs-theme]', 'aria-expanded') === 'true', 'the first step left to do is open');
  await p.click('[aria-controls=gs-payments]'); await W(p, 300);
  ok(await p.getAttribute('[aria-controls=gs-payments]', 'aria-expanded') === 'true' && await p.getAttribute('[aria-controls=gs-theme]', 'aria-expanded') === 'false', 'opening a step closes the other');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#gs-theme>div')).visibility) === 'hidden', 'a closed step cannot be reached with Tab');
  await p.reload(); await W(p); ok(await p.getAttribute('.gh', 'aria-expanded') === 'true', 'guide is still open after a reload');
  // steps done on the web, and a backup, tick themselves off
  await p.evaluate(() => { const S = HAAT.S; S.flags.payments = true; S.flags.shipping = true; HAAT.save(); HAAT.markBackup(); }); await p.reload(); await W(p);
  ok((await p.textContent('.gh small')) === '4 of 7 done' && await p.locator('.gs.ok').count() === 4 && await p.getAttribute('.gbar', 'aria-valuenow') === '4', 'steps done on the web and a backup count: ' + await p.textContent('.gh small'));
  ok(await p.evaluate(() => [...document.querySelectorAll('.gs.ok .sro')].map(x => x.textContent).join('|')) === ', done|, done|, done|, done', 'screen readers hear which steps are done');
  // the web admin shows the same guide, with the same count
  const web = await p.context().newPage(); web.on('pageerror', e => errs.push('web: ' + e.message));
  await web.goto(B + 'index.html#admin'); await W(web, 600);
  const wg = await web.locator('.guide').innerText().catch(() => '');
  ok(/4 of 7 done/.test(wg) && /Back up your store/.test(wg), 'web admin guide has the same 7 steps and count: ' + wg.slice(0, 120).replace(/\s+/g, ' '));
  // Android's save dialog finishing a backup on Home ticks it at once
  await p.evaluate(() => localStorage.removeItem('haat-last-backup')); await p.reload(); await W(p);
  ok((await p.textContent('.gh small')) === '3 of 7 done', 'without a backup: 3 of 7');
  await p.evaluate(() => window.onSaved(true)); await W(p);
  ok((await p.textContent('.gh small')) === '4 of 7 done', 'a backup saved through Android ticks the step straight away: ' + await p.textContent('.gh small'));
  // all done
  await p.evaluate(() => { Object.assign(HAAT.S.flags, { product: true, theme: true, payments: true, shipping: true, domain: true, order: true }); HAAT.save(); }); await p.reload(); await W(p);
  ok((await p.textContent('#gd-h')) === 'Your store is set up' && (await p.textContent('.gh small')) === '7 of 7 done' && !(await p.locator('#gd-n').count()), 'all done: the guide says so and has no next step');
  // hide it, undo, hide it again, and bring it back from Settings
  await p.click('[data-a=ghide]'); const th = await toast();
  ok(!(await p.locator('.guide').count()) && /Setup guide hidden/.test(th) && await p.locator('#mtoast .undo').count() === 1, 'Hide removes the guide, with Undo: ' + th);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.matches('.hrow .pill')), 'focus moves on to the next thing on Home after hiding');
  await p.click('#mtoast .undo'); await W(p); ok(await p.locator('.guide').count() === 1, 'Undo brings the guide back');
  await p.click('[data-a=ghide]'); await W(p); ok((await S()).flags.guideHidden === true, 'hidden for good');
  await web.reload(); await W(web, 600); ok(!(await web.locator('.guide').count()), 'hiding on the phone hides it in the web admin too');
  await go('menu'); await p.click('[data-a=msettings]'); await W(p);
  ok(await p.locator('#sheet [data-a=gshow]').count() === 1, 'Settings offers to show the setup guide again');
  await p.click('#sheet [data-a=gshow]'); await W(p, 500);
  ok(await p.evaluate(() => location.hash) === '#/home' && await p.locator('.guide').count() === 1 && /back on Home/.test(await toast()), 'Show the setup guide puts it back on Home');
  await go('menu'); await p.click('[data-a=msettings]'); await W(p); ok(!(await p.locator('#sheet [data-a=gshow]').count()), 'no Show row while the guide is showing');
  await p.keyboard.press('Escape'); await W(p);

  // 3. Edit Home: which numbers, line or bars, the period before
  await fresh();
  const mets = () => p.evaluate(() => [...document.querySelectorAll('.mets .met span')].map(x => x.textContent));
  ok(JSON.stringify(await mets()) === JSON.stringify(['Total sales', 'Orders', 'Sessions', 'Conversion rate']), 'four numbers by default: ' + await mets());
  ok(await p.getAttribute('.met.on', 'aria-pressed') === 'true' && await p.locator('.met[aria-pressed=false]').count() === 3, 'the number the chart shows is marked as pressed');
  await p.click('[data-a=dash]'); await W(p);
  ok(await p.locator('#sheet [data-dm]').count() === 7 && await p.locator('#sheet [role=radiogroup] [role=radio]').count() === 2, 'Edit Home lists 6 numbers, 2 chart kinds and the compare switch');
  await p.click('#sheet label.dm:has([data-dm=items])'); await p.click('#sheet label.dm:has([data-dm=aov])'); await W(p, 200);
  ok((await mets()).length === 6 && (await mets()).includes('Items sold') && (await mets()).includes('Average order value'), 'turned-on numbers show at once behind the sheet: ' + await mets());
  for (const k of ['sales', 'orders', 'sessions', 'conv', 'aov']) await p.click(`#sheet label.dm:has([data-dm=${k}])`);
  await W(p, 150); const last = await toast();
  ok(JSON.stringify(await mets()) === JSON.stringify(['Items sold']), 'numbers can be turned off: ' + await mets());
  await p.click('#sheet label.dm:has([data-dm=items])'); const keep = await toast();
  ok(await p.isChecked('#sheet [data-dm=items]') && /at least one/.test(keep) && (await mets()).length === 1, 'the last number cannot be turned off: ' + keep);
  await p.click('#sheet label.dm:has([data-dm=sales])'); await p.click('#sheet label.dm:has([data-dm=orders])'); await W(p, 100);
  await p.click('#sheet [data-a=dchart][data-id=bar]'); await W(p, 200);
  ok(await p.getAttribute('#sheet [data-a=dchart][data-id=bar]', 'aria-checked') === 'true' && await p.getAttribute('#sheet [data-a=dchart][data-id=line]', 'aria-checked') === 'false', 'chart kind is a radio choice');
  ok(await p.locator('#scr .chart.bar rect').count() > 0 && await p.locator('#scr .chart.bar polyline[stroke-dasharray]').count() === 1, 'bars show, with the period before as a dotted line');
  await p.click('#sheet label.dm:has([data-dm=prev])'); await W(p, 150);
  ok(!(await p.locator('#scr .chart polyline[stroke-dasharray]').count()) && await p.locator('#scr .chart .lg span').count() === 1, 'compare off: no dotted line and one legend entry');
  await p.keyboard.press('Escape'); await W(p, 400);
  ok(JSON.stringify(await LS('haat-app-dash')) === JSON.stringify({ m: ['sales', 'orders', 'items'], chart: 'bar', prev: false }), 'choices are kept: ' + JSON.stringify(await LS('haat-app-dash')));
  await p.reload(); await W(p);
  ok(JSON.stringify(await mets()) === JSON.stringify(['Total sales', 'Orders', 'Items sold']) && await p.locator('.chart.bar').count() === 1, 'choices last after a reload');
  // the chosen number's values are right, and stays in view at the end of the strip
  await p.click('[data-a=metric][data-id=items]'); await W(p);
  const iv = await p.evaluate(() => { const s = HAAT.stats(30), S = HAAT.S, t0 = s.byDay[0].ds, per = s.byDay.map(() => 0);
    s.os.forEach(o => { const i = Math.floor((o.date - t0) / HAAT.DAY); if (per[i] !== undefined) per[i] += HAAT.itemsCount(o); });
    const m = document.querySelector('.mets'), on = m.querySelector('.met.on');
    return { shown: on.querySelector('b').textContent, want: Math.round(s.items).toLocaleString('en-IN'), top: document.querySelector('.chart .yl').textContent, max: Math.max(1, ...per).toLocaleString('en-IN'), bars: document.querySelectorAll('.chart rect').length, days: per.filter(v => v > 0).length,
      inView: on.offsetLeft + on.offsetWidth <= m.scrollLeft + m.clientWidth + 1 }; });
  ok(iv.shown === iv.want && iv.top === iv.max && iv.bars === iv.days, 'items sold: total, chart top and one bar per day with sales: ' + JSON.stringify(iv));
  ok(iv.inView, 'the chosen number is scrolled into view');
  const av = await p.evaluate(() => HAAT.money(HAAT.stats(30).aov));
  await p.click('[data-a=dash]'); await W(p); await p.click('#sheet label.dm:has([data-dm=aov])'); await p.keyboard.press('Escape'); await W(p, 400);
  ok((await p.textContent('[data-a=metric][data-id=aov] b')) === av, 'average order value is right: ' + av);
  // Today: the pill says Today and the legend says Today and Yesterday
  await p.click('[data-a=range]'); await W(p); await p.click('#sheet [data-a=setrange][data-id="1"]'); await W(p, 400);
  ok(/^Today/.test(await p.textContent('.hrow .pill')) && (await p.textContent('#scr .chart .lg')).includes('Today') && await p.locator('#scr .chart .xl span').count() === 1, 'Today range: ' + await p.textContent('#scr .chart .lg'));
  await p.click('[data-a=dash]'); await W(p); await p.click('#sheet label.dm:has([data-dm=prev])'); await p.keyboard.press('Escape'); await W(p, 400);
  ok((await p.textContent('#scr .chart .lg')).includes('Yesterday'), 'Today compares with Yesterday');

  // 4. tips: one at a time, dismiss, remind later, helpful or not
  await fresh();
  const tip = () => p.evaluate(() => document.querySelector('#tip-h')?.textContent || '');
  ok(await tip() === 'Selling at a stall or a shop?' && await p.locator('.tip').count() === 1, 'first tip fits a store with no counter sales: ' + await tip());
  ok(await p.getAttribute('.tip .ta a', 'href') === '#/sale', 'the tip leads to Quick sale');
  await p.click('[data-a=tipsnooze]'); const tz = await toast(); await W(p, 300);
  const sn = await LS('haat-app-tips');
  ok(/3 days/.test(tz) && Math.abs(sn.sn.qsale - Date.now() - 3 * 86400000) < 60000 && await tip() === 'Customers reply faster on WhatsApp', 'Remind me later puts it off for 3 days and shows the next tip: ' + await tip());
  ok(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('tip')), 'focus moves to the next tip');
  await p.evaluate(() => { const t = JSON.parse(localStorage.getItem('haat-app-tips')); t.sn.qsale = Date.now() - 1000; localStorage.setItem('haat-app-tips', JSON.stringify(t)); }); await p.reload(); await W(p);
  ok(await tip() === 'Selling at a stall or a shop?', 'after 3 days the tip comes back');
  await p.click('[data-a=tipoff]'); await W(p, 300); ok(/Tip dismissed/.test(await p.textContent('#mtoast')) && (await LS('haat-app-tips')).off.qsale === 'off', 'dismissed for good');
  await p.click('[data-a=tipvote][data-id="wa|y"]'); const ty = await toast(); await W(p, 300);
  ok(/Glad it helped/.test(ty) && (await LS('haat-app-tips')).off.wa === 'helpful' && await tip() === 'Have a barcode scanner?', 'Yes marks it helpful and moves on: ' + ty);
  await p.click('[data-a=tipvote][data-id="scan|n"]'); const tn = await toast(); await W(p, 300);
  ok(/won’t see this tip again/.test(tn) && (await LS('haat-app-tips')).off.scan === 'unhelpful' && await tip() === 'Give customers a reason to come back', 'No marks it unhelpful and moves on: ' + tn);
  ok(await p.getAttribute('[aria-describedby=tv-q] >> nth=0', 'aria-describedby') === 'tv-q' && await p.textContent('#tv-q') === 'Was this helpful?', 'Yes and No say what they answer');
  await p.click('.tip .ta [data-a=newdisc]'); await W(p); ok(/Create discount/.test(await p.textContent('#sheet')), 'a tip can open a sheet (Create a code)'); await p.keyboard.press('Escape'); await W(p, 400);
  await p.click('[data-a=tipoff]'); await W(p, 300); ok(await tip() === 'Easier on the eyes at night', 'last tip: appearance');
  await p.click('.tip .ta [data-a=theme]'); await W(p); ok(await p.locator('#sheet [role=radio]').count() === 3, 'the appearance tip opens Appearance'); await p.keyboard.press('Escape'); await W(p, 400);
  await p.click('[data-a=tipoff]'); await W(p, 300);
  ok(!(await p.locator('.tip').count()) && await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('done')), 'no tips left: focus lands on the end of the page');
  // a tip that no longer fits goes away by itself: after a counter sale, the Quick sale tip is not shown
  await p.evaluate(() => { localStorage.removeItem('haat-app-tips'); const S = HAAT.S; S.orders.push({ ...S.orders[0], no: 99999, channel: 'Point of Sale', date: Date.now() }); HAAT.save(); }); await p.reload(); await W(p);
  ok(await tip() === 'Customers reply faster on WhatsApp', 'Quick sale tip is gone once there is a counter sale: ' + await tip());

  // 5. dark theme: the tip and guide are readable; reduced motion: nothing slides or fades
  const d = await page({ colorScheme: 'dark' }); await d.goto(B + 'app.html#/home'); await d.evaluate(() => localStorage.clear()); await d.reload(); await W(d);
  const dk = await d.evaluate(() => { const c = e => getComputedStyle(e).color, bg = e => { while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(e).backgroundColor)) e = e.parentElement; return e ? getComputedStyle(e).backgroundColor : 'rgb(0,0,0)'; };
    const q = s => document.querySelector(s); return { tip: [c(q('.tip p')), bg(q('.tip p'))], tk: [c(q('.tip .tk span')), bg(q('.tip .tk'))], tv: [c(q('.tip .tv span')), bg(q('.tip .tv'))], gh: [c(q('.gh small')), bg(q('.gh'))], next: [c(q('.gnext small')), bg(q('.gnext'))] }; });
  for (const [k, v] of Object.entries(dk)) ok(ratio(...v) >= 4.5, `dark ${k} readable: ${JSON.stringify(v)} ${ratio(...v).toFixed(2)}`);
  await d.close();
  const r = await page({ reducedMotion: 'reduce' }); await r.goto(B + 'app.html#/home'); await r.evaluate(() => localStorage.clear()); await r.reload(); await W(r);
  ok(/^0s/.test(await r.evaluate(() => getComputedStyle(document.querySelector('#gd-b')).transitionDuration)), 'reduced motion: the guide snaps open');
  await r.click('[data-a=tipoff]'); await W(r, 50); ok(await r.textContent('#tip-h') === 'Customers reply faster on WhatsApp', 'reduced motion: the next tip shows at once');
  await r.close();

  // 6. smooth with a 4x slower CPU
  const f = await page(); const cdp = await f.context().newCDPSession(f); await f.goto(B + 'app.html#/home'); await f.evaluate(() => localStorage.clear()); await f.reload(); await W(f, 500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = async (act, label) => { await f.evaluate(() => { window.__fr = []; window.__mut = 0; const t0 = performance.now();
      const o = new MutationObserver(() => { window.__mut = performance.now(); }); ['#scr', '#sheet'].forEach(q => o.observe(document.querySelector(q), { childList: true })); window.__mo = o;
      const tick = t => { window.__fr.push(t); if (t - t0 < 700) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await act(); await W(f, 800);
    const fr = await f.evaluate(() => { window.__mo.disconnect(); const m = window.__mut || 0; return window.__fr.filter(t => t > m).slice(1); });
    const gaps = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  await f.click('.hello h1'); await W(f, 400); // the app's very first tap pays a one-off start-up cost, whatever it touches
  const res = [];
  res.push(await frames(() => f.click('.gh'), 'guide slides open'));
  res.push(await frames(() => f.click('[aria-controls=gs-theme]'), 'step slides open'));
  res.push(await frames(() => f.click('.gh'), 'guide slides closed'));
  res.push(await frames(() => f.click('[data-a=tipoff]'), 'tip fades away'));
  for (const x of res) ok(x.n >= 10 && x.worst < 50 && x.slow <= 2, `smooth at 4x slower CPU: ${JSON.stringify(x)}`);
  console.log('frames at 4x slower CPU:', JSON.stringify(res));

  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
