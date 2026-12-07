// Round 13: how the phone app moves and answers the finger (timings from the user's reference recording).
// Sheets slide away when closed and close with a quick flick; long sheets drag up to full height; screens fade (header stays
// put between tabs); going back returns to the same place in a list; big detail titles shrink into the top bar; the title
// menu fades out; every tappable thing shows a pressed state (light and dark); haptics fire for the right moments; nothing
// moves under "reduce motion"; selected filter chips are readable in dark mode; digits are even width; frames stay smooth
// with a 4x slower CPU.
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const W = (p, ms = 300) => p.waitForTimeout(ms);
const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (opts = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ...opts }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); return p; };
  const p = await page();
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await W(p);
  const go = async h => { await p.goto(B + 'app.html#/' + h); await W(p); };
  const drag = async (dy, steps, pause = 0) => { const g = await p.locator('#sheet .grab').boundingBox(); const x = g.x + g.width / 2, y = g.y + 8;
    await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(x, y + dy * i / steps); if (pause) await W(p, pause); } if (pause) await W(p, 200); await p.mouse.up(); };

  // 1. closing a sheet: the sheet is cleared at once; a copy nobody can reach slides down and is gone
  await go('orders'); await p.click('[data-a=ordsort]'); await W(p);
  await p.click('#sheet [data-a=close]');
  ok(!(await p.locator('#sheet.on').count()), 'sheet state clears at once');
  const gh = await p.evaluate(() => { const g = document.querySelector('.sghost'); return g && { inert: g.inert, hidden: g.getAttribute('aria-hidden'), reach: g.querySelectorAll('[data-a],[id],[href],[role],[tabindex]').length }; });
  ok(gh && gh.inert && gh.hidden === 'true' && gh.reach === 0, 'closing copy is inert, hidden and has nothing to tap: ' + JSON.stringify(gh));
  await W(p, 70); const mid = await p.evaluate(() => { const g = document.querySelector('.sghost .pan'); return g ? new DOMMatrixReadOnly(getComputedStyle(g).transform).m42 : -1; });
  ok(mid > 5, 'closing sheet is moving down part way through, y=' + mid);
  await W(p, 400); ok(!(await p.locator('.sghost').count()), 'closing copy removed afterwards');
  // one sheet replacing another: no slide-away copy left over
  await go('product/p1'); await p.click('[data-a=pmore]'); await W(p); await p.click('#sheet [data-a=pdel]');
  ok(!(await p.locator('.sghost').count()) && (await p.locator('#sheet.on').count()) === 1, 'sheet swapped for its confirm without a leftover copy');
  await p.keyboard.press('Escape'); await W(p, 400);

  // 2. a quick short flick closes; a slow short drag springs back
  await go('orders'); await p.click('[data-a=ordfilt]'); await W(p); await drag(40, 3);
  ok(!(await p.locator('#sheet.on').count()), 'quick 40px flick closes the sheet');
  await W(p, 400); await p.click('[data-a=ordfilt]'); await W(p); await drag(48, 8, 40); await W(p, 350);
  ok((await p.locator('#sheet.on').count()) === 1, 'slow short drag keeps the sheet open');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#sheet .pan')).transform) === 'none', 'and it springs back into place');
  // upward on a short sheet: gives a little, then back; does not grow
  await p.keyboard.press('Escape'); await W(p, 400); await p.click('[data-a=ordsort]'); await W(p); await drag(-90, 5); await W(p, 350);
  ok(!(await p.locator('#sheet .pan.big').count()) && await p.evaluate(() => getComputedStyle(document.querySelector('#sheet .pan')).transform) === 'none', 'short sheet does not grow when dragged up');
  await p.keyboard.press('Escape'); await W(p, 400);

  // 3. a sheet longer than the screen drags up to full height (extra lines stand in for a long list or very large text)
  await go('orders'); await p.click('[data-a=ordmore]'); await W(p);
  await p.evaluate(() => { const b = document.querySelector('#sheet .pb2'); for (let i = 0; i < 40; i++) b.insertAdjacentHTML('beforeend', '<p style="margin:12px 0">More</p>'); });
  await W(p, 100);
  const h0 = await p.evaluate(() => document.querySelector('#sheet .pan').offsetHeight); await drag(-110, 5); await W(p, 450);
  const grown = await p.evaluate(() => { const pn = document.querySelector('#sheet .pan'); return { big: pn.classList.contains('big'), h: pn.offsetHeight, room: document.querySelector('#sheet').clientHeight - 44 }; }); grown.h0 = h0;
  ok(grown.big && Math.abs(grown.h - grown.room) <= 2 && grown.h > grown.h0, 'long sheet opens to full height when dragged up: ' + JSON.stringify(grown));
  await drag(30, 2); await W(p, 100); ok(!(await p.locator('#sheet.on').count()), 'a flick down closes it from full height');
  await W(p, 400);

  // 4. screens fade: between tabs the header stays put and only the content fades; into a detail screen everything fades
  await p.bringToFront();
  const watchXf = () => p.evaluate(() => { window.__xf = []; const o = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('xf')) window.__xf.push({ bg: getComputedStyle(n).backgroundColor, body: n.firstElementChild ? getComputedStyle(n.firstElementChild).backgroundColor : null, hidden: n.getAttribute('aria-hidden') }); }))); o.observe(document.querySelector('#phone'), { childList: true }); });
  await go('home'); await watchXf(); await p.click('#nav a[href="#/orders"]'); await W(p, 60);
  const tabCover = await p.evaluate(() => { const e = document.querySelector('.ghst.p'); return e && { hidden: e.getAttribute('aria-hidden'), top: e.getBoundingClientRect().top, hd: document.querySelector('#scr > .hd').getBoundingClientRect().bottom }; });
  ok(tabCover && tabCover.hidden === 'true' && tabCover.top >= tabCover.hd - 1, 'tab switch: the title shows at once, the rest comes in as a ghost of itself (round 22): ' + JSON.stringify(tabCover));
  await W(p, 900); ok(!(await p.locator('.xf, .xo, .ghst').count()), 'tab fade cleaned up');
  await p.evaluate(() => { document.querySelector('#scr').scrollTop = 640; }); await W(p, 100); const y0 = await p.evaluate(() => document.querySelector('#scr').scrollTop);
  const href = await p.evaluate(() => [...document.querySelectorAll('#olist a.li')].find(a => a.getBoundingClientRect().top > 220).getAttribute('href'));
  await watchXf(); await p.click(`#olist a[href="${href}"]`); await W(p, 60);
  const pushCover = await p.evaluate(() => { const e = document.querySelector('.ghst.p'); return e && Math.round(e.getBoundingClientRect().top); });
  ok(pushCover >= 40, 'opening an order: the top bar shows at once, the ghost of its cards below it (round 22): ' + pushCover);
  await W(p, 900); ok(!(await p.locator('.xf, .xo, .ghst').count()), 'detail fade cleaned up');

  // 5. big title shrinks into the top bar when scrolled under it
  const no = href.split('/').pop();
  ok((await p.locator('.tb .c .mt').textContent()) === '#' + no && (await p.getAttribute('.tb .c .mt', 'aria-hidden')) === 'true', 'small title is the order number, hidden from screen readers');
  ok(!(await p.evaluate(() => document.querySelector('.tb').classList.contains('mini'))), 'small title hidden at the top');
  await p.evaluate(() => { document.querySelector('#scr').scrollTop = 320; }); await W(p, 120);
  ok(await p.evaluate(() => ['mini', 'sc'].every(c => document.querySelector('.tb').classList.contains(c))), 'small title and divider show after scrolling');

  // 6. going back returns to the same place in the list (phone back, and the back arrow)
  await p.goBack(); await W(p);
  ok(Math.abs(await p.evaluate(() => document.querySelector('#scr').scrollTop) - y0) <= 2, 'back keeps the place in the order list');
  await p.click(`#olist a[href="${href}"]`); await W(p); await p.click('.tb a.cb[aria-label=Back]'); await W(p);
  ok(Math.abs(await p.evaluate(() => document.querySelector('#scr').scrollTop) - y0) <= 2, 'back arrow keeps the place too');
  await p.click('#nav a[href="#/products"]'); await W(p);
  ok(await p.evaluate(() => document.querySelector('#scr').scrollTop) === 0, 'a different tab starts at the top');

  // 7. title menu fades out, also with Escape and the phone's back button
  await go('orders'); await p.click('.hd .ttl'); await W(p, 250); await p.click('.hd .ttl');
  ok(await p.evaluate(() => { const d = document.querySelector('.drop'); return !!d && d.classList.contains('out'); }), 'title menu fades out');
  await W(p, 250); ok(!(await p.locator('.drop').count()), 'title menu gone after its fade');
  await p.click('.hd .ttl'); await W(p, 250); await p.keyboard.press('Escape'); await W(p, 250); ok(!(await p.locator('.drop').count()), 'Escape closes the title menu');
  await p.click('.hd .ttl'); await W(p, 250); ok(await p.evaluate(() => window.onBack()) === true, 'phone back closes the title menu first'); await W(p, 250); ok(!(await p.locator('.drop').count()), '…and it is gone');

  // 8. every tappable thing shows a pressed state (forced :active through DevTools, so nothing is tapped)
  for (const scheme of ['light', 'dark']) {
    const q = await page({ colorScheme: scheme }); const cdp = await q.context().newCDPSession(q); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const seen = new Set(), miss = [];
    const audit = async where => { await W(q, 250);
      const n = await q.evaluate(() => { const els = [...document.querySelectorAll('a[href], button:not([disabled]), label.tog, label.addp, [role=button], .li')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.top < innerHeight && !el.closest('.sghost, .xf, .xo, .xr, .ghst') && getComputedStyle(el).pointerEvents !== 'none'; }); els.forEach((el, i) => el.setAttribute('data-pi', i)); return els.length; });
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      for (let i = 0; i < n; i++) {
        const st = el => { const c = getComputedStyle(el); return [c.backgroundColor, c.color, c.transform, c.opacity, c.filter, c.boxShadow].join('|'); };
        const info = await q.evaluate(([i, f]) => { const el = document.querySelector(`[data-pi="${i}"]`); const st = new Function('el', 'return (' + f + ')(el)');
          const k = el.tagName + '.' + (typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(c => !/^(on|sel|un|dk|wh)$/.test(c)).sort().join('.') : '') + (el.dataset.a ? '@' + el.dataset.a : '');
          return { k, t: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24), s: st(el) }; }, [i, st.toString()]);
        if (seen.has(info.k)) continue; seen.add(info.k);
        const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-pi="${i}"]` }); if (!nodeId) continue;
        await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] });
        const s2 = await q.evaluate(([i, f]) => new Function('el', 'return (' + f + ')(el)')(document.querySelector(`[data-pi="${i}"]`)), [i, st.toString()]);
        await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
        if (s2 === info.s) miss.push(`${where}: ${info.k} "${info.t}"`);
      }
      await q.evaluate(() => document.querySelectorAll('[data-pi]').forEach(e => e.removeAttribute('data-pi'))); };
    const qg = async h => { await q.keyboard.press('Escape'); await q.goto(B + 'app.html#/' + h); await W(q, 250); };
    for (const h of ['home', 'orders', 'order/1081', 'products', 'product/p1', 'customers', 'customer/c1', 'menu', 'analytics', 'discounts', 'discount/WELCOME10', 'inventory', 'checkouts', 'neworder', 'sale']) { await qg(h); await audit(h); }
    await qg('discounts'); await q.click('[data-a=newdisc]'); await W(q); await audit('create discount');
    await qg('orders'); await q.click('[data-a=ordfilt]'); await W(q); await q.click('#sheet [data-a=setof] >> nth=0'); await audit('filter sheet');
    await qg('home'); await q.click('[data-a=alerts]'); await audit('alerts');
    await qg('home'); await q.click('#nav [data-a=search]'); await W(q); await q.fill('#sheet [data-in=sq]', 'a'); await audit('search');
    await qg('orders'); await q.click('.hd .ttl'); await audit('title menu');
    ok(!miss.length, `${scheme}: everything tappable shows a pressed state; missing: ${miss.join('; ')}`);
    if (scheme === 'dark') { // the chosen filter chip must be readable (it was dark text on dark before)
      await qg('orders'); await q.click('[data-a=ordfilt]'); await W(q); if (!(await q.locator('#sheet .fopts button.on').count())) { await q.click('#sheet [data-a=setof] >> nth=0'); await W(q); }
      const c = await q.evaluate(() => { const e = document.querySelector('#sheet .fopts button.on'), s = getComputedStyle(e); return [s.color, s.backgroundColor]; });
      ok(ratio(c[0], c[1]) >= 4.5, 'dark: chosen filter chip readable, contrast ' + ratio(c[0], c[1]).toFixed(2));
    }
  }

  // 9. haptics: the right kind for the moment (Android's bridge stubbed to record them)
  const hp = await page(); await hp.addInitScript(() => { window.__hk = []; window.Android = { haptic: k => window.__hk.push(k) }; });
  const hk = async () => { const k = await hp.evaluate(() => window.__hk.slice()); await hp.evaluate(() => { window.__hk.length = 0; }); return k; };
  await hp.goto(B + 'app.html#/customer/c1'); await W(hp); await hk();
  const was = await hp.isChecked('[data-csub]'); await hp.click('label.tog:has([data-csub])'); await W(hp, 200);
  ok((await hk())[0] === (was ? 'off' : 'on'), 'switch gives an on/off haptic first');
  await hp.goto(B + 'app.html#/product/p2'); await W(hp); await hk(); await hp.click('[data-a=pmore]'); await W(hp); await hp.click('#sheet [data-a=pdel]'); await W(hp); await hp.click('#sheet [data-a=cfok]'); await W(hp, 200);
  ok((await hk())[0] === 'heavy', 'deleting gives a firm haptic');
  await hp.goto(B + 'app.html#/customer/c1'); await W(hp); await hk(); await hp.click('[data-a=ctags]'); await W(hp); await hp.fill('#sheet [name=tags]', 'vip'); await hp.click('#sheet button[form=sf]'); await W(hp, 200);
  ok((await hk()).includes('confirm'), 'saving gives a confirm haptic');
  // an error: restoring a file that is not a backup
  await hp.goto(B + 'app.html#/menu'); await W(hp); await hp.click('[data-a=backup]'); await W(hp);
  const inp = await hp.$('#sheet input[data-restore]'); if (inp) { await hk(); await inp.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('not a backup') }); await W(hp, 300); ok((await hk()).includes('reject'), 'an error gives a reject haptic'); }
  else ok(false, 'restore input found for the error haptic check');

  // 10. reduce motion: nothing slides or fades, things just appear and go
  const rm = await page({ reducedMotion: 'reduce' }); await rm.goto(B + 'app.html#/home'); await W(rm);
  await rm.click('#nav a[href="#/orders"]'); ok(!(await rm.locator('.xf, .xo, .ghst').count()), 'reduce motion: no screen fade');
  await rm.click('[data-a=ordsort]'); await W(rm); await rm.click('#sheet [data-a=close]'); ok(!(await rm.locator('.sghost').count()), 'reduce motion: sheet closes without sliding');
  await rm.click('.hd .ttl'); await W(rm, 150); await rm.click('.hd .ttl'); ok(!(await rm.locator('.drop').count()), 'reduce motion: title menu closes at once');

  // 11. even-width digits where amounts line up
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#phone')).fontVariantNumeric) === 'tabular-nums', 'app digits are even width');
  const w = await page({ viewport: { width: 1280, height: 860 } }); await w.goto(B + 'index.html#admin-orders'); await W(w);
  ok(await w.evaluate(() => getComputedStyle(document.querySelector('table td')).fontVariantNumeric) === 'tabular-nums', 'website table digits are even width');

  // 12. an old phone browser without these animation features: closing and moving still work, nothing is left behind
  const old = await page(); await old.addInitScript(() => { delete window.DOMMatrixReadOnly; Element.prototype.animate = function () { throw new Error('no animations here'); }; });
  await old.goto(B + 'app.html#/orders'); await W(old); await old.click('[data-a=ordsort]'); await W(old); await old.click('#sheet button[data-a=close]');
  ok(!(await old.locator('#sheet.on').count()) && !(await old.locator('.sghost').count()), 'old browser: sheet still closes, no copy left');
  await old.click('#nav a[href="#/products"]'); await W(old); ok(old.url().endsWith('#/products') && !(await old.locator('.xf').count()) && (await old.locator('#plist').count()) === 1, 'old browser: screens still change, no cover left');

  // 13. smooth with a 4x slower CPU: frames during the sheet and screen animations
  const f = await page(); const cdp = await f.context().newCDPSession(f); await f.goto(B + 'app.html#/home'); await W(f, 500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  // frames are counted from just after the new screen or sheet is put in place (building it is the screen's own cost, not the animation's)
  const frames = async (act, label) => { await f.evaluate(() => { window.__fr = []; window.__mut = 0; const t0 = performance.now();
      const o = new MutationObserver(() => { window.__mut = performance.now(); }); ['#scr', '#sheet'].forEach(q => o.observe(document.querySelector(q), { childList: true })); window.__mo = o;
      const tick = t => { window.__fr.push(t); if (t - t0 < 700) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await act(); await W(f, 800);
    const fr = await f.evaluate(() => { window.__mo.disconnect(); const m = window.__mut; const after = window.__fr.filter(t => t > m); return after.slice(1); }); // skip the frame that shows the new content
    const gaps = fr.slice(1).map((t, i) => t - fr[i]); return { label, worst: Math.round(Math.max(...gaps)), slow: gaps.filter(g => g > 34).length, n: gaps.length }; };
  const res = [];
  res.push(await frames(() => f.click('[data-a=alerts]'), 'open sheet'));
  res.push(await frames(() => f.click('#sheet button[data-a=close]'), 'close sheet'));
  res.push(await frames(() => f.click('#nav a[href="#/orders"]'), 'tab fade'));
  res.push(await frames(() => f.click('#olist a.li >> nth=0'), 'detail fade'));
  for (const r of res) ok(r.n >= 10 && r.worst < 50 && r.slow <= 2, `smooth at 4x slower CPU: ${JSON.stringify(r)}`);
  console.log('frames at 4x slower CPU:', JSON.stringify(res));

  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
