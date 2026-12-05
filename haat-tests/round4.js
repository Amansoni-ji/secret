// Round 4: edit customer contact/address and order notes (app + web), Undo for destructive actions (app)
const { chromium } = require('playwright');
const B = 'http://localhost:8765/', out = process.argv[2] || '/tmp/haat-test-out';
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(B + 'app.html#/home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')));
  const s0 = await S(), c = s0.customers[2], other = s0.customers[4];
  const toastTxt = async () => { await p.waitForTimeout(150); return (await p.textContent('#mtoast')) || ''; };
  // edit contact: duplicate email refused, then saved
  await p.goto(B + 'app.html#/customer/' + c.id); await p.waitForTimeout(300);
  await p.click('.sec [data-a=cedit]'); await p.waitForSelector('#sf');
  await p.fill('#sf [name=email]', other.email); await p.click('button[form=sf]');
  ok((await toastTxt()).includes('already exists'), 'app edit: duplicate email refused');
  await p.fill('#sf [name=email]', 'new.addr@mail.example'); await p.fill('#sf [name=name]', 'Renamed Person'); await p.fill('#sf [name=phone]', '98765 43210'); await p.click('button[form=sf]'); await p.waitForTimeout(300);
  let c1 = (await S()).customers.find(x => x.id === c.id);
  ok(c1.email === 'new.addr@mail.example' && c1.name === 'Renamed Person' && c1.phone === '98765 43210', 'app edit contact saved: ' + JSON.stringify(c1).slice(0, 160));
  ok((await p.textContent('.dh h1')) === 'Renamed Person', 'customer page shows the new name');
  // edit address
  await p.click('[data-a=caddr]'); await p.waitForSelector('#sf'); await p.fill('#sf [name=address]', '7, Lake View'); await p.fill('#sf [name=city]', 'Udaipur'); await p.click('button[form=sf]'); await p.waitForTimeout(300);
  c1 = (await S()).customers.find(x => x.id === c.id); ok(c1.address === '7, Lake View' && c1.city === 'Udaipur', 'app address saved');
  ok((c1.events || []).some(e => e.m === 'Address updated'), 'address change on the timeline');
  // order notes
  const o = s0.orders.find(x => !x.cancelled && x.payment === 'pending') || s0.orders[5];
  await p.goto(B + 'app.html#/order/' + o.no); await p.waitForTimeout(300);
  await p.click('[data-a=onote]'); await p.waitForSelector('#sf textarea'); await p.fill('#sf textarea', 'Gift wrap <b>please</b>'); await p.click('button[form=sf]'); await p.waitForTimeout(300);
  ok((await S()).orders.find(x => x.no === o.no).note === 'Gift wrap <b>please</b>', 'app order note saved');
  ok((await p.content()).includes('Gift wrap &lt;b&gt;please&lt;/b&gt;'), 'order note shown as text');
  await p.screenshot({ path: out + '/r4-order.png' });
  // undo: mark as paid
  if (o.payment === 'pending') {
    await p.click('[data-a=omore]'); await p.waitForTimeout(250); await p.click('#sheet [data-a=markpaid]'); await p.waitForTimeout(250);
    ok((await S()).orders.find(x => x.no === o.no).payment === 'paid', 'marked paid');
    ok(!!(await p.$('#mtoast.act .undo')), 'undo offered after mark as paid');
    await p.screenshot({ path: out + '/r4-undo.png' });
    await p.click('#mtoast .undo'); await p.waitForTimeout(300);
    ok((await S()).orders.find(x => x.no === o.no).payment === 'pending', 'undo puts payment back to pending');
    ok((await toastTxt()).includes('Undone'), 'undone toast');
  } else fails.push('no pending order to test mark-as-paid undo');
  // undo: delete product
  const pr = s0.products[1];
  await p.goto(B + 'app.html#/product/' + pr.id); await p.waitForTimeout(300);
  await p.click('[data-a=pmore]'); await p.waitForTimeout(250); await p.click('#sheet [data-a=pdel]'); await p.waitForTimeout(250);
  await p.click('#sheet [data-a=cfok]'); await p.waitForTimeout(300);
  ok(!(await S()).products.some(x => x.id === pr.id), 'product deleted');
  await p.click('#mtoast .undo'); await p.waitForTimeout(300);
  ok((await S()).products.some(x => x.id === pr.id), 'undo brings the product back');
  ok((await p.content()).includes(pr.title), 'restored product listed');
  // undo refused after a newer change
  await p.goto(B + 'app.html#/product/' + pr.id); await p.waitForTimeout(300);
  await p.click('[data-a=pmore]'); await p.waitForTimeout(250); await p.click('#sheet [data-a=parch]'); await p.waitForTimeout(250);
  ok((await S()).products.find(x => x.id === pr.id).status === 'archived', 'archived');
  await p.goto(B + 'app.html#/discounts'); await p.waitForTimeout(300); await p.click('#scr [data-a=disc]'); await p.waitForTimeout(250); await p.click('#sheet .tog'); await p.waitForTimeout(150);
  ok(!(await p.$('#mtoast .undo')), 'undo gone after another change');
  // website: edit contact + note
  const w = await ctx.newPage(); w.on('pageerror', e => errs.push('web: ' + e.message)); await w.setViewportSize({ width: 1280, height: 900 });
  await w.goto(B + 'index.html#customer-' + other.id); await w.waitForTimeout(400);
  await w.click('[data-act=cedit]'); await w.fill('#ce2', 'new.addr@mail.example'); await w.click('form[data-form=cedit] .btn.acc'); await w.waitForTimeout(200);
  ok(((await w.textContent('#ceerr')) || '').includes('already exists'), 'web edit: duplicate email refused');
  await w.fill('#ce2', 'web.edit@mail.example'); await w.fill('#ce3', '+91 99887 76655'); await w.click('form[data-form=cedit] .btn.acc'); await w.waitForTimeout(300);
  const wc = (await w.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')))).customers.find(x => x.id === other.id);
  ok(wc.email === 'web.edit@mail.example' && wc.phone === '+91 99887 76655', 'web edit saved');
  ok((await w.content()).includes('web.edit@mail.example'), 'web page shows new email');
  await w.goto(B + 'index.html#order-' + o.no); await w.waitForTimeout(400);
  await w.click('[data-act=onote]'); await w.fill('#on1', 'Call before delivery'); await w.click('form[data-form=onote] .btn.acc'); await w.waitForTimeout(300);
  ok((await w.content()).includes('Call before delivery'), 'web order note saved');
  await w.screenshot({ path: out + '/r4-web-order.png' });
  console.log(JSON.stringify({ fails, errs }, null, 1)); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
