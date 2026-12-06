const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto('http://localhost:8765/app.html#/home'); await p.waitForTimeout(800);
  const res = [];
  for (const r of ['home', 'orders', 'order/1086', 'products', 'product/p2', 'customers', 'customer/c11', 'analytics', 'live', 'inventory', 'menu', 'neworder', 'sale', 'refund/1050', 'drafts', 'discounts']) {
    const t = await p.evaluate(r => new Promise(res => { const t0 = performance.now(); location.hash = '#/' + r; requestAnimationFrame(() => setTimeout(() => res(performance.now() - t0), 0)); }), r); res.push([r, Math.round(t)]); await p.waitForTimeout(150); }
  // typing in search (per keystroke cost)
  await p.evaluate(() => { location.hash = '#/customers'; }); await p.waitForTimeout(300);
  const ks = await p.evaluate(() => { const i = document.querySelector('[data-in=custQ]'); const t0 = performance.now(); for (const ch of 'neha') { i.value += ch; i.dispatchEvent(new Event('input', { bubbles: true })); } return (performance.now() - t0) / 4; });
  await p.evaluate(() => { location.hash = '#/orders'; }); await p.waitForTimeout(300);
  const ko = await p.evaluate(() => { const i = document.querySelector('[data-in=ordQ]'); const t0 = performance.now(); for (const ch of '108') { i.value += ch; i.dispatchEvent(new Event('input', { bubbles: true })); } return (performance.now() - t0) / 3; });
  const st = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 20; i++) window.HAAT.stats(30); return (performance.now() - t0) / 20; });
  console.log(res.map(x => x.join(' ') + 'ms').join('\n')); console.log('per keystroke customers', Math.round(ks), 'ms; orders', Math.round(ko), 'ms; stats(30)', st.toFixed(1), 'ms'); await b.close(); })();
