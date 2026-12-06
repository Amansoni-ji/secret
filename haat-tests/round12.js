// Round 12: accessibility. Dialogs and sheets have names, Tab stays inside them, focus returns to the button that opened them;
// landmarks and button names on the website are right (signup in main, one banner and footer in the theme editor, no empty headers)
const { chromium } = require('playwright');
const B = 'http://localhost:8765/';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const name = (p, sel) => p.$eval(sel, d => { const l = d.getAttribute('aria-labelledby'); return l ? (document.getElementById(l) || {}).textContent : d.getAttribute('aria-label'); });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + 'index.html#admin'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  for (const [a, want] of [['acct', 'Account menu'], ['alerts', 'Alerts'], ['pal', 'Search']]) {
    await p.focus(`[data-act=${a}]`); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    ok((await name(p, '#ov .mdl') || '').trim() === want, `web ${a}: dialog named "${want}", got ` + await name(p, '#ov .mdl'));
    ok(await p.evaluate(() => !!document.activeElement.closest('#ov .mdl')), `web ${a}: focus moves into the dialog`);
    let out = false; for (let i = 0; i < 30; i++) { await p.keyboard.press(i % 5 === 4 ? 'Shift+Tab' : 'Tab'); if (!(await p.evaluate(() => !!document.activeElement.closest('#ov .mdl')))) out = true; }
    ok(!out, `web ${a}: Tab stays inside`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(await p.evaluate(a => document.activeElement.dataset.act === a, a), `web ${a}: focus back on the button`);
  }
  // a form modal keeps its heading as the name
  await p.goto(B + 'index.html#order-1086'); await p.waitForTimeout(300); const ed = await p.$('[data-act=cedit]');
  if (ed) { await ed.click(); await p.waitForTimeout(250); ok(/\w/.test(await name(p, '#ov .mdl') || ''), 'web form modal has a name'); await p.keyboard.press('Escape'); }
  ok((await p.$eval('.tbacc', e => e.textContent)).includes('account menu') && !(await p.$('.tbacc[aria-label]')), 'account button name includes the store name');
  for (const r of ['admin-discounts', 'admin-giftcards', 'settings-staff']) { await p.goto(B + 'index.html#' + r); await p.waitForTimeout(250); ok(!(await p.$$eval('th', t => t.some(x => !x.textContent.trim()))), r + ': no empty table headers'); }
  await p.goto(B + 'index.html#signup'); await p.waitForTimeout(250); ok(!!(await p.$('main form')), 'signup form is inside main');
  await p.goto(B + 'index.html#onboarding'); await p.waitForTimeout(250); ok(!!(await p.$('main form')), 'onboarding form is inside main');
  await p.goto(B + 'index.html#admin-theme'); await p.waitForTimeout(300);
  ok(await p.$$eval('header', h => h.length) === 1 && await p.$$eval('footer', h => h.length) === 0, 'theme editor: preview has no page banner or footer');
  ok(!!(await p.$('[role=region][aria-label="Store preview"]')), 'theme editor: preview is a named region');
  await p.goto(B + 'index.html#shop'); await p.waitForTimeout(250); ok(await p.$$eval('header.sfh', h => h.length) === 1 && await p.$$eval('footer.sff', h => h.length) === 1, 'real shop keeps its header and footer');
  await p.goto(B + 'index.html#admin-discounts'); await p.waitForTimeout(250);
  ok(await p.$$eval('[data-act=dtoggle]', bs => bs.every(b => b.getAttribute('aria-label').toLowerCase().includes(b.textContent.trim().toLowerCase()))), 'discount toggles: visible status is part of the name');
  // app sheets
  const m = await b.newPage({ viewport: { width: 390, height: 844 } }); m.on('pageerror', e => errs.push(e.message));
  await m.goto(B + 'app.html#/order/1086'); await m.waitForTimeout(300);
  for (const [sel, want] of [['[data-a=onote]', null], ['#nav [data-a=search]', 'Search']]) {
    await m.focus(sel); await m.keyboard.press('Enter'); await m.waitForTimeout(300);
    const n = await name(m, '#sheet .pan'); ok(n && (!want || n.trim() === want), 'app sheet named: ' + n);
    let out = false; for (let i = 0; i < 25; i++) { await m.keyboard.press('Tab'); if (!(await m.evaluate(() => !!document.activeElement.closest('#sheet .pan')))) out = true; }
    ok(!out, 'app sheet: Tab stays inside (' + sel + ')');
    await m.keyboard.press('Escape'); await m.waitForTimeout(200);
    ok(await m.evaluate(s => document.activeElement === document.querySelector(s), sel), 'app sheet: focus back on ' + sel);
  }
  // a confirm sheet is named by its question
  await m.goto(B + 'app.html#/menu'); await m.waitForTimeout(300); await m.click('[data-a=backup]'); await m.waitForTimeout(300);
  ok((await name(m, '#sheet .pan') || '').includes('Back up'), 'app backup sheet named by its title');
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
