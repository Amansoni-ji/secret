const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/app.html#/product/p2'); await p.waitForTimeout(300);
  await p.click('[data-a=pdesc]'); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/haat-test-out/desc.png' });
  await p.fill('#descEd', 'Hand block-printed in Bagru. Wash cold, dry in shade.'); const n = await p.locator('#descN').innerText();
  await p.click('[data-a=pdescok]'); await p.waitForTimeout(200); const top = await p.locator('.tb .r').innerText(), row = await p.locator('.descrow small').innerText();
  await p.click('[data-a=psave]'); await p.waitForTimeout(300);
  console.log({ n, top, row, saved: await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).products.find(x => x.id === 'p2').desc), errs }); await b.close(); })();
