const { chromium, devices } = require('playwright');
const SP = process.argv[2];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ ...devices['iPhone 13'] }), errs = [], out = {};
  const m = await ctx.newPage(); m.on('pageerror', e => errs.push(e.message));
  await m.goto('http://localhost:8765/index.html'); await m.evaluate(() => localStorage.clear());
  await m.goto('http://localhost:8765/app.html#/order/1086'); await m.waitForTimeout(500); await m.screenshot({ path: `${SP}/mob/f-order.png` });
  await m.goto('http://localhost:8765/app.html#/discounts'); await m.waitForTimeout(300); await m.screenshot({ path: `${SP}/mob/f-disc.png` });
  // make a change in the web admin tab and see it in the app tab live
  const w = await ctx.newPage(); w.on('pageerror', e => errs.push('W ' + e.message));
  await w.goto('http://localhost:8765/index.html#order-1085'); await w.waitForTimeout(400);
  await w.evaluate(() => { const d = JSON.parse(localStorage.getItem('haat-demo-v2')); d.orders.find(o => o.no === 1085).tags = ['from-web']; localStorage.setItem('haat-demo-v2', JSON.stringify(d)); });
  await m.goto('http://localhost:8765/app.html#/order/1085'); await m.waitForTimeout(400); out.appSeesWebTag = await m.locator('[data-a=tags] small').allInnerTexts(); // the Tags row lists the order's tags
  await m.click('[data-a=markpaid]').catch(() => {}); 
  await m.click('[data-a=omore]'); await m.waitForTimeout(200); await m.click('#sheet [data-a=tags]'); await m.waitForTimeout(200); await m.fill('[name=tags]', 'from-web, vip'); await m.click('button.pb.dk[form=sf]'); await m.waitForTimeout(300);
  await w.reload(); await w.waitForTimeout(500); out.webSeesAppTag = await w.locator('text=vip').count();
  await w.click('[data-act=acct]').catch(() => {}); await w.waitForTimeout(200); out.webAppLink = await w.locator('a[href="app.html"]').count();
  out.errs = errs; console.log(JSON.stringify(out)); await b.close();
})();
