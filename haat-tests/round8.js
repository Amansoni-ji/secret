// Round 8: dark mode follows the phone (browser setting or the Android shell), Menu > Appearance overrides it
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const page = async (scheme, init) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); if (init) await p.addInitScript(init); await p.goto(B + 'app.html#/menu'); await p.waitForTimeout(300); return p; };
  const theme = p => p.evaluate(() => document.documentElement.dataset.theme);
  const bg = (p, sel) => p.evaluate(s => getComputedStyle(document.querySelector(s)).backgroundColor, sel);
  // Appearance lives in Menu > Settings
  const settings = async p => { await p.click('[data-a=msettings]'); await p.waitForTimeout(300); };
  let p = await page('dark'); ok(await theme(p) === 'dark', 'follows a dark phone');
  await p.goto(B + 'app.html#/orders'); await p.waitForTimeout(250);
  ok((await bg(p, '.sh')) === 'rgb(31, 31, 31)', 'dark sheet surface: ' + await bg(p, '.sh'));
  await p.goto(B + 'app.html#/menu'); await p.waitForTimeout(250); await settings(p);
  ok((await p.textContent('#sheet [data-a=theme]')).includes('Same as phone'), 'settings show Same as phone');
  // choose Light while the phone is dark; it sticks after a reload
  await p.click('#sheet [data-a=theme]'); await p.waitForTimeout(250); await p.screenshot({ path: out + '/r8-appearance.png' });
  ok((await p.$$('#sheet [role=radio]')).length === 3, 'three appearance choices');
  await p.click('#sheet [data-id=light]'); await p.waitForTimeout(200); ok(await theme(p) === 'light', 'Light chosen');
  await p.reload(); await p.waitForTimeout(300); ok(await theme(p) === 'light', 'Light kept after reload');
  await settings(p); ok((await p.textContent('#sheet [data-a=theme]')).includes('Light'), 'settings show Light');
  await p.click('#sheet [data-a=theme]'); await p.waitForTimeout(250); ok((await p.getAttribute('#sheet [data-id=light]', 'aria-checked')) === 'true', 'Light marked as chosen');
  await p.click('#sheet [data-id=system]'); await p.waitForTimeout(200); ok(await theme(p) === 'dark', 'back to following the phone');
  // disabled main button stays visibly disabled in dark
  await p.goto(B + 'app.html#/neworder'); await p.waitForTimeout(300);
  const dis = await p.evaluate(() => { const b = document.querySelector('.big[disabled]'); return b ? getComputedStyle(b).backgroundColor : 'none'; });
  ok(dis === 'rgb(58, 58, 58)', 'disabled button looks disabled in dark: ' + dis);
  await p.screenshot({ path: out + '/r8-dark-neworder.png' });
  // a sheet in dark
  await p.goto(B + 'app.html#/order/1086'); await p.waitForTimeout(300); await p.click('[data-a=omore]'); await p.waitForTimeout(300);
  ok((await bg(p, '#sheet .pan')) === 'rgb(31, 31, 31)', 'sheets are dark');
  await p.screenshot({ path: out + '/r8-dark-sheet.png' });
  // light phone: light, and Dark can be chosen
  p = await page('light'); ok(await theme(p) === 'light', 'follows a light phone');
  await settings(p); await p.click('#sheet [data-a=theme]'); await p.waitForTimeout(250); await p.click('#sheet [data-id=dark]'); await p.waitForTimeout(200); ok(await theme(p) === 'dark', 'Dark chosen on a light phone');
  // the Android shell's answer wins over the WebView's own setting
  p = await page('light', () => { window.Android = { isNight: () => true, tick() {} }; }); ok(await theme(p) === 'dark', 'Android night mode honoured');
  // a junk stored value falls back to following the phone
  p = await page('light', () => { try { localStorage.setItem('haat-app-theme', '<script>'); } catch (e) {} }); ok(await theme(p) === 'light', 'junk preference ignored');
  await settings(p); ok((await p.textContent('#sheet [data-a=theme]')).includes('Same as phone'), 'junk preference shows Same as phone');
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
