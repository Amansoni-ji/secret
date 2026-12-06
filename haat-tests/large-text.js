// Usage: node large-text.js [routes] [width] [scale]  e.g. node large-text.js "" 360 1.3
// Emulate Android "large text" (WebView textZoom 130%) by scaling every font-size, then look for screens that spill sideways
const { chromium } = require('playwright');
const W = +(process.argv[3] || 360), Z = +(process.argv[4] || 1.3);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: 740 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const out = {};
  await p.addInitScript(Z => { const scale = () => { for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } const walk = rs => { for (const r of rs) { if (r.cssRules) walk(r.cssRules); if (r.style && r.style.fontSize && !r.__z) { const m = r.style.fontSize.match(/^([\d.]+)px$/); if (m) { r.style.fontSize = (m[1] * Z) + 'px'; r.__z = 1; } } if (r.style && r.style.font && !r.__z2 && /\d+px/.test(r.style.font)) { r.style.font = r.style.font.replace(/([\d.]+)px/, (a, n) => n * Z + 'px'); r.__z2 = 1; } } }; walk(rs); } document.documentElement.style.fontSize = 16 * Z + 'px';
      document.querySelectorAll('[style*="font-size"]').forEach(el => { if (el.__z) return; const m = el.style.fontSize.match(/^([\d.]+)px$/); if (m) { el.style.fontSize = m[1] * Z + 'px'; el.__z = 1; } }); };
    window.__scale = scale; addEventListener('load', () => { scale(); new MutationObserver(scale).observe(document.body, { childList: true, subtree: true }); }); }, Z);
  for (const r of (process.argv[2] || 'home,orders,order/1086,order/1050,fulfil/1086,refund/1050,neworder,drafts,draft/D1,checkouts,products,product/p2,product/new,inventory,menu,sale,customers,customer/c1,analytics,live,discounts').split(',')) {
    await p.goto('about:blank'); await p.goto('http://localhost:8765/app.html#/' + r); await p.waitForTimeout(350);
    const o = await p.evaluate(() => { const W = document.querySelector('#scr').clientWidth, bad = []; document.querySelectorAll('#scr *, #nav *').forEach(el => { const rc = el.getBoundingClientRect(); if (rc.width && (rc.right > W + 1) && !el.closest('.chips,.mets,.media,.fchips,.tiles')) bad.push(el.tagName.toLowerCase() + '.' + [...el.classList].join('.') + ' ' + Math.round(rc.right - W) + 'px: ' + (el.innerText || el.getAttribute('aria-label') || '').slice(0, 30).replace(/\n/g, ' ')); }); return { sw: document.querySelector('#scr').scrollWidth - W, bad: bad.slice(0, 5) }; });
    if (o.sw > 0 || o.bad.length) out[r] = o;
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/big-' + r.replace(/\//g, '_') + '.png' }); }
  console.log(Object.keys(out).length ? JSON.stringify(out, null, 1) : 'no overflow'); await b.close(); })();
