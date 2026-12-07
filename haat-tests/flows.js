const { chromium, devices } = require('playwright');
const B='http://localhost:8765/app.html#/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[],out={};p.on('pageerror',e=>errs.push(e.message));
await ctx.route(/index\.html/, x => x.fulfill({ body: 'ext' }));
const go=async h=>{await p.goto('about:blank');await p.goto(B+h);await p.waitForTimeout(250);};
const W=()=>p.waitForTimeout(220);
// orders filter + sort
await go('orders'); const n0=await p.locator('#olist .li').count();
await p.click('[data-a=ordfilt]');await W();await p.click('#sheet [data-id="pay|pending"]');await W();
out.filterCount=await p.locator('#sheet .pf span').innerText();await p.click('#sheet [data-a=close].pb');await W();
out.filtered=[n0,await p.locator('#olist .li').count(),await p.locator('.fchips button').innerText(),await p.locator('[data-a=ordfilt] .n').innerText()];
await p.click('.fchips button');await W();out.chipCleared=await p.locator('.fchips').count();
await p.click('[data-a=ordsort]');await W();await p.click('#sheet [data-id=total]');await W();const t1=await p.locator('#olist .li .t span').first().innerText();
await p.click('#sheet [data-id=total]');await W();const t2=await p.locator('#olist .li .t span').first().innerText();out.sortTotal=[t1,t2,await p.locator('#sheet .sdir').innerText()];
await p.keyboard.press('Escape');
// product dirty state
await go('product/p2');out.pClean=[await p.locator('.tb .l').innerHTML().then(h=>h.includes('aria-label="Back"')),await p.locator('.tb .r [data-a=pmore]').count()];
await p.fill('[data-pf=title]','Indigo Tee X');await W();out.pDirty=await p.locator('.tb .r').innerText();
await p.click('[data-a=pcancel]');await W();out.discardAsk=await p.locator('#sheet h3').innerText();await p.click('[data-a=cfok]');await W();
out.afterDiscard=await p.locator('[data-pf=title]').inputValue();
await p.click('[data-a=pmore]');await W();await p.click('[data-a=pdup]');await W();out.dup=[await p.evaluate(()=>location.hash),await p.locator('[data-pf=title]').inputValue()];
await p.click('[data-a=pmore]');await W();await p.click('#sheet [data-a=pdel]');await W();await p.click('[data-a=cfok]');await W();out.del=await p.evaluate(()=>location.hash);
// products filter
await p.click('[data-a=prodfilt]');await W();await p.click('#sheet [data-id="stock|low"]');await W();out.lowStock=await p.locator('#sheet .pf span').innerText();await p.keyboard.press('Escape');
// alerts
await go('home');out.dot1=await p.locator('.hic .dot').count();await p.click('[data-a=alerts]');await W();await p.click('[data-a=readall]');await W();out.dot2=await p.locator('.hd .hic .dot').count();out.allread=await p.locator('#sheet .empty b').innerText();await p.keyboard.press('Escape');
// draft -> order
await go('draft/D1');out.draft=await p.locator('.dh h1').innerText();await p.click('[data-a=dcollect]');await W();out.draftOrder=[await p.evaluate(()=>location.hash),await p.locator('.dh p').innerText()];
await go('drafts');out.draftList=await p.locator('.li').first().getAttribute('href');
// checkouts
await go('checkouts');await p.click('.li >> nth=0');await W();out.chk=await p.locator('#sheet .ph .c').innerText();out.chkBtn=await p.locator('#sheet [data-a=chkmail]').count();await p.keyboard.press('Escape');
// fulfil with carrier
await go('fulfil/1086');await p.fill('[name=awb]','BD99887');await p.click('[data-a=carrier]');await W();await p.click('#sheet [data-id="Blue Dart"]');await W();out.turl=await p.inputValue('#turl');
await p.click('form[data-f=fulfil] button.big');await W();out.ful=await p.locator('.trk').innerText();
// customer tags + comment
await go('customer/c1');await p.click('[data-a=ctags]');await W();await p.fill('#sheet [name=tags]','vip, wholesale');await p.click('#sheet button[form=sf]');await W();out.ctags=await p.locator('.tags').innerText();
await p.fill('form[data-f=ccomment] input','Called about bulk order');await p.click('form[data-f=ccomment] button');await W();out.ccom=await p.locator('.tl .te .tx').first().innerText();
// last row reachable
await p.locator('a[href="#/order/1007"]').click({timeout:2000}).then(()=>out.lastRow='ok').catch(e=>out.lastRow='blocked');
// live view
await go('analytics');await p.click('.hd .ttl');await W();await p.click('.drop a[href="#/live"]');await W();out.live=[await p.locator('.livehero b').innerText()+' '+await p.locator('.livehero span:not(.pulse)').innerText(),await p.locator('.lcard').count()];
// tab scroll top
await go('orders');await p.evaluate(()=>document.querySelector('#scr').scrollTop=800);await p.click('#nav a[href="#/orders"]');await p.waitForTimeout(700);out.scrollTop=await p.evaluate(()=>document.querySelector('#scr').scrollTop);
// swipe close
await p.click('[data-a=ordsort]');await W();const g=await p.locator('#sheet .grab').boundingBox();await p.mouse.move(g.x+g.width/2,g.y+8);await p.mouse.down();await p.mouse.move(g.x+g.width/2,g.y+200,{steps:6});await p.mouse.up();await W();out.swipeClosed=!(await p.locator('#sheet.on').count());
console.log(JSON.stringify(out,null,1));console.log('errs',errs);await b.close()})();
