// Round 5: product photos from the phone (shrunk to fit), website Undo
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  // a 3000x2000 noisy JPEG, several MB, like a phone camera photo
  const big = Buffer.from(await p.evaluate(() => new Promise(r => { const c = document.createElement('canvas'); c.width = 3000; c.height = 2000; const x = c.getContext('2d'), d = x.createImageData(3000, 2000); for (let i = 0; i < d.data.length; i++) d.data[i] = (i % 4 === 3) ? 255 : Math.random() * 255; x.putImageData(d, 0, 0); c.toBlob(bl => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(bl); }, 'image/jpeg', .95); })), 'base64');
  ok(big.length > 2e6, 'test photo is large: ' + big.length);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const pr = (await S()).products[0];
  // app: add photo
  await p.goto(B + 'app.html#/product/' + pr.id); await p.waitForTimeout(300);
  await p.setInputFiles('input[data-pimg]', { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: big });
  await p.waitForFunction(() => !!document.querySelector('.media img'), null, { timeout: 8000 }).catch(() => {});
  ok(!!(await p.$('.media img')), 'app shows the new photo');
  ok(!!(await p.$('[data-a=psave]')), 'save button appears after adding a photo');
  await p.click('[data-a=psave]'); await p.waitForTimeout(300);
  let img = (await S()).products.find(x => x.id === pr.id).img || '';
  ok(/^data:image\/jpeg;base64,/.test(img), 'stored as JPEG data URL');
  ok(img.length < 300000 && img.length > 1000, 'stored photo shrunk: ' + img.length + ' chars from ' + big.length + ' bytes');
  const dims = await p.evaluate(src => new Promise(r => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = src; }), img);
  ok(Math.max(...dims) <= 900, 'long side at most 900px: ' + dims);
  await p.goto(B + 'app.html#/products'); await p.waitForTimeout(300); ok(!!(await p.$('#plist img')), 'photo shown in product list');
  await p.screenshot({ path: out + '/r5-list.png' });
  // not an image
  await p.goto(B + 'app.html#/product/' + pr.id); await p.waitForTimeout(300);
  await p.setInputFiles('input[data-pimg]', { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('not really an image') }); await p.waitForTimeout(500);
  ok(((await p.textContent('#mtoast')) || '').includes('not a usable image'), 'bad file refused: ' + await p.textContent('#mtoast'));
  await p.screenshot({ path: out + '/r5-product.png' });
  // remove photo
  await p.click('[data-a=prmimg]'); await p.waitForTimeout(150); await p.click('[data-a=psave]'); await p.waitForTimeout(300);
  ok(!(await S()).products.find(x => x.id === pr.id).img, 'photo removed');
  // website: upload a big photo (used to be refused over 800 KB)
  const w = await ctx.newPage(); w.on('pageerror', e => errs.push('web: ' + e.message)); await w.setViewportSize({ width: 1280, height: 900 });
  await w.goto(B + 'index.html#edit-' + pr.id); await w.waitForTimeout(500);
  await w.setInputFiles('#pimg', { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: big });
  await w.waitForFunction(() => !!document.querySelector('#pmedia img'), null, { timeout: 8000 }).catch(() => {});
  ok(!!(await w.$('#pmedia img')), 'website accepts and shows a large photo');
  // website undo: delete product
  const W = () => w.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const victim = (await W()).products[3];
  await w.goto(B + 'index.html#edit-' + victim.id); await w.waitForTimeout(500);
  await w.click('[data-act=delprod]'); await w.waitForTimeout(200); await w.click('[data-act=confirm-ok]'); await w.waitForTimeout(300);
  ok(!(await W()).products.some(x => x.id === victim.id), 'web product deleted');
  ok(!!(await w.$('#toast.act .undo')), 'web undo offered');
  await w.screenshot({ path: out + '/r5-web-undo.png' });
  await w.click('#toast .undo'); await w.waitForTimeout(300);
  ok((await W()).products.some(x => x.id === victim.id), 'web undo restores the product');
  ok(((await w.textContent('#toast')) || '').includes('Undone'), 'web undone toast');
  // web undo: cancel order, then refused after another change
  const o = (await W()).orders.find(x => !x.cancelled && x.payment === 'paid' && x.fulfill !== 'fulfilled');
  await w.goto(B + 'index.html#order-' + o.no); await w.waitForTimeout(400);
  await w.evaluate(() => { const b = [...document.querySelectorAll('[data-act=ocancel]')][0]; b && b.click(); }); await w.waitForTimeout(200);
  await w.click('[data-act=confirm-ok]'); await w.waitForTimeout(300);
  ok((await W()).orders.find(x => x.no === o.no).cancelled, 'web order cancelled');
  await w.click('[data-act=onote]'); await w.fill('#on1', 'later change'); await w.click('form[data-form=onote] .btn.acc'); await w.waitForTimeout(200);
  ok(!(await w.$('#toast .undo')), 'web undo gone after another change');
  ok((await W()).orders.find(x => x.no === o.no).cancelled, 'order stays cancelled');
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
