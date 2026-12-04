const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
  await p.goto('http://localhost:8765/app.html#/customer/c1'); await p.waitForTimeout(400);
  await p.evaluate(() => { let i = 0; for (const n of [500000, 50000, 5000, 500, 50, 5, 1]) { try { for (;;) localStorage.setItem('fill' + i++, 'x'.repeat(n)); } catch (e) {} } });
  await p.click('[data-a=ctags]'); await p.waitForTimeout(200); await p.fill('#sheet [name=tags]', 'vip, wholesale, festive-buyer'); await p.click('#sheet button[form=sf]'); await p.waitForTimeout(300);
  console.log('toast:', await p.locator('#mtoast').innerText(), '| saved:', await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).customers.find(c => c.id === 'c1').tags));
  await b.close(); })();
