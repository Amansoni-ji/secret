{
/* Haat for phones. Shares the store with the web admin through window.HAAT (app.js in data-only mode). */
const H = window.HAAT;
const S = () => H.S;
const $ = (s, r = document) => r.querySelector(s);
const esc = H.esc, money = H.money, DAY = H.DAY;
const phone = $('#phone'), scr = $('#scr'), nav = $('#nav'), sheet = $('#sheet'), mtoast = $('#mtoast');
const MI = { chev: 'M9 6l6 6-6 6', chevd: 'M6 9l6 6 6-6', chevu: 'M6 15l6-6 6 6', dots: 'M5 12h.01M12 12h.01M19 12h.01', print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7', call: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z', clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2', plusc: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v8M8 12h8',
  hash: 'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16', live: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8',
  inv: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', disc: 'M6.5 4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM17.5 15a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM19 5L5 19', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5', web: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18', reset: 'M4 4v6h6M20 20v-6h-6M5 15a8 8 0 0 0 14 3M19 9A8 8 0 0 0 5 6',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10', regi: 'M3 4h18v12H3zM8 20h8M12 16v4M7 8h4M7 11h7', sort: 'M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4', sum: 'M4 6h16M4 12h10M4 18h6' };
const ic = (n, s = 20, w) => MI[n] ? `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || (n === 'dots' ? 3.2 : 1.8)}" stroke-linecap="round" stroke-linejoin="round"><path d="${MI[n]}"/></svg>` : H.ic(n, s);
const u = { ordTab: 'all', ordQ: '', ordSort: 'new', prodTab: 'all', prodQ: '', custQ: '', range: 30, metric: 'sales', drop: false, pd: null, no: null, pick: null, sq: '' };
const tm = H.tm, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sub = { orders: ['orders', 'drafts', 'checkouts'], products: ['products', 'inventory'], menu: ['menu', 'customers', 'analytics', 'discounts'] };

/* ---------- small pieces ---------- */
function toast(m) { mtoast.innerHTML = `<span class="ok">${ic('check', 13, 2.6)}</span>${esc(m)}`; mtoast.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => mtoast.classList.remove('on'), 2200); }
function save(m) { H.save(); if (m) toast(m); }
const thumb = (p, cls = '') => `<span class="th ${cls}">${H.art(p)}</span>`;
const payBd = o => o.cancelled ? '<span class="bd">Cancelled</span>' : o.voided ? '<span class="bd">Voided</span>' : o.payment === 'paid' ? '<span class="bd">Paid</span>' : o.payment === 'refunded' ? '<span class="bd">Refunded</span>' : '<span class="bd or">Payment pending</span>';
const fulBd = o => o.cancelled ? '' : o.fulfill === 'fulfilled' ? '<span class="bd">Fulfilled</span>' : '<span class="bd y">Unfulfilled</span>';
const shipLbl = o => o.ship === 'pickup' ? 'Picked up in store' : o.ship === 'express' ? 'Express shipping' : 'Shipping';
const custName = id => H.cust(id)?.name || 'Guest';
const pctTxt = (v, pv) => { if (!pv) return v ? '<i class="up">↑ new</i>' : '<i>—</i>'; const d = (v - pv) / pv * 100; return `<i class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '↑' : '↓'} ${Math.abs(Math.round(d))}%</i>`; };
const dayLabel = t => { const d0 = H.sod(Date.now()); if (t >= d0) return 'Today'; if (t >= d0 - DAY) return 'Yesterday'; const d = new Date(t); return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }); };
const longDate = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ' at ' + tm(t);
const stockTxt = p => { const n = H.stockOf(p), v = p.variants.length; return `<span class="m ${n === 0 ? 'zero' : n < 10 ? 'low' : ''}">${n} available${v ? ' · ' + plural(v, 'variant') : ''}</span>`; };
const prodBd = p => p.status === 'active' ? '<span class="bd ok">Active</span>' : p.status === 'archived' ? '<span class="bd">Archived</span>' : '<span class="bd in">Draft</span>';

function line(vals, prev, h = 150) {
  const all = [...vals, ...(prev || [])], mx = Math.max(1, ...all), n = vals.length, X = i => n > 1 ? i / (n - 1) * 100 : 50, Y = v => h - v / mx * (h - 6);
  const pts = a => a.map((v, i) => `${X(i).toFixed(2)},${Y(v).toFixed(1)}`).join(' ');
  return { mx, svg: `<svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${[0, .5, 1].map(f => `<line x1="0" x2="100" y1="${Y(mx * f)}" y2="${Y(mx * f)}" stroke="#ebebeb" vector-effect="non-scaling-stroke"/>`).join('')}
    <polygon points="0,${h} ${pts(vals)} 100,${h}" fill="#2c9cf0" opacity=".09"/>
    ${prev ? `<polyline points="${pts(prev)}" fill="none" stroke="#a9d3f5" stroke-width="1.6" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>` : ''}
    <polyline points="${pts(vals)}" fill="none" stroke="#2c9cf0" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>` };
}
function chartBlock(cur, prev, key, fmt) {
  const vals = cur.byDay.map(d => d[key]), pv = prev.byDay.map(d => d[key]), L = line(vals, pv), b = cur.byDay;
  const lab = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return `<div class="chart"><div class="plot">${L.svg}<span class="yl" style="top:-2px">${fmt(L.mx)}</span><span class="yl" style="bottom:2px">${fmt(0)}</span></div>
  <div class="xl"><span>${lab(b[0].ds)}</span><span>${lab(b[Math.floor(b.length / 2)].ds)}</span><span>${lab(b[b.length - 1].ds)}</span></div>
  <div class="lg"><span><i></i>Last ${u.range} days</span><span><i class="p"></i>Previous ${u.range} days</span></div></div>`;
}

/* ---------- shells ---------- */
function tabPage(key, title, right, body, opts = {}) {
  const subs = Object.entries(sub).find(([, a]) => a.includes(key)), list = subs && subs[0] !== 'menu' ? subs[1] : null;
  const back = sub.menu.includes(key) && key !== 'menu' ? `<a class="hic" href="#/menu" aria-label="Back to menu" style="margin-left:-8px">${ic('back', 22)}</a>` : '';
  return `${u.drop && list ? '<div class="scrim dd" data-a="drop"></div>' : ''}<div class="hd">${back}${opts.left || `<button class="ttl" ${list ? 'data-a="drop"' : ''}>${esc(title)}${list ? ic(u.drop ? 'chevu' : 'chevd', 20, 2.2) : ''}</button>`}<span class="sp"></span>${right}
  ${u.drop && list ? `<div class="drop">${list.map(k => `<a href="#/${k}" class="${k === key ? 'on' : ''}">${ic(DROPI[k])}${DROPN[k]}</a>`).join('')}</div>` : ''}</div>
  <div class="sh ${opts.gray ? 'gray' : ''}">${body}</div>`;
}
const DROPN = { orders: 'Orders', drafts: 'Draft orders', checkouts: 'Abandoned checkouts', products: 'Products', inventory: 'Inventory' };
const DROPI = { orders: 'inbox', drafts: 'draft', checkouts: 'cart', products: 'tag', inventory: 'inv' };
function push(title, left, right, body, sm = '') {
  return `<div class="tb"><div class="l">${left}</div><div class="c">${title}${sm ? `<small>${sm}</small>` : ''}</div><div class="r">${right}</div></div>${body}`;
}
const backBtn = to => `<a class="cb" href="#/${to}" aria-label="Back">${ic('back', 20)}</a>`;
const cancelBtn = to => `<a class="pb" href="#/${to}">Cancel</a>`;
const plusBtn = (a, label) => `<button class="hic" data-a="${a}" aria-label="${label}">${ic('plusc', 24)}</button>`;
const moreBtn = a => `<button class="hic" data-a="${a}" aria-label="More">${ic('dots', 24)}</button>`;

/* ---------- home ---------- */
function vHome() {
  const st = S().store, s = H.stats(u.range), p = H.stats(u.range, u.range), al = H.alertsList().length;
  const unf = S().orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled).length, pend = S().orders.filter(o => o.payment === 'pending' && !o.cancelled).length;
  const low = S().products.filter(x => x.status === 'active' && H.stockOf(x) < 10).length;
  const M = { sessions: ['Sessions', s.sessions, p.sessions, v => Math.round(v).toLocaleString('en-IN'), 'sessions'], sales: ['Total sales', s.total, p.total, money, 'sales'], orders: ['Orders', s.orders, p.orders, v => Math.round(v), 'orders'], conv: ['Conversion rate', s.conv, p.conv, v => v.toFixed(1) + '%', null] };
  const m = M[u.metric], key = m[4] || 'orders';
  const live = 2 + (Math.floor(Date.now() / 6e4) % 5);
  const tiles = [[unf, plural(unf, 'order') .replace(/^\d+ /, '') + ' to fulfill', 'orders', 'inbox'], [pend, 'payment' + (pend === 1 ? '' : 's') + ' to capture', 'orders', 'card'], [low, 'low stock product' + (low === 1 ? '' : 's'), 'inventory', 'inv']].filter(t => t[0]);
  return `<div class="hd"><button class="store" data-a="acct"><span class="av">${esc(H.initials(st.name))}</span>${esc(st.name)}</button><span class="sp"></span>
    <button class="hic" data-a="alerts" aria-label="Alerts">${ic('bell', 22)}${al ? '<i class="dot"></i>' : ''}</button><button class="hic" data-a="acct" aria-label="Account"><span class="av me">${esc(H.initials(S().settings.email.split('@')[0].replace(/\W/g, ' ')))}</span></button></div>
  <div class="sh"><div class="hrow"><button class="pill" data-a="range">Last ${u.range === 1 ? 'day' : u.range + ' days'}${ic('chevd', 16)}</button><a class="pill" href="#/analytics"><span class="lv"></span>${live} visitors right now</a></div>
  <div class="mets">${Object.entries(M).map(([k, [l, v, pv, f]]) => `<button class="met ${k === u.metric ? 'on' : ''}" data-a="metric" data-id="${k}"><span>${l}</span><b>${f(v)}</b>${pctTxt(v, pv)}</button>`).join('')}</div>
  ${u.metric === 'conv' ? chartBlock({ byDay: s.byDay.map(d => ({ ...d, c: d.sessions ? d.orders / d.sessions * 100 : 0 })) }, { byDay: p.byDay.map(d => ({ ...d, c: d.sessions ? d.orders / d.sessions * 100 : 0 })) }, 'c', v => v.toFixed(1) + '%') : chartBlock(s, p, key, key === 'sales' ? v => money(Math.round(v)) : v => Math.round(v))}
  ${tiles.length ? `<div class="tiles">${tiles.map(([n, l, h, i]) => `<a class="tile" href="#/${h}" ${h === 'orders' && i === 'inbox' ? 'data-a="tab" data-id="unfulfilled"' : h === 'orders' ? 'data-a="tab" data-id="unpaid"' : ''}>${ic(i, 18)}<b>${n}</b><span>${l}</span></a>`).join('')}</div>` : ''}
  <div class="done">${ic('check', 22)}<b>That's it for now</b>Check back later for more about how your store is doing.</div></div>`;
}

