// Round 11: website admin dark mode. Follows the device by default, Account menu > Appearance overrides it and is remembered;
// the shop, landing page and till stay in their own colours; store preview links are not admin-blue
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const lum = c => { let m = c.match(/\d+(\.\d+)?/g).map(Number); if (c.startsWith('color(')) m = m.map(v => v * 255); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark' }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(B + 'index.html#admin'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const theme = () => p.evaluate(() => document.documentElement.dataset.theme);
  const bg = sel => p.$eval(sel, e => getComputedStyle(e).backgroundColor), fg = sel => p.$eval(sel, e => getComputedStyle(e).color);
  ok(await theme() === 'dark', 'device dark: admin is dark');
  ok(lum(await bg('body')) < .05 && lum(await bg('.card')) < .06 && lum(await fg('.pg h1, .pg h2')) > .5, 'dark: page, card and heading colours');
  for (const r of ['home', 'shop', 'catalog', 'pos']) { await p.goto(B + 'index.html#' + r); await p.waitForTimeout(250); ok(await theme() === 'light', r + ' stays in its own colours'); }
  for (const r of ['settings-general', 'admin-theme', 'order-1086', 'edit-p1']) { await p.goto(B + 'index.html#' + r); await p.waitForTimeout(250); ok(await theme() === 'dark', r + ' is dark'); }
  await p.goto(B + 'index.html#admin-theme'); await p.waitForTimeout(300);
  const art = await p.$eval('.sf .art', e => getComputedStyle(e).backgroundColor); ok(lum(art) > .5, 'store preview product art keeps light tiles: ' + art);
  // follows device changes live
  await p.goto(B + 'index.html#admin'); await p.waitForTimeout(250);
  await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(150); ok(await theme() === 'light', 'follows device to light without reload');
  // Appearance in the account menu
  await p.click('[data-act=acct]'); await p.waitForSelector('.acth');
  ok(await p.getAttribute('[data-act=wtheme][data-id=system]', 'aria-pressed') === 'true', 'Auto is selected first');
  await p.click('[data-act=wtheme][data-id=dark]'); await p.waitForTimeout(150);
  ok(await theme() === 'dark', 'choosing Dark switches at once'); ok(await p.getAttribute('[data-act=wtheme][data-id=dark]', 'aria-pressed') === 'true', 'Dark shows as selected');
  await p.screenshot({ path: out + '/r11-acct-dark.png' });
  await p.keyboard.press('Escape'); await p.reload(); await p.waitForTimeout(300); ok(await theme() === 'dark', 'Dark is remembered after reload, device light');
  await p.emulateMedia({ colorScheme: 'dark' }); await p.click('[data-act=acct]'); await p.waitForSelector('.acth'); await p.click('[data-act=wtheme][data-id=light]'); await p.waitForTimeout(150);
  ok(await theme() === 'light', 'Light overrides a dark device');
  await p.click('[data-act=wtheme][data-id=system]'); await p.waitForTimeout(150); ok(await theme() === 'dark', 'Auto goes back to the device');
  await p.keyboard.press('Escape');
  // the phone app keeps its own setting
  ok(await p.evaluate(() => localStorage.getItem('haat-app-theme')) === null, 'web choice does not touch the app setting');
  // store preview links keep the store's colour in light too
  await p.emulateMedia({ colorScheme: 'light' }); await p.goto(B + 'index.html#admin-online'); await p.waitForTimeout(300);
  const lk = await p.evaluate(() => { const a = document.querySelector('.pg .sf .sfh nav a'); return a ? [getComputedStyle(a).color, getComputedStyle(a.closest('.sf')).color] : null; });
  ok(lk && lk[0] === lk[1], 'store preview menu links use the store text colour: ' + lk);
  // a dark tour of busy screens, no page errors
  await p.emulateMedia({ colorScheme: 'dark' });
  for (const r of ['admin-orders', 'admin-products', 'admin-customers', 'admin-analytics', 'admin-finance', 'settings-demo', 'draft-new']) { await p.goto(B + 'index.html#' + r); await p.waitForTimeout(200); }
  await p.screenshot({ path: out + '/r11-draft-dark.png' });
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
