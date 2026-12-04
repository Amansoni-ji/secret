const { chromium, devices } = require('playwright');
const PAY = `"'></textarea></title></style><img src=x onerror=__xss(this)><svg onload=__xss(this)>`;
const SKIP = new Set(['id','cid','pid','oid','key','status','payment','fulfill','ship','kind','img','cur','v','orderNo','gift','role','dir','mode','unit','src','theme','font','icon','layout','tpl','handle','slug','cond','op','field','match','method','plan','lang','currency','country','zone','rate','tax']);
const mut = (o) => { if (Array.isArray(o)) return o.map(x => typeof x === 'string' ? x + PAY : mut(x)); if (o && typeof o === 'object') { for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string' && !SKIP.has(k) && !/^#|^https?:|^\d/.test(v) && v.length < 2000) o[k] = v + PAY; else if (typeof v === 'object') o[k] = mut(v); } } return o; };
(async () => {
  const b = await chromium.launch(), hits = new Map(), errs = new Map();
  const setup = async (ctx) => { await ctx.addInitScript(() => { window.__xss = el => { (window.__hits = window.__hits || []).push(location.hash + ' <' + (el && el.tagName) + '>'); }; }); };
  // build poisoned state
  const c0 = await b.newContext(); const p0 = await c0.newPage(); await p0.goto('http://localhost:8765/app.html#/home'); await p0.waitForTimeout(600);
  let st = await p0.evaluate(() => localStorage.getItem('haat-demo-v2') || JSON.stringify(window.HAAT ? window.HAAT.S : null));
  if (!st || st === 'null') { await p0.evaluate(() => { location.hash = '#admin-orders'; }); await p0.waitForTimeout(300); st = await p0.evaluate(() => localStorage.getItem('haat-demo-v2')); }
  const bad = JSON.stringify(mut(JSON.parse(st))); if (!bad.includes('onerror=__xss')) throw new Error('poison missing'); console.log('poisoned strings', bad.split('onerror=__xss').length - 1); await c0.close();
  const record = async (p, where) => { const h = await p.evaluate(() => { const x = window.__hits || []; window.__hits = []; return x; }).catch(() => []); h.forEach(x => hits.set(where + ' :: ' + x, 1)); };
  // ---- website: BFS over every reachable route ----
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } }); await setup(ctx);
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('fz')) { localStorage.setItem('haat-demo-v2', s); sessionStorage.setItem('fz', 1); } }, bad);
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const p = await ctx.newPage(); p.on('pageerror', async e => errs.set('WEB ' + e.message.slice(0, 120) + ' @ ' + (await p.evaluate(() => location.hash).catch(() => '?')) + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '), 1)); p.on('dialog', d => d.dismiss());
  await p.goto('http://localhost:8765/index.html#home'); await p.waitForTimeout(500);
  const seen = new Set(), q = ['home', 'admin', 'shop', 'pos', 'signup', 'settings-general'];
  while (q.length && seen.size < 400) { const h = q.shift(); if (seen.has(h)) continue; seen.add(h);
    await p.evaluate(h => { location.hash = '#' + h; }, h); await p.waitForTimeout(120);
    await record(p, 'web#' + h);
    const more = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).concat([...document.querySelectorAll('[data-act=go]')].map(e => e.dataset.id)))]);
    more.forEach(x => { if (x && !seen.has(x) && !/^(\/|$)/.test(x)) q.push(x); });
    // open every non-destructive button on this page once (menus, modals, tabs)
    const n = await p.evaluate(() => document.querySelectorAll('button[data-act]:not([data-act*=del]):not([data-act*=reset]):not([data-act=go])').length);
    for (let i = 0; i < Math.min(n, 25); i++) { await p.evaluate(i => { const el = document.querySelectorAll('button[data-act]:not([data-act*=del]):not([data-act*=reset]):not([data-act=go])')[i]; el && el.click(); }, i).catch(() => {}); await p.waitForTimeout(40); await record(p, 'web#' + h + ' click' + i); if (await p.evaluate(h => location.hash !== '#' + h, h)) await p.evaluate(h => { location.hash = '#' + h; }, h); await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))); }
  }
  console.log('web routes visited', seen.size); await p.evaluate(() => { location.hash = '#admin-customers'; }); await p.waitForTimeout(300); console.log('web shows poison as text:', await p.evaluate(() => document.body.innerText.includes('<img src=x onerror')));
  // ---- phone app: every route, every button ----
  const routes = 'home,orders,order/1086,order/1050,fulfil/1086,refund/1050,neworder,drafts,draft/D1,checkouts,products,product/p2,product/new,inventory,menu,customers,customer/c1,analytics,live,discounts'.split(',');
  for (const r of routes) {
    const mc = await b.newContext({ ...devices['iPhone 13'] }); await setup(mc); await mc.addInitScript(s => localStorage.setItem('haat-demo-v2', s), bad); await mc.route(/index\.html|fonts\./, x => x.abort());
    const m = await mc.newPage(); m.on('pageerror', e => errs.set('APP ' + r + ' ' + e.message.slice(0, 120), 1));
    await m.goto('http://localhost:8765/app.html#/' + r); await m.waitForTimeout(250); await record(m, 'app#' + r); if (r === 'customers') console.log('app shows poison as text:', await m.evaluate(() => document.body.innerText.includes('<img src=x onerror')));
    const n = await m.evaluate(() => document.querySelectorAll('#phone [data-a]').length);
    for (let i = 0; i < n; i++) { await m.evaluate(i => { const el = document.querySelectorAll('#phone [data-a]')[i]; if (el && !/reset|del|cfok|rfdo|nocreate|dcollect|dlater|psave/.test(el.dataset.a)) el.click(); }, i).catch(() => {}); await m.waitForTimeout(30);
      await record(m, 'app#' + r + ' ' + i); }
    // search sheets with payload text
    await mc.close();
  }
  console.log('XSS HITS', hits.size); [...hits.keys()].slice(0, 60).forEach(x => console.log('  ' + x));
  console.log('PAGE ERRORS', errs.size); [...errs.keys()].slice(0, 40).forEach(x => console.log('  ' + x));
  await b.close();
})();