/* ---------- orders ---------- */
const OTABS = [['all', 'All'], ['unfulfilled', 'Unfulfilled'], ['unpaid', 'Unpaid'], ['fulfilled', 'Fulfilled'], ['refunded', 'Refunded']];
const OSORT = { new: ['Date', 'Newest first', (a, b) => b.date - a.date], old: ['Date', 'Oldest first', (a, b) => a.date - b.date], hi: ['Total', 'Highest first', (a, b) => b.total - a.total], lo: ['Total', 'Lowest first', (a, b) => a.total - b.total], cust: ['Customer', 'A to Z', (a, b) => custName(a.cid).localeCompare(custName(b.cid))] };
function ordRows() {
  const q = u.ordQ.trim().toLowerCase();
  return S().orders.filter(o => u.ordTab === 'all' || (u.ordTab === 'unfulfilled' ? o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled : u.ordTab === 'unpaid' ? o.payment === 'pending' && !o.cancelled : u.ordTab === 'fulfilled' ? o.fulfill === 'fulfilled' : o.payment === 'refunded'))
    .filter(o => !q || ('#' + o.no + ' ' + custName(o.cid) + ' ' + o.channel).toLowerCase().includes(q)).sort(OSORT[u.ordSort][2]);
}
function ordList() {
  const rows = ordRows().slice(0, 60); let last = '';
  if (!rows.length) return `<div class="empty">${ic('inbox', 28)}<b>No orders found</b>Try another tab or search.</div>`;
  const byDate = u.ordSort === 'new' || u.ordSort === 'old';
  return rows.map(o => { const g = dayLabel(o.date), hd = byDate && g !== last ? `<div class="grp">${g}</div>` : ''; last = g;
    return `${hd}<a class="li" href="#/order/${o.no}"><div class="t"><b>#${o.no}</b><span>${money(o.total)}</span></div><div class="m">${esc(custName(o.cid))} • ${plural(H.itemsCount(o), 'item')} • ${byDate ? tm(o.date) : dayLabel(o.date)}</div><div class="bs">${fulBd(o)}${payBd(o)}</div><div class="s">${shipLbl(o)}</div></a>`; }).join('');
}
function vOrders() {
  return tabPage('orders', 'Orders', plusBtn('neworder', 'Create order') + moreBtn('ordmore'), `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="ordQ" value="${esc(u.ordQ)}" placeholder="Search" aria-label="Search orders"></label><button class="cbtn" data-a="ordsort" aria-label="Sort">${ic('sort', 18)}${u.ordSort !== 'new' ? '<span class="n">1</span>' : ''}</button></div>
  <div class="chips">${OTABS.map(([k, l]) => `<button class="${k === u.ordTab ? 'on' : ''}" data-a="tab" data-id="${k}">${l}</button>`).join('')}</div><div id="olist">${ordList()}</div>`);
}
function vDrafts() {
  const ds = [...S().drafts].sort((a, b) => b.created - a.created);
  return tabPage('drafts', 'Draft orders', plusBtn('neworder', 'Create order'), ds.length ? `<div class="grp" style="margin-top:12px">${ds.length} open</div>` + ds.map(d => { const T = H.totals(d.items, d.code, d.ship); const n = d.items.reduce((a, i) => a + i.qty, 0);
    return `<a class="li" href="index.html#draft-${esc(d.id)}" target="_blank" rel="noopener"><div class="t"><b>#${esc(d.id)} <span class="bd ${d.status === 'open' ? 'or' : ''}">${d.status === 'open' ? 'Open' : 'Completed'}</span></b><span>${money(T.total)}</span></div><div class="m">${esc(custName(d.cid))} • ${plural(n, 'item')} • ${dayLabel(d.created)}</div></a>`; }).join('') : `<div class="empty">${ic('draft', 28)}<b>No draft orders</b>Drafts you start on the web show up here.</div>`);
}
function vCheckouts() {
  const cs = [...S().checkouts].sort((a, b) => b.date - a.date);
  return tabPage('checkouts', 'Abandoned checkouts', '', `<div style="height:12px"></div>` + cs.map(c => { const T = H.totals(c.items, '', 'standard');
    return `<div class="li" style="cursor:default"><div class="t"><b>#${esc(c.id)}</b><span>${money(T.total)}</span></div><div class="m">${esc(c.name)} • ${dayLabel(c.date)}</div><div class="bs">${c.recovered ? '<span class="bd ok">Recovered</span>' : '<span class="bd">Not recovered</span>'}</div></div>`; }).join(''));
}

function vOrder(no) {
  const o = S().orders.find(x => x.no === +no); if (!o) return push('Order', backBtn('orders'), '', `<div class="empty"><b>Order not found</b></div>`);
  const c = H.cust(o.cid), n = H.itemsCount(o), canFul = o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled;
  const risk = o.total > 3000 ? 1 : 0;
  return push('', backBtn('orders'), `<button class="cb" data-a="print" aria-label="Print">${ic('print', 20)}</button><button class="cb" data-a="omore" data-id="${o.no}" aria-label="More actions">${ic('dots', 20)}</button>`,
  `<div class="dh"><h1>#${o.no} ${fulBd(o)}${payBd(o)}</h1><p>${longDate(o.date)} • ${esc(o.channel)}</p></div>
  <div class="sec"><h2>Customer</h2>${c ? `<a class="row" href="#/customer/${c.id}" style="padding-top:0"><span class="x"><span>${esc(c.name)}</span><small>${plural(H.custStats(c).n, 'order')}</small></span>${ic('chev', 18)}</a>
    <div class="btns"><a class="ob" href="mailto:${esc(c.email)}">${ic('mail', 18)}Email</a><a class="ob" href="tel:${esc(c.phone)}">${ic('call', 18)}Phone</a></div>
    ${o.ship === 'pickup' ? '<div class="lbl">Delivery</div>Picked up in store' : `<div class="lbl">Shipping address</div><div class="addr"><span>${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city)}, India</span><button class="cb" data-a="copy" data-id="${esc(c.name + ', ' + (c.address || '') + ', ' + c.city)}" aria-label="Copy address">${ic('clip', 18)}</button></div>`}` : '<p class="m">No customer</p>'}
    ${o.note ? `<div class="note"><small>Note from customer</small>${esc(o.note)}</div>` : ''}</div>
  <div class="sec"><h2>${o.fulfill === 'fulfilled' ? `<span class="bd xl">${ic('inbox', 16)}Fulfilled (${n})</span>` : o.cancelled ? `<span class="bd xl">Cancelled</span>` : `<span class="bd xl y">${ic('inbox', 16)}Unfulfilled (${n})</span>`}<span class="sp"></span></h2>
    <p class="m" style="margin:-4px 0 8px;font-size:13px;color:var(--mute)">${shipLbl(o)} • Pune studio</p>
    ${o.tracking ? `<div class="trk"><small>Tracking number</small><a href="#/order/${o.no}" data-a="copy" data-id="${esc(o.tracking)}">${esc(o.carrier || 'Delhivery')} • ${esc(o.tracking)}</a></div>` : ''}
    ${o.items.map(i => `<div class="it">${thumb(i, 'lg')}<span><b>${esc(i.title)}</b>${i.variant ? `<span class="bd">${esc(i.variant)}</span>` : ''}<span class="m" style="display:block">${money(i.price)}</span></span><span class="q">× ${i.qty}</span></div>`).join('')}
    ${canFul ? `<a class="big" href="#/fulfil/${o.no}" style="margin-top:8px">Mark as fulfilled</a>` : ''}</div>
  <div class="sec"><h2><span class="bd xl">${o.payment === 'paid' ? 'Paid' : o.payment === 'refunded' ? 'Refunded' : 'Payment pending'}</span></h2>
    <div class="kv"><span>Subtotal <span class="m" style="color:var(--mute)">· ${plural(n, 'item')}</span></span><span>${money(o.sub)}</span></div>
    ${o.disc ? `<div class="kv"><span>Discount${o.code ? ' · ' + esc(o.code) : ''}</span><span>−${money(o.disc)}</span></div>` : ''}
    <div class="kv"><span>Shipping</span><span>${money(o.shipping)}</span></div><div class="kv"><span>GST ${S().settings.tax}%</span><span>${money(o.tax)}</span></div>
    <div class="kv tot"><span>Total</span><span>${money(o.total)}</span></div>
    <div class="kv"><span>${o.payment === 'pending' ? 'Balance due' : o.payment === 'refunded' ? 'Refunded' : 'Paid'}</span><span>${money(o.total)}</span></div>
    ${o.payment === 'pending' && !o.cancelled ? `<button class="big" data-a="markpaid" data-id="${o.no}" style="margin-top:10px">Mark as paid</button>` : ''}</div>
  <div class="sec"><h2>Tags<span class="sp"></span><button class="lnk" data-a="tags" data-id="${o.no}">${(o.tags || []).length ? 'Edit' : 'Add'}</button></h2>${(o.tags || []).length ? `<div class="tags">${o.tags.map(t => `<span class="bd">${esc(t)}</span>`).join('')}</div>` : '<span style="color:var(--mute)">No tags</span>'}
    <div class="lbl" style="margin-top:14px">Order risk</div><div class="risk"><i class="on"></i><i class="${risk ? 'on' : ''}"></i><i></i></div><div class="kv" style="font-size:12px;color:var(--mute)"><span>Low</span><span>${risk ? 'Medium' : 'Low'} risk</span><span>High</span></div></div>
  <div class="sec"><h2>Timeline</h2><form class="cmt" data-f="comment" data-id="${o.no}"><input name="m" placeholder="Leave a comment" aria-label="Comment" autocomplete="off"><button class="pb dk">Post</button></form>
    <p style="font-size:12px;color:var(--mute);margin:6px 0 10px">Only you and other staff can see comments</p>
    <div class="tl">${[...o.events].sort((a, b) => b.t - a.t).map(e => `<div>${esc(e.m)}<small>${H.fdate(e.t)}</small></div>`).join('')}</div></div>`);
}
function vFulfil(no) {
  const o = S().orders.find(x => x.no === +no), c = o && H.cust(o.cid); if (!o) return vOrder(no);
  return push('Mark as fulfilled', cancelBtn('order/' + o.no), '', `<form data-f="fulfil" data-id="${o.no}">
  <div class="sec" style="border-top:0"><h2>Shipping address</h2>${c ? `${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city)}, India` : 'No address'}</div>
  <div class="sec"><h2>Items</h2>${o.items.map(i => `<div class="it">${thumb(i)}<span><b>${esc(i.title)}</b><span class="m">${esc(i.variant || '')}</span></span><span class="q">× ${i.qty}</span></div>`).join('')}</div>
  <div class="sec"><h2>Tracking information</h2><label class="fld"><span>Tracking number</span><input name="awb" autocomplete="off" inputmode="text" placeholder=" "></label>
    <label class="fld sel"><span>Shipping carrier</span><select name="carrier">${['Delhivery', 'Blue Dart', 'DTDC', 'Ekart', 'India Post', 'Shiprocket'].map(x => `<option>${x}</option>`).join('')}</select></label>
    <div class="tgrow"><span>Send notification to customer</span><label class="tog"><input type="checkbox" name="notify" checked aria-label="Send notification"><i></i></label></div></div>
  <div class="sec"><button class="big">Mark as fulfilled</button><a class="big wh" style="margin-top:8px" href="index.html#order-${o.no}" target="_blank" rel="noopener">Print packing slip</a></div></form>`, '#' + o.no);
}

