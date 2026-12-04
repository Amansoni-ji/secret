const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1360, height: 860 } });
  const errs = [], out = {}; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const base = 'http://localhost:8765/index.html', SP = process.argv[2], W = ms => p.waitForTimeout(ms);
  const go = async (r, ms = 350) => { await p.goto(base + '#' + r); await W(ms); };
  await p.goto(base); await p.evaluate(() => localStorage.clear());
  const routes = ['home', 'signup', 'onboarding', 'admin', 'admin-orders', 'order-1050', 'admin-drafts', 'draft-new', 'draft-D1', 'admin-checkouts', 'admin-products', 'edit-p2', 'product-new',
    'admin-collections', 'collection-col1', 'collection-new', 'admin-inventory', 'admin-giftcards', 'admin-customers', 'customer-c1', 'admin-finance', 'admin-analytics', 'admin-discounts',
    'admin-settings', 'admin-online', 'admin-theme', 'admin-blog', 'post-b1', 'post-new', 'admin-pages', 'webpage-g1', 'shop', 'catalog', 'item-p2', 'blog', 'article-b1', 'info-g1', 'admin-segments', 'segment-sg1', 'segment-new', 'admin-reports', 'report-sales-time', 'report-sales-product', 'report-sales-channel', 'report-sales-customer', 'report-sales-discount', 'report-orders-time', 'report-orders-status', 'report-cust-newret', 'report-cust-city', 'report-inv-remain', 'report-fin-tax', 'report-fin-pay', 'admin-live', 'admin-marketing', 'admin-campaigns', 'campaign-m1', 'campaign-m2', 'campaign-m3', 'campaign-new', 'admin-automations', 'automation-a1', 'admin-markets', 'market-mk1', 'market-mk2', 'market-new', 'settings-general', 'settings-plan', 'settings-users', 'settings-payments', 'settings-checkout', 'settings-shipping', 'settings-taxes', 'settings-locations', 'settings-domains', 'settings-notifications', 'settings-policies', 'settings-demo', 'admin-pos', 'pos'];
  for (const r of routes) { await go(r, 250); const t = await p.evaluate(() => document.getElementById('app').innerText.length); if (t < 50) errs.push('EMPTY ' + r); }
  for (const r of ['home', 'admin', 'admin-orders', 'order-1050', 'admin-products', 'edit-p2', 'admin-analytics', 'admin-online', 'admin-theme', 'shop', 'catalog', 'admin-drafts', 'draft-D1', 'admin-checkouts', 'admin-inventory', 'admin-giftcards', 'admin-finance', 'admin-settings', 'signup', 'onboarding', 'blog', 'admin-segments', 'segment-sg3', 'admin-reports', 'report-sales-time', 'admin-live', 'admin-marketing', 'campaign-m4', 'campaign-m1', 'admin-automations', 'automation-a1', 'admin-markets', 'market-mk2', 'order-1080', 'customer-c3', 'settings-general', 'settings-plan', 'settings-users', 'settings-checkout', 'settings-notifications', 'settings-policies', 'admin-pos', 'pos'])
  { await go(r, 600); await p.screenshot({ path: `${SP}/shots/${r}.png` }); }
  // collection filter on storefront
  await go('catalog'); await p.click('.fchip[data-id=col2]'); await W(200);
  out.colFilter = await p.locator('.sf .ctitle').innerText() + ' / ' + await p.locator('.sf .cnt').innerText();
  // purchase flow with discount + gift card + abandoned checkout tracking
  await go('item-p2'); await p.click('[data-act=qty][data-id="1"]'); await p.click('[data-act=add]'); await W(300);
  await p.click('a[href="#checkout"]'); await W(400);
  await p.fill('#co-email', 'test.buyer@mail.example'); await p.press('#co-email', 'Tab'); await W(150);
  out.abandonedTracked = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).checkouts.some(c => c.email === 'test.buyer@mail.example'));
  await p.fill('#co-name', 'Test Buyer'); await p.fill('#co-phone', '9876543210');
  await p.fill('#co-address', '5 Lake Road'); await p.fill('#co-city', 'Pune'); await p.fill('#co-pin', '411001');
  await p.fill('#code', 'welcome10'); await p.click('[data-act=apply-code]'); await W(200);
  await p.fill('#code', 'haat 7q4k 2m9p'); await p.click('[data-act=apply-code]'); await W(200);
  const sum = await p.locator('#csum').innerText();
  await p.screenshot({ path: `${SP}/shots/checkout.png` });
  await p.click('button.pay'); await W(500);
  const url = p.url(); await p.screenshot({ path: `${SP}/shots/thanks.png` });
  const no = url.split('thanks-')[1];
  const st = await p.evaluate(n => { const d = JSON.parse(localStorage.getItem('haat-demo-v2')); const o = d.orders.find(x => x.no === +n); return { giftAmt: o.giftAmt, total: o.total, pay: o.payment, gcBal: d.giftcards.find(g => g.code === 'HAAT-7Q4K-2M9P').balance, ckLeft: d.checkouts.some(c => c.email === 'test.buyer@mail.example') }; }, no);
  Object.assign(out, { sumHasDiscount: /WELCOME10/.test(sum), sumHasGift: /Gift card/.test(sum), url, ...st });
  await go('order-' + no); await p.fill('input[name=awb]', 'DL123'); await p.click('button:has-text("Mark as fulfilled")'); await W(300);
  out.fulfilled = /Shipped, tracking DL123/.test(await p.locator('#app').innerText());
  // draft order -> real order
  await go('draft-new'); await p.selectOption('[data-ddcust]', 'c2'); await W(200);
  await p.selectOption('#dp-pid', 'p3|'); await p.fill('#dp-qty', '2'); await p.click('[data-act=dd-add]'); await W(200);
  await p.selectOption('[data-ddship]', 'free'); await W(200);
  await p.click('[data-act=dd-done]'); await W(400);
  out.draftOrder = p.url().split('#')[1] + ' | ' + (await p.locator('.ph').innerText()).replace(/\s+/g, ' ');
  // inventory edit
  await go('admin-inventory'); const inv = p.locator('input[data-inv="p1|"]'); await inv.fill('7'); await inv.press('Tab'); await W(200);
  out.inventory = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).products.find(x => x.id === 'p1').stock);
  // gift card create
  await go('admin-giftcards'); await p.click('[data-act=gcform]'); await W(150); await p.fill('#gv', '750'); await p.click('form[data-form=giftcard] button.acc'); await W(300);
  out.newGift = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).giftcards.length);
  // collection create via save bar
  await go('collection-new'); await p.fill('#ct', 'Under 500'); await p.check('input[name=pid][value=p1]'); await p.check('input[name=pid][value=p7]'); await W(100);
  out.saveBarShown = await p.evaluate(() => getComputedStyle(document.getElementById('savebar')).display);
  await p.click('#savebar [data-act=savebar]'); await W(400); out.collection = p.url().split('#')[1];
  // blog post create
  await go('post-new'); await p.fill('#xt', 'Test post'); await p.fill('#xb', 'Para one.\n\nPara two.'); await p.click('button.acc[form=ctform]'); await W(300);
  await go('blog'); out.blog = /Test post/.test(await p.locator('#app').innerText());
  // product create with collection
  await go('product-new'); await p.fill('#pt', 'Test Saffron Tin'); await p.fill('#pp', '650'); await p.fill('#pcost', '300'); await p.fill('#pov', 'Small, Large');
  await p.check('input[name=cols][value=col1]'); await p.click('button.btn.acc[form=pform]'); await W(400); out.saved = p.url().split('#')[1];
  out.inCol = await p.evaluate(id => JSON.parse(localStorage.getItem('haat-demo-v2')).collections.find(c => c.id === 'col1').pids.includes(id), out.saved.replace('edit-', ''));
  // theme: style from Themes page + editor save
  await go('admin-online'); await p.click('[data-act=apply-preset][data-id=Forest]'); await W(300);
  await go('admin-theme'); await p.selectOption('[data-ch=tepage]', 'product'); await W(300); await p.screenshot({ path: `${SP}/shots/theme-product.png` });
  await p.click('[data-act=te-tab][data-id=theme]'); await p.click('[data-act=te-preset][data-id=Monochrome]'); await p.click('[data-act=te-save]'); await W(300);
  await go('admin', 500); out.guide = (await p.locator('.guide').innerText().catch(() => 'no guide')).slice(0, 60).replace(/\s+/g, ' ');
  await p.click('[data-act=alerts]'); await W(200); out.alerts = (await p.locator('.mdl').innerText()).replace(/\s+/g, ' ').slice(0, 160); await p.keyboard.press('Escape');
  // segment create with live preview
  await go('segment-new'); await p.fill('#sgn', 'Pune or Delhi big'); await p.fill('#sq', 'amount_spent > 1000 AND city = Pune'); await W(200);
  out.segPreview = (await p.locator('.segbar').innerText()).replace(/\s+/g, ' ');
  await p.fill('#sq', 'bogus >> 3'); await W(150); out.segErr = await p.locator('#segres .err').innerText();
  await p.fill('#sq', 'number_of_orders >= 3'); await p.click('button.acc[form=gform]'); await W(300); out.segSaved = p.url().split('#')[1];
  await go('admin-segments'); out.segRows = await p.locator('tbody tr').count();
  await go('report-orders-time'); await p.selectOption('[data-ch=range]', '7'); await W(300); out.repRows = await p.locator('tbody tr').count();
  // campaign create + send
  await go('campaign-new'); await p.fill('#mn', 'Test blast'); await p.selectOption('#mch', 'whatsapp'); await p.fill('#mbody', 'Hello there'); await W(150);
  out.waPreview = await p.locator('#mprev .mpbub').innerText().then(t => t.slice(0, 11)); out.subHidden = await p.locator('#msubw').isHidden();
  await p.click('[data-act=msend]'); await W(200); await p.click('[data-act=confirm-ok]'); await W(400);
  out.campSent = (await p.locator('.ph').innerText()).replace(/\s+/g, ' ');
  // automation toggle + edit
  await go('admin-automations'); await p.click('[data-act=atoggle][data-id=a3]'); await W(200);
  out.autoOn = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).autos.find(a => a.id === 'a3').on);
  await go('automation-a1'); await p.fill('input[name=wait]', '6'); await p.click('button.acc[form=aform]'); await W(200);
  out.autoWait = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).autos.find(a => a.id === 'a1').wait);
  // market create
  await go('market-new'); await p.fill('#kn', 'Europe'); await p.check('input[name=countries][value=Germany]'); await p.check('input[name=countries][value=France]'); await p.selectOption('#kcur', 'EUR'); await W(150);
  out.euPrice = await p.locator('#kprev').innerText().then(t => t.replace(/\s+/g, ' ').slice(0, 40));
  out.ukTaken = await p.locator('input[name=countries][value="United Kingdom"]').isDisabled();
  await p.click('button.acc[form=kform]'); await W(300); out.market = p.url().split('#')[1];
  // round 3: order more actions, tags, cancel
  await go('order-1080'); await p.click('[data-act=pop]'); await W(100); out.popOpen = await p.locator('.pop').isVisible();
  await p.mouse.click(5, 400); await W(100); out.popClosed = await p.locator('.pop').isHidden();
  await p.fill('form[data-form=otags] input[name=t]', 'VIP'); await p.press('form[data-form=otags] input[name=t]', 'Enter'); await W(200);
  out.orderTag = await p.locator('.tagc').innerText();
  out.riskConv = await p.locator('.card:has-text("Order risk")').count() + await p.locator('.card:has-text("Conversion summary")').count();
  await p.click('[data-act=slip]'); await W(150); out.slip = await p.locator('.slip').isVisible(); await p.keyboard.press('Escape'); await W(100);
  const unf = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).orders.find(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded').no);
  await go('order-' + unf); await p.click('[data-act=pop]'); await p.click('[data-act=ocancel]'); await W(100); await p.click('[data-act=confirm-ok]'); await W(300);
  out.cancel = (await p.locator('.ph').innerText()).replace(/\s+/g, ' ');
  await go('order-1080'); await p.click('[data-act=pop]'); await p.click('[data-act=odup]'); await W(300);
  out.dup = p.url().split('#')[1] + ' items=' + await p.locator('#app .line').count();
  // products archived
  await go('admin-products'); await p.check('input[data-chk=p8]'); await W(100); await p.click('[data-act=bulk-status][data-id=archived]'); await W(200);
  await p.click('[data-act=ptab][data-id=archived]'); await W(200); out.archived = await p.locator('#ptbl tbody tr').count();
  // customer detail
  await go('customer-c3'); await p.fill('form[data-form=ctags] input[name=t]', 'Wholesale'); await p.press('form[data-form=ctags] input[name=t]', 'Enter'); await W(200);
  await p.fill('form[data-form=ccomment] input[name=m]', 'Called about bulk order'); await p.press('form[data-form=ccomment] input[name=m]', 'Enter'); await W(200);
  out.custTl = (await p.locator('.tl div').first().innerText()).slice(0, 40);
  await p.fill('form[data-form=cnote] textarea', 'Prefers WhatsApp'); await p.click('form[data-form=cnote] button'); await W(150);
  await p.uncheck('[data-csub]'); await W(150);
  out.custSaved = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('haat-demo-v2')).customers.find(c => c.id === 'c3'); return [c.tags, c.note, c.unsub].join(' / '); });
  await p.click('[data-act=custorder]'); await W(300); out.custOrder = p.url().split('#')[1] + ' cust=' + await p.locator('[data-ddcust]').inputValue();
  // round 4: settings area
  await go('settings-shipping'); await p.fill('#s4', '60'); await p.click('button.acc[form=xf]'); await W(200);
  out.shipRate = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).settings.shipping);
  await go('settings-plan'); await p.click('[data-act=chplan]'); await W(150); await p.click('[data-act=pcyc][data-id=month]'); await W(100); await p.click('[data-act=pickplan][data-id=scale]'); await W(200);
  out.plan = (await p.locator('.setx-in .card').first().innerText()).replace(/\s+/g, ' ').slice(0, 60);
  await go('settings-users'); await p.click('[data-act=staffform]'); await W(100); await p.fill('#sfn', 'Ravi Kumar'); await p.fill('#sfe', 'bad'); await p.click('form[data-form=staff] button.acc'); await W(100);
  out.staffErr = await p.locator('#sferr').innerText(); await p.fill('#sfe', 'ravi@kesar.example'); await p.click('form[data-form=staff] button.acc'); await W(200);
  out.staff = await p.locator('.setx-in tbody tr').count();
  await go('settings-policies'); await p.click('[data-act=poltpl][data-id=refund]'); await p.click('button.acc[form=xf]'); await W(200);
  out.policy = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).cfg.policies.refund.slice(0, 40));
  await go('settings-notifications'); await p.click('[data-act=npreview][data-id=order]'); await W(150); out.notif = (await p.locator('.mdl .mpsub').innerText()); await p.keyboard.press('Escape');
  await p.click('[data-act=ntoggle][data-id=lowstock]'); await W(150); out.notifOff = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).cfg.notifOff.join());
  await go('settings-taxes'); await p.fill('#s9', 'XX'); await p.click('button.acc[form=xf]'); await W(150); out.gstErr = await p.locator('#toast').innerText();
  await go('settings-locations'); await p.click('[data-act=locform]'); await p.fill('#ln', 'Mumbai warehouse'); await p.fill('#la', '7 Dock Road'); await p.fill('#lc', 'Mumbai'); await p.fill('#lp', '400001'); await p.click('form[data-form=loc] button.acc'); await W(200);
  await p.click('[data-act=defloc]'); await W(200); out.locs = (await p.locator('.setx-in').innerText()).includes('Mumbai warehouse Default');
  // round 5: index filters, sort, pages
  await go('admin-orders'); out.pager1 = await p.locator('#otbl .pager span').innerText();
  await p.click('[data-act=pg][data-id="ord|1"]'); await W(150); out.pager2 = await p.locator('#otbl .pager span').innerText();
  await p.click('.ftbar .fpill:has-text("Payment status")'); await p.check('[data-fchk="ord|pay|pending"]'); await W(150);
  out.popStays = await p.locator('.pop[data-k="ord|pay"]').isVisible();
  out.pendingOnly = await p.evaluate(() => [...document.querySelectorAll('#otbl tbody tr td:nth-child(7)')].every(td => /pending/i.test(td.innerText)));
  out.fpill = await p.locator('.fpill.on').innerText();
  await p.mouse.click(5, 500); await p.click('[data-act=fclr][data-id=ord]'); await W(150);
  await p.click('.ftbar .popw:last-child [data-act=pop]'); await p.check('[data-srt="ord|total"]'); await W(100); await p.check('[data-sdir="ord|desc"]'); await W(150);
  out.sortedDesc = await p.evaluate(() => { const v = [...document.querySelectorAll('#otbl tbody tr td:nth-child(6)')].map(td => +td.innerText.replace(/[^0-9.]/g, '')); return v.every((x, i) => !i || v[i - 1] >= x); });
  await go('admin-products'); await p.click('.ftbar .fpill:has-text("Category")'); await p.check('[data-fchk="prod|cat|Apparel"]'); await W(150);
  out.apparel = await p.locator('#ptbl tbody tr').count();
  await go('admin-customers'); await p.click('.ftbar .fpill:has-text("Location")'); await p.check('[data-fchk="cust|city|Pune"]'); await W(150);
  out.pune = await p.locator('#ctbl tbody tr').count();
  // round 6: point of sale
  await go('pos'); const st0 = await p.evaluate(() => JSON.parse(localStorage.getItem('haat-demo-v2')).products.find(x => x.id === 'p3').stock);
  await p.click('.pos-tile[data-id=p3]'); await p.click('.pos-tile[data-id=p3]'); await W(100);
  await p.click('.pos-tile[data-id=p2]'); await W(150); await p.click('[data-act=posvar][data-id="p2|M"]'); await W(100);
  await p.click('[data-act=posqty][data-id="1|1"]'); await p.click('[data-act=posqty][data-id="1|-1"]'); await W(100);
  out.posLines = await p.locator('.pos-line').count();
  await p.fill('[data-posq]', 'candle'); await W(100); out.posSearch = await p.locator('.pos-tile').count(); await p.fill('[data-posq]', '');
  await p.selectOption('[data-poscust]', 'c4'); await p.fill('#poscode', 'welcome10'); await p.click('[data-act=posdisc]'); await W(100);
  out.posTotal = await p.locator('[data-act=poscharge]').innerText();
  await p.click('[data-act=poscharge]'); await W(100); out.posDisabled = await p.locator('#posdone').isDisabled();
  await p.screenshot({ path: `${SP}/shots/pos-pay.png` });
  await p.click('[data-act=postender] >> nth=1'); await W(100); out.posChange = await p.locator('#poschg').innerText();
  await p.click('#posdone'); await W(300); await p.screenshot({ path: `${SP}/shots/pos-done.png` });
  out.posDone = (await p.locator('.pos-done').innerText()).replace(/\s+/g, ' ').slice(0, 60);
  out.posOrder = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('haat-demo-v2')), o = d.orders.find(x => x.channel === 'Point of Sale'); return [o.payment, o.fulfill, o.cid, o.code, o.items.length, d.products.find(x => x.id === 'p3').stock].join(' '); });
  out.posStockBefore = st0;
  await p.click('[data-act=posnew]'); await p.click('[data-act=posmeth][data-id=upi]').catch(() => {});
  await p.click('.pos-tile[data-id=p1]'); await p.click('[data-act=poscharge]'); await p.click('[data-act=posmeth][data-id=upi]'); await W(100); await p.screenshot({ path: `${SP}/shots/pos-upi.png` });
  await p.click('#posdone'); await W(200);
  await go('admin-pos', 400); out.posAdmin = await p.locator('#app tbody tr').count(); await p.screenshot({ path: `${SP}/shots/admin-pos2.png` });
  // mobile
  await p.setViewportSize({ width: 390, height: 844 });
  for (const r of ['admin', 'admin-orders', 'order-1050', 'admin-inventory', 'admin-finance', 'shop', 'catalog', 'item-p2', 'admin-theme', 'home', 'admin-live', 'report-sales-time', 'segment-sg1', 'admin-marketing', 'campaign-m1', 'automation-a1', 'market-mk2', 'customer-c3', 'settings-general', 'settings-users', 'admin-pos', 'pos']) { await go(r, 400); const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > 392) errs.push('OVERFLOW ' + r + ' ' + w); }
  await go('item-p2'); await p.click('[data-act=add]'); await W(200); await go('checkout', 500); const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > 392) errs.push('OVERFLOW checkout ' + w);
  await p.screenshot({ path: `${SP}/shots/m-checkout.png` });
  await go('admin', 400); await p.screenshot({ path: `${SP}/shots/m-admin.png` });
  await p.click('.tb .menu'); await W(300); await p.screenshot({ path: `${SP}/shots/m-nav.png` });
  out.mobileNavOpen = await p.evaluate(() => getComputedStyle(document.querySelector('.side2')).transform === 'none');
  console.log(JSON.stringify({ errs, ...out }, null, 1));
  await b.close();
})();
