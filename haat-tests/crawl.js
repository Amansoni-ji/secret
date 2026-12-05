const { chromium, devices } = require('playwright');
const SP = process.argv[2], B = 'http://localhost:8765/app.html';
const routes = (process.argv[3] || 'home,orders,order/1086,order/1050,fulfil/1086,neworder,drafts,checkouts,products,product/p2,product/p3,product/new,inventory,menu,customers,customer/c1,analytics,discounts').split(',');
(async () => {
  const b = await chromium.launch(), res = [], errs = [];
  for (const r of routes) {
    const ctx = await b.newContext({ ...devices['iPhone 13'] }), p = await ctx.newPage(); let pe = [];
    p.on('pageerror', e => pe.push(e.message)); await ctx.route(/index\.html/, x => x.fulfill({ body: 'ext' })); await ctx.route(u => u.hostname === 'wa.me', x => x.fulfill({ body: 'wa' }));
    await p.goto(B + '#/' + r); await p.waitForTimeout(300);
    const n = await p.evaluate(() => document.querySelectorAll('#phone [data-a], #phone a[href]').length);
    for (let i = 0; i < n; i++) {
      for (const x of ctx.pages()) if (x !== p) await x.close(); await p.goto('about:blank'); await p.goto(B + '#/' + r); await p.waitForTimeout(200); pe = [];
      const info = await p.evaluate(i => { const el = document.querySelectorAll('#phone [data-a], #phone a[href]')[i]; if (!el) return null; el.setAttribute('data-crawl', '1'); return { a: el.dataset.a || '', href: el.getAttribute('href') || '', txt: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30), vis: !!el.offsetParent || el.closest('#nav') != null }; }, i);
      if (!info || !info.vis) continue;
      const before = await p.evaluate(() => location.hash + '|' + document.querySelector('#scr').innerHTML.length + '|' + document.querySelector('#sheet').innerHTML.length + '|' + document.querySelector('#mtoast').className + document.querySelector('#mtoast').textContent);
      const pages = ctx.pages().length; let dlg=0; p.once('dialog', d => { dlg=1; d.dismiss(); });
      try { await p.click('[data-crawl]', { timeout: 1500 }); } catch (e) { res.push([r, info.txt, info.a || info.href, 'UNCLICKABLE']); continue; }
      await p.waitForTimeout(250);
      const after = await p.evaluate(() => location.hash + '|' + document.querySelector('#scr').innerHTML.length + '|' + document.querySelector('#sheet').innerHTML.length + '|' + document.querySelector('#mtoast').className + document.querySelector('#mtoast').textContent);
      const eff = pe.length ? 'ERROR ' + pe[0] : ctx.pages().length > pages ? 'new tab' : dlg ? 'dialog' : before === after ? 'NO EFFECT' : 'ok';
      if (eff !== 'ok') res.push([r, info.txt, info.a || info.href, eff]);
    }
    await ctx.close();
  }
  console.log(res.map(x => x.join(' | ')).join('\n') || 'all ok'); await b.close();
})();