/* ---------- new order ---------- */
function newOrder() { if (!u.no) u.no = { items: [], cid: '', code: '', ship: 'standard', later: false }; return u.no; }
function vNewOrder() {
  const D = newOrder(), T = H.totals(D.items, D.code, D.ship), c = D.cid && H.cust(D.cid), n = D.items.reduce((a, i) => a + i.qty, 0);
  return push('Create order', `<button class="pb" data-a="nocancel">Cancel</button>`, '', `
  <div class="sec" style="border-top:0"><h2>Products<span class="sp"></span>${D.items.length ? `<button class="lnk" data-a="pick">Add</button>` : ''}</h2>
    ${D.items.length ? D.items.map((i, k) => `<div class="line">${thumb(i)}<div><b style="font-weight:600">${esc(i.title)}</b>${i.variant ? ` <span class="bd">${esc(i.variant)}</span>` : ''}<div class="sub"><span style="color:var(--link)">${money(i.price)}</span><span class="step"><button type="button" data-a="noq" data-id="${k}|-1" aria-label="Less">${H.ic('minus', 16)}</button><input value="${i.qty}" data-noq="${k}" inputmode="numeric" aria-label="Quantity"><button type="button" data-a="noq" data-id="${k}|1" aria-label="More">${H.ic('plus', 16)}</button></span></div></div><button class="rm" data-a="norm" data-id="${k}" aria-label="Remove">${H.ic('x', 18)}</button></div>`).join('')
      : `<div class="btns" style="grid-template-columns:1fr"><button class="ob" data-a="pick">${ic('search', 18)}Add products</button></div>`}</div>
  <div class="sec"><h2>Customer</h2>${c ? `<button class="row" data-a="pickc" style="padding-top:0"><span class="x"><span style="color:var(--link)">${esc(c.name)}</span><small>${esc(c.email)} • ${esc(c.city)}</small></span>${ic('chev', 18)}</button>` : `<button class="row" data-a="pickc" style="padding:4px 0">${ic('plusc', 20)}<span class="x">Add customer</span>${ic('chev', 18)}</button>`}</div>
  <div class="sec"><h2>Payment</h2><div class="kv"><span>Subtotal${n ? ` <span style="color:var(--mute)">· ${plural(n, 'item')}</span>` : ''}</span><span>${money(T.sub)}</span></div>
    <div class="kv"><span>Discount<br><button class="lnkb" data-a="nodisc">${T.code ? esc(T.code) + ' · change' : D.code ? 'Code not valid · change' : 'Add discount'}</button></span><span>${T.disc ? '−' + money(T.disc) : money(0)}</span></div>
    <div class="kv"><span>Shipping<br><button class="lnkb" data-a="noship">${({ standard: 'Standard', express: 'Express', free: 'Free shipping', pickup: 'Pickup in store' })[D.ship]}</button></span><span>${money(T.shipping)}</span></div>
    <div class="kv"><span>GST ${S().settings.tax}%</span><span>${money(T.tax)}</span></div><div class="kv tot"><span>Total</span><span>${money(T.total)}</span></div>
    <div class="tgrow"><span>Payment due later</span><label class="tog"><input type="checkbox" data-chg="later" ${D.later ? 'checked' : ''} aria-label="Payment due later"><i></i></label></div></div>
  <div class="sec"><button class="big" data-a="nocreate" ${D.items.length ? '' : 'disabled'}>${D.later ? 'Create order' : 'Collect payment · ' + money(T.total)}</button></div>`);
}
function pickSheet() {
  const q = (u.pq || '').toLowerCase(), sel = u.pick, ps = S().products.filter(p => p.status === 'active' && (!q || p.title.toLowerCase().includes(q)));
  const row = (p, v) => { const key = p.id + '|' + (v ? v.name : ''), st = v ? +v.stock : H.stockOf(p), on = sel.has(key);
    return v ? `<label class="ck sub"><input type="checkbox" data-pk="${esc(key)}" ${on ? 'checked' : ''}><span><b>${esc(v.name)}</b><small class="${st ? '' : 'warn'}">${st} available</small></span><span>${money(v.price ?? p.price)}</span></label>`
      : `<label class="ck"><input type="checkbox" data-pk="${esc(key)}" ${on ? 'checked' : ''}>${thumb(p)}<span><b>${esc(p.title)}</b><small class="${st ? '' : 'warn'}">${st} available</small></span><span>${money(p.price)}</span></label>`; };
  return `<div class="ph"><button class="pb" data-a="close">Cancel</button><span class="c">Add products</span><span class="r"></span></div>
  <div class="pb2"><label class="srch" style="margin-bottom:8px">${ic('search', 18)}<input data-in="pq" value="${esc(u.pq || '')}" placeholder="Search products" aria-label="Search products"></label><div id="pkl">${pickList()}</div></div>
  <div class="pf"><span>${plural(sel.size, 'product')} selected</span><button class="pb dk" data-a="pickdone">Add to order</button></div>`;
}
function pickList() {
  const q = (u.pq || '').toLowerCase(), sel = u.pick, ps = S().products.filter(p => p.status === 'active' && (!q || p.title.toLowerCase().includes(q)));
  const row = (p, v) => { const key = p.id + '|' + (v ? v.name : ''), st = v ? +v.stock : H.stockOf(p), on = sel.has(key);
    return v ? `<label class="ck sub"><input type="checkbox" data-pk="${esc(key)}" ${on ? 'checked' : ''}><span><b>${esc(v.name)}</b><small class="${st ? '' : 'warn'}">${st} available</small></span><span>${money(v.price ?? p.price)}</span></label>`
      : `<label class="ck"><input type="checkbox" data-pk="${esc(key)}" ${on ? 'checked' : ''}>${thumb(p)}<span><b>${esc(p.title)}</b><small class="${st ? '' : 'warn'}">${st} available</small></span><span>${money(p.price)}</span></label>`; };
  return ps.map(p => p.variants.length ? `<div class="ck" style="grid-template-columns:44px minmax(0,1fr);cursor:default">${thumb(p)}<span><b>${esc(p.title)}</b><small>${plural(p.variants.length, 'variant')}</small></span></div>` + p.variants.map(v => row(p, v)).join('') : row(p)).join('') || '<div class="empty">No products match</div>';
}

