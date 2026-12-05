// Round 6: back up and restore the store (app + website), refusing broken or hostile files
const { chromium } = require('playwright');
const fs = require('fs');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const toastTxt = async () => { await p.waitForTimeout(250); return (await p.textContent('#mtoast')) || ''; };
  await p.goto(B + 'app.html#/menu'); await p.waitForTimeout(300);
  ok((await p.textContent('[data-a=backup]')).includes('Not backed up yet'), 'menu says not backed up');
  await p.click('[data-a=backup]'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/r6-sheet.png' });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=bksave]')]);
  ok(/^haat-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), 'backup file name: ' + dl.suggestedFilename());
  const file = out + '/backup.json'; await dl.saveAs(file); const bk = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(bk.app === 'haat' && bk.kind === 'backup' && bk.data.orders.length > 50, 'backup holds the store');
  await p.waitForTimeout(300); ok((await p.textContent('[data-a=backup]')).includes('Last backup'), 'menu shows last backup');
  // change something, then restore
  const s0 = await S(), pr = s0.products[0];
  await p.evaluate(id => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); S.products.find(x => x.id === id).title = 'CHANGED AFTER BACKUP'; S.orders = S.orders.slice(0, 3); localStorage.setItem('haat-demo-v2', JSON.stringify(S)); }, pr.id);
  await p.reload(); await p.waitForTimeout(300);
  const restore = async (buf, name = 'b.json') => { await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.goto(B + 'app.html#/menu'); await p.waitForTimeout(250); await p.click('[data-a=backup]'); await p.waitForTimeout(250); await p.setInputFiles('input[data-restore]', { name, mimeType: 'application/json', buffer: Buffer.from(buf) }); await p.waitForTimeout(300); };
  await restore(fs.readFileSync(file));
  ok(((await p.textContent('#sheet')) || '').includes(s0.orders.length + ' orders'), 'confirm shows what is in the backup');
  await p.click('#sheet [data-a=cfok]'); await p.waitForTimeout(400);
  const s1 = await S(); ok(s1.products.find(x => x.id === pr.id).title === pr.title && s1.orders.length === s0.orders.length, 'restore brings back products and orders');
  ok((await toastTxt()).includes('Backup restored'), 'restored toast');
  // refuse junk and damaged files; nothing changes
  await restore('hello'); ok((await toastTxt()).includes('not a Haat backup'), 'junk refused');
  const dmg = JSON.parse(JSON.stringify(bk)); dmg.data.orders = { nope: 1 }; await restore(JSON.stringify(dmg)); ok((await toastTxt()).includes('damaged'), 'damaged refused');
  const dmg2 = JSON.parse(JSON.stringify(bk)); dmg2.data.orders[0].items = 'x'; await restore(JSON.stringify(dmg2)); ok((await toastTxt()).includes('damaged'), 'damaged order refused');
  ok((await S()).orders.length === s0.orders.length, 'store unchanged after refused files');
  // hostile backup: script in text, bad photo URL
  const hx = JSON.parse(JSON.stringify(bk)); hx.data.products[0].title = '<img src=x onerror="window.__pwn=1">'; hx.data.products[0].img = 'javascript:window.__pwn=2'; hx.data.customers[0].name = '"><svg onload=window.__pwn=3>';
  await restore(JSON.stringify(hx)); await p.click('#sheet [data-a=cfok]'); await p.waitForTimeout(400);
  for (const r of ['products', 'product/' + hx.data.products[0].id, 'customers', 'customer/' + hx.data.customers[0].id, 'orders']) { await p.goto(B + 'app.html#/' + r); await p.waitForTimeout(250); }
  ok(!(await p.evaluate(() => window.__pwn)), 'hostile backup text does not run');
  ok((await S()).products[0].img === '', 'unsafe photo dropped');
  // Android path: the shell's saveFile is called and onSaved reports back
  await p.evaluate(() => { window.Android = { tick() {}, saveFile(n, t) { window.__saved = [n, t.length]; setTimeout(() => window.onSaved(true), 50); } }; });
  await p.goto(B + 'app.html#/menu'); await p.waitForTimeout(250); await p.click('[data-a=backup]'); await p.waitForTimeout(250); await p.click('[data-a=bksave]'); await p.waitForTimeout(300);
  const sv = await p.evaluate(() => window.__saved); ok(sv && /^haat-backup-/.test(sv[0]) && sv[1] > 1000, 'Android saveFile called: ' + sv);
  { const tt = await toastTxt(); ok(tt.includes('Backup saved'), 'Android save confirmed, toast: ' + tt); }
  await p.evaluate(() => window.onSaved(false)); ok((await toastTxt()).includes('not saved'), 'cancelled save reported');
  // website
  const w = await ctx.newPage(); w.on('pageerror', e => errs.push('web: ' + e.message)); await w.setViewportSize({ width: 1280, height: 900 });
  await w.goto(B + 'index.html#settings-demo'); await w.waitForTimeout(500);
  const [wdl] = await Promise.all([w.waitForEvent('download'), w.click('[data-act=bkup]')]);
  const wfile = out + '/backup-web.json'; await wdl.saveAs(wfile); ok(JSON.parse(fs.readFileSync(wfile, 'utf8')).app === 'haat', 'website backup downloads');
  await w.screenshot({ path: out + '/r6-web.png' });
  await w.evaluate(() => { const S = JSON.parse(localStorage.getItem('haat-demo-v2')); S.customers = []; localStorage.setItem('haat-demo-v2', JSON.stringify(S)); }); await w.reload(); await w.waitForTimeout(400);
  await w.setInputFiles('#bkfile', wfile); await w.waitForTimeout(300); await w.click('[data-act=confirm-ok]'); await w.waitForTimeout(400);
  ok((await w.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).customers.length)) > 5, 'website restore brings customers back');
  await w.setInputFiles('#bkfile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') }); await w.waitForTimeout(300);
  ok(((await w.textContent('#toast')) || '').includes('not a Haat backup'), 'website refuses a foreign file');
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
