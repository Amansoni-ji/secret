const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
  await p.goto('http://localhost:8765/app.html#/home'); await p.waitForTimeout(300); await p.goto('http://localhost:8765/index.html#order-1086'); await p.waitForTimeout(400);
  await p.evaluate(() => { let i = 0; for (const n of [500000, 50000, 5000, 500, 50, 5, 1]) { try { for (;;) localStorage.setItem('fill' + i++, 'x'.repeat(n)); } catch (e) {} } });
  await p.fill('form[data-form=fulfil] [name=awb]', 'DL55555555555'); await p.click('form[data-form=fulfil] button'); await p.waitForTimeout(400);
  console.log('web toast:', await p.locator('#toast').innerText(), '| class', await p.locator('#toast').getAttribute('class')); await b.close(); })();