/* ---------- products ---------- */
function vProducts() {
  const q = u.prodQ.trim().toLowerCase(), rows = S().products.filter(p => (u.prodTab === 'all' || p.status === u.prodTab) && (!q || (p.title + ' ' + p.sku + ' ' + p.type).toLowerCase().includes(q))).sort((a, b) => b.created - a.created);
  return tabPage('products', 'Products', plusBtn('newprod', 'Add product') + moreBtn('prodmore'), `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="prodQ" value="${esc(u.prodQ)}" placeholder="Search" aria-label="Search products"></label><button class="cbtn" data-a="scan" aria-label="Scan barcode">${ic('scan', 18)}</button></div>
  <div class="chips">${[['all', 'All'], ['active', 'Active'], ['draft', 'Draft'], ['archived', 'Archived']].map(([k, l]) => `<button class="${k === u.prodTab ? 'on' : ''}" data-a="ptab" data-id="${k}">${l}</button>`).join('')}</div>
  <div id="plist">${rows.map(p => `<a class="pr" href="#/product/${p.id}">${thumb(p)}<span><b>${esc(p.title)}</b>${stockTxt(p)}</span>${prodBd(p)}</a>`).join('') || `<div class="empty">${ic('tag', 28)}<b>No products found</b>Try another tab or search.</div>`}</div>`);
}
function blankProduct() { return { id: '', title: '', kind: 'jar', color: '#c98b5a', price: 0, compare: 0, cost: 0, stock: 0, sku: '', status: 'draft', type: '', vendor: S().store.name, tags: [], desc: '', img: '', option: '', variants: [], created: Date.now() }; }
function vProduct(id) {
  if (!u.pd || u.pd.key !== id) { const p = id === 'new' ? blankProduct() : H.prod(id); if (!p) return push('Product', backBtn('products'), '', '<div class="empty"><b>Product not found</b></div>'); u.pd = { key: id, p: JSON.parse(JSON.stringify(p)), cols: S().collections.filter(c => c.pids.includes(p.id)).map(c => c.id) }; }
  const p = u.pd.p, KINDS = ['jar', 'tee', 'mug', 'bag', 'bottle', 'candle'], stock = H.stockOf(p);
  return push(esc(p.title || 'Add product'), cancelBtn('products'), `<button class="pb dk" data-a="psave">Save</button>`, `<form id="pf" data-f="psave" onsubmit="return false">
  <div class="sec" style="border-top:0;padding-top:4px"><button type="button" class="row" data-a="pstatus" style="padding:4px 0 12px"><span class="x"><b style="font-weight:650">Product status</b></span>${prodBd(p)}${ic('chev', 18)}</button>
    <h2>Media<span class="sp"></span></h2><div class="media">${thumb(p)}${KINDS.filter(k => k !== p.kind).slice(0, 2).map(k => `<button type="button" class="th" data-a="pkind" data-id="${k}" aria-label="Use ${k} picture" style="opacity:.55;border:0;cursor:pointer;width:112px;height:112px;border-radius:14px">${H.art({ ...p, kind: k })}</button>`).join('')}<label class="addm">Colour<br><input type="color" data-pc value="${esc(p.color)}" style="width:44px;height:30px;border:0;background:none;margin-top:6px"></label></div>
    <input class="ttin" data-pf="title" value="${esc(p.title)}" placeholder="Product title" aria-label="Product title" style="margin-top:12px">
    <label class="fld" style="margin-top:10px"><span>Description</span><textarea data-pf="desc" rows="3">${esc(p.desc)}</textarea></label>
    <div class="two"><label class="fld"><span>Price (${esc(S().settings.cur)})</span><input data-pf="price" inputmode="decimal" value="${p.price || ''}"></label><label class="fld"><span>Compare-at price</span><input data-pf="compare" inputmode="decimal" value="${p.compare || ''}"></label></div>
    <label class="fld"><span>Cost per item</span><input data-pf="cost" inputmode="decimal" value="${p.cost || ''}"></label>
    ${p.price > 0 && p.cost > 0 ? `<p style="margin:-4px 0 0;font-size:13px;color:var(--mute)">Profit ${money(p.price - p.cost)} per item · margin ${((p.price - p.cost) / p.price * 100).toFixed(1)}%</p>` : ''}</div>
  <div class="sec"><h2>Publishing<span class="sp"></span></h2><div class="row" style="cursor:default;padding-top:0">${ic('web', 18)}<span class="x">Online Store, Point of Sale<small>${p.status === 'active' ? 'Visible in your store' : 'Hidden until the product is active'}</small></span></div></div>
  <div class="sec"><h2>${p.variants.length ? 'Variants' : 'Inventory'}<span class="sp"></span><span style="font-size:14px;font-weight:500;color:var(--mute)">${stock} available</span></h2>
    ${p.variants.length ? p.variants.map((v, k) => `<div class="vr"><span><b style="font-weight:600">${esc(p.option || 'Option')}: ${esc(v.name)}</b><small>${money(v.price ?? p.price)}</small></span>${stepper('pv' + k, v.stock)}</div>`).join('') : `<div class="vr"><span>Available<small>Pune studio</small></span>${stepper('ps', p.stock)}</div>`}
    <label class="fld" style="margin-top:12px"><span>SKU</span><input data-pf="sku" value="${esc(p.sku)}" autocomplete="off"></label></div>
  <div class="sec" style="padding-top:4px">${[['tag', 'Type', p.type || 'Not set', 'ptype'], ['store', 'Vendor', p.vendor || 'Not set', 'pvendor'], ['layers', 'Collections', S().collections.filter(c => u.pd.cols.includes(c.id)).map(c => c.title).join(', ') || 'None', 'pcols'], ['hash', 'Tags', (p.tags || []).join(', ') || 'None', 'ptags']].map(([i, l, v, a]) => `<button type="button" class="row" data-a="${a}">${ic(i, 20)}<span class="x">${l}<small>${esc(v)}</small></span>${ic('chev', 18)}</button>`).join('')}</div>
  ${id !== 'new' ? `<div class="sec"><a class="big wh" href="index.html#item-${esc(p.id)}" target="_blank" rel="noopener">${ic('eye', 18)}View in store</a></div>` : ''}</form>`);
}
const stepper = (k, v) => `<span class="step"><button type="button" data-a="stp" data-id="${k}|-1" aria-label="Less" ${+v > 0 ? '' : 'disabled'}>${H.ic('minus', 16)}</button><input value="${+v || 0}" data-stp="${k}" inputmode="numeric" aria-label="Quantity"><button type="button" data-a="stp" data-id="${k}|1" aria-label="More">${H.ic('plus', 16)}</button></span>`;
function vInventory() {
  const rows = []; S().products.filter(p => p.status !== 'archived').forEach(p => p.variants.length ? p.variants.forEach((v, k) => rows.push([p, v, k])) : rows.push([p, null, -1]));
  return tabPage('inventory', 'Inventory', '', `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="invQ" value="${esc(u.invQ || '')}" placeholder="Search" aria-label="Search inventory"></label></div>
  ${rows.filter(([p]) => !u.invQ || p.title.toLowerCase().includes(u.invQ.toLowerCase())).map(([p, v, k]) => { const n = v ? +v.stock : +p.stock; return `<div class="pr" style="cursor:default">${thumb(p)}<span><b>${esc(p.title)}</b><span class="m ${n === 0 ? 'zero' : n < 10 ? 'low' : ''}">${v ? esc(v.name) + ' · ' : ''}${esc(p.sku)}</span></span><span class="step"><input value="${n}" data-inv="${p.id}|${k}" inputmode="numeric" aria-label="Available for ${esc(p.title)}${v ? ' ' + esc(v.name) : ''}" style="width:72px;background:#fff;box-shadow:inset 0 0 0 1px #d4d4d4"></span></div>`; }).join('')}
  <p style="padding:12px;color:var(--mute);font-size:13px;margin:0">Type a new count and it saves when you leave the box.</p>`);
}

/* ---------- customers ---------- */
function vCustomers() {
  const q = u.custQ.trim().toLowerCase(), rows = S().customers.map(c => ({ c, ...H.custStats(c) })).filter(r => !q || (r.c.name + ' ' + r.c.email + ' ' + r.c.city).toLowerCase().includes(q)).sort((a, b) => b.spent - a.spent);
  return tabPage('customers', 'Customers', plusBtn('newcust', 'Add customer'), `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="custQ" value="${esc(u.custQ)}" placeholder="Search" aria-label="Search customers"></label></div>
  <div id="clist">${rows.map(r => `<a class="li" href="#/customer/${r.c.id}"><div class="t"><b style="font-weight:600">${esc(r.c.name)}</b>${r.c.unsub ? '' : '<span class="bd ok">Subscribed</span>'}</div><div class="m">${esc(r.c.city)}</div><div class="m">${money(r.spent)} • ${plural(r.n, 'order')}</div>${r.c.note ? `<div class="m" style="color:var(--mute);display:flex;gap:6px;align-items:center">${ic('doc', 14)}${esc(r.c.note)}</div>` : ''}</a>`).join('') || `<div class="empty"><b>No customers found</b></div>`}</div>`);
}
function vCustomer(id) {
  const c = H.cust(id); if (!c) return push('Customer', backBtn('customers'), '', '<div class="empty"><b>Customer not found</b></div>');
  const st = H.custStats(c), os = S().orders.filter(o => o.cid === c.id).sort((a, b) => b.date - a.date);
  return push('', backBtn('customers'), `<button class="cb" data-a="cmore" data-id="${c.id}" aria-label="More">${ic('dots', 20)}</button>`, `<div class="dh"><h1>${esc(c.name)}</h1><p>Since ${new Date(c.created || os[os.length - 1]?.date || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • ${esc(c.city)}, India</p>
    <div class="bs" style="display:flex;gap:6px;margin-top:8px">${c.unsub ? '<span class="bd y">No marketing</span>' : '<span class="bd ok">Subscribed</span>'}${st.n >= 8 ? '<span class="bd in">Loyal customer</span>' : ''}</div></div>
  <div class="sec"><h2>Insights</h2><div class="kv"><span>Total spend</span><span>${money(st.spent)}</span></div><div class="kv"><span>Last order</span><span>${st.last ? dayLabel(st.last) : '—'}</span></div><div class="kv"><span>Total orders</span><span>${st.n}</span></div><div class="kv"><span>Average order</span><span>${st.n ? money(Math.round(st.spent / st.n)) : '—'}</span></div></div>
  <div class="sec"><h2>Contact information</h2><div class="btns" style="margin-top:0"><a class="ob" href="mailto:${esc(c.email)}">${ic('mail', 18)}Email</a><a class="ob" href="tel:${esc(c.phone)}">${ic('call', 18)}Phone</a></div>
    <div class="lbl">${esc(c.email)} • ${esc(c.phone)}</div><div class="lbl" style="margin-top:10px">Default address</div><div class="addr"><span>${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city)}, India</span><button class="cb" data-a="copy" data-id="${esc(c.name + ', ' + (c.address || '') + ', ' + c.city)}" aria-label="Copy address">${ic('clip', 18)}</button></div></div>
  <div class="sec"><h2>Note<span class="sp"></span><button class="lnk" data-a="cnote" data-id="${c.id}">Edit</button></h2>${c.note ? esc(c.note) : '<span style="color:var(--mute)">No note yet</span>'}</div>
  <div class="sec"><h2>Email marketing</h2><div class="tgrow" style="padding:0"><span>Subscribed to email</span><label class="tog"><input type="checkbox" data-csub="${c.id}" ${c.unsub ? '' : 'checked'} aria-label="Subscribed to email"><i></i></label></div></div>
  <div class="sec" style="padding-bottom:0"><h2>Order history<span class="sp"></span><button class="lnk" data-a="custorder" data-id="${c.id}">Create order</button></h2><p style="margin:-6px 0 4px;font-size:13px;color:var(--mute)">${plural(os.length, 'order')}</p></div>
  ${os.slice(0, 20).map(o => `<a class="li" href="#/order/${o.no}"><div class="t"><b>#${o.no}</b><span>${money(o.total)}</span></div><div class="m">${plural(H.itemsCount(o), 'item')} • ${dayLabel(o.date)} at ${tm(o.date)}</div><div class="bs">${fulBd(o)}${payBd(o)}</div></a>`).join('')}`);
}

/* ---------- menu, analytics, discounts ---------- */
function vMenu() {
  const g = (h, rows) => `<div class="mg">${h ? `<h3>${h}</h3>` : ''}${rows.map(([i, l, to, sm, ext]) => `<a class="row" href="${ext ? to : '#/' + to}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${ic(i, 20)}<span class="x">${l}${sm ? `<small>${sm}</small>` : ''}</span>${ic(ext ? 'ext' : 'chev', 16)}</a>`).join('')}</div>`;
  const disc = S().discounts.filter(d => d.active).length;
  return tabPage('menu', 'Menu', '', g('', [['user', 'Customers', 'customers', plural(S().customers.length, 'customer')], ['chart', 'Analytics', 'analytics', 'Sales, sessions and channels'], ['disc', 'Discounts', 'discounts', disc + ' active'], ['inv', 'Inventory', 'inventory'], ['draft', 'Draft orders', 'drafts'], ['cart', 'Abandoned checkouts', 'checkouts']])
    + g('Sales channels', [['store', 'Online Store', 'index.html#shop', 'Open your store', 1], ['regi', 'Point of Sale', 'index.html#pos', 'Open the register', 1]])
    + g('Store', [['gear', 'Settings', 'index.html#settings-general', '', 1], ['desk', 'Web admin', 'index.html#admin', 'Everything else, on a bigger screen', 1]])
    + `<div class="mg" style="border:0"><button class="row" data-a="reset">${ic('reset', 20)}<span class="x">Reset demo data<small>Put back the sample store and orders</small></span></button></div>`);
}
function vAnalytics() {
  const s = H.stats(u.range), p = H.stats(u.range, u.range);
  const spark = (a, b) => `<div class="spk">${line(a, b, 36).svg}</div>`;
  const cards = [['Gross sales', money(s.gross), s.gross, p.gross, s.byDay.map(d => d.sales), p.byDay.map(d => d.sales)], ['Orders', s.orders, s.orders, p.orders, s.byDay.map(d => d.orders), p.byDay.map(d => d.orders)], ['Sessions', s.sessions.toLocaleString('en-IN'), s.sessions, p.sessions, s.byDay.map(d => d.sessions), p.byDay.map(d => d.sessions)], ['Conversion rate', s.conv.toFixed(2) + '%', s.conv, p.conv, s.byDay.map(d => d.sessions ? d.orders / d.sessions : 0), p.byDay.map(d => d.sessions ? d.orders / d.sessions : 0)]];
  const ch = {}; s.os.filter(o => o.payment !== 'refunded').forEach(o => ch[o.channel] = (ch[o.channel] || 0) + o.total); const chs = Object.entries(ch).sort((a, b) => b[1] - a[1]), cmx = Math.max(1, ...chs.map(x => x[1]));
  const pr = {}; s.os.filter(o => o.payment !== 'refunded').forEach(o => o.items.forEach(i => pr[i.title] = (pr[i.title] || 0) + i.price * i.qty)); const prs = Object.entries(pr).sort((a, b) => b[1] - a[1]).slice(0, 5), pmx = Math.max(1, ...prs.map(x => x[1]));
  return tabPage('analytics', 'Analytics', `<button class="pill" data-a="range" style="background:#ffffff22;color:#fff">${u.range === 1 ? 'Today' : u.range + ' days'}${ic('chevd', 16)}</button>`, `<div style="height:8px"></div>
  ${cards.map(([l, v, a, b, sa, sb]) => `<div class="acard sm"><div><h3>${l}</h3><div class="v"><b>${v}</b>${pctTxt(a, b)}</div></div>${spark(sa, sb)}</div>`).join('')}
  <div class="acard"><h3>Total sales over time</h3><div class="v" style="margin-bottom:8px"><b>${money(s.total)}</b>${pctTxt(s.total, p.total)}</div>${chartBlock(s, p, 'sales', v => money(Math.round(v)))}</div>
  <div class="acard brk"><h3>Total sales breakdown</h3><div style="margin-top:8px">${[['Gross sales', s.gross], ['Discounts', -s.disc], ['Returns', -s.ret], ['Net sales', s.net], ['Shipping charges', s.ship], ['Taxes', s.tax]].map(([l, v]) => `<div class="kv"><span>${l}</span><span>${v < 0 ? '−' + money(-v) : money(v)}</span></div>`).join('')}<div class="kv tot" style="border-bottom:0"><span style="color:inherit">Total sales</span><span>${money(s.total)}</span></div></div></div>
  <div class="acard"><h3>Total sales by sales channel</h3><div class="bars">${chs.map(([k, v]) => `<div><span class="bt"><span>${esc(k)}</span><span>${money(Math.round(v))}</span></span><i style="width:${v / cmx * 100}%"></i></div>`).join('') || '<p>No sales in this period</p>'}</div></div>
  <div class="acard" style="border:0"><h3>Total sales by product</h3><div class="bars">${prs.map(([k, v]) => `<div><span class="bt"><span>${esc(k)}</span><span>${money(Math.round(v))}</span></span><i style="width:${v / pmx * 100}%;background:#7a5af8"></i></div>`).join('') || '<p>No sales in this period</p>'}</div></div>`);
}
const discTxt = d => (d.type === 'percent' ? d.value + '% off entire order' : d.type === 'fixed' ? money(d.value) + ' off entire order' : 'Free standard shipping') + (d.min ? ' • Minimum purchase of ' + money(d.min) : '');
function vDiscounts() {
  const used = code => S().orders.filter(o => o.code === code).length;
  return tabPage('discounts', 'Discounts', plusBtn('newdisc', 'Create discount'), `<div class="chips" style="padding-top:14px">${[['all', 'All'], ['on', 'Active'], ['off', 'Paused']].map(([k, l]) => `<button class="${(u.dTab || 'all') === k ? 'on' : ''}" data-a="dtab" data-id="${k}">${l}</button>`).join('')}</div>
  ${S().discounts.filter(d => !u.dTab || u.dTab === 'all' || (u.dTab === 'on') === d.active).map(d => `<button class="li" data-a="disc" data-id="${esc(d.code)}" style="border-left:0;border-right:0;border-top:0;text-align:left;width:100%"><div class="t"><b style="font-weight:650">${esc(d.code)}</b>${d.active ? '<span class="bd ok">Active</span>' : '<span class="bd">Paused</span>'}</div><div class="m" style="font-size:13px;color:var(--mute)">${discTxt(d)}</div><div class="m" style="font-size:13px">Used ${plural(used(d.code), 'time')}</div></button>`).join('')}`);
}

/* ---------- search ---------- */
function searchSheet() {
  const q = u.sq.trim().toLowerCase();
  const os = q ? S().orders.filter(o => ('#' + o.no + ' ' + custName(o.cid)).toLowerCase().includes(q)).slice(0, 5) : [...S().orders].sort((a, b) => b.date - a.date).slice(0, 3);
  const ps = q ? S().products.filter(p => p.title.toLowerCase().includes(q)).slice(0, 5) : [], cs = q ? S().customers.filter(c => (c.name + ' ' + c.email).toLowerCase().includes(q)).slice(0, 5) : [];
  const res = `${os.length ? `<h3 style="margin:14px 0 2px;font-size:13px;color:var(--mute);font-weight:500">${q ? 'Orders' : 'Recent orders'}</h3>` + os.map(o => `<a class="row" href="#/order/${o.no}" data-a="close">${ic('inbox', 20)}<span class="x">#${o.no} · ${esc(custName(o.cid))}<small>${money(o.total)} • ${dayLabel(o.date)}</small></span></a>`).join('') : ''}
    ${ps.length ? `<h3 style="margin:14px 0 2px;font-size:13px;color:var(--mute);font-weight:500">Products</h3>` + ps.map(p => `<a class="row" href="#/product/${p.id}" data-a="close">${thumb(p)}<span class="x">${esc(p.title)}<small>${H.stockOf(p)} available</small></span></a>`).join('') : ''}
    ${cs.length ? `<h3 style="margin:14px 0 2px;font-size:13px;color:var(--mute);font-weight:500">Customers</h3>` + cs.map(c => `<a class="row" href="#/customer/${c.id}" data-a="close">${ic('user', 20)}<span class="x">${esc(c.name)}<small>${esc(c.city)}</small></span></a>`).join('') : ''}
    ${q && !os.length && !ps.length && !cs.length ? `<div class="empty"><b>No results for “${esc(u.sq)}”</b>Search by order number, product or customer name.</div>` : ''}`;
  return res;
}

/* ---------- sheets ---------- */
function openSheet(html, full) { sheet.innerHTML = `<div class="scrim" data-a="close"></div><div class="pan ${full ? 'full' : ''}" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; sheet.classList.add('on'); const f = sheet.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 60); }
function closeSheet() { sheet.classList.remove('on'); sheet.innerHTML = ''; }
const sheetHead = (t, r = '') => `<div class="ph"><span><button class="cb" data-a="close" aria-label="Close">${H.ic('x', 18)}</button></span><span class="c">${t}</span><span class="r">${r}</span></div>`;
function confirmSheet(title, text, ok, fn, red) { u.cfn = fn; openSheet(`<div class="pb2"><div class="confirm" style="padding-top:12px"><h3>${esc(title)}</h3><p>${esc(text)}</p><button class="big ${red ? 'red' : ''}" data-a="cfok">${esc(ok)}</button><button class="big wh" data-a="close">Cancel</button></div></div>`); }
function formSheet(title, fields, fn, okLabel = 'Save') { u.ffn = fn; openSheet(sheetHead(title, `<button class="pb dk" form="sf">${okLabel}</button>`) + `<div class="pb2"><form id="sf" data-f="sheet">${fields}</form></div>`); }
const fld = (name, label, v = '', extra = '') => `<label class="fld"><span>${label}</span><input name="${name}" value="${esc(v)}" ${extra}></label>`;

const A = {
  close: () => closeSheet(),
  cfok: () => { const f = u.cfn; closeSheet(); f && f(); },
  drop: () => { u.drop = !u.drop; draw(); },
  tab: id => { u.ordTab = id; if (cur().r === 'orders') draw(); },
  ptab: id => { u.prodTab = id; draw(); },
  dtab: id => { u.dTab = id; draw(); },
  metric: id => { u.metric = id; draw(); },
  range: () => openSheet(sheetHead('Date range') + `<div class="pb2"><div class="acts">${[[1, 'Today'], [7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']].map(([v, l]) => `<button data-a="setrange" data-id="${v}">${l}<span style="flex:1"></span>${v === u.range ? ic('check', 18) : ''}</button>`).join('')}</div></div>`),
  setrange: v => { u.range = +v; closeSheet(); draw(); },
  ordsort: () => openSheet(sheetHead('Sort by') + `<div class="pb2"><div class="acts">${Object.entries(OSORT).map(([k, [a, b]]) => `<button data-a="setsort" data-id="${k}"><span style="flex:1">${a}</span><span style="color:var(--mute)">${b}</span>${k === u.ordSort ? ic('check', 18) : '<span style="width:18px"></span>'}</button>`).join('')}</div></div>`),
  setsort: k => { u.ordSort = k; closeSheet(); draw(); },
  ordmore: () => openSheet(`<div class="pb2"><div class="acts"><h3>Orders</h3><a href="#/drafts" data-a="close">${ic('draft', 20)}Draft orders</a><a href="#/checkouts" data-a="close">${ic('cart', 20)}Abandoned checkouts</a><button data-a="ordcsv">${ic('down', 20)}Copy orders as CSV</button></div></div>`),
  ordcsv: () => { const rows = [['Order', 'Date', 'Customer', 'Total', 'Payment', 'Fulfillment'], ...ordRows().map(o => ['#' + o.no, new Date(o.date).toLocaleDateString('en-CA'), custName(o.cid), o.total, o.payment, o.fulfill])]; copy(rows.map(r => r.join(',')).join('\n'), 'Orders copied'); closeSheet(); },
  prodmore: () => openSheet(`<div class="pb2"><div class="acts"><h3>Products</h3><a href="#/inventory" data-a="close">${ic('inv', 20)}Inventory</a><a href="index.html#admin-collections" target="_blank" rel="noopener">${ic('layers', 20)}Collections</a><a href="index.html#admin-giftcards" target="_blank" rel="noopener">${ic('gift', 20)}Gift cards</a></div></div>`),
  scan: () => toast('Barcode scanning needs the installed app'),
  alerts: () => { const al = H.alertsList(); openSheet(sheetHead('Alerts') + `<div class="pb2">${al.length ? al.map(([k, m, h]) => `<a class="alrt" style="display:block" href="${h.startsWith('edit-') ? '#/product/' + h.slice(5) : h === 'admin-checkouts' ? '#/checkouts' : '#/orders'}" data-a="close"><small>${esc(k)} • Now</small><b>${esc(m)}</b></a>`).join('') : `<div class="empty"><b>No unread alerts</b>You're all caught up.</div>`}</div>`, true); },
  acct: () => openSheet(`<div class="pb2"><div class="row" style="cursor:default"><span class="av">${esc(H.initials(S().store.name))}</span><span class="x"><b>${esc(S().store.name)}</b><small>${esc((S().store.name || 'store').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}.haat.store</small></span>${ic('check', 18)}</div><div class="acts"><a href="index.html#admin" target="_blank" rel="noopener">${ic('desk', 20)}Open web admin</a><a href="index.html#settings-general" target="_blank" rel="noopener">${ic('gear', 20)}Store settings</a><a href="index.html#shop" target="_blank" rel="noopener">${ic('store', 20)}View your store</a></div></div>`),
  search: () => { u.sq = ''; openSheet(`<div class="ph" style="grid-template-columns:minmax(0,1fr) auto;gap:8px"><label class="srch">${ic('search', 18)}<input data-in="sq" placeholder="Search orders, products, customers" aria-label="Search everything" autofocus></label><button class="pb" data-a="close">Cancel</button></div><div class="pb2" id="sres">${searchSheet()}</div>`, true); },
  create: () => openSheet(`<div class="pb2"><div class="acts"><h3>Create</h3><button data-a="neworder">${ic('inbox', 20)}Order</button><button data-a="newprod">${ic('tag', 20)}Product</button><button data-a="newcust">${ic('user', 20)}Customer</button><button data-a="newdisc">${ic('disc', 20)}Discount code</button><a href="index.html#pos" target="_blank" rel="noopener">${ic('regi', 20)}Sale in person (register)</a></div></div>`),
  neworder: () => { closeSheet(); u.no = null; go('neworder'); },
  newprod: () => { closeSheet(); u.pd = null; go('product/new'); },
  newcust: () => formSheet('Add customer', fld('name', 'Full name', '', 'required autocomplete="name"') + fld('email', 'Email', '', 'type="email" required autocomplete="email"') + fld('phone', 'Phone', '', 'inputmode="tel" autocomplete="tel"') + fld('city', 'City', '', 'required') + fld('address', 'Address', '', 'autocomplete="street-address"'), fd => {
    const id = 'c' + Date.now().toString(36), c = { id, name: fd.name.trim(), email: fd.email.trim(), phone: fd.phone.trim(), city: fd.city.trim(), address: fd.address.trim(), created: Date.now() };
    if (!c.name || !c.email || !c.city) return 'Fill in name, email and city';
    S().customers.push(c); save('Customer added'); go('customer/' + id); }, 'Add'),
  newdisc: () => formSheet('Create discount', fld('code', 'Discount code', '', 'required autocapitalize="characters" autocomplete="off"') + `<label class="fld sel"><span>Type</span><select name="type"><option value="percent">Percentage off</option><option value="fixed">Fixed amount off</option><option value="ship">Free shipping</option></select></label>` + `<div class="two">${fld('value', 'Value', '', 'inputmode="decimal"')}${fld('min', 'Minimum purchase', '', 'inputmode="decimal"')}</div>`, fd => {
    const code = fd.code.trim().toUpperCase().replace(/\s+/g, ''); if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return 'Use 3 to 20 letters or numbers'; if (S().discounts.some(d => d.code === code)) return 'That code already exists';
    const value = +fd.value || 0; if (fd.type !== 'ship' && value <= 0) return 'Enter a value above zero'; if (fd.type === 'percent' && value > 100) return 'A percentage can be at most 100';
    S().discounts.push({ code, type: fd.type, value, min: +fd.min || 0, active: true }); save('Discount created'); go('discounts'); }, 'Create'),
  disc: code => { const d = S().discounts.find(x => x.code === code); openSheet(sheetHead(esc(d.code)) + `<div class="pb2"><p style="margin:4px 0 12px;color:var(--mute)">${discTxt(d)}</p><div class="tgrow"><span>Active</span><label class="tog"><input type="checkbox" data-dact="${esc(d.code)}" ${d.active ? 'checked' : ''} aria-label="Active"><i></i></label></div><button class="big wh" data-a="copy" data-id="${esc(d.code)}">${ic('copy', 18)}Copy code</button></div>`); },
  copy: t => copy(t, 'Copied'),
  print: () => { const r = cur(); window.open('index.html#order-' + r.id, '_blank', 'noopener'); },
  omore: no => { const o = S().orders.find(x => x.no === +no); openSheet(`<div class="pb2"><div class="acts"><h3>Actions</h3>
    ${o.payment === 'pending' && !o.cancelled ? `<button data-a="markpaid" data-id="${o.no}">${ic('card', 20)}Mark as paid</button>` : ''}
    <button data-a="dup" data-id="${o.no}">${ic('copy', 20)}Duplicate</button>
    ${o.payment === 'paid' ? `<button data-a="refund" data-id="${o.no}">${ic('reset', 20)}Refund</button>` : ''}
    <button data-a="tags" data-id="${o.no}">${ic('hash', 20)}Add tags</button>
    <a href="index.html#order-${o.no}" target="_blank" rel="noopener">${ic('eye', 20)}View on web admin</a>
    <button data-a="copy" data-id="#${o.no}">${ic('clip', 20)}Copy order number</button>
    ${o.fulfill === 'unfulfilled' && !o.cancelled && o.payment !== 'refunded' ? `<button class="red" data-a="ocancel" data-id="${o.no}">${H.ic('x', 20)}Cancel order</button>` : ''}
    <h3>Receipt</h3><a href="mailto:${esc(H.cust(o.cid)?.email || '')}?subject=${encodeURIComponent('Your order #' + o.no)}&body=${encodeURIComponent('Thanks for your order #' + o.no + ' of ' + money(o.total) + '.')}">${ic('mail', 20)}Email order receipt</a></div></div>`); },
  markpaid: no => { const o = S().orders.find(x => x.no === +no); o.payment = 'paid'; o.events.push({ t: Date.now(), m: 'Payment of ' + money(o.total) + ' marked as received' }); closeSheet(); save('Order marked as paid'); draw(); },
  refund: no => confirmSheet(`Refund order #${no}?`, 'The full amount is marked as refunded and the order drops out of sales totals.', 'Refund ' + money(S().orders.find(x => x.no === +no).total), () => { const o = S().orders.find(x => x.no === +no); o.payment = 'refunded'; o.events.push({ t: Date.now(), m: 'Refunded ' + money(o.total) }); save('Order refunded'); draw(); }, 1),
  ocancel: no => confirmSheet(`Cancel order #${no}?`, 'Items go back into stock. A paid order is refunded in full.', 'Cancel order', () => { const o = S().orders.find(x => x.no === +no); o.cancelled = true; if (o.payment === 'pending') o.voided = true; o.payment = 'refunded'; H.restock(o.items); o.events.push({ t: Date.now(), m: 'Order cancelled and items restocked' }); save('Order cancelled'); draw(); }, 1),
  dup: no => { const o = S().orders.find(x => x.no === +no); closeSheet(); u.no = { items: o.items.map(i => ({ ...i })), cid: o.cid, code: '', ship: o.ship === 'pickup' ? 'pickup' : 'standard', later: false }; go('neworder'); toast('Order copied into a new order'); },
  tags: no => { const o = S().orders.find(x => x.no === +no); formSheet('Tags', fld('tags', 'Tags, separated by commas', (o.tags || []).join(', '), 'autofocus autocomplete="off"'), fd => { o.tags = [...new Set(fd.tags.split(',').map(s => s.trim()).filter(Boolean))]; save('Changes saved'); draw(); }); },
  cnote: id => { const c = H.cust(id); u.ffn = fd => { c.note = fd.note.trim(); save('Note saved'); draw(); }; openSheet(sheetHead('Note', '<button class="pb dk" form="sf">Save</button>') + `<div class="pb2"><form id="sf" data-f="sheet"><label class="fld"><span>Note</span><textarea name="note" autofocus>${esc(c.note || '')}</textarea></label><p style="font-size:13px;color:var(--mute);margin:0">Only staff can see this note.</p></form></div>`); },
  cmore: id => { const c = H.cust(id); openSheet(`<div class="pb2"><div class="acts"><h3>${esc(c.name)}</h3><button data-a="custorder" data-id="${c.id}">${ic('inbox', 20)}Create order</button><button data-a="copy" data-id="${esc(c.email)}">${ic('mail', 20)}Copy email</button><a href="index.html#customer-${c.id}" target="_blank" rel="noopener">${ic('eye', 20)}View on web admin</a></div></div>`); },
  custorder: id => { closeSheet(); u.no = { items: [], cid: id, code: '', ship: 'standard', later: false }; go('neworder'); },
  reset: () => confirmSheet('Reset demo data?', 'Puts back the sample store, orders, customers and content, here and in the web admin. This can’t be undone.', 'Reset demo data', () => { H.reset(); u.pd = null; u.no = null; toast('Demo data reset'); go('home'); }, 1),
  /* new order */
  nocancel: () => { u.no = null; go('orders'); },
  pick: () => { u.pick = new Set(); u.pq = ''; openSheet(pickSheet(), true); },
  pickdone: () => { const D = newOrder(); u.pick.forEach(k => { const [pid, vn] = k.split('|'), p = H.prod(pid), v = vn && p.variants.find(x => x.name === vn); const ex = D.items.find(i => i.pid === pid && i.variant === (vn || ''));
    if (ex) ex.qty++; else D.items.push({ pid, title: p.title, kind: p.kind, color: p.color, img: p.img || '', variant: vn || '', price: v ? (v.price ?? p.price) : p.price, qty: 1 }); }); closeSheet(); draw(); },
  noq: id => { const [k, d] = id.split('|'), it = newOrder().items[+k]; it.qty = Math.max(1, it.qty + +d); draw(); },
  norm: k => { newOrder().items.splice(+k, 1); draw(); },
  pickc: () => { u.cq = ''; openSheet(sheetHead('Customer') + `<div class="pb2"><label class="srch" style="margin-bottom:6px">${ic('search', 18)}<input data-in="cq" placeholder="Search customers" aria-label="Search customers" autofocus></label><div id="cpl">${custPick()}</div></div>`, true); },
  setc: id => { newOrder().cid = id; closeSheet(); draw(); },
  nodisc: () => { const D = newOrder(); formSheet('Discount', fld('code', 'Discount code', D.code, 'autofocus autocapitalize="characters" autocomplete="off"') + `<p style="font-size:13px;color:var(--mute);margin:0">Active codes: ${S().discounts.filter(d => d.active).map(d => esc(d.code)).join(', ') || 'none'}</p>`, fd => { D.code = fd.code.trim().toUpperCase(); draw(); }, 'Apply'); },
  noship: () => openSheet(sheetHead('Shipping') + `<div class="pb2"><div class="acts">${[['standard', 'Standard', '4–6 days'], ['express', 'Express', '1–2 days'], ['free', 'Free shipping', ''], ['pickup', 'Pickup in store', 'Pune studio']].map(([k, l, s]) => `<button data-a="setship" data-id="${k}"><span style="flex:1">${l}${s ? `<small style="display:block;color:var(--mute);font-size:12px">${s}</small>` : ''}</span>${newOrder().ship === k ? ic('check', 18) : ''}</button>`).join('')}</div></div>`),
  setship: k => { newOrder().ship = k; closeSheet(); draw(); },
  nocreate: () => { const D = newOrder(); if (!D.items.length) return toast('Add at least one product'); if (!D.cid) { toast('Choose a customer first'); return A.pickc(); }
    const T = H.totals(D.items, D.code, D.ship), no = H.nextNo(), now = Date.now();
    const ev = [{ t: now, m: 'Order created in the Haat app' }]; if (!D.later) ev.push({ t: now + 1000, m: `Payment of ${money(T.total)} collected in person` });
    S().orders.push({ no, date: now, cid: D.cid, items: D.items.map(i => ({ ...i })), ...T, channel: 'Haat app', ship: D.ship, payment: D.later ? 'pending' : 'paid', fulfill: D.ship === 'pickup' && !D.later ? 'fulfilled' : 'unfulfilled', tracking: '', note: '', tags: [], events: ev });
    H.takeStock(D.items); u.no = null; save(D.later ? 'Order created' : 'Payment collected'); go('order/' + no); },
  /* product edit */
  stp: id => { const [k, d] = id.split('|'); setStock(k, readStock(k) + +d); draw(); },
  pkind: k => { u.pd.p.kind = k; draw(); },
  pstatus: () => openSheet(sheetHead('Product status') + `<div class="pb2"><div class="acts">${[['active', 'Active', 'Sell in your store'], ['draft', 'Draft', 'Hidden from your store'], ['archived', 'Archived', 'Hidden and taken out of lists']].map(([k, l, s]) => `<button data-a="setps" data-id="${k}"><span style="flex:1">${l}<small style="display:block;color:var(--mute);font-size:12px">${s}</small></span>${u.pd.p.status === k ? ic('check', 18) : ''}</button>`).join('')}</div></div>`),
  setps: k => { u.pd.p.status = k; closeSheet(); draw(); },
  ptype: () => formSheet('Type', fld('v', 'Product type', u.pd.p.type, 'autofocus'), fd => { u.pd.p.type = fd.v.trim(); draw(); }, 'Done'),
  pvendor: () => formSheet('Vendor', fld('v', 'Vendor', u.pd.p.vendor, 'autofocus'), fd => { u.pd.p.vendor = fd.v.trim(); draw(); }, 'Done'),
  ptags: () => formSheet('Tags', fld('v', 'Tags, separated by commas', (u.pd.p.tags || []).join(', '), 'autofocus'), fd => { u.pd.p.tags = [...new Set(fd.v.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))]; draw(); }, 'Done'),
  pcols: () => openSheet(sheetHead('Collections', '<button class="pb dk" data-a="close">Done</button>') + `<div class="pb2">${S().collections.map(c => `<label class="ck" style="grid-template-columns:auto minmax(0,1fr)"><input type="checkbox" data-col="${c.id}" ${u.pd.cols.includes(c.id) ? 'checked' : ''}><span><b>${esc(c.title)}</b><small>${plural(c.pids.length, 'product')}</small></span></label>`).join('')}</div>`),
  psave: () => { const d = u.pd, p = d.p; readForm(); if (!p.title.trim()) return toast('Give the product a title');
    if (!(p.price > 0)) return toast('Enter a price above zero');
    let tgt = H.prod(p.id); if (!tgt) { p.id = 'p' + Date.now().toString(36); p.sku = p.sku || 'KC-' + (100 + S().products.length + 1); S().products.push(p); tgt = p; } else Object.assign(tgt, p);
    tgt.stock = H.stockOf(tgt); S().collections.forEach(c => { const has = c.pids.includes(tgt.id), want = d.cols.includes(c.id); if (want && !has) c.pids.push(tgt.id); if (!want && has) c.pids = c.pids.filter(x => x !== tgt.id); });
    u.pd = null; save('Changes saved'); go('product/' + tgt.id, true); }
};
function custPick() { const q = (u.cq || '').toLowerCase(); return S().customers.filter(c => !q || (c.name + c.email + c.city).toLowerCase().includes(q)).map(c => `<button class="row" data-a="setc" data-id="${c.id}">${ic('user', 20)}<span class="x">${esc(c.name)}<small>${esc(c.email)} • ${esc(c.city)}</small></span></button>`).join('') || '<div class="empty">No customers match</div>'; }
function readStock(k) { const p = u.pd.p; return k === 'ps' ? +p.stock || 0 : +p.variants[+k.slice(2)].stock || 0; }
function setStock(k, v) { const p = u.pd.p; v = Math.max(0, Math.round(+v || 0)); if (k === 'ps') p.stock = v; else p.variants[+k.slice(2)].stock = v; }
function readForm() { const p = u.pd && u.pd.p, f = $('#pf'); if (!p || !f) return; f.querySelectorAll('[data-pf]').forEach(el => { const k = el.dataset.pf; p[k] = ['price', 'compare', 'cost'].includes(k) ? Math.max(0, +el.value || 0) : el.value; }); }
async function copy(t, m) { try { await navigator.clipboard.writeText(t); toast(m || 'Copied'); } catch (e) { toast('Copying was blocked here'); } }

/* ---------- router ---------- */
const cur = () => { const [r, id] = (location.hash.replace(/^#\/?/, '') || 'home').split('/'); return { r, id }; };
function go(h, replace) { const url = '#/' + h; if (replace) history.replaceState(null, '', url); else location.hash = url; if (replace) draw(); }
const TABOF = { home: 'home', orders: 'orders', order: 'orders', fulfil: 'orders', neworder: 'orders', drafts: 'orders', checkouts: 'orders', products: 'products', product: 'products', inventory: 'products', menu: 'menu', customers: 'menu', customer: 'menu', analytics: 'menu', discounts: 'menu' };
const VIEWS = { home: vHome, orders: vOrders, drafts: vDrafts, checkouts: vCheckouts, order: vOrder, fulfil: vFulfil, neworder: vNewOrder, products: vProducts, product: vProduct, inventory: vInventory, customers: vCustomers, customer: vCustomer, menu: vMenu, analytics: vAnalytics, discounts: vDiscounts };
let lastR = '';
function draw() {
  const { r, id } = cur(), v = VIEWS[r] || vHome, key = r + '/' + (id || ''), pushed = ['order', 'fulfil', 'neworder', 'product', 'customer'].includes(r);
  if (r !== 'product' && u.pd) u.pd = null;
  if (r === 'product' && u.pd && u.pd.key === id) readForm();
  const keep = key === lastR ? scr.scrollTop : 0; if (key !== lastR) u.drop = false;
  scr.innerHTML = v(id); scr.className = pushed ? 'wh' : ''; $('.sbar').classList.toggle('dk', pushed);
  scr.scrollTop = keep; lastR = key;
  const t = TABOF[r] || 'home', hideNav = ['fulfil', 'neworder', 'product'].includes(r), unf = S().orders.some(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled);
  nav.hidden = hideNav;
  nav.innerHTML = `<button class="nc" data-a="search" aria-label="Search">${ic('search', 22)}</button><div class="np" role="navigation" aria-label="Main">${[['home', 'home', 'Home'], ['orders', 'inbox', 'Orders'], ['products', 'tag', 'Products'], ['menu', 'menu', 'Menu']].map(([k, i, l]) => `<a href="#/${k}" class="${t === k ? 'on' : ''}" aria-label="${l}" ${t === k ? 'aria-current="page"' : ''}>${ic(i, 22)}${k === 'orders' && unf ? '<i class="n"></i>' : ''}</a>`).join('')}</div><button class="nc dk" data-a="create" aria-label="Create">${H.ic('plus', 22)}</button>`;
  document.title = (r === 'home' ? '' : (({ order: 'Order', fulfil: 'Fulfil', neworder: 'New order', product: 'Product', customer: 'Customer' })[r] || r[0].toUpperCase() + r.slice(1)) + ' · ') + 'Haat app';
}

/* ---------- events ---------- */
phone.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t || t.tagName === 'INPUT') return;
  if (t.tagName === 'A' && t.dataset.a === 'close') { closeSheet(); return; }
  if (t.tagName === 'A' && t.dataset.a === 'tab') { u.ordTab = t.dataset.id; return; }
  e.preventDefault(); const f = A[t.dataset.a]; if (f) f(t.dataset.id);
});
phone.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.f === 'comment') { const m = f.m.value.trim(); if (!m) return; S().orders.find(x => x.no === +f.dataset.id).events.push({ t: Date.now(), m }); save('Comment posted'); draw(); }
  if (f.dataset.f === 'fulfil') { const o = S().orders.find(x => x.no === +f.dataset.id), awb = f.awb.value.trim(), car = f.carrier.value; o.fulfill = 'fulfilled'; o.tracking = awb; o.carrier = car;
    o.events.push({ t: Date.now(), m: awb ? `Shipped with ${car}, tracking ${awb}` : 'Marked as fulfilled' }); if (f.notify.checked) o.events.push({ t: Date.now() + 1, m: 'Shipping confirmation email sent to the customer' }); save('Order fulfilled'); go('order/' + o.no, true); }
  if (f.dataset.f === 'sheet') { const fd = Object.fromEntries(new FormData(f)), fn = u.ffn; const err = fn && fn(fd); if (typeof err === 'string') { toast(err); return; } if (sheet.classList.contains('on') && fn === u.ffn) closeSheet(); }
});
phone.addEventListener('input', e => {
  const t = e.target, k = t.dataset.in;
  if (k === 'ordQ') { u.ordQ = t.value; $('#olist').innerHTML = ordList(); }
  else if (k === 'prodQ' || k === 'custQ' || k === 'invQ') { u[k] = t.value; const pos = t.selectionStart; draw(); const n = $(`[data-in="${k}"]`); n.focus(); n.setSelectionRange(pos, pos); }
  else if (k === 'sq') { u.sq = t.value; $('#sres').innerHTML = searchSheet(); }
  else if (k === 'pq') { u.pq = t.value; $('#pkl').innerHTML = pickList(); }
  else if (k === 'cq') { u.cq = t.value; $('#cpl').innerHTML = custPick(); }
  if (t.dataset.pc !== undefined && u.pd) { u.pd.p.color = t.value; readForm(); draw(); }
});
phone.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.stp) { setStock(t.dataset.stp, t.value); readForm(); draw(); }
  if (t.dataset.noq) { const it = newOrder().items[+t.dataset.noq]; it.qty = Math.max(1, Math.round(+t.value || 1)); draw(); }
  if (t.dataset.chg === 'later') { newOrder().later = t.checked; draw(); }
  if (t.dataset.pk) { t.checked ? u.pick.add(t.dataset.pk) : u.pick.delete(t.dataset.pk); const s = sheet.querySelector('.pf span'); if (s) s.textContent = plural(u.pick.size, 'product') + ' selected'; }
  if (t.dataset.col) { const c = u.pd.cols; t.checked ? c.push(t.dataset.col) : c.splice(c.indexOf(t.dataset.col), 1); readForm(); draw(); }
  if (t.dataset.csub) { const c = H.cust(t.dataset.csub); c.unsub = !t.checked; save(t.checked ? 'Subscribed to email' : 'Unsubscribed from email'); draw(); }
  if (t.dataset.dact) { const d = S().discounts.find(x => x.code === t.dataset.dact); d.active = t.checked; save(d.active ? 'Discount activated' : 'Discount paused'); draw(); }
  if (t.dataset.inv) { const [pid, k] = t.dataset.inv.split('|'), p = H.prod(pid), v = Math.max(0, Math.round(+t.value || 0)); if (+k >= 0) p.variants[+k].stock = v; else p.stock = v; p.stock = H.stockOf(p); save('Changes saved'); }
  if (t.dataset.pf) readForm();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (sheet.classList.contains('on')) closeSheet(); else if (u.drop) { u.drop = false; draw(); } } });
window.addEventListener('hashchange', () => { closeSheet(); draw(); });
window.addEventListener('storage', e => { if (e.key === H.KEY) { H.reload(); if (!sheet.classList.contains('on') && !['product', 'neworder'].includes(cur().r)) draw(); } });
const clock = () => { const n = new Date(); $('.sbar .t').textContent = n.getHours() % 12 + (n.getHours() % 12 ? 0 : 12) + ':' + String(n.getMinutes()).padStart(2, '0'); };
clock(); setInterval(clock, 30000);
try { if (!localStorage.getItem(H.KEY)) H.save(); } catch (e) {}
if (!location.hash) history.replaceState(null, '', '#/home');
draw();
}
