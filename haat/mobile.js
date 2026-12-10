{
/* Haat for phones. Shares the store with the web admin through window.HAAT (app.js in data-only mode). */
const H = window.HAAT;
const S = () => H.S;
const $ = (s, r = document) => r.querySelector(s);
const esc = H.esc, money = H.money, DAY = H.DAY;
const phone = $('#phone'), scr = $('#scr'), nav = $('#nav'), sheet = $('#sheet'), mtoast = $('#mtoast');
/* no movement when the phone asks for less motion, or while the app is in the background */
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.visibilityState === 'hidden';
/* a short vibration at key moments. The Android app uses the phone's own touch feedback (so it follows the phone's setting);
   a phone browser gets a tiny buzz, and only right after a tap. Kinds: confirm, reject, on, off, tick, heavy, plus the light ones
   felt while using the app: select (a tab, filter or option chosen), tap (the Create button, a quantity step) and scrub (each
   point passed while dragging along a chart; these may come close together, so only the Android app plays them). */
const COARSE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
/* the owner can turn the taps off in Settings, as the reference app's settings let you */
const VIBK = 'haat-app-vibrate', vibOn = () => { try { return localStorage.getItem(VIBK) !== '0'; } catch (e) { return true; } };
function buzz(kind) { if (buzz.off === undefined) buzz.off = !vibOn(); if (buzz.off) return; const now = Date.now(); if (now - (buzz.t || 0) < (kind === 'scrub' ? 28 : 90)) return; buzz.t = now; buzz.last = kind;
  try { const A = window.Android; if (A && A.haptic) { A.haptic(kind); return; }
    const ua = navigator.userActivation; if (kind !== 'scrub' && COARSE && navigator.vibrate && (!ua || ua.isActive)) navigator.vibrate({ confirm: 12, reject: [16, 60, 16], on: 10, off: 6, tick: 5, heavy: 22, select: 6, tap: 7, scrub: 3 }[kind] || 8); } catch (e) { /* this device cannot vibrate */ } }
const MI = { vib: 'M8 4h8v16H8zM4 8v8M20 8v8M11 17h2', segs: 'M12 3v9h9A9 9 0 1 1 12 3zM15 3.3A9 9 0 0 1 20.7 9H15z', chev: 'M9 6l6 6-6 6', chevd: 'M6 9l6 6 6-6', chevu: 'M6 15l6-6 6 6', dots: 'M5 12h.01M12 12h.01M19 12h.01', print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7', moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', share: 'M4 13v7h16v-7M12 3v12M7 8l5-5 5 5', dl: 'M12 4v11M7 10l5 5 5-5M5 20h14', ul: 'M12 16V5M7 10l5-5 5 5M5 20h14', wa: 'M4.5 20l1.3-3.9A8.5 8.5 0 1 1 8.6 19z', call: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z', clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2', plusc: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v8M8 12h8',
  hash: 'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16', live: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8',
  inv: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', disc: 'M6.5 4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM17.5 15a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM19 5L5 19', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5', web: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18', reset: 'M4 4v6h6M20 20v-6h-6M5 15a8 8 0 0 0 14 3M19 9A8 8 0 0 0 5 6',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10', regi: 'M3 4h18v12H3zM8 20h8M12 16v4M7 8h4M7 11h7', sort: 'M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4', sum: 'M4 6h16M4 12h10M4 18h6', arr: 'M12 5v14M6 13l6 6 6-6', arru: 'M12 19V5M6 11l6-6 6 6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', tune: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z', lnch: 'M3 3v18h18M7 15l4-4 3 3 6-7', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' };
const ic = (n, s = 20, w) => MI[n] ? `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || (n === 'dots' ? 3.2 : 1.8)}" stroke-linecap="round" stroke-linejoin="round"><path d="${MI[n]}"/></svg>` : H.ic(n, s);
const u = { ordTab: 'all', ordQ: '', ordSort: 'date', ordDesc: true, ordF: { pay: '', ful: '', ch: '' }, prodSort: 'created', prodDesc: true, prodF: { type: '', stock: '', vendor: '' }, custSort: 'spent', custDesc: true, prodTab: 'all', prodQ: '', custQ: '', range: 30, metric: 'sales', drop: false, pd: null, no: null, pick: null, sq: '' };
const tm = H.tm, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sub = { orders: ['orders', 'drafts', 'checkouts'], products: ['products', 'inventory'], analytics: ['analytics', 'live'], customers: ['customers', 'segments'], menu: ['menu', 'customers', 'segments', 'analytics', 'discounts'] };

/* ---------- small pieces ---------- */
const RK = 'haat-app-alerts-read';
const readSet = () => { try { return new Set(JSON.parse(localStorage.getItem(RK) || '[]')); } catch (e) { return new Set(); } };
const markRead = ms => { const r = readSet(); ms.forEach(m => r.add(m)); try { localStorage.setItem(RK, JSON.stringify([...r].slice(-200))); } catch (e) {} };
const unread = () => { const r = readSet(); return H.alertsList().filter(a => !r.has(a[1])); };
/* alerts, after the reference app: new ones first under New, the rest under Earlier, each with an icon for what it is about.
   Haat works them out from the store as it is now, so they carry no time */
const AKIND = { Inventory: 'inv', Payments: 'card', Checkouts: 'cart' };
function alertsBody() { const al = H.alertsList(), r = readSet(), un = al.filter(a => !r.has(a[1])), rd = al.filter(a => r.has(a[1]));
  if (!al.length) return `<div class="empty">${ic('bell', 28)}<b>No alerts</b>Haat lets you know here when stock runs low, a payment is waiting or a checkout is left unfinished.<a class="pb" href="#/inventory" data-a="close">Check inventory</a></div>`;
  const row = a => `<button class="alrt${r.has(a[1]) ? '' : ' un'}" data-a="aread" data-id="${al.indexOf(a)}">${sIco(AKIND[a[0]] || 'bell')}<span class="x"><small>${esc(a[0])}</small><b>${esc(a[1])}</b></span>${ic('chev', 16)}</button>`;
  return (un.length ? `<div class="sgr"><h3 class="sgh">New</h3><button class="lnkb" data-a="readall">Mark all as read</button></div>${un.map(row).join('')}` : `<p class="caught">${ic('check', 18)}You’re all caught up</p>`) + (rd.length ? `<h3 class="sgh">Earlier</h3>${rd.map(row).join('')}` : ''); }
/* the bell on Home shows a dot while something is unread */
function bellDot() { const b = scr.querySelector('[data-a=alerts]'); if (!b) return; const d = b.querySelector('.dot'), n = unread().length; if (n && !d) b.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); else if (!n && d) d.remove(); }
function toast(m, bad) { if (!bad && Date.now() < (toast.hold || 0)) return; toast.hold = bad ? Date.now() + 4000 : 0; mtoast.classList.remove('act'); buzz(bad ? 'reject' : 'confirm'); mtoast.innerHTML = `<span class="ok ${bad ? 'bad' : ''}">${bad ? '!' : ic('check', 13, 2.6)}</span>${esc(m)}`; mtoast.classList.toggle('err', !!bad); mtoast.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => mtoast.classList.remove('on'), bad ? 4000 : 2200); }
['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => { toast.hold = 0; }, true)); // an error holds the toast only until the next tap or key
/* Undo: keep a copy of the store from just before a destructive action and offer it in the toast.
   Any later save makes the copy stale, so Undo then refuses instead of throwing away newer changes. */
function undoable(fn) {
  const snap = JSON.stringify(S()), n0 = save.n || 0; fn();
  if ((save.n || 0) !== n0 + 1 || !mtoast.classList.contains('on') || mtoast.classList.contains('err')) return;
  const n = save.n; mtoast.insertAdjacentHTML('beforeend', '<button class="undo" type="button">Undo</button>'); mtoast.classList.add('act');
  clearTimeout(toast.t); toast.t = setTimeout(() => mtoast.classList.remove('on', 'act'), 6000);
  mtoast.querySelector('.undo').onclick = () => {
    if ((save.n || 0) !== n) return toast('Can’t undo after another change', true);
    try { localStorage.setItem(H.KEY, snap); } catch (e) { return toast('Could not undo — phone storage is full', true); }
    H.reload(); save.n = (save.n || 0) + 1; u.pd = null; toast('Undone'); draw();
  };
}
function save(m) { save.n = (save.n || 0) + 1; if (!H.save()) { toast('Not saved — phone storage is full. Remove some product photos and try again.', true); return false; } if (!save.warned && H.storeUse().pct >= 80) { save.warned = true; toast(H.FULL_MSG, true); } else if (m) toast(m); return true; }
const thumb = (p, cls = '') => `<span class="th ${cls}">${H.art(p)}</span>`;
const payBd = o => o.cancelled ? '<span class="bd">Cancelled</span>' : o.voided ? '<span class="bd">Voided</span>' : o.payment === 'paid' ? (o.refundedAmt ? '<span class="bd">Partially refunded</span>' : '<span class="bd">Paid</span>') : o.payment === 'refunded' ? '<span class="bd">Refunded</span>' : '<span class="bd or">Payment pending</span>';
const fulBd = o => o.cancelled ? '' : o.fulfill === 'fulfilled' ? '<span class="bd">Fulfilled</span>' : '<span class="bd y">Unfulfilled</span>';
const shipLbl = o => o.ship === 'pickup' ? 'Picked up in store' : o.ship === 'express' ? 'Express shipping' : 'Shipping';
const custName = id => H.cust(id)?.name || 'Guest';
const pctTxt = (v, pv) => { if (!pv) return v ? '<i class="up">↑ new</i>' : '<i>—</i>'; const d = (v - pv) / pv * 100; return `<i class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '↑' : '↓'} ${Math.abs(Math.round(d))}%</i>`; };
const dayLabel = t => { const d0 = H.sod(Date.now()); if (t >= d0) return 'Today'; if (t >= d0 - DAY) return 'Yesterday'; const d = new Date(t); return H.fmtd(t, { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }); };
const longDate = t => H.fmtd(t, { day: 'numeric', month: 'short', year: 'numeric' }) + ' at ' + tm(t);
const stockTxt = p => { const n = H.stockOf(p), v = p.variants.length; return `<span class="m ${n === 0 ? 'zero' : n < 10 ? 'low' : ''}">${n} available${v ? ' · ' + plural(v, 'variant') : ''}</span>`; };
const prodBd = p => p.status === 'active' ? '<span class="bd ok">Active</span>' : p.status === 'archived' ? '<span class="bd">Archived</span>' : '<span class="bd in">Draft</span>';
/* lists, after the reference app: one line of facts with thin dividers (only the first, a name, shortens when space runs out),
   rows under a plain heading for each day, and new rows that fade in over 100 ms when a tab, filter or sort changes */
/* a row's short facts on one line; a fact given as [text, class] can be styled on its own */
const facts = (...a) => `<div class="m ln">${a.filter(Boolean).map(x => Array.isArray(x) ? `<span class="${x[1]}">${x[0]}</span>` : `<span>${x}</span>`).join('')}</div>`;
const shipShort = o => o.ship === 'pickup' ? 'Pickup' : o.ship === 'express' ? 'Express' : 'Shipping';
const ordRow = (o, when) => `<a class="li o" href="#/order/${o.no}"><div class="t"><b>#${o.no}</b><span>${money(o.total)}</span></div>${facts(esc(custName(o.cid)), plural(H.itemsCount(o), 'item'), when, [shipShort(o), 'dv'])}<div class="bs">${fulBd(o)}${payBd(o)}</div></a>`;
function byDay(xs, dateOf, row) { let last = ''; return xs.map(x => { const g = dayLabel(dateOf(x)), h = g !== last ? `<div class="grp">${g}</div>` : ''; last = g; return h + row(x); }).join(''); }
const fadeIn = (el, ms = 100) => { if (el && el.animate && !calm()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-out' }); };
/* detail pages, after the reference app: a heading on the grey page, then a white card */
const cardSec = (head, body, cls = '', acts = '') => `<section class="sec cd${cls ? ' ' + cls : ''}">${head ? `<div class="cdh"><h2>${head}</h2>${acts}</div>` : ''}<div class="cbox">${body}</div></section>`;
const sIco = (n, tone = '') => `<span class="si${tone ? ' ' + tone : ''}">${ic(n, 16)}</span>`;
const secMore = (a, id, label) => `<button class="cb sm" data-a="${a}" data-id="${id}" aria-label="${label}">${ic('dots', 18)}</button>`;
const nth = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const itemRow = i => `<div class="it">${thumb(i, 'lg')}<span><b>${esc(i.title)}</b>${i.variant ? `<span class="bd">${esc(i.variant)}</span>` : ''}<span class="m" style="display:block">${money(i.price)}</span></span><span class="q">× ${i.qty}</span></div>`;
/* the timeline: newest first, under a heading for each day, comments in a bubble; the comment box stays at the bottom of the screen while the timeline shows */
function tlHTML(evs) { let last = ''; return [...evs].sort((a, b) => b.t - a.t).map(e => { const g = dayLabel(e.t), h = g !== last ? `<div class="tld">${g}</div>` : ''; last = g;
  return `${h}<div class="te${e.c ? ' cm' : ''}"><span class="tx">${esc(e.m)}</span><time>${tm(e.t)}</time></div>`; }).join(''); }
const tlSec = (f, id, evs) => `<section class="sec cd tlsec"><h2>Timeline</h2><p class="tlh">Only you and your staff can see comments.</p><div class="tl" id="tl">${tlHTML(evs)}</div>
  <form class="cmt" data-f="${f}" data-id="${id}"><input name="m" placeholder="Leave a comment" aria-label="Comment" autocomplete="off" maxlength="500"><button class="send" aria-label="Post comment">${ic('arru', 18)}</button></form></section>`;

function line(vals, prev, h = 150) {
  const all = [...vals, ...(prev || [])], mx = Math.max(1, ...all), n = vals.length, X = i => n > 1 ? i / (n - 1) * 100 : 50, Y = v => h - v / mx * (h - 6);
  const pts = a => a.map((v, i) => `${X(i).toFixed(2)},${Y(v).toFixed(1)}`).join(' ');
  return { mx, svg: `<svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${[0, .5, 1].map(f => `<line x1="0" x2="100" y1="${Y(mx * f)}" y2="${Y(mx * f)}" style="stroke:var(--line)" vector-effect="non-scaling-stroke"/>`).join('')}
    <polygon points="0,${h} ${pts(vals)} 100,${h}" fill="#2c9cf0" opacity=".09"/>
    ${prev ? `<polyline points="${pts(prev)}" fill="none" stroke="#a9d3f5" stroke-width="1.6" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>` : ''}
    <polyline points="${pts(vals)}" fill="none" stroke="#2c9cf0" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>` };
}
function bars(vals, prev, h = 150) {
  const all = [...vals, ...(prev || [])], mx = Math.max(1, ...all), n = vals.length, w = 100 / n, bw = w * .62, Y = v => h - v / mx * (h - 6);
  return { mx, svg: `<svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${[0, .5, 1].map(f => `<line x1="0" x2="100" y1="${Y(mx * f)}" y2="${Y(mx * f)}" style="stroke:var(--line)" vector-effect="non-scaling-stroke"/>`).join('')}
    ${vals.map((v, i) => v > 0 ? `<rect x="${(i * w + (w - bw) / 2).toFixed(2)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(2)}" height="${(h - Y(v)).toFixed(1)}" fill="#2c9cf0"/>` : '').join('')}
    ${prev ? `<polyline points="${prev.map((v, i) => `${(i * w + w / 2).toFixed(2)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="#a9d3f5" stroke-width="1.6" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>` : ''}</svg>` };
}
/* key: a field of each day, or a function of the day; prev may be left out; type: line or bar.
   o.name names the number (for a screen reader), o.val shows one day's value, o.more is a link at the end of the legend.
   Each chart can be read: its days and values are kept in CH (emptied each time a screen is drawn), and the plot is a slider over the days */
const CH = [];
const chDay = t => H.fmtd(t, { weekday: 'short', day: 'numeric', month: 'short' });
const chText = (c, i) => `${chDay(c.ds[i])}: ${c.val(c.vals[i])}` + (c.pv ? `. ${c.vals.length === 1 ? 'Yesterday' : 'Period before'}, ${chDay(c.ps[i])}: ${c.val(c.pv[i])}` : '');
function chartBlock(cur, prev, key, fmt, type = 'line', o = {}) {
  const f = typeof key === 'function' ? key : d => d[key], b = cur.byDay, vals = b.map(f), pv = prev ? prev.byDay.map(f) : null, L = (type === 'bar' ? bars : line)(vals, pv);
  const lab = t => H.fmtd(t, { day: 'numeric', month: 'short' }), one = b.length === 1, n = b.length;
  const c = { vals, pv, ds: b.map(d => d.ds), ps: prev ? prev.byDay.map(d => d.ds) : null, mx: L.mx, val: o.val || fmt, bar: type === 'bar', i: n - 1 }, k = CH.push(c) - 1;
  return `<div class="chart${type === 'bar' ? ' bar' : ''}"><div class="plot" tabindex="0" role="slider" data-ch="${k}" aria-label="${esc(o.name || 'Chart')} by day" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${n}" aria-valuetext="${esc(chText(c, n - 1))}">${L.svg}<span class="yl" style="top:-2px">${fmt(L.mx)}</span><span class="yl" style="bottom:2px">${fmt(0)}</span>
  <div class="scrub" aria-hidden="true"><i class="gl"></i>${pv ? '<i class="pt p"></i>' : ''}<i class="pt"></i><div class="cht"><div class="chr"><i></i><small></small><b></b></div>${pv ? '<div class="chr p"><i></i><small></small><b></b></div>' : ''}</div></div></div>
  <div class="xl">${one ? `<span>${lab(b[0].ds)}</span>` : `<span>${lab(b[0].ds)}</span><span>${lab(b[Math.floor(b.length / 2)].ds)}</span><span>${lab(b[b.length - 1].ds)}</span>`}</div>
  <div class="lg"><span><i></i>${one ? 'Today' : `Last ${b.length} days`}</span>${pv ? `<span><i class="p"></i>${one ? 'Yesterday' : `Previous ${b.length} days`}</span>` : ''}${o.more || ''}</div></div>`;
}
/* show day i of a chart: a line down through the day, a dot on each line, and the two days' values beside the line (on the side with room).
   Everything moves with transforms, so following a finger costs no layout of the page */
function chAt(pl, i) { const c = CH[+pl.dataset.ch], s = $('.scrub', pl); if (!c || !s) return; const n = c.vals.length; i = Math.max(0, Math.min(n - 1, i)); if (i === c.i && s.classList.contains('on')) return; if (s.classList.contains('on')) buzz('scrub'); c.i = i;
  const W = pl.clientWidth, Hh = pl.clientHeight, x = c.bar ? (i + .5) * W / n : n > 1 ? i / (n - 1) * W : W / 2, y = v => (150 - v / c.mx * 144) * Hh / 150;
  const pts = s.querySelectorAll('.pt'), rows = s.querySelectorAll('.chr'), t = $('.cht', s);
  $('.gl', s).style.transform = `translateX(${x.toFixed(1)}px)`;
  pts[pts.length - 1].style.transform = `translate(${x.toFixed(1)}px,${y(c.vals[i]).toFixed(1)}px)`; if (c.pv) pts[0].style.transform = `translate(${x.toFixed(1)}px,${y(c.pv[i]).toFixed(1)}px)`;
  rows[0].children[1].textContent = chDay(c.ds[i]); rows[0].children[2].textContent = c.val(c.vals[i]);
  if (c.pv) { rows[1].children[1].textContent = chDay(c.ps[i]); rows[1].children[2].textContent = c.val(c.pv[i]); }
  const w = t.offsetWidth, l = x + 10 + w <= W ? x + 10 : x - 10 - w >= 0 ? x - 10 - w : Math.max(0, Math.min(W - w, x - w / 2));
  t.style.transform = `translateX(${l.toFixed(1)}px)`; s.classList.add('on');
  pl.setAttribute('aria-valuenow', i + 1); pl.setAttribute('aria-valuetext', chText(c, i)); }
const chX = (pl, cx) => { const c = CH[+pl.dataset.ch], r = pl.getBoundingClientRect(), n = c ? c.vals.length : 1, f = Math.max(0, Math.min(1, (cx - r.left) / r.width)); return c && c.bar ? Math.min(n - 1, Math.floor(f * n)) : Math.round(f * (n - 1)); };
const chHide = pl => { const s = pl && $('.scrub', pl); if (s) s.classList.remove('on'); };

/* ---------- shells ---------- */
function tabPage(key, title, right, body, opts = {}) {
  const subs = Object.entries(sub).find(([, a]) => a.includes(key)), list = subs && subs[0] !== 'menu' ? subs[1] : null;
  const back = (sub.menu.includes(key) || key === 'live') && key !== 'menu' ? `<a class="hic" href="#/menu" aria-label="Back to menu" style="margin-left:-8px">${ic('back', 22)}</a>` : '';
  return `${u.drop && list ? '<div class="scrim dd" data-a="drop"></div>' : ''}<div class="hd">${back}${opts.left || `<button class="ttl" ${list ? 'data-a="drop"' : ''}>${esc(title)}${list ? ic(u.drop ? 'chevu' : 'chevd', 20, 2.2) : ''}</button>`}<span class="sp"></span>${right}
  ${u.drop && list ? `<div class="drop">${list.map(k => `<a href="#/${k}" class="${k === key ? 'on' : ''}">${ic(DROPI[k])}${DROPN[k]}</a>`).join('')}</div>` : ''}</div>
  <div class="sh ${opts.gray ? 'gray' : ''}">${body}</div>`;
}
const DROPN = { analytics: 'Analytics', live: 'Live View', orders: 'Orders', drafts: 'Draft orders', checkouts: 'Abandoned checkouts', products: 'Products', inventory: 'Inventory', customers: 'Customers', segments: 'Segments' };
const DROPI = { analytics: 'chart', live: 'live', orders: 'inbox', drafts: 'draft', checkouts: 'cart', products: 'tag', inventory: 'inv', customers: 'user', segments: 'segs' };
function push(title, left, right, body, sm = '') {
  return `<div class="tb"><div class="l">${left}</div><div class="c">${title}${sm ? `<small>${sm}</small>` : ''}</div><div class="r">${right}</div></div>${body}<div class="endsp"></div>`;
}
const backBtn = to => `<a class="cb" href="#/${to}" aria-label="Back">${ic('back', 20)}</a>`;
const cancelBtn = to => `<a class="pb" href="#/${to}">Cancel</a>`;
const plusBtn = (a, label) => `<button class="hic" data-a="${a}" aria-label="${label}">${ic('plusc', 24)}</button>`;
const moreBtn = a => `<button class="hic" data-a="${a}" aria-label="More">${ic('dots', 24)}</button>`;

/* ---------- home ---------- */
const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* phone storage full: the choice lasts until the app closes */ } };
/* the numbers Home can show: name, value for a period, how to show it, value for one day of the chart, how to label the chart */
const whole = v => Math.round(v).toLocaleString('en-IN'), rupees = v => money(Math.round(v));
const DMETS = {
  sales: ['Total sales', s => s.total, money, d => d.sales, rupees],
  orders: ['Orders', s => s.orders, whole, d => d.orders],
  sessions: ['Sessions', s => s.sessions, whole, d => d.sessions],
  conv: ['Conversion rate', s => s.conv, v => v.toFixed(1) + '%', d => d.sessions ? d.orders / d.sessions * 100 : 0],
  aov: ['Average order value', s => s.aov, money, d => d.paid ? d.sales / d.paid : 0, rupees],
  items: ['Items sold', s => s.items, whole, d => d.items] };
const DASH = 'haat-app-dash', DEFM = ['sales', 'orders', 'sessions', 'conv'];
const dash = () => { const d = lsGet(DASH, {}) || {}, m = Array.isArray(d.m) ? Object.keys(DMETS).filter(k => d.m.includes(k)) : [];
  return { m: m.length ? m : DEFM.slice(), chart: d.chart === 'bar' ? 'bar' : 'line', prev: d.prev !== false }; };
/* items sold and paid orders for each day of a period, for the chart */
function days(st) { const out = st.byDay.map(d => ({ ...d, items: 0, paid: 0 })), t0 = out.length ? out[0].ds : 0;
  for (const o of st.os) { const d = out[Math.floor((o.date - t0) / DAY)]; if (!d) continue; d.items += H.itemsCount(o); if (o.payment !== 'refunded') d.paid++; }
  return out; }
function hello(today) {
  const h = new Date().getHours(), g = h < 5 ? 'Working late?' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const t = today || H.stats(1), n = t.os.filter(o => o.payment !== 'refunded').length;
  return `<div class="hello"><h1>${g}</h1><p>${n ? `${money(t.total)} in sales today from ${plural(n, 'order')}.` : 'No sales yet today.'}</p></div>`;
}
/* setup guide: the same steps as the web admin's guide; each ticks itself off when it is done, on the phone or on the web */
const GOPEN = 'haat-app-guide';
const GTXT = {
  product: ['Add a product', 'Give it a name, a price and a photo. It shows in your online store as soon as you save it.', 'Add product', 'newprod'],
  theme: ['Make your online store yours', 'Choose colours and a font, and write the words on your store’s home page. You do this in the web admin.', 'Open the store editor', 'index.html#admin-online'],
  payments: ['Choose how customers pay', 'Turn on online payments, cash on delivery, or both. You do this in the web admin.', 'Set up payments', 'index.html#settings-payments'],
  shipping: ['Check your delivery charges', 'Set the standard and express rates, and the order value above which delivery is free.', 'Review rates', 'index.html#settings-shipping'],
  domain: ['Connect a domain', 'An address like yourshop.in is easier for customers to remember and share.', 'Add a domain', 'index.html#settings-domains'],
  order: ['Place a test order', 'Buy something from your own online store to see what your customers see, from cart to thank-you page.', 'Open your store', 'index.html#shop'],
  backup: ['Back up your store', 'Your store lives on this phone. Save a backup file so you can bring it all back if the phone is lost or reset.', 'Back up now', 'backup'] };
function guideV() {
  if (S().flags && S().flags.guideHidden) return '';
  const ks = H.GUIDE.filter(k => GTXT[k]), ok = k => H.guideDone(k), done = ks.filter(ok).length, all = done === ks.length;
  const open = lsGet(GOPEN, false) === true, nx = ks.find(k => !ok(k)), first = u.gstep || nx;
  const step = k => { const [t, d, b, to] = GTXT[k], on = first === k, out = to.includes('.html');
    return `<div class="gs${ok(k) ? ' ok' : ''}"><button class="gq" data-a="gstep" data-id="${k}" aria-expanded="${on}" aria-controls="gs-${k}"><span class="gck">${ok(k) ? ic('check', 14, 2.6) : ''}</span><span class="x">${t}${ok(k) ? '<span class="sro">, done</span>' : ''}</span>${ic('chevd', 18)}</button>
    <div class="fold${on ? ' on' : ''}" id="gs-${k}"><div><p>${d}</p>${out ? `<a class="pb dk" href="${to}" target="_blank" rel="noopener">${b}${ic('ext', 14)}</a>` : `<button class="pb dk" data-a="${to}">${b}</button>`}</div></div></div>`; };
  return `<section class="guide${all ? ' all' : ''}" aria-labelledby="gd-h"><button class="gh" data-a="gtoggle" aria-expanded="${open}" aria-controls="gd-b"><span class="x"><b id="gd-h">${all ? 'Your store is set up' : 'Set up your store'}</b><small>${done} of ${ks.length} done</small></span>${ic('chevd', 20)}</button>
  <div class="gbar" role="progressbar" aria-label="Setup progress" aria-valuemin="0" aria-valuemax="${ks.length}" aria-valuenow="${done}" aria-valuetext="${done} of ${ks.length} steps done"><i style="width:${(done / ks.length * 100).toFixed(1)}%"></i></div>
  ${nx ? `<div class="fold${open ? '' : ' on'}" id="gd-n"><div>${nextRow(nx)}</div></div>` : ''}
  <div class="fold${open ? ' on' : ''}" id="gd-b"><div>${ks.map(step).join('')}<button class="lnkb ghide" data-a="ghide">Hide setup guide</button></div></div></section>`;
}
/* while the guide is closed, the next step is one tap away */
function nextRow(k) { const [t, , , to] = GTXT[k], out = to.includes('.html'), inner = `<span class="gck"></span><span class="x"><small>Next step</small>${t}</span>${ic(out ? 'ext' : 'chev', 18)}`;
  return out ? `<a class="gq gnext" href="${to}" target="_blank" rel="noopener">${inner}</a>` : `<button class="gq gnext" data-a="${to}">${inner}</button>`; }
/* open or close a fold in place, so it slides instead of jumping */
function fold(btn, on) { const f = btn && document.getElementById(btn.getAttribute('aria-controls')); if (!f) return; btn.setAttribute('aria-expanded', String(on)); f.classList.toggle('on', on); }
/* tips: one at a time, only when they fit the store; each can be dismissed, put off for 3 days, or marked helpful or not */
const TIPK = 'haat-app-tips', SNOOZE = 3;
const TIPS = [
  ['qsale', () => !S().orders.some(o => o.channel === 'Point of Sale'), 'Selling at a stall or a shop?', 'Ring it up with Quick sale. It takes cash, UPI or card, works out the change and keeps your stock right.', 'Try Quick sale', '#/sale'],
  ['wa', () => S().customers.some(c => c.phone), 'Customers reply faster on WhatsApp', 'Open an order and tap WhatsApp to send the customer a message with the order details filled in.', 'See orders', '#/orders'],
  ['scan', () => S().products.some(p => p.sku), 'Have a barcode scanner?', 'Pair it with your phone over Bluetooth, open Quick sale and scan. Haat adds the product whose SKU matches the barcode.', 'Open Quick sale', '#/sale'],
  ['disc', () => S().discounts.filter(d => H.discState(d) === 'active').length < 3, 'Give customers a reason to come back', 'A discount code works in your online store and at the counter with Quick sale.', 'Create a code', 'newdisc'],
  ['dark', () => themePref() !== 'dark', 'Easier on the eyes at night', 'Haat can follow your phone’s dark mode, or stay dark all the time.', 'Change appearance', 'theme']];
const tipState = () => { const t = lsGet(TIPK, {}) || {}; return { off: t.off || {}, sn: t.sn || {} }; };
function tipNow() { const t = tipState(), now = Date.now(); return TIPS.find(([id, fits]) => !t.off[id] && !(t.sn[id] > now) && fits()); }
function tipV() {
  const t = tipNow(); if (!t) return '';
  const [id, , title, text, btn, to] = t;
  return `<section class="tip" aria-labelledby="tip-h" tabindex="-1"><div class="tk"><span>${ic('bulb', 16)}Tip</span><button class="hic" data-a="tipoff" data-id="${id}" aria-label="Dismiss tip">${ic('x', 18)}</button></div>
  <h2 id="tip-h">${title}</h2><p>${text}</p>
  <div class="ta">${to.startsWith('#') ? `<a class="pb dk" href="${to}">${btn}</a>` : `<button class="pb dk" data-a="${to}">${btn}</button>`}<button class="pb" data-a="tipsnooze" data-id="${id}">Remind me later</button></div>
  <div class="tv"><span id="tv-q">Was this helpful?</span><button data-a="tipvote" data-id="${id}|y" aria-describedby="tv-q">Yes</button><button data-a="tipvote" data-id="${id}|n" aria-describedby="tv-q">No</button></div></section>`;
}
/* put a tip away and show the next one; focus moves to it, or to the end of the page */
function tipAway(id, how, msg) {
  const t = lsGet(TIPK, {}) || {}; if (how === 'snooze') (t.sn = t.sn || {})[id] = Date.now() + SNOOZE * DAY; else (t.off = t.off || {})[id] = how; lsSet(TIPK, t);
  const next = () => { draw(); const n = scr.querySelector('.tip') || scr.querySelector('.done'); if (n) n.focus({ preventScroll: true }); };
  const c = scr.querySelector('.tip'); toast(msg);
  if (c && c.animate && !calm()) { const a = c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px) scale(.98)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' }); a.onfinish = next; } else next();
}
/* Home's chart shows the chosen number; a tile switches it in place, so the tiles, the page and the focus stay where they are */
const homeMk = (D = dash()) => D.m.includes(u.metric) ? u.metric : D.m[0];
function homeChart(D = dash(), s = H.stats(u.range), p = H.stats(u.range, u.range)) { const M = DMETS[homeMk(D)];
  return chartBlock({ byDay: days(s) }, D.prev ? { byDay: days(p) } : null, M[3], M[4] || M[2], D.chart, { name: M[0], val: M[2], more: '<a class="lgmore" href="#/analytics">More in Analytics</a>' }); }
function metInView(slide) { const ms = $('.mets', scr), on = ms && $('.met.on', ms); if (!on) return; const d = on.offsetLeft + on.offsetWidth - ms.clientWidth + 8 - ms.scrollLeft, e = on.offsetLeft - 8 - ms.scrollLeft;
  if (d > 0 || e < 0) ms.scrollTo({ left: ms.scrollLeft + (d > 0 ? d : e), behavior: slide && !calm() ? 'smooth' : 'auto' }); }
function homeMetric(id) { const D = dash(), c = $('.chart', scr); if (!D.m.includes(id)) return; u.metric = id; if (cur().r !== 'home' || !c) return draw();
  scr.querySelectorAll('[data-a=metric]').forEach(b => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const t = document.createElement('div'); t.innerHTML = homeChart(D); c.replaceWith(t.firstElementChild); metInView(true); }
function vHome() {
  const st = S().store, D = dash(), mk = homeMk(D), s = H.stats(u.range), p = H.stats(u.range, u.range);
  const unf = S().orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled).length, pend = S().orders.filter(o => o.payment === 'pending' && !o.cancelled).length;
  const low = S().products.filter(x => x.status === 'active' && H.stockOf(x) < 10).length;
  const live = 2 + (Math.floor(Date.now() / 6e4) % 5);
  const tiles = [[unf, plural(unf, 'order') .replace(/^\d+ /, '') + ' to fulfill', 'orders', 'inbox'], [pend, 'payment' + (pend === 1 ? '' : 's') + ' to capture', 'orders', 'card'], [low, 'low stock product' + (low === 1 ? '' : 's'), 'inventory', 'inv']].filter(t => t[0]);
  return `<div class="hd"><button class="store" data-a="acct"><span class="av">${esc(H.initials(st.name))}</span>${esc(st.name)}</button><span class="sp"></span>
    <button class="hic" data-a="alerts" aria-label="Alerts">${ic('bell', 22)}${unread().length ? '<i class="dot"></i>' : ''}</button><button class="hic" data-a="acct" aria-label="Account"><span class="av me">${esc(H.initials(S().settings.email.split('@')[0].replace(/\W/g, ' ')))}</span></button></div>
  <div class="sh">${hello(u.range === 1 ? s : null)}${guideV()}
  <div class="hrow"><button class="pill" data-a="range">${u.range === 1 ? 'Today' : 'Last ' + u.range + ' days'}${ic('chevd', 16)}</button><a class="pill" href="#/live"><span class="lv"></span>${live} visitors right now</a><button class="pill sq" data-a="dash" aria-label="Edit Home">${ic('tune', 18)}</button></div>
  <div class="mets">${D.m.map(k => { const [l, v, f] = DMETS[k]; return `<button class="met ${k === mk ? 'on' : ''}" data-a="metric" data-id="${k}" aria-pressed="${k === mk}"><span>${l}</span><b>${f(v(s))}</b>${pctTxt(v(s), v(p))}</button>`; }).join('')}</div>
  ${homeChart(D, s, p)}
  ${tiles.length ? `<div class="tiles">${tiles.map(([n, l, h, i]) => `<a class="tile" href="#/${h}" ${h === 'orders' && i === 'inbox' ? 'data-a="tab" data-id="unfulfilled"' : h === 'orders' ? 'data-a="tab" data-id="unpaid"' : ''}>${ic(i, 18)}<b>${n}</b><span>${l}</span></a>`).join('')}</div>` : ''}
  ${tipV()}
  <div class="done" tabindex="-1">${ic('check', 22)}<b>That's it for now</b>Check back later for more about how your store is doing.</div></div>`;
}
/* Edit Home: which numbers show, and how the chart looks. Changes show at once behind the sheet. */
function dashSheet() {
  const D = dash();
  return sheetHead('Edit Home') + `<div class="pb2"><h3 class="lbl" id="dm-l">Numbers to show</h3><div role="group" aria-labelledby="dm-l">${Object.entries(DMETS).map(([k, [l]]) => `<label class="tgrow dm"><span>${l}</span><span class="tog"><input type="checkbox" data-dm="${k}" ${D.m.includes(k) ? 'checked' : ''}><i></i></span></label>`).join('')}</div>
  <h3 class="lbl" style="margin-top:14px">Chart</h3><div class="seg" role="radiogroup" aria-label="Chart type">${[['line', 'Line', 'lnch'], ['bar', 'Bars', 'chart']].map(([k, l, i]) => `<button type="button" role="radio" aria-checked="${D.chart === k}" data-a="dchart" data-id="${k}">${ic(i, 18)}${l}</button>`).join('')}</div>
  <label class="tgrow dm" style="margin-top:8px"><span>Compare with the period before<small>Drawn as a dotted line</small></span><span class="tog"><input type="checkbox" data-dm="prev" ${D.prev ? 'checked' : ''}><i></i></span></label></div>`;
}

/* ---------- orders ---------- */
const OTABS = [['all', 'All'], ['unfulfilled', 'Unfulfilled'], ['unpaid', 'Unpaid'], ['fulfilled', 'Fulfilled'], ['refunded', 'Refunded']];
const OSORT = { date: ['Date', (a, b) => a.date - b.date], no: ['Order number', (a, b) => a.no - b.no], total: ['Total', (a, b) => a.total - b.total], cust: ['Customer name', (a, b) => custName(a.cid).localeCompare(custName(b.cid))] };
const OFILT = { pay: ['Payment status', [['paid', 'Paid'], ['pending', 'Payment pending'], ['partial', 'Partially refunded'], ['refunded', 'Refunded']]], ful: ['Fulfillment status', [['unfulfilled', 'Unfulfilled'], ['fulfilled', 'Fulfilled']]], ch: ['Sales channel', () => [...new Set(S().orders.map(o => o.channel))].sort().map(c => [c, c])] };
const fCount = F => Object.values(F).filter(Boolean).length;
const optsOf = (defs, k) => typeof defs[k][1] === 'function' ? defs[k][1]() : defs[k][1];
const fChips = (defs, F, act) => fCount(F) ? `<div class="fchips">${Object.entries(F).filter(([, v]) => v).map(([k, v]) => `<button data-a="${act}" data-id="${k}" aria-label="Remove filter">${esc((optsOf(defs, k).find(x => x[0] === v) || [v, v])[1])}${H.ic('x', 14)}</button>`).join('')}</div>` : '';
/* a clear button at the end of a search box, shown while it has text (the box's placeholder hides it), as in the reference app;
   it empties the box and keeps the keyboard up */
const sx = k => `<button type="button" class="sx" data-a="sx" data-id="${k}" aria-label="Clear search" tabindex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const toolBtns = (sa, sOn, fa, F) => `<button class="cbtn" data-a="${sa}" aria-label="Sort">${ic('sort', 18)}${sOn ? '<span class="n">1</span>' : ''}</button>${fa ? `<button class="cbtn" data-a="${fa}" aria-label="Filter">${H.ic('filter', 18)}${fCount(F) ? `<span class="n">${fCount(F)}</span>` : ''}</button>` : ''}`;
function ordRows() {
  const q = u.ordQ.trim().toLowerCase(), F = u.ordF, dir = u.ordDesc ? -1 : 1;
  return S().orders.filter(o => u.ordTab === 'all' || (u.ordTab === 'unfulfilled' ? o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled : u.ordTab === 'unpaid' ? o.payment === 'pending' && !o.cancelled : u.ordTab === 'fulfilled' ? o.fulfill === 'fulfilled' : o.payment === 'refunded'))
    .filter(o => (!F.pay || (F.pay === 'partial' ? o.payment === 'paid' && o.refundedAmt > 0 : o.payment === F.pay)) && (!F.ful || o.fulfill === F.ful) && (!F.ch || o.channel === F.ch))
    .filter(o => !q || ('#' + o.no + ' ' + custName(o.cid) + ' ' + o.channel).toLowerCase().includes(q)).sort((a, b) => dir * OSORT[u.ordSort][1](a, b));
}
/* an empty list says what would show there, and offers one way on */
const OEMPTY = { all: ['No orders here', 'Orders from your online store, Instagram and Quick sale show up here.'], unfulfilled: ['Nothing to send', 'Orders that still need packing and sending show up here.'], unpaid: ['No unpaid orders', 'Orders still waiting for payment, like cash on delivery, show up here.'], fulfilled: ['Nothing sent yet', 'Orders you have sent or handed over show up here.'], refunded: ['No refunds', 'Orders you refund show up here.'] };
function ordEmpty() {
  if (u.ordQ.trim() || fCount(u.ordF)) return `<div class="empty">${ic('search', 28)}<b>No orders match</b>Try another search, or clear the filters.<button class="pb" data-a="ordclear">Clear search and filters</button></div>`;
  if (!S().orders.length) return `<div class="empty">${ic('inbox', 28)}<b>No orders yet</b>Orders from your online store, Instagram and Quick sale show up here. You can also make one yourself.<button class="pb dk" data-a="neworder">Create order</button></div>`;
  const [t, d] = OEMPTY[u.ordTab] || OEMPTY.all;
  return `<div class="empty">${ic('inbox', 28)}<b>${t}</b>${d}${u.ordTab !== 'all' ? '<button class="pb" data-a="tab" data-id="all">Show all orders</button>' : ''}</div>`;
}
function ordList() {
  const all = ordRows(), rows = all.slice(0, u.ordLim || 50);
  if (!rows.length) return ordEmpty();
  return (u.ordSort === 'date' ? byDay(rows, o => o.date, o => ordRow(o, tm(o.date))) : rows.map(o => ordRow(o, dayLabel(o.date))).join(''))
    + (all.length > rows.length ? `<div class="more"><button class="big wh" data-a="ordmoreload">Show more orders <span style="color:var(--mute);font-weight:500">· ${all.length - rows.length} more</span></button></div>` : `<p class="hint" style="text-align:center">${plural(all.length, 'order')}</p>`);
}
function vOrders() {
  return tabPage('orders', 'Orders', plusBtn('neworder', 'Create order') + moreBtn('ordmore'), `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="ordQ" value="${esc(u.ordQ)}" placeholder="Search" aria-label="Search orders">${sx('ordQ')}</label>${toolBtns('ordsort', u.ordSort !== 'date' || !u.ordDesc, 'ordfilt', u.ordF)}</div>
  <div class="chips" role="group" aria-label="Show orders">${OTABS.map(([k, l]) => `<button class="${k === u.ordTab ? 'on' : ''}" data-a="tab" data-id="${k}" aria-pressed="${k === u.ordTab}">${l}</button>`).join('')}</div>${fChips(OFILT, u.ordF, 'unof')}<div id="olist">${ordList()}</div>`);
}
function vDrafts() {
  const ds = [...S().drafts].sort((a, b) => b.created - a.created);
  const row = d => { const T = H.totals(d.items, d.code, d.ship, d.cid), n = d.items.reduce((a, i) => a + i.qty, 0), open = d.status === 'open';
    return `<a class="li o" href="#/${!open && d.orderNo ? 'order/' + d.orderNo : 'draft/' + esc(d.id)}"><div class="t"><b>#${esc(d.id)}</b><span>${money(T.total)}</span></div>${facts(esc(custName(d.cid)), plural(n, 'item'), tm(d.created))}<div class="bs">${open ? '<span class="bd in">Open</span>' : `<span class="bd">Completed</span>${d.orderNo ? `<span class="bd">Order #${d.orderNo}</span>` : ''}`}</div></a>`; };
  return tabPage('drafts', 'Draft orders', plusBtn('neworder', 'Create order'), ds.length ? byDay(ds, d => d.created, row) : `<div class="empty">${ic('draft', 28)}<b>No draft orders</b>A draft is an order you start for a customer and finish when they confirm. Drafts you make in the web admin show up here.<a class="pb" href="index.html#draft-new" target="_blank" rel="noopener">Make a draft in the web admin</a></div>`);
}
function vCheckouts() {
  const cs = [...S().checkouts].sort((a, b) => b.date - a.date);
  const row = c => { const T = H.totals(c.items, '', 'standard'), n = c.items.reduce((a, i) => a + i.qty, 0);
    return `<button class="li o" data-a="chk" data-id="${esc(c.id)}"><div class="t"><b>#${esc(c.id)}</b><span>${money(T.total)}</span></div>${facts(esc(c.name), plural(n, 'item'), tm(c.date))}<div class="bs">${c.recovered ? '<span class="bd ok">Recovered</span>' : '<span class="bd">Not recovered</span>'}${c.emailed && !c.recovered ? '<span class="bd in">Reminder sent</span>' : ''}</div></button>`; };
  return tabPage('checkouts', 'Abandoned checkouts', '', cs.length ? `<p class="hint lead">Customers who reached checkout and left without paying. Tap one to send a reminder.</p>` + byDay(cs, c => c.date, row) : `<div class="empty">${ic('cart', 28)}<b>No abandoned checkouts</b>When a customer leaves your online store at checkout without paying, their cart shows up here, so you can send them a reminder.<a class="pb" href="index.html#shop" target="_blank" rel="noopener">Open your online store</a></div>`);
}
function vDraft(id) {
  const d = S().drafts.find(x => x.id === id); if (!d) return push('Draft', backBtn('drafts'), '', '<div class="empty"><b>Draft not found</b></div>');
  if (d.status === 'completed' && d.orderNo) return vOrder(d.orderNo);
  const c = H.cust(d.cid), T = H.totals(d.items, d.code, d.ship, d.cid), n = d.items.reduce((a, i) => a + i.qty, 0);
  return push('', backBtn('drafts'), `<button class="cb" data-a="dmore" data-id="${esc(d.id)}" aria-label="More actions">${ic('dots', 20)}</button>`,
  `<div class="dh"><h1>#${esc(d.id)} <span class="bd in">Open</span></h1><p>Created ${longDate(d.created)}</p></div>
  ${cardSec(`${sIco('draft', 'in')}<span>Products</span> <span class="hm">${plural(n, 'item')}</span>`, d.items.map(itemRow).join(''))}
  ${cardSec('Customer', `${c ? `<a class="row cr" href="#/customer/${c.id}"><span class="x"><span>${esc(c.name)}</span><small>${esc(c.email)} • ${esc(c.city)}</small></span>${ic('chev', 18)}</a>` : '<span style="color:var(--mute)">No customer</span>'}
    ${d.note ? `<div class="note"><small>Notes</small>${esc(d.note)}</div>` : ''}`)}
  ${cardSec(`${sIco('card')}<span>Payment</span>`, `<div class="kv"><span><small>${plural(n, 'item')}</small>Subtotal</span><span>${money(T.sub)}</span></div>${T.disc ? `<div class="kv"><span>Discount · ${esc(T.code)}</span><span>−${money(T.disc)}</span></div>` : ''}<div class="kv"><span>Shipping</span><span>${money(T.shipping)}</span></div><div class="kv"><span>GST ${S().settings.tax}%</span><span>${money(T.tax)}</span></div><div class="kv tot"><span>Total</span><span>${money(T.total)}</span></div>
    <button class="big" data-a="dcollect" data-id="${esc(d.id)}">Collect payment · ${money(T.total)}</button>
    <button class="big wh" data-a="dlater" data-id="${esc(d.id)}">Create order, payment due later</button>
    <a class="big wh" href="mailto:${esc(c?.email || '')}?subject=${encodeURIComponent('Invoice for your order ' + d.id)}&body=${encodeURIComponent('Hello ' + (c?.name || '') + ',\n\nYour order comes to ' + money(T.total) + '. Reply to this email to confirm and we will send a payment link.')}">${ic('mail', 18)}Send invoice</a>`)}`);
}
function draftToOrder(id, due) {
  const d = S().drafts.find(x => x.id === id); if (!d.cid) return toast('Add a customer on the web admin first');
  const T = H.totals(d.items, d.code, d.ship, d.cid), no = H.nextNo(), now = Date.now(); H.takeStock(d.items);
  S().orders.push({ no, date: now, cid: d.cid, items: d.items.map(i => ({ ...i })), ...T, channel: 'Draft order', ship: d.ship, payment: due ? 'pending' : 'paid', fulfill: 'unfulfilled', tracking: '', note: d.note || '', tags: [], events: [{ t: now, m: 'Order created from draft #' + d.id }, ...(due ? [] : [{ t: now + 1, m: 'Payment of ' + money(T.total) + ' collected in the Haat app' }])] });
  Object.assign(d, { status: 'completed', orderNo: no }); save(due ? 'Order #' + no + ' created' : 'Payment collected'); go('order/' + no, true);
}

function vOrder(no) {
  const o = S().orders.find(x => x.no === +no); if (!o) return push('Order', backBtn('orders'), '', `<div class="empty"><b>Order not found</b></div>`);
  const c = H.cust(o.cid), n = H.itemsCount(o), canFul = o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled, ful = o.fulfill === 'fulfilled' && !o.cancelled;
  const pend = o.payment === 'pending' && !o.cancelled, risk = o.total > 3000 ? 1 : 0;
  const fev = ful && [...o.events].reverse().find(e => /fulfilled|shipped|picked up|handed/i.test(e.m)); // when it went out
  const k = c ? S().orders.filter(x => x.cid === c.id).sort((a, b) => a.date - b.date).indexOf(o) + 1 : 0; // the customer's how-manieth order this is
  const payLbl = o.cancelled ? 'Cancelled' : o.payment === 'paid' ? (o.refundedAmt ? 'Partially refunded' : 'Paid') : o.payment === 'refunded' ? (o.voided ? 'Voided' : 'Refunded') : 'Payment pending';
  const mail = c && c.email ? `mailto:${esc(c.email)}?subject=${encodeURIComponent('Payment for order #' + o.no)}&body=${encodeURIComponent('Hello ' + c.name.split(' ')[0] + ',\n\nYour order #' + o.no + ' comes to ' + money(o.total) + '. Reply to this email and we will send you a payment link.')}` : '';
  return push('', backBtn('orders'), `<button class="cb" data-a="print" aria-label="Print">${ic('print', 20)}</button><button class="cb" data-a="omore" data-id="${o.no}" aria-label="More actions">${ic('dots', 20)}</button>`,
  `<div class="dh"><h1>#${o.no} ${fulBd(o)}${payBd(o)}</h1><p>${longDate(o.date)} • ${esc(o.channel)}</p></div>
  ${cardSec('Customer', c ? `<a class="row cr" href="#/customer/${c.id}"><span class="x">${esc(c.name)}</span><span class="rv">${plural(H.custStats(c).n, 'order')}</span>${ic('chev', 18)}</a>
    ${o.ship === 'pickup' ? '<div class="lbl">Delivery</div><div>Picked up in store</div>' : `<div class="lbl">Shipping address</div><div class="addr"><span>${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city)}, India</span><button class="cb" data-a="copy" data-id="${esc(c.name + ', ' + (c.address || '') + ', ' + c.city)}" aria-label="Copy address">${ic('clip', 18)}</button></div>`}
    ${contactBtns(c, H.orderMsg(o, c))}` : '<span style="color:var(--mute)">No customer</span>', '', c ? secMore('ocust', o.no, 'Customer actions') : '')}
  ${cardSec('Notes', o.note ? `<div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(o.note)}</div>` : '<span style="color:var(--mute)">No notes</span>', '', `<button class="lnk" data-a="onote" data-id="${o.no}">Edit</button>`)}
  ${cardSec(`${sIco(ful ? 'box' : 'inbox', ful || o.cancelled ? '' : 'y')}<span>${ful ? 'Fulfilled' : o.cancelled ? 'Cancelled' : 'Unfulfilled'} <span class="hm">(${n})</span></span>`,
    `${fev ? `<div class="irow">${ic('cal', 18)}<span>${longDate(fev.t)}</span></div>` : ''}<div class="irow">${H.ic('truck', 18)}<span>${shipLbl(o)}</span></div><div class="irow">${ic('pin', 18)}<span>Pune studio</span></div>
    ${o.tracking ? `<div class="trk"><span><small>Tracking number</small><a href="${esc(o.trackUrl || trackUrl(o.carrier || 'Delhivery', o.tracking))}" target="_blank" rel="noopener">${esc(o.carrier || 'Delhivery')} • ${esc(o.tracking)}</a></span><button class="cb sm" data-a="copy" data-id="${esc(o.tracking)}" aria-label="Copy tracking number">${ic('clip', 16)}</button></div>` : ''}
    ${o.items.map(itemRow).join('')}
    ${canFul ? `<a class="big" href="#/fulfil/${o.no}">Mark as fulfilled</a>` : ful && !o.tracking && o.ship !== 'pickup' ? `<button class="big" data-a="trk" data-id="${o.no}">Add tracking</button>` : ''}`, '', secMore('fulmore', o.no, 'Fulfillment actions'))}
  ${cardSec(`${sIco(pend ? 'clock' : 'card', pend ? 'or' : '')}<span>${payLbl}</span>`,
    `<div class="kv"><span><small>${plural(n, 'item')}</small>Subtotal</span><span>${money(o.sub)}</span></div>
    ${o.disc ? `<div class="kv"><span>Discount${o.code ? ' · ' + esc(o.code) : ''}</span><span>−${money(o.disc)}</span></div>` : ''}
    <div class="kv"><span><small>${o.ship === 'pickup' ? 'Pickup in store' : o.ship === 'express' ? 'Express' : 'Standard'}</small>Shipping</span><span>${money(o.shipping)}</span></div><div class="kv"><span>GST ${S().settings.tax}%</span><span>${money(o.tax)}</span></div>
    <div class="kv tot"><span>Total</span><span>${money(o.total)}</span></div>
    ${o.refundedAmt && o.payment === 'paid' ? `<div class="kv"><span>Paid</span><span>${money(o.total)}</span></div><div class="kv"><span>Refunded</span><span>−${money(o.refundedAmt)}</span></div><div class="kv tot"><span>Net payment</span><span>${money(o.total - o.refundedAmt)}</span></div>` : `<div class="kv"><span>${o.payment === 'pending' ? 'Balance due' : o.payment === 'refunded' ? 'Refunded' : 'Paid'}</span><span>${money(o.total)}</span></div>`}
    ${pend ? `<button class="big" data-a="markpaid" data-id="${o.no}">Mark as paid</button>${mail ? `<a class="big wh" href="${mail}">${ic('mail', 18)}Send payment reminder</a>` : ''}` : ''}${o.payment === 'paid' && !o.cancelled ? `<a class="big wh" href="#/refund/${o.no}">Refund</a>` : ''}`, '', secMore('paymore', o.no, 'Payment actions'))}
  ${cardSec('', `<button class="row" data-a="tags" data-id="${o.no}">${ic('hash', 20)}<span class="x">Tags<small>${(o.tags || []).length ? esc(o.tags.join(', ')) : 'Add tags'}</small></span>${ic('chev', 18)}</button>
    ${k ? `<a class="row" href="#/customer/${c.id}"><span class="x">Customer history</span><span class="rv">${nth(k)} order</span>${ic('chev', 18)}</a>` : ''}
    <button class="row" data-a="risk" data-id="${o.no}"><span class="x">Order risk</span><span class="rv"><i class="rk${risk ? ' med' : ''}"></i>${risk ? 'Medium' : 'Low'}</span>${ic('chev', 18)}</button>`, 'rows')}
  ${tlSec('comment', o.no, o.events)}`);
}
const CARRIERS = { 'Delhivery': 'https://www.delhivery.com/track/package/', 'Blue Dart': 'https://www.bluedart.com/tracking/', 'DTDC': 'https://www.dtdc.in/tracking/', 'Ekart': 'https://ekartlogistics.com/shipmenttrack/', 'India Post': 'https://www.indiapost.gov.in/track/', 'Shiprocket': 'https://shiprocket.co/tracking/' };
const trackUrl = (c, awb) => awb ? (CARRIERS[c] || CARRIERS.Delhivery) + encodeURIComponent(awb) : '';
function vFulfil(no) {
  const o = S().orders.find(x => x.no === +no), c = o && H.cust(o.cid); if (!o) return vOrder(no);
  if (o.fulfill === 'fulfilled' || o.cancelled) return vOrder(no);
  const n = H.itemsCount(o);
  return push('Mark as fulfilled', cancelBtn('order/' + o.no), '', `<form data-f="fulfil" data-id="${o.no}">
  <div class="sec" style="border-top:0"><h2><span class="bd xl y">${ic('inbox', 16)}Unfulfilled (${n})</span></h2>${o.items.map(i => `<div class="it">${thumb(i)}<span><b>${esc(i.title)}</b><span class="m">${esc(i.variant || '')}</span></span><span class="q">${i.qty} of ${i.qty}</span></div>`).join('')}</div>
  <div class="sec"><h2>Shipping address</h2>${c ? `${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city)}, India` : 'No address'}<div style="margin-top:6px;color:var(--mute);font-size:13px">${shipLbl(o)} • ${money(o.shipping)}</div></div>
  <div class="sec"><h2>Tracking information</h2><label class="fld"><span>Tracking number</span><input name="awb" data-in="awb" autocomplete="off" autocapitalize="characters"></label>
    <input type="hidden" name="carrier" value="Delhivery"><button type="button" class="row fldrow" data-a="carrier"><span class="x"><small>Shipping carrier</small><span id="carl">Delhivery</span></span>${ic('chev', 18)}</button>
    <label class="fld ro"><span>Tracking URL</span><input id="turl" readonly placeholder="Filled in from the tracking number" tabindex="-1"></label>
    <div class="tgrow"><span>Send shipment details to your customer now</span><label class="tog"><input type="checkbox" name="notify" checked aria-label="Send notification"><i></i></label></div></div>
  <div class="sec"><button class="big">Fulfill ${plural(n, 'item')}</button><button type="button" class="big wh" style="margin-top:8px" data-a="print" data-id="${o.no}">${ic('print', 18)}Print packing slip</button></div></form>`, '#' + o.no);
}

/* ---------- refund ---------- */
function vRefund(no) {
  const o = S().orders.find(x => x.no === +no); if (!o || o.payment !== 'paid') return vOrder(no);
  if (!u.rf || u.rf.key !== no) u.rf = { key: no, q: o.items.map(() => 0), restock: true, ship: false, reason: '' };
  const R = u.rf, F = rfCalc(o);
  return push('Refund', cancelBtn('order/' + o.no), '', `<div class="sec" style="border-top:0"><h2>Items<span class="sp"></span><button class="lnk" data-a="rfall">Select all</button></h2>
    ${o.items.map((i, k) => { const left = i.qty - (i.refQty || 0); return `<div class="line">${thumb(i)}<div><b style="font-weight:600">${esc(i.title)}</b>${i.variant ? ` <span class="bd">${esc(i.variant)}</span>` : ''}<div class="sub"><span style="color:var(--mute)">${money(i.price)} × ${i.qty}${i.refQty ? ` · ${i.refQty} refunded` : ''}</span><span class="step"><button type="button" data-a="rfq" data-id="${k}|-1" aria-label="Less" ${R.q[k] > 0 ? '' : 'disabled'}>${H.ic('minus', 16)}</button><input value="${R.q[k]}" readonly aria-label="Quantity to refund" style="width:52px"><button type="button" data-a="rfq" data-id="${k}|1" aria-label="More" ${R.q[k] < left ? '' : 'disabled'}>${H.ic('plus', 16)}</button></span></div></div><span></span></div>`; }).join('')}
    <div class="tgrow"><span>Restock items<small style="display:block;color:var(--mute);font-size:12px">Put refunded items back into stock at Pune studio</small></span><label class="tog"><input type="checkbox" data-chg="rfrestock" ${R.restock ? 'checked' : ''} aria-label="Restock items"><i></i></label></div></div>
  <div class="sec"><h2>Shipping</h2><div class="tgrow" style="padding:0"><span>Refund shipping<small style="display:block;color:var(--mute);font-size:12px">${money(o.shipping)} charged</small></span><label class="tog"><input type="checkbox" data-chg="rfship" ${R.ship ? 'checked' : ''} ${o.shipping && !o.shipRefunded ? '' : 'disabled'} aria-label="Refund shipping"><i></i></label></div></div>
  <div class="sec"><h2>Reason for refund</h2><label class="fld"><span>Only you and other staff can see this</span><input data-rfr value="${esc(R.reason)}" autocomplete="off"></label></div>
  <div class="sec"><h2>Summary</h2><div class="kv"><span>Items subtotal <span style="color:var(--mute)">· ${plural(F.n, 'item')}</span></span><span>${money(F.items)}</span></div>${F.disc ? `<div class="kv"><span>Discount</span><span>−${money(F.disc)}</span></div>` : ''}<div class="kv"><span>Tax</span><span>${money(F.tax)}</span></div><div class="kv"><span>Shipping</span><span>${money(F.ship)}</span></div><div class="kv tot"><span>Refund total</span><span>${money(F.amt)}</span></div>
    <p class="hint" style="padding:6px 0 0">${money(o.total - (o.refundedAmt || 0))} available for refund</p>
    <button class="big" data-a="rfdo" ${F.amt > 0 ? '' : 'disabled'} style="margin-top:10px">Refund ${money(F.amt)}</button></div>`, '#' + o.no);
}
function rfCalc(o) {
  const R = u.rf, r2 = v => Math.round(v * 100) / 100, items = o.items.reduce((a, i, k) => a + i.price * R.q[k], 0), n = R.q.reduce((a, b) => a + b, 0);
  const disc = o.sub ? r2(items * (o.disc || 0) / o.sub) : 0, base = (o.sub || 0) - (o.disc || 0), tax = base > 0 ? r2((items - disc) * o.tax / base) : 0, ship = R.ship ? o.shipping : 0;
  return { n, items, disc, tax, ship, amt: Math.min(r2(o.total - (o.refundedAmt || 0)), r2(items - disc + tax + ship)) };
}

/* ---------- new order ---------- */
function newOrder() { if (!u.no) u.no = { items: [], cid: '', code: '', ship: 'standard', later: false }; return u.no; }
function vNewOrder() {
  const D = newOrder(), T = H.totals(D.items, D.code, D.ship, D.cid), c = D.cid && H.cust(D.cid), n = D.items.reduce((a, i) => a + i.qty, 0);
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
/* ---------- quick sale: ring up a sale at the counter ---------- */
const PAYM = { cash: ['Cash', 'cash'], upi: ['UPI', 'qr'], card: ['Card', 'card'] };
const qsNew = () => ({ items: [], cid: '', code: '', off: 0, pct: false, note: '', method: 'cash', tendered: '', step: 'sell', q: '', lim: 60, last: 0, y: 0 });
const qsO = () => u.qs || (u.qs = qsNew());
/* the register's totals, plus a discount given by hand at the counter (a code and a hand discount never both apply) */
function qsTotals() { const Q = qsO(), T = H.totals(Q.items, Q.code, 'free', Q.cid);
  if (T.code || !(Q.off > 0) || !T.sub) return { ...T, manual: 0 };
  const disc = Math.min(T.sub, Q.pct ? Math.round(T.sub * Math.min(100, Q.off) / 100) : Math.round(Q.off * 100) / 100), tax = Math.round((T.sub - disc) * S().settings.tax) / 100;
  return { ...T, disc, tax, total: Math.round((T.sub - disc + tax) * 100) / 100, manual: disc }; }
const qsLeft = (p, v) => v ? Math.max(0, +v.stock || 0) : H.stockOf(p);
function qsAdd(p, v) { const Q = qsO(), name = v ? v.name : '', st = qsLeft(p, v), l = Q.items.find(i => i.pid === p.id && i.variant === name);
  if ((l ? l.qty : 0) + 1 > st) { toast(st ? `Only ${st} in stock` : `${p.title}${name ? ' (' + name + ')' : ''} is sold out`, true); return false; }
  if (l) l.qty++; else Q.items.push({ pid: p.id, title: p.title, kind: p.kind, color: p.color, img: p.img || '', variant: name, price: +(v && v.price) || p.price, qty: 1 });
  buzz('tick'); return true; }
function qsRows() { const Q = qsO(), q = Q.q.trim().toLowerCase();
  return S().products.filter(p => p.status === 'active' && (!q || [p.title, p.sku, p.type, p.vendor, ...(p.variants || []).map(v => v.name)].join(' ').toLowerCase().includes(q))); }
function qsList() {
  const Q = qsO(), all = qsRows(), show = all.slice(0, Q.lim);
  if (!all.length) return `<div class="empty">${ic('tag', 28)}<b>No products match</b>Try another word, or ring it up as a custom amount.</div>`;
  return show.map(p => { const st = H.stockOf(p), n = Q.items.filter(i => i.pid === p.id).reduce((a, i) => a + i.qty, 0);
    return `<button class="pr qp" data-a="qsadd" data-id="${esc(p.id)}" ${st ? '' : 'disabled'}>${thumb(p)}<span><b>${esc(p.title)}</b><span class="m">${money(p.price)}${p.variants.length ? ' · ' + plural(p.variants.length, 'option') : ''} · ${st ? st + ' in stock' : 'Sold out'}</span></span>${n ? `<span class="qn">${n}<span class="sro"> in this sale</span></span>` : ic('plusc', 22)}</button>`; }).join('')
    + (all.length > show.length ? `<div class="more"><button class="big wh" data-a="qsmore">Show more products <span style="color:var(--mute);font-weight:500">· ${all.length - show.length} more</span></button></div>` : '');
}
function vSale() {
  const Q = qsO(); if (Q.step === 'done') return qsDoneV(); if (Q.step === 'cart' && Q.items.length) return qsCartV(); Q.step = 'sell';
  const T = qsTotals(), n = Q.items.reduce((a, i) => a + i.qty, 0);
  return push('Quick sale', `<button class="cb" data-a="qsclose" aria-label="Close">${ic('x', 20)}</button>`, n ? '<button class="pb" data-a="qsclear">Clear</button>' : '', `
  <div class="qtop"><label class="srch">${ic('search', 18)}<input data-in="qsQ" type="search" enterkeyhint="search" value="${esc(Q.q)}" placeholder="Search products or SKU" aria-label="Search products" autocomplete="off">${sx('qsQ')}</label>
  <button class="row qcus" data-a="qscustom"><span class="qci">₹</span><span class="x">Custom amount<small>For anything that isn’t one of your products</small></span>${ic('plusc', 22)}</button></div>
  <div id="qslist">${qsList()}</div>
  ${n ? `<div class="qsbar"><button class="big" data-a="qsreview"><span>Review sale · ${plural(n, 'item')}</span><span class="sp"></span><span>${money(T.total)}</span></button></div>` : ''}`);
}
function qsCartV() {
  const Q = qsO(), T = qsTotals(), c = Q.cid && H.cust(Q.cid), n = Q.items.reduce((a, i) => a + i.qty, 0), cash = Q.method === 'cash', ten = +Q.tendered || 0;
  const quick = [...new Set([10, 50, 100, 500, 1000].map(s => Math.ceil(T.total / s) * s).filter(v => v > T.total))].slice(0, 3);
  return push('Review sale', `<button class="cb" data-a="qsback" aria-label="Back to products">${ic('back', 20)}</button>`, '<button class="pb" data-a="qsclear">Clear</button>', `
  <div class="sec" style="border-top:0"><h2>Items<span class="sp"></span><button class="lnk" data-a="qsback">Add more</button></h2>
    ${Q.items.map((i, k) => `<div class="line">${thumb(i)}<div><b style="font-weight:600">${esc(i.title)}</b>${i.variant ? ` <span class="bd">${esc(i.variant)}</span>` : ''}<div class="sub"><span>${money(i.price)}</span><span class="step"><button type="button" data-a="qsq" data-id="${k}|-1" aria-label="One less ${esc(i.title)}">${H.ic('minus', 16)}</button><input value="${i.qty}" data-qsq="${k}" inputmode="numeric" aria-label="How many ${esc(i.title)}"><button type="button" data-a="qsq" data-id="${k}|1" aria-label="One more ${esc(i.title)}">${H.ic('plus', 16)}</button></span></div></div><button class="rm" data-a="qsrm" data-id="${k}" aria-label="Remove ${esc(i.title)}">${H.ic('x', 18)}</button></div>`).join('')}</div>
  <div class="sec"><h2>Customer</h2><button class="row" data-a="qspickc" style="padding:4px 0">${ic(c ? 'user' : 'plusc', 20)}<span class="x">${c ? `<span style="color:var(--link)">${esc(c.name)}</span><small>${esc(c.phone || c.email)}</small>` : 'Walk-in customer<small>Add a customer to keep the sale on their record</small>'}</span>${ic('chev', 18)}</button></div>
  <div class="sec"><h2>Discount and note</h2><button class="row" data-a="qsdisc" style="padding-top:4px">${ic('disc', 20)}<span class="x">${T.disc ? `${T.code ? esc(T.code) : 'Discount at the counter'}<small>−${money(T.disc)}${!T.code && Q.pct ? ' · ' + Q.off + '% off' : ''}</small>` : Q.code ? `Add discount<small class="warn">${esc(Q.code)} doesn’t apply to this sale</small>` : 'Add discount'}</span>${ic('chev', 18)}</button>
    <button class="row" data-a="qsnote" style="border-bottom:0">${ic('doc', 20)}<span class="x">${Q.note ? `Note<small class="qnote">${esc(Q.note)}</small>` : 'Add note'}</span>${ic('chev', 18)}</button></div>
  <div class="sec"><h2>Payment</h2><div class="kv"><span>Subtotal <span style="color:var(--mute)">· ${plural(n, 'item')}</span></span><span>${money(T.sub)}</span></div>
    ${T.disc ? `<div class="kv"><span>Discount</span><span>−${money(T.disc)}</span></div>` : ''}<div class="kv"><span>GST ${S().settings.tax}%</span><span>${money(T.tax)}</span></div><div class="kv tot"><span>Total</span><span>${money(T.total)}</span></div>
    <div class="seg" role="radiogroup" aria-label="Paid by">${Object.entries(PAYM).map(([k, [l, i]]) => `<button type="button" role="radio" aria-checked="${Q.method === k}" data-a="qsm" data-id="${k}">${H.ic(i, 18)}${l}</button>`).join('')}</div>
    ${cash ? `<label class="fld" style="margin-top:12px"><span>Cash received</span><input data-in="qsten" type="number" inputmode="decimal" min="0" step="any" value="${esc(Q.tendered)}" autocomplete="off"></label>
      <div class="qk">${[T.total, ...quick].map((v, k) => `<button type="button" data-a="qsten" data-id="${v}">${k ? money(v) : 'Exact'}</button>`).join('')}</div>
      <div class="kv tot"><span>Change to give</span><span id="qschg">${money(Math.max(0, ten - T.total))}</span></div>`
    : `<p class="hint qhint">${Q.method === 'upi' ? 'Check the money has reached your UPI app, then record the sale.' : 'Take the payment on your card machine, then record the sale.'}</p>`}</div>
  <div class="qsbar"><button class="big" id="qsdo" data-a="qsdone">${cash ? 'Complete sale' : 'Record ' + PAYM[Q.method][0] + ' payment'} · ${money(T.total)}</button></div>`);
}
function qsDoneV() {
  const Q = qsO(), o = S().orders.find(x => x.no === Q.last); if (!o) { u.qs = qsNew(); return vSale(); }
  const P = o.pos || {}, cash = P.method === 'cash';
  return push('Quick sale', `<button class="cb" data-a="qsclose" aria-label="Close">${ic('x', 20)}</button>`, '', `<div class="qsdone"><span class="ok">${ic('check', 30, 2.4)}</span><h1>Sale complete</h1><p>Order #${o.no} · ${(PAYM[P.method] || ['Paid'])[0]} · ${tm(o.date)}</p>
    <div class="qamt"><small>${cash ? 'Change to give' : 'Total paid'}</small><b>${money(cash ? P.change : o.total)}</b></div>
    ${cash ? `<div class="kv"><span>Total</span><span>${money(o.total)}</span></div><div class="kv" style="border-bottom:0"><span>Cash received</span><span>${money(P.tendered)}</span></div>` : ''}
    <button class="big" data-a="qsnew">New sale</button><a class="big wh" href="#/order/${o.no}">View order</a></div>`);
}
/* Enter in the search: an exact SKU, or the only product left in the list, goes into the sale and the search clears for the next one */
function qsEnter(inp) { const Q = qsO(), q = Q.q.trim().toLowerCase(); if (!q) return;
  const act = S().products.filter(p => p.status === 'active'), sku = act.filter(p => (p.sku || '').toLowerCase() === q), rows = sku.length ? sku : qsRows();
  if (rows.length !== 1) { if (!rows.length) toast('No product matches ' + Q.q.trim(), true); return; }
  const p = rows[0]; if (p.variants.length) { A.qsadd(p.id); return; }
  if (qsAdd(p)) { Q.q = ''; draw(); const n = $('[data-in="qsQ"]'); if (n) n.focus(); } }
/* pick between the product list and the review screen without leaving Quick sale: a quick fade, and each keeps its place */
function qsStep(step) { const Q = qsO(); if (Q.step === 'sell') Q.y = scr.scrollTop; coverOld(true); Q.step = step; draw(); scr.scrollTop = step === 'sell' ? Q.y : 0; }
function pickSheet() {
  const q = (u.pq || '').toLowerCase(), sel = u.pick, ps = S().products.filter(p => p.status === 'active' && (!q || p.title.toLowerCase().includes(q)));
  const row = (p, v) => { const key = p.id + '|' + (v ? v.name : ''), st = v ? +v.stock : H.stockOf(p), on = sel.has(key);
    return v ? `<label class="ck sub"><input type="checkbox" data-pk="${esc(key)}" ${on ? 'checked' : ''}><span><b>${esc(v.name)}</b><small class="${st ? '' : 'warn'}">${st} available</small></span><span>${money(v.price ?? p.price)}</span></label>`
      : `<label class="ck"><input type="checkbox" data-pk="${esc(key)}" ${on ? 'checked' : ''}>${thumb(p)}<span><b>${esc(p.title)}</b><small class="${st ? '' : 'warn'}">${st} available</small></span><span>${money(p.price)}</span></label>`; };
  return `<div class="ph"><button class="pb" data-a="close">Cancel</button><span class="c">Add products</span><span class="r"></span></div>
  <div class="pb2"><label class="srch" style="margin-bottom:8px">${ic('search', 18)}<input data-in="pq" value="${esc(u.pq || '')}" placeholder="Search products" aria-label="Search products">${sx('pq')}</label><div id="pkl">${pickList()}</div></div>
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
const PSORT = { title: ['Product title', (a, b) => a.title.localeCompare(b.title)], created: ['Created', (a, b) => a.created - b.created], stock: ['Inventory', (a, b) => H.stockOf(a) - H.stockOf(b)], type: ['Product type', (a, b) => (a.type || '').localeCompare(b.type || '')], vendor: ['Vendor', (a, b) => (a.vendor || '').localeCompare(b.vendor || '')] };
const PFILT = { stock: ['Inventory', [['in', 'In stock'], ['low', 'Low stock'], ['out', 'Out of stock']]], type: ['Product type', () => [...new Set(S().products.map(p => p.type).filter(Boolean))].sort().map(x => [x, x])], vendor: ['Vendor', () => [...new Set(S().products.map(p => p.vendor).filter(Boolean))].sort().map(x => [x, x])] };
function prodRows() {
  const q = u.prodQ.trim().toLowerCase(), F = u.prodF, dir = u.prodDesc ? -1 : 1;
  return S().products.filter(p => (u.prodTab === 'all' || p.status === u.prodTab) && (!q || (p.title + ' ' + p.sku + ' ' + p.type).toLowerCase().includes(q)))
    .filter(p => { const n = H.stockOf(p); return (!F.stock || (F.stock === 'out' ? n === 0 : F.stock === 'low' ? n > 0 && n < 10 : n > 0)) && (!F.type || p.type === F.type) && (!F.vendor || p.vendor === F.vendor); })
    .sort((a, b) => dir * PSORT[u.prodSort][1](a, b));
}
/* Long lists show 50 rows at a time; "Show more" adds 50. Big shops otherwise wait seconds for thousands of rows. */
const moreBtn2 = (act, left, what) => left > 0 ? `<div class="more"><button class="big wh" data-a="${act}">Show more ${what} <span style="color:var(--mute);font-weight:500">· ${left} more</span></button></div>` : '';
/* a product row: two-line title, how many are left (amber when low, red when none) and variants; a green dot for active, a tag for draft or archived */
const prodMark = p => p.status === 'active' ? '<span class="sdot" aria-hidden="true"></span><span class="sro">Active</span>' : p.status === 'archived' ? '<span class="bd">Archived</span>' : '<span class="bd in">Draft</span>';
const stockFact = n => [whole(n) + ' available', n === 0 ? 'zero' : n < 10 ? 'low' : ''];
const prodRow = p => `<a class="pr" href="#/product/${p.id}">${thumb(p)}<span><b>${esc(p.title)}</b>${facts(stockFact(H.stockOf(p)), p.variants.length ? plural(p.variants.length, 'variant') : '')}</span>${prodMark(p)}</a>`;
const PEMPTY = { active: ['No active products', 'Products show here once you make them active, and only active products are on sale in your store.'], draft: ['No draft products', 'A new product starts as a draft, hidden from your store until you make it active.'], archived: ['No archived products', 'Archive a product you no longer sell: it leaves your store and your lists, and its past orders stay as they are.'] };
function prodEmpty() {
  if (u.prodQ.trim() || fCount(u.prodF)) return `<div class="empty">${ic('search', 28)}<b>No products match</b>Try another search, or clear the filters.<button class="pb" data-a="prodclear">Clear search and filters</button></div>`;
  if (!S().products.length) return `<div class="empty">${ic('tag', 28)}<b>Add your first product</b>Give it a photo, a price and how many you have. It goes on sale in your store once it is active.<button class="pb dk" data-a="newprod">Add product</button></div>`;
  const [t, d] = PEMPTY[u.prodTab] || ['No products here', ''];
  return `<div class="empty">${ic('tag', 28)}<b>${t}</b>${d}<button class="pb" data-a="ptab" data-id="all">Show all products</button></div>`;
}
function prodList(rows = prodRows()) {
  const show = rows.slice(0, u.prodLim || 50);
  if (!show.length) return prodEmpty();
  return show.map(prodRow).join('') + (rows.length > show.length ? moreBtn2('pmoreload', rows.length - show.length, 'products') : `<p class="hint" style="text-align:center">${plural(rows.length, 'product')}</p>`);
}
function vProducts() {
  const rows = prodRows();
  return tabPage('products', 'Products', plusBtn('newprod', 'Add product') + moreBtn('prodmore'), `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="prodQ" value="${esc(u.prodQ)}" placeholder="Search" aria-label="Search products">${sx('prodQ')}</label>${toolBtns('prodsort', u.prodSort !== 'created' || !u.prodDesc, 'prodfilt', u.prodF)}</div>
  <div class="chips" role="group" aria-label="Show products">${[['all', 'All'], ['active', 'Active'], ['draft', 'Draft'], ['archived', 'Archived']].map(([k, l]) => `<button class="${k === u.prodTab ? 'on' : ''}" data-a="ptab" data-id="${k}" aria-pressed="${k === u.prodTab}">${l}</button>`).join('')}</div>${fChips(PFILT, u.prodF, 'unpf')}
  <div id="plist">${prodList(rows)}</div>`);
}
function blankProduct() { return { id: '', title: '', kind: 'jar', color: '#c98b5a', price: 0, compare: 0, cost: 0, stock: 0, sku: '', status: 'draft', type: '', vendor: S().store.name, tags: [], desc: '', img: '', option: '', variants: [], created: Date.now() }; }
const serpHtml = sd => `<small>${esc(H.storeHost())} › products › ${esc(sd.handle)}</small><b>${esc(sd.title)}</b><span>${esc(sd.desc || 'Add a description, so people know what they will find.')}</span>`;
const cntTxt = (t, n) => `${t.length} of ${n} characters used`;
function seoLive() { const g = id => ($('#' + id) || {}).value || '', sd = H.seoOf({ title: u.pd.p.title, desc: u.pd.p.desc, seo: { title: g('seot'), desc: g('seod'), handle: g('seoh') } });
  const sp = $('#serp'); if (sp) sp.innerHTML = serpHtml(sd); const a = $('#seotn'), b = $('#seodn'), h = $('#seohv'); if (a) a.textContent = cntTxt(sd.title, 70); if (b) b.textContent = cntTxt(sd.desc, 160); if (h) h.textContent = sd.handle; }
function vProduct(id) {
  if (!u.pd || u.pd.key !== id) { const p = id === 'new' ? blankProduct() : H.prod(id); if (!p) return push('Product', backBtn('products'), '', '<div class="empty"><b>Product not found</b></div>'); u.pd = { key: id, p: JSON.parse(JSON.stringify(p)), cols: S().collections.filter(c => c.pids.includes(p.id)).map(c => c.id) }; u.pd.orig = pSnap(); }
  const p = u.pd.p, KINDS = ['jar', 'tee', 'mug', 'bag', 'bottle', 'candle'], stock = H.stockOf(p);
  const rows = [['tag', 'Type', p.type || 'Not set', 'ptype'], ['store', 'Vendor', p.vendor || 'Not set', 'pvendor'], ['layers', 'Collections', S().collections.filter(c => u.pd.cols.includes(c.id)).map(c => c.title).join(', ') || 'None', 'pcols'], ['hash', 'Tags', (p.tags || []).join(', ') || 'None', 'ptags'], ['search', 'Search engine listing', H.seoOf(p).title, 'pseo']];
  /* white cards on the grey page, as in the reference app; an existing product's name sits in its own card and moves up into the top bar once it scrolls away */
  return push(id === 'new' ? 'Add product' : '', pTopL(), pTopR(), `${id !== 'new' ? `<h1 class="sro" id="ptl">${esc(p.title || 'Product')}</h1>` : ''}<form id="pf" data-f="psave" onsubmit="return false">
  ${cardSec('', `<button type="button" class="row" data-a="pstatus"><span class="x"><b>Product status</b></span>${prodBd(p)}${ic('chev', 18)}</button>`, 'rows pst')}
  <section class="sec cd md"><div class="cdh"><h2>Media</h2>${p.img ? '<button type="button" class="lnk" data-a="prmimg">Remove photo</button>' : ''}</div><div class="media">${thumb(p)}${(p.img ? [] : KINDS.filter(k => k !== p.kind).slice(0, 2)).map(k => `<button type="button" class="th alt" data-a="pkind" data-id="${k}" aria-label="Use ${k} picture">${H.art({ ...p, kind: k })}</button>`).join('')}<label class="addm">Colour<br><input type="color" data-pc value="${esc(p.color)}"></label><label class="addm addp" tabindex="0" aria-label="${p.img ? 'Change photo' : 'Add photo'}">${ic('plus', 26)}<input type="file" accept="image/*" data-pimg hidden></label></div></section>
  ${cardSec('', `<textarea class="ttin" data-pf="title" rows="1" placeholder="Product title" aria-label="Product title" enterkeyhint="done">${esc(p.title)}</textarea>
    <button type="button" class="row descrow" data-a="pdesc"><span class="x">Description<small class="${p.desc ? '' : 'emp'}">${p.desc ? esc(p.desc) : 'Add a description'}</small></span>${ic('chev', 18)}</button>`, 'ptc')}
  ${cardSec('Pricing', `<div class="two"><label class="fld"><span>Price (${esc(S().settings.cur)})</span><input data-pf="price" inputmode="decimal" value="${p.price || ''}"></label><label class="fld"><span>Compare-at price</span><input data-pf="compare" inputmode="decimal" value="${p.compare || ''}"></label></div>
    <label class="fld"><span>Cost per item</span><input data-pf="cost" inputmode="decimal" value="${p.cost || ''}"></label>
    ${p.price > 0 && p.cost > 0 ? `<p class="pft">Profit ${money(p.price - p.cost)} per item · margin ${((p.price - p.cost) / p.price * 100).toFixed(1)}%</p>` : ''}`)}
  ${cardSec('Publishing', `<div class="row pub">${ic('web', 18)}<span class="x">Online Store, Point of Sale<small>${p.status === 'active' ? 'Visible in your store' : 'Hidden until the product is active'}</small></span></div>`)}
  ${cardSec(p.variants.length ? 'Variants' : 'Inventory', `${p.variants.length ? p.variants.map((v, k) => `<div class="vr"><span><b>${esc(p.option || 'Option')}: ${esc(v.name)}</b><small>${money(v.price ?? p.price)}</small></span>${stepper('pv' + k, v.stock)}</div>`).join('') : `<div class="vr"><span>Available<small>Pune studio</small></span>${stepper('ps', p.stock)}</div>`}
    <label class="fld sku"><span>SKU</span><input data-pf="sku" value="${esc(p.sku)}" autocomplete="off"></label>`, '', `<span class="cdn">${whole(stock)} available</span>`)}
  ${cardSec('', rows.map(([i, l, v, a]) => `<button type="button" class="row" data-a="${a}">${ic(i, 20)}<span class="x">${l}<small>${esc(v)}</small></span>${ic('chev', 18)}</button>`).join(''), 'rows')}
  ${id !== 'new' ? `<div class="cdx"><button type="button" class="big wh red-t" data-a="pdel">${ic('trash', 18)}Delete product</button></div>` : ''}</form>`);
}
const pSnap = () => JSON.stringify([u.pd.p, [...u.pd.cols].sort()]);
const pDirty = () => !!u.pd && (u.pd.key === 'new' || pSnap() !== u.pd.orig);
const pTopL = () => pDirty() ? '<button class="pb" data-a="pcancel">Cancel</button>' : backBtn('products');
const pTopR = () => pDirty() ? '<button class="pb dk" data-a="psave">Save</button>' : `<button class="cb" data-a="pshare" aria-label="Share product">${ic('share', 20)}</button><button class="cb" data-a="pmore" aria-label="More actions">${ic('dots', 20)}</button>`;
function pTop() { const l = $('.tb .l'), r = $('.tb .r'); if (u.pd && l && r && cur().r === 'product') { l.innerHTML = pTopL(); r.innerHTML = pTopR(); } }
const stepper = (k, v) => `<span class="step"><button type="button" data-a="stp" data-id="${k}|-1" aria-label="Less" ${+v > 0 ? '' : 'disabled'}>${H.ic('minus', 16)}</button><input value="${+v || 0}" data-stp="${k}" inputmode="numeric" aria-label="Quantity"><button type="button" data-a="stp" data-id="${k}|1" aria-label="More">${H.ic('plus', 16)}</button></span>`;
/* inventory: one row per product or option, its option and SKU, a word when stock is low or out, and the count to type over */
const invFacts = (p, v, n) => facts(v ? esc(v.name) : '', p.sku ? [esc(p.sku), 'dv'] : '', n === 0 ? ['Out of stock', 'zero'] : n < 10 ? ['Low stock', 'low'] : '');
function invList() {
  const q = (u.invQ || '').trim().toLowerCase(), rows = [];
  S().products.filter(p => p.status !== 'archived' && (!q || (p.title + ' ' + p.sku).toLowerCase().includes(q) || p.variants.some(v => String(v.name).toLowerCase().includes(q)))).forEach(p => p.variants.length ? p.variants.forEach((v, k) => rows.push([p, v, k])) : rows.push([p, null, -1]));
  const show = rows.slice(0, u.invLim || 50);
  if (!show.length) return q ? `<div class="empty">${ic('search', 28)}<b>No stock matches</b>Try another product name, option or SKU.<button class="pb" data-a="invclear">Clear search</button></div>`
    : `<div class="empty">${ic('inv', 28)}<b>Nothing to count yet</b>Every product you add shows here with how many you have, so you can count stock in one place.<button class="pb dk" data-a="newprod">Add product</button></div>`;
  return show.map(([p, v, k]) => { const n = v ? +v.stock : +p.stock; return `<div class="pr iv">${thumb(p)}<span><b>${esc(p.title)}</b>${invFacts(p, v, n)}</span><span class="step"><input value="${n}" data-inv="${p.id}|${k}" inputmode="numeric" aria-label="Available for ${esc(p.title)}${v ? ' ' + esc(v.name) : ''}"></span></div>`; }).join('')
    + (rows.length > show.length ? moreBtn2('imoreload', rows.length - show.length, 'items') : `<p class="hint" style="text-align:center">${plural(rows.length, 'item')}</p>`);
}
function vInventory() {
  return tabPage('inventory', 'Inventory', '', `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="invQ" value="${esc(u.invQ || '')}" placeholder="Search" aria-label="Search inventory">${sx('invQ')}</label></div>
  <p class="hint lead">Type a new count over the old one. It saves when you leave the box.</p>
  <div id="ilist">${invList()}</div>`);
}

/* ---------- customers ---------- */
const CSORT = { spent: ['Amount spent', (a, b) => a.spent - b.spent], n: ['Number of orders', (a, b) => a.n - b.n], name: ['Customer name', (a, b) => a.c.name.localeCompare(b.c.name)], last: ['Last order date', (a, b) => a.last - b.last], city: ['Location', (a, b) => a.c.city.localeCompare(b.c.city)] };
function custRows() {
  const q = u.custQ.trim().toLowerCase(), qd = q.replace(/\D/g, ''), dir = u.custDesc ? -1 : 1, sg = segOf(u.custSeg), r = sg && H.parseSeg(sg.q), inSeg = r && !r.err ? new Set(H.segMatch(r.conds).map(c => c.id)) : null;
  return S().customers.filter(c => (!sg || (inSeg && inSeg.has(c.id))) && (!q || (c.name + ' ' + c.email + ' ' + c.city).toLowerCase().includes(q) || (qd.length >= 3 && String(c.phone || '').replace(/\D/g, '').includes(qd)))).map(c => ({ c, ...H.custStats(c) })).sort((a, b) => dir * CSORT[u.custSort][1](a, b));
}
/* a customer row, like an order row: the name, a line of facts (where they are, what they have spent, how many orders) and whether they get marketing email */
const custRow = r => `<a class="li cu" href="#/customer/${r.c.id}"><div class="t"><b>${esc(r.c.name)}</b>${r.c.unsub ? '<span class="bd">No marketing</span>' : '<span class="bd ok">Subscribed</span>'}</div>${facts(esc(r.c.city), money(r.spent), plural(r.n, 'order'))}${r.c.note ? `<div class="m cn">${ic('doc', 14)}<span>${esc(r.c.note)}</span></div>` : ''}</a>`;
function custEmpty() {
  if (u.custSeg && !u.custQ.trim()) return `<div class="empty">${ic('segs', 28)}<b>Nobody in this segment yet</b>Customers join it by themselves once they match its rule.<a class="pb" href="#/customers">Show all customers</a></div>`;
  if (u.custQ.trim()) return `<div class="empty">${ic('search', 28)}<b>No customers match</b>Try another name, email, phone number or city.<button class="pb" data-a="custclear">Clear search</button></div>`;
  return `<div class="empty">${ic('user', 28)}<b>Add your first customer</b>Customers show here with what they have bought, so you can follow up and sell to them again.<button class="pb dk" data-a="newcust">Add customer</button></div>`;
}
function custList() {
  const rows = custRows(), show = rows.slice(0, u.custLim || 50);
  if (!show.length) return custEmpty();
  return show.map(custRow).join('') + (rows.length > show.length ? moreBtn2('cmoreload', rows.length - show.length, 'customers') : `<p class="hint" style="text-align:center">${plural(rows.length, 'customer')}</p>`);
}
/* segments, as in the reference app: saved groups of customers that update themselves. Haat keeps them in the store (made in the
   web admin); the phone lists them in plain words and opens each one as a filtered customer list */
const segOf = id => id ? (S().segments || []).find(x => x.id === id) : null;
const cityName = v => { const c = S().customers.find(x => String(x.city || '').toLowerCase() === v); return c ? c.city : String(v).replace(/\b\w/g, m => m.toUpperCase()); };
function segWords(q) { const r = H.parseSeg(q); if (r.err) return 'A rule Haat can’t read. Fix it in the web admin.';
  const cmp = (op, m) => ({ '>=': `${m} or more`, '>': `more than ${m}`, '<=': `${m} or less`, '<': `less than ${m}`, '=': `exactly ${m}`, '!=': `not ${m}` })[op];
  const w = r.conds.map(([f, op, v]) => f === 'number_of_orders' ? `${cmp(op, v)} ${v === 1 && op !== '>=' && op !== '<' ? 'order' : 'orders'}` : f === 'amount_spent' ? `spent ${cmp(op, money(v))}` : f === 'days_since_last_order' ? `last order ${cmp(op, v)} days ago`
    : f === 'customer_added_days_ago' ? `joined ${cmp(op, v)} days ago` : f === 'city' ? `${op === '!=' ? 'not in' : 'in'} ${cityName(v)}` : '').filter(Boolean).join(', ');
  return w.charAt(0).toUpperCase() + w.slice(1); }
const segCount = sg => { const r = H.parseSeg(sg.q); return r.err ? 0 : H.segMatch(r.conds).length; };
function vSegments() { const all = S().segments || [], n = Math.max(1, S().customers.length);
  const row = sg => { const k = segCount(sg); return `<a class="li sg" href="#/customers/${encodeURIComponent(sg.id)}"><div class="t"><b>${esc(sg.name)}</b><span class="sgn">${plural(k, 'customer')}</span></div><div class="m">${esc(segWords(sg.q))}</div>${facts(Math.round(k / n * 100) + '% of your customers')}</a>`; };
  return tabPage('segments', 'Segments', `<a class="hic" href="index.html#segment-new" target="_blank" rel="noopener" aria-label="Make a segment in the web admin">${ic('plus', 24)}</a>`, all.length
    ? `<p class="hint lead">Groups of customers that update by themselves as people buy. Tap one to see who is in it.</p>${all.map(row).join('')}<p class="hint" style="text-align:center">${plural(all.length, 'segment')} · <a href="index.html#admin-segments" target="_blank" rel="noopener">Make or change them in the web admin</a></p>`
    : `<div class="empty">${ic('segs', 28)}<b>No segments yet</b>A segment groups customers by what they do, like everyone who ordered more than once. Make one in the web admin and it shows here.<a class="pb" href="index.html#segment-new" target="_blank" rel="noopener">Make a segment</a></div>`);
}
function vCustomers(seg) { const sg = segOf(seg ? decodeURIComponent(seg) : ''); u.custSeg = sg ? sg.id : '';
  return tabPage('customers', 'Customers', plusBtn('newcust', 'Add customer'), `${sg ? `<div class="segbar"><a class="segchip" href="#/customers" aria-label="Show all customers, not only ${esc(sg.name)}">${ic('segs', 15)}<span>${esc(sg.name)}</span>${ic('x', 14)}</a><span class="segw">${esc(segWords(sg.q))}</span></div>` : ''}<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="custQ" value="${esc(u.custQ)}" placeholder="Search" aria-label="Search customers">${sx('custQ')}</label>${toolBtns('custsort', u.custSort !== 'spent' || !u.custDesc)}</div>
  <div id="clist">${custList()}</div>`);
}
/* a customer's orders, newest first; the page shows the five newest and Show all adds the rest in place */
const custOrders = c => S().orders.filter(o => o.cid === c.id).sort((a, b) => b.date - a.date);
const cOrdRow = o => `<a class="li o" href="#/order/${o.no}"><div class="t"><b>#${o.no}</b><span>${money(o.total)}</span></div>${facts(plural(H.itemsCount(o), 'item'), dayLabel(o.date), tm(o.date))}<div class="bs">${fulBd(o)}${payBd(o)}</div></a>`;
const cOrds = (c, os) => { const show = u.cOrdAll === c.id ? os : os.slice(0, 5); return show.map(cOrdRow).join('') + (show.length < os.length ? `<button class="big wh" data-a="cordsall" data-id="${c.id}">Show all ${plural(os.length, 'order')}</button>` : ''); };
function vCustomer(id) {
  const c = H.cust(id); if (!c) return push('Customer', backBtn('customers'), '', '<div class="empty"><b>Customer not found</b></div>');
  const st = H.custStats(c), os = custOrders(c), tags = c.tags || [];
  const since = new Date(c.created || os[os.length - 1]?.date || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  /* white cards on the grey page, as on the order page; the name moves up into the top bar once it scrolls away */
  return push('', backBtn('customers'), `<button class="cb" data-a="cmore" data-id="${c.id}" aria-label="More">${ic('dots', 20)}</button>`, `<div class="dh"><h1>${esc(c.name)}</h1><p>Since ${since} • ${esc(c.city)}, India</p>
    <div class="bs">${c.unsub ? '<span class="bd y">No marketing</span>' : '<span class="bd ok">Subscribed</span>'}${st.n >= 8 ? '<span class="bd in">Loyal customer</span>' : ''}</div></div>
  ${cardSec('Insights', `<div class="kv"><span>Total spend</span><span>${money(st.spent)}</span></div><div class="kv"><span>Last order</span><span>${st.last ? dayLabel(st.last) : '—'}</span></div><div class="kv"><span>Total orders</span><span>${st.n}</span></div><div class="kv"><span>Average order</span><span>${st.n ? money(Math.round(st.spent / st.n)) : '—'}</span></div>`)}
  ${cardSec('Contact information', `${contactBtns(c, 'Hi ' + c.name.split(' ')[0] + ', ', 'margin-top:0')}<div class="lbl">${esc(c.email)}${c.phone ? ' • ' + esc(c.phone) : ''}</div>
    <div class="lbl" style="margin-top:10px;display:flex">Default address<span class="sp" style="flex:1"></span><button class="lnk" data-a="caddr" data-id="${c.id}" aria-label="Edit default address">Edit</button></div><div class="addr"><span>${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city)}, India</span><button class="cb" data-a="copy" data-id="${esc(c.name + ', ' + (c.address || '') + ', ' + c.city)}" aria-label="Copy address">${ic('clip', 18)}</button></div>`, '', `<button class="lnk" data-a="cedit" data-id="${c.id}" aria-label="Edit contact information">Edit</button>`)}
  ${cardSec('Note', c.note ? `<div class="nt">${esc(c.note)}</div>` : '<span style="color:var(--mute)">No note yet</span>', '', c.note ? `<button class="lnk" data-a="cnote" data-id="${c.id}" aria-label="Edit note">Edit</button>` : `<button class="lnk" data-a="cnote" data-id="${c.id}">Add note</button>`)}
  ${cardSec('', `<button class="row" data-a="ctags" data-id="${c.id}">${ic('hash', 20)}<span class="x">Tags${tags.length ? `<span class="tags">${tags.map(t => `<span class="bd">${esc(t)}</span>`).join('')}</span>` : '<small>Add tags</small>'}</span>${ic('chev', 18)}</button>
    <div class="row tg">${ic('mail', 20)}<label class="x" for="csub-${c.id}">Email marketing<small>${c.unsub ? 'Not subscribed' : 'Subscribed to email'}</small></label><label class="tog"><input type="checkbox" id="csub-${c.id}" data-csub="${c.id}" ${c.unsub ? '' : 'checked'} aria-label="Subscribed to email"><i></i></label></div>`, 'rows')}
  ${cardSec(`<span>Order history</span> <span class="hm">(${os.length})</span>`, os.length ? `<div id="cords">${cOrds(c, os)}</div>` : '<span style="color:var(--mute)">No orders yet. Orders this customer places show here.</span>', 'co', `<button class="lnk" data-a="custorder" data-id="${c.id}">Create order</button>`)}
  ${tlSec('ccomment', c.id, custEvents(c, os))}`);
}
/* after a comment is saved: the timeline updates in place, the new comment fades in at the top, and the box is ready for the next one */
function posted(f, evs) { const tl = $('#tl', scr); f.m.value = ''; if (!tl) return draw();
  tl.innerHTML = tlHTML(evs); const e = tl.querySelector('.te'); if (e && e.animate && !calm()) e.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: 'ease-out' }); }
/* a customer's timeline: comments, orders placed and when they joined, the 25 newest */
const custEvents = (c, os) => [...(c.events || []), ...os.map(o => ({ t: o.date, m: 'Placed order #' + o.no + ' for ' + money(o.total) })), ...(c.created ? [{ t: c.created, m: 'Customer was created' }] : [])].sort((a, b) => b.t - a.t).slice(0, 25);

/* ---------- menu: a full-screen dark page that fades in over the app ---------- */
const MOPEN = 'haat-app-menu'; // the menu sections left open, kept on this phone
const menuOpen = () => { try { const a = JSON.parse(localStorage.getItem(MOPEN)); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, 8) : []; } catch (e) { return []; } };
function vMenu() {
  const open = menuOpen(), st = S().store, unf = S().orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled).length;
  const low = S().products.filter(x => x.status === 'active' && H.stockOf(x) < 10).length, disc = S().discounts.filter(d => H.discState(d) === 'active').length;
  const ext = 'target="_blank" rel="noopener"', lb = H.lastBackup(), stale = !lb || Date.now() - lb > 7 * H.DAY;
  const row = (to, i, l, meta) => `<a class="mi" href="#/${to}">${ic(i, 22)}<span class="x">${l}</span>${meta ? `<small>${meta}</small>` : ''}</a>`;
  const one = (to, i, l, meta) => `<div class="ms">${row(to, i, l, meta)}<i class="mxs"></i></div>`; // lines up with the rows that open
  const kid = (to, l, out) => `<a href="${out ? to : '#/' + to}" ${out ? ext : ''}>${l}${out ? ic('ext', 15) : ''}</a>`;
  const kids = (id, on, list) => `<div class="msub${on ? ' on' : ''}" id="ms-${id}"><div>${list}</div></div>`;
  const sec = (id, to, i, l, meta, list) => { const on = open.includes(id); return `<div class="ms">${row(to, i, l, meta)}<button class="mx" data-a="msec" data-id="${id}" aria-expanded="${on}" aria-controls="ms-${id}" aria-label="More in ${l}">${ic('chevd', 20)}</button></div>${kids(id, on, list)}`; };
  const grp = (id, i, l, list) => { const on = open.includes(id); return `<button class="mi" data-a="msec" data-id="${id}" aria-expanded="${on}" aria-controls="ms-${id}">${ic(i, 22)}<span class="x">${l}</span><span class="mx">${ic('chevd', 20)}</span></button>${kids(id, on, list)}`; };
  return `<div class="mtop"><button class="store" data-a="acct"><span class="av">${esc(H.initials(st.name))}</span>${esc(st.name)}</button><span class="sp"></span><button class="hic" data-a="search" aria-label="Search">${ic('search', 22)}</button></div>
  <h1 class="sro">Menu</h1><nav class="ml" aria-label="Store">${one('home', 'home', 'Home')}
  ${sec('orders', 'orders', 'inbox', 'Orders', unf ? unf + ' to fulfil' : '', kid('drafts', 'Draft orders') + kid('checkouts', 'Abandoned checkouts'))}
  ${sec('products', 'products', 'tag', 'Products', low ? low + ' low on stock' : '', kid('inventory', 'Inventory'))}
  ${sec('customers', 'customers', 'user', 'Customers', S().customers.length, kid('segments', 'Segments'))}
  ${sec('analytics', 'analytics', 'chart', 'Analytics', '', kid('live', 'Live View'))}
  ${one('discounts', 'disc', 'Discounts', disc ? disc + ' active' : '')}
  <i class="mdiv"></i>${grp('channels', 'store', 'Sales channels', kid('index.html#shop', 'Online Store', 1) + kid('index.html#pos', 'Point of Sale register', 1))}
  <a class="mi" href="index.html#admin" ${ext}>${ic('desk', 22)}<span class="x">Web admin<small class="sub">Everything else, on a bigger screen</small></span>${ic('ext', 16)}</a>
  <button class="mi${stale ? ' mwarn' : ''}" data-a="backup">${ic('dl', 22)}<span class="x">Back up and restore<small class="sub">${lb ? 'Last backup ' + dayLabel(lb) : 'Not backed up yet'}${stale ? '. Your store is only on this phone.' : ''}</small></span></button></nav>
  <div class="mbar"><button class="mc" data-a="msettings" aria-label="Settings">${ic('gear', 22)}</button><a class="mq" href="#/sale">${ic('regi', 20)}Quick sale</a><button class="mc" data-a="mclose" aria-label="Close menu">${ic('x', 22)}</button></div>`;
}
/* open or close one menu section; it slides open and stays that way next time */
function menuSec(id) {
  const b = scr.querySelector(`[aria-controls="ms-${id}"]`), s = document.getElementById('ms-' + id); if (!b || !s) return;
  const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(on)); s.classList.toggle('on', on);
  const a = menuOpen().filter(x => x !== id); if (on) a.push(id); try { localStorage.setItem(MOPEN, JSON.stringify(a)); } catch (e) { /* stays open for now only */ }
}
const liveNow = () => 2 + (Math.floor(Date.now() / 6e4) % 5);
/* Live View: white cards on the grey page. The numbers change in place every few seconds (liveTick), so a screen reader or a finger on a row keeps its place */
function vLive() {
  const t0 = H.sod(Date.now()), today = S().orders.filter(o => o.date >= t0 && o.payment !== 'refunded'), sales = today.reduce((a, o) => a + o.total, 0), s = H.stats(1), v = liveNow();
  const sess = Math.max(s.sessions, v * 9), cities = {}; S().customers.forEach((c, i) => cities[c.city] = (cities[c.city] || 0) + ((i * 7 + Math.floor(Date.now() / 6e4)) % 3)); const cs = Object.entries(cities).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = Math.max(1, ...cs.map(x => x[1]));
  const carts = Math.max(1, Math.round(v * .6)), chk = Math.max(0, Math.round(v * .3));
  return tabPage('live', 'Live View', `<span class="livedot" data-k="now">${v} now</span>`, `${cardSec('', `<div class="livehero"><span class="pulse"></span><b data-k="v">${v}</b><span>Visitors right now</span><small>Updates every few seconds</small></div>`)}
  <section class="sec cd"><div class="lgrid">${[['Total sales', money(sales)], ['Sessions', sess.toLocaleString('en-IN')], ['Orders', today.length], ['Conversion rate', (sess ? today.length / sess * 100 : 0).toFixed(1) + '%']].map(([l, x], i) => `<div class="lcard"><small>${l}</small><b data-k="t${i}">${x}</b><span>Today</span></div>`).join('')}</div></section>
  ${cardSec('Customer behaviour', `<div class="funnel">${[['Active carts', carts], ['Checking out', chk], ['Purchased', today.length]].map(([l, x], i) => `<div><b data-k="f${i}">${x}</b><span>${l}</span></div>`).join('')}</div>`, 'lfun')}
  ${cardSec('Sessions by location', `<div class="bars" data-k="loc">${cs.map(([k, x]) => `<div><span class="bt"><span>${ic('pin', 14)}${esc(k)}, India</span><span>${x}</span></span><i style="width:${x / mx * 100}%"></i></div>`).join('') || '<p class="none">No visitors right now</p>'}</div>`)}
  ${cardSec('Recent orders', `<div class="lro" data-k="ro">${today.slice(-4).reverse().map(o => `<a class="row" href="#/order/${o.no}"><span class="x">#${o.no} · ${esc(custName(o.cid))}<small>${tm(o.date)} • ${esc(o.channel)}</small></span><b>${money(o.total)}</b></a>`).join('') || '<p class="none">No orders yet today</p>'}</div>`)}`, { gray: true });
}
/* every few seconds: draw Live View aside and copy over only what changed. A list that changed keeps the focus on the same row if it is still there, and eases in */
function liveTick() { const t = document.createElement('div'); t.innerHTML = vLive();
  t.querySelectorAll('[data-k]').forEach(n => { const o = scr.querySelector(`[data-k="${n.dataset.k}"]`); if (!o || o.innerHTML === n.innerHTML) return;
    const a = document.activeElement, h = o.contains(a) && a.getAttribute('href'); o.innerHTML = n.innerHTML;
    if (o.children.length > 1 || o.matches('.bars,.lro')) { fadeIn(o, 150); if (h) { const x = o.querySelector(`[href="${h}"]`); if (x) x.focus({ preventScroll: true }); } } }); }
/* Analytics: the six numbers as tiles; the chosen one is drawn below, and switches in place */
const AKEYS = ['sales', 'orders', 'sessions', 'conv', 'aov', 'items'];
const amk = () => AKEYS.includes(u.amet) ? u.amet : 'sales';
function aChart(s = H.stats(u.range), p = H.stats(u.range, u.range)) { const [l, v, f, d, ax] = DMETS[amk()];
  return cardSec(`${l} over time`, `<div class="aval"><b>${f(v(s))}</b>${pctTxt(v(s), v(p))}</div>${chartBlock({ byDay: days(s) }, { byDay: days(p) }, d, ax || f, 'line', { name: l, val: f })}`, 'ach'); }
function vAnalytics() {
  const s = H.stats(u.range), p = H.stats(u.range, u.range), ds = days(s), dp = days(p), mk = amk();
  const tile = k => { const [l, v, f, d] = DMETS[k]; return `<button class="atile${k === mk ? ' on' : ''}" data-a="amet" data-id="${k}" aria-pressed="${k === mk}"><span class="an">${l}</span><span class="aval"><b>${f(v(s))}</b>${pctTxt(v(s), v(p))}</span><span class="spk">${line(ds.map(d), dp.map(d), 36).svg}</span></button>`; };
  const ch = {}; s.os.filter(o => o.payment !== 'refunded').forEach(o => ch[o.channel] = (ch[o.channel] || 0) + o.total); const chs = Object.entries(ch).sort((a, b) => b[1] - a[1]), cmx = Math.max(1, ...chs.map(x => x[1]));
  const pr = {}; s.os.filter(o => o.payment !== 'refunded').forEach(o => o.items.forEach(i => pr[i.title] = (pr[i.title] || 0) + i.price * i.qty)); const prs = Object.entries(pr).sort((a, b) => b[1] - a[1]).slice(0, 5), pmx = Math.max(1, ...prs.map(x => x[1]));
  const barRows = (a, mx, cls = '') => a.map(([k, v]) => `<div><span class="bt"><span>${esc(k)}</span><span>${money(Math.round(v))}</span></span><i class="${cls}" style="width:${v / mx * 100}%"></i></div>`).join('') || '<p class="none">No sales in this period</p>';
  return tabPage('analytics', 'Analytics', `<button class="pill dkp" data-a="range">${u.range === 1 ? 'Today' : u.range + ' days'}${ic('chevd', 16)}</button>`, `<div class="atiles">${AKEYS.map(tile).join('')}</div>
  <div id="achart">${aChart(s, p)}</div>
  ${cardSec('Total sales breakdown', [['gross', s.gross], ['disc', -s.disc], ['ret', -s.ret], ['net', s.net], ['ship', s.ship], ['tax', s.tax]].map(([k, v]) => `<div class="kv"><span>${defBtn(k)}</span><span>${v < 0 ? '−' + money(-v) : money(v)}</span></div>`).join('') + `<div class="kv tot"><span>${defBtn('total')}</span><span>${money(s.total)}</span></div>`, 'brk')}
  ${cardSec('Total sales by sales channel', `<div class="bars">${barRows(chs, cmx)}</div>`)}
  ${cardSec('Total sales by product', `<div class="bars">${barRows(prs, pmx, 'pu')}</div>`)}`, { gray: true });
}
/* what each line of the breakdown means, as the reference app's underlined names: a tap opens a short sheet that says what is in it and
   how this period's number is made from the others */
const ADEF = { gross: ['Gross sales', 'What your products sold for, before discounts and returns. Shipping and taxes are not part of it.', s => `${money(s.gross)} from ${plural(s.os.length, 'order')}`],
  disc: ['Discounts', 'What discount codes took off orders in this period.', s => `−${money(s.disc)} on ${plural(s.os.filter(o => o.disc > 0).length, 'order')}`],
  ret: ['Returns', 'Money given back to customers for products, in refunds.', s => `−${money(s.ret)} on ${plural(s.os.filter(o => o.payment === 'refunded').length, 'order')}`],
  net: ['Net sales', 'Gross sales less discounts and returns: what your products really brought in.', s => `${money(s.gross)} − ${money(s.disc)} − ${money(s.ret)} = ${money(s.net)}`],
  ship: ['Shipping charges', 'What customers paid for delivery. Orders that were refunded are left out.', s => money(s.ship)],
  tax: ['Taxes', 'GST collected on orders. It goes to the government, so it is not your income.', s => money(s.tax)],
  total: ['Total sales', 'Net sales plus shipping and taxes: everything customers paid you in this period.', s => `${money(s.net)} + ${money(s.ship)} + ${money(s.tax)} = ${money(s.total)}`] };
const defBtn = k => `<button class="def" data-a="adef" data-id="${k}">${ADEF[k][0]}</button>`;
function aMetric(k) { if (!AKEYS.includes(k)) return; u.amet = k; const c = $('#achart', scr); if (cur().r !== 'analytics' || !c) return draw();
  scr.querySelectorAll('[data-a=amet]').forEach(b => { const on = b.dataset.id === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  c.innerHTML = aChart(); }
const discTxt = d => (d.type === 'percent' ? d.value + '% off entire order' : d.type === 'fixed' ? money(d.value) + ' off entire order' : 'Free standard shipping') + (d.min ? ' • Minimum purchase of ' + money(d.min) : '');
/* discounts, after the reference app's list: a search box, tabs that switch in place, and a row per code with its status and one line of facts */
const discShort = d => d.type === 'percent' ? d.value + '% off' : d.type === 'fixed' ? money(d.value) + ' off' : 'Free shipping';
const discOrders = code => S().orders.filter(o => o.code === code && !o.cancelled).sort((a, b) => b.date - a.date);
const discOf = id => { let c = id || ''; try { c = decodeURIComponent(c); } catch (e) {} return S().discounts.find(d => d.code === c); };
/* a code's state comes from its switch, its dates and its limit: Active, Scheduled (starts later), Expired (ended or used up) or Paused */
const discBd = d => { const st = H.discState(d); return `<span class="bd${st === 'active' ? ' ok' : st === 'scheduled' ? ' in' : ''}">${H.DSTATE[st]}</span>`; };
const DTABS = [['all', 'All'], ['on', 'Active'], ['sched', 'Scheduled'], ['exp', 'Expired'], ['off', 'Paused']], DTAB_ST = { on: 'active', sched: 'scheduled', exp: 'expired', off: 'paused' };
function discRows() { const q = (u.discQ || '').trim().toLowerCase(), t = DTABS.some(([k]) => k === u.dTab) ? u.dTab : 'all';
  return S().discounts.filter(d => (t === 'all' || H.discState(d) === DTAB_ST[t]) && (!q || d.code.toLowerCase().includes(q) || discTxt(d).toLowerCase().includes(q))); }
const dDay = t => H.fmtd(t, { day: 'numeric', month: 'short' });
/* the date fact on a row: when it starts, until when it runs, or when it ended */
const dWhen = d => { const st = H.discState(d), now = Date.now(); return st === 'scheduled' ? 'Starts ' + dDay(d.starts) : d.ends ? (d.ends <= now ? 'Ended ' : 'Until ') + dDay(d.ends - 1) : ''; };
const dUsed = d => { const n = discOrders(d.code).length; return d.limit ? `Used ${n} of ${d.limit}` : 'Used ' + plural(n, 'time'); };
/* a row: the code and its state, one line of what it gives, and its dates and limits on a line of their own, as the reference app wraps them */
const discRow = d => { const r = [dWhen(d), d.once ? 'One per customer' : ''].filter(Boolean); return `<a class="li dc" href="#/discount/${encodeURIComponent(d.code)}"><div class="t"><b>${esc(d.code)}</b>${discBd(d)}</div>${facts(discShort(d), d.min ? ['Min ' + money(d.min), 'dv'] : '', dUsed(d))}${r.length ? facts(...r) : ''}</a>`; };
function discEmpty() {
  if ((u.discQ || '').trim()) return `<div class="empty">${ic('search', 28)}<b>No discounts match</b>Try another code, or a word like “shipping”.<button class="pb" data-a="discclear">Clear search</button></div>`;
  if (!S().discounts.length) return `<div class="empty">${ic('disc', 28)}<b>Create your first discount</b>A discount code gives customers a reason to buy. It works in your online store and at the counter with Quick sale.<button class="pb dk" data-a="newdisc">Create discount</button></div>`;
  const E = { on: ['active', 'Codes customers can use right now show here.'], sched: ['scheduled', 'Codes with a start date still to come show here.'], exp: ['expired', 'Codes whose end date has passed, or that were used as many times as they can be, show here.'], off: ['paused', 'Codes you pause show here, ready to turn back on.'] }[u.dTab] || ['matching', ''];
  return `<div class="empty">${ic('disc', 28)}<b>No ${E[0]} discounts</b>${E[1]}<button class="pb" data-a="dtab" data-id="all">Show all discounts</button></div>`;
}
function discList() { const rows = discRows(); return rows.length ? rows.map(discRow).join('') + `<p class="hint" style="text-align:center">${plural(rows.length, 'discount')}</p>` : discEmpty(); }
function vDiscounts() { const t = u.dTab || 'all';
  return tabPage('discounts', 'Discounts', plusBtn('newdisc', 'Create discount'), `<div class="tools"><label class="srch">${ic('search', 18)}<input data-in="discQ" value="${esc(u.discQ || '')}" placeholder="Search" aria-label="Search discounts" autocomplete="off">${sx('discQ')}</label></div>
  <div class="chips" role="group" aria-label="Show discounts">${DTABS.map(([k, l]) => `<button class="${k === t ? 'on' : ''}" data-a="dtab" data-id="${k}" aria-pressed="${k === t}">${l}</button>`).join('')}</div>
  <div id="dlist">${discList()}</div>`);
}
/* a discount's own page: white cards on the grey page, as for an order or a customer. What a change touches is marked data-k,
   so turning it on or off, or editing its value, swaps only those parts: focus, scroll and the rest stay put */
const kvRow = (l, v) => `<div class="kv"><span>${l}</span><span>${v}</span></div>`;
const dStLine = d => { const st = H.discState(d); return st === 'active' ? 'Active: customers can use it now' : st === 'scheduled' ? `Scheduled: customers can use it from ${dDay(d.starts)}` : st === 'expired' ? (d.ends && d.ends <= Date.now() ? `Expired: it ended on ${dDay(d.ends - 1)}` : 'Expired: it has been used as many times as it can be') : 'Paused: customers can’t use it until you turn it back on'; };
const discLines = d => [d.type === 'percent' ? d.value + '% off entire order' : d.type === 'fixed' ? money(d.value) + ' off entire order' : 'Free standard shipping', d.min ? 'Minimum purchase of ' + money(d.min) : 'No minimum purchase', 'For all customers, in your online store and with Quick sale', ...H.discRules(d), dStLine(d)];
const dSub = d => { const st = H.discState(d); return !d.active ? 'Paused: nobody can use it' : st === 'scheduled' ? 'On, and it starts on ' + dDay(d.starts) : st === 'expired' ? 'On, but it can’t be used any more' : 'Customers can use this code'; };
const dLimits = d => `<div data-k="dlim">${kvRow('Start date', d.starts ? H.fmtd(d.starts, { day: 'numeric', month: 'short', year: 'numeric' }) : 'When it was made')}${kvRow('End date', d.ends ? H.fmtd(d.ends - 1, { day: 'numeric', month: 'short', year: 'numeric' }) : 'None')}${kvRow('Uses in all', d.limit ? `${discOrders(d.code).length} of ${d.limit}` : 'No limit')}${kvRow('Per customer', d.once ? 'One use' : 'No limit')}</div>`;
const dOrds = (d, os) => { const show = u.dOrdAll === d.code ? os : os.slice(0, 5); return show.map(o => ordRow(o, dayLabel(o.date))).join('') + (show.length < os.length ? `<button class="big wh" data-a="dordsall" data-id="${esc(d.code)}">Show all ${plural(os.length, 'order')}</button>` : ''); };
function vDiscount(id) {
  const d = discOf(id); if (!d) return push('Discount', backBtn('discounts'), '', `<div class="empty">${ic('disc', 28)}<b>Discount not found</b>It may have been deleted.<a class="pb" href="#/discounts">Back to discounts</a></div>`);
  const os = discOrders(d.code), paid = os.filter(o => o.payment !== 'refunded'), c = esc(d.code);
  return push('', backBtn('discounts'), `<button class="cb" data-a="dsmore" data-id="${c}" aria-label="More">${ic('dots', 20)}</button>`, `<div class="dh"><h1>${c}</h1><p data-k="dhp">Discount code • ${discShort(d)}</p><div class="bs" data-k="dbd">${discBd(d)}</div></div>
  ${cardSec('Summary', `<ul class="dsl" data-k="dsum">${discLines(d).map(x => `<li>${x}</li>`).join('')}</ul><button class="ob" data-a="copy" data-id="${c}">${ic('copy', 18)}Copy code</button>`, 'dsm')}
  ${cardSec('', `<div class="row tg">${ic('disc', 20)}<label class="x" for="dact">Active<small data-k="dsub">${dSub(d)}</small></label><label class="tog"><input type="checkbox" id="dact" data-dact="${c}" ${d.active ? 'checked' : ''} aria-label="Active"><i></i></label></div>`, 'rows')}
  ${cardSec('Value', `<div data-k="dval">${kvRow('Type', ({ percent: 'Percentage', fixed: 'Fixed amount', ship: 'Free shipping' })[d.type] || 'Percentage')}${d.type !== 'ship' ? kvRow('Value', d.type === 'percent' ? d.value + '%' : money(d.value)) : ''}${kvRow('Minimum purchase', d.min ? money(d.min) : 'None')}</div>`, '', `<button class="lnk" data-a="dedit" data-id="${c}" aria-label="Edit value">Edit</button>`)}
  ${cardSec('Dates and limits', dLimits(d), '', `<button class="lnk" data-a="dedit" data-id="${c}" aria-label="Edit dates and limits">Edit</button>`)}
  ${cardSec('Performance', kvRow('Times used', os.length) + kvRow('Sales with this code', money(paid.reduce((a, o) => a + o.total, 0))) + (d.type !== 'ship' ? kvRow('Discount given', money(paid.reduce((a, o) => a + (o.disc || 0), 0))) : ''))}
  ${cardSec(`<span>Orders with this code</span> <span class="hm">(${os.length})</span>`, os.length ? `<div id="dords">${dOrds(d, os)}</div>` : '<span style="color:var(--mute)">No orders yet. Orders that use this code show here.</span>', 'co')}`);
}
/* after a change on a detail page: only the parts marked data-k are swapped */
function patchK(html) { const t = document.createElement('div'); t.innerHTML = html;
  t.querySelectorAll('[data-k]').forEach(x => { const o = scr.querySelector(`[data-k="${x.dataset.k}"]`); if (o && o.innerHTML !== x.innerHTML) o.innerHTML = x.innerHTML; }); }
/* the create and edit sheet: the type is a row of three choices, the value's label follows it, and a line underneath says what the code will do */
const DTYPES = [['percent', 'Percentage'], ['fixed', 'Fixed amount'], ['ship', 'Free shipping']];
const dValLbl = t => t === 'percent' ? 'Percentage off (%)' : 'Amount off (₹)';
const num0 = v => { v = String(v ?? '').replace(/[₹,%\s]/g, ''); return v === '' ? 0 : +v; };
function discFields(d) { const t = d.type || 'percent', isNew = !d.code;
  return `${isNew ? `${fld('code', 'Discount code', '', 'required autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="20" data-in="dform" id="dcode"')}<div class="fx"><span>Customers enter this at checkout.</span><button type="button" class="lnk2" data-a="dgen">Generate code</button></div>` : ''}
  <input type="hidden" name="type" value="${t}"><div class="seg dseg" role="radiogroup" aria-label="Discount type">${DTYPES.map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === t}" data-a="dtype" data-id="${k}">${l}</button>`).join('')}</div>
  <div id="dvalw" ${t === 'ship' ? 'hidden' : ''}>${fld('value', dValLbl(t), d.value || '', 'inputmode="decimal" autocomplete="off" data-in="dform" id="dval"')}</div>
  ${fld('min', 'Minimum purchase (₹)', d.min || '', 'inputmode="decimal" autocomplete="off" placeholder="No minimum" data-in="dform"')}
  <h3 class="fh">Active dates</h3><div class="two"><label class="fld"><span>Start date</span><input type="date" name="starts" value="${ymd(d.starts || Date.now())}" data-in="dform"></label>
  <label class="fld" id="dendw" ${d.ends ? '' : 'hidden'}><span>End date</span><input type="date" name="ends" value="${d.ends ? ymd(d.ends - 1) : ''}" data-in="dform"></label></div>
  ${tgRow('hasEnd', 'Set an end date', '', !!d.ends, 'dend')}
  <h3 class="fh">Limits</h3>${tgRow('hasLimit', 'Limit how many times it can be used in all', '', !!d.limit, 'dlim')}<div id="dlimw" ${d.limit ? '' : 'hidden'}>${fld('limit', 'Number of uses', d.limit || '', 'inputmode="numeric" autocomplete="off" data-in="dform"')}</div>
  ${tgRow('once', 'One use per customer', 'Checked against the customer’s email at checkout', !!d.once, 'dform')}
  <p class="dlive" id="dlive" aria-live="polite">${esc(dLiveTxt(d.code || '', t, d.value, d.min, H.discRules(d)))}</p>`;
}
function dLiveTxt(code, t, v, m, rules = []) { v = num0(v); m = num0(m);
  return [(code || 'Your code'), (t === 'ship' ? 'Free standard shipping' : t === 'percent' ? (v > 0 ? v + '% off entire order' : 'Percentage off entire order') : (v > 0 ? money(v) + ' off entire order' : 'Amount off entire order')), (m > 0 ? 'Minimum purchase of ' + money(m) : 'No minimum purchase'), ...rules].join(' · '); }
function dLive() { const f = $('#sf'), l = $('#dlive'); if (!f || !l) return; const code = f.code ? f.code.value.trim().toUpperCase().replace(/\s+/g, '') : (u.dEdit || '');
  const sd = fromYmd(f.starts.value), ed = f.hasEnd.checked ? fromYmd(f.ends.value) : NaN, lim = f.hasLimit.checked ? Math.floor(num0(f.limit.value)) : 0;
  l.textContent = dLiveTxt(code, f.type.value, f.value.value, f.min.value, H.discRules({ starts: sd > H.sod(Date.now()) ? sd : 0, ends: isNaN(ed) ? 0 : ed + H.DAY, limit: lim > 0 ? lim : 0, once: f.once.checked })); }
/* dates in the form are the phone's own day, written YYYY-MM-DD */
const ymd = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fromYmd = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : NaN; };
const tgRow = (name, label, sub, on, chg) => `<div class="tgrow"><span>${label}${sub ? `<small style="display:block;color:var(--mute);font-size:12px">${sub}</small>` : ''}</span><label class="tog"><input type="checkbox" name="${name}" ${chg === 'dform' ? 'data-in="dform"' : `data-chg="${chg}"`} ${on ? 'checked' : ''} aria-label="${esc(label)}"><i></i></label></div>`;
/* what was typed, checked: a string is the reason it can't be saved */
function discVals(fd, prev) { const type = DTYPES.some(([k]) => k === fd.type) ? fd.type : 'percent', value = type === 'ship' ? 0 : num0(fd.value), min = num0(fd.min);
  if (type !== 'ship' && !(value > 0)) return 'Enter a value above zero'; if (type === 'percent' && value > 100) return 'A percentage can be at most 100';
  if (isNaN(min)) return 'Enter the minimum purchase as a number, or leave it empty'; if (min < 0) return 'Minimum purchase can’t be below zero';
  /* a start date today or earlier means it works now; an end date means it works until the end of that day */
  const today = H.sod(Date.now()), sd = fromYmd(fd.starts), ed = fd.hasEnd ? fromYmd(fd.ends) : NaN;
  if (fd.starts && isNaN(sd)) return 'Choose a start date'; if (fd.hasEnd && isNaN(ed)) return 'Choose an end date, or turn off Set an end date';
  const starts = !isNaN(sd) && (sd > today || (prev && prev.starts)) ? sd : undefined, ends = fd.hasEnd ? ed + H.DAY : undefined;
  if (ends && ends <= (starts || today)) return 'The end date must be on or after the start date';
  if (ends && ends <= Date.now()) return 'The end date has passed. Choose today or a later day';
  const limit = fd.hasLimit ? num0(fd.limit) : 0; if (fd.hasLimit && !(limit >= 1 && limit === Math.floor(limit))) return 'Enter how many times it can be used: a whole number, 1 or more';
  const used = prev ? discOrders(prev.code).length : 0; if (fd.hasLimit && prev && limit <= used && !(prev.limit && limit === prev.limit)) return `It has been used ${plural(used, 'time')} already. Set a limit above ${used}`;
  return { type, value: Math.round(value * 100) / 100, min: Math.round(min * 100) / 100, starts, ends, limit: fd.hasLimit ? limit : undefined, once: fd.once ? true : undefined }; }

/* send the customer their receipt, as the reference app's Text and Email order receipt: on WhatsApp to their number, or by email,
   with every line, the total and whether it is paid */
function rcptLinks(o) { const c = H.cust(o.cid), t = H.receiptText(o), wa = c && H.waLink(c.phone, t);
  if (!c) return ''; return `<h3>Receipt</h3>${wa ? `<a href="${esc(wa)}" target="_blank" rel="noopener" data-a="close">${ic('wa', 20)}Send receipt on WhatsApp</a>` : ''}${c.email ? `<a href="mailto:${esc(c.email)}?subject=${encodeURIComponent('Your receipt for order #' + o.no + ' from ' + S().store.name)}&body=${encodeURIComponent(t)}" data-a="close">${ic('mail', 20)}Email receipt</a>` : ''}`; }
/* ---------- search ---------- */
function contactBtns(c, msg, style = '') {
  const wa = H.waLink(c.phone, msg), ph = String(c.phone || '').replace(/[^\d+]/g, '');
  return `<div class="btns" ${style ? `style="${style}"` : ''}><a class="ob" href="mailto:${esc(c.email)}">${ic('mail', 18)}Email</a>${ph ? `<a class="ob" href="tel:${esc(ph)}">${ic('call', 18)}Call</a>` : ''}${wa ? `<a class="ob" href="${esc(wa)}" target="_blank" rel="noopener">${ic('wa', 18)}WhatsApp</a>` : ''}</div>`;
}

/* ---------- search everything ---------- */
const RECENT = 'haat-app-recent';
const recent = () => { try { const r = JSON.parse(localStorage.getItem(RECENT)); return Array.isArray(r) ? r.filter(x => typeof x === 'string').slice(0, 5) : []; } catch (e) { return []; } };
function remember(q) { q = String(q || '').trim().slice(0, 60); if (q.length < 2) return; try { localStorage.setItem(RECENT, JSON.stringify([q, ...recent().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 5))); } catch (e) {} }
/* highlight the first match; everything stays escaped */
const hl = (s, q) => { s = String(s ?? ''); const i = q ? s.toLowerCase().indexOf(q) : -1; return i < 0 || s.toLowerCase().length !== s.length ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); };
const PAGES = [['Orders', 'orders', 'inbox'], ['Draft orders', 'drafts', 'draft'], ['Abandoned checkouts', 'checkouts', 'cart'], ['Products', 'products', 'tag'], ['Inventory', 'inventory', 'inv'], ['Customers', 'customers', 'user'], ['Segments', 'segments', 'segs'], ['Analytics', 'analytics', 'chart'], ['Live View', 'live', 'chart'], ['Discounts', 'discounts', 'disc'], ['Menu', 'menu', 'menu']];
/* search, after the reference app: chips under the box choose where to look (they switch in place), each group shows its first few
   matches with Show all, and a screen reader hears how many results there are once typing pauses */
const SSCOPE = [['all', 'All'], ['orders', 'Orders'], ['products', 'Products'], ['customers', 'Customers'], ['discounts', 'Discounts']];
const sScope = () => SSCOPE.some(([k]) => k === u.sScope) ? u.sScope : 'all';
const sPh = k => k === 'all' ? 'Search orders, products, customers' : 'Search ' + k;
function sFind(q) { const digits = q.replace(/\D/g, ''), num = digits.length >= 3 && digits.length >= q.replace(/[\s#+()-]/g, '').length;
  const has = (...v) => v.some(x => String(x ?? '').toLowerCase().includes(q)), phoneHit = ph => num && String(ph || '').replace(/\D/g, '').includes(digits);
  return { phoneHit,
    pages: PAGES.filter(([l]) => l.toLowerCase().includes(q)),
    orders: S().orders.filter(o => { const c = H.cust(o.cid); return has('#' + o.no, custName(o.cid), c?.email, o.tracking, o.code) || phoneHit(c?.phone); }).sort((a, b) => b.date - a.date),
    products: S().products.filter(p => has(p.title, p.sku, p.vendor, p.type, ...(p.tags || []), ...(p.variants || []).map(v => v.name))),
    customers: S().customers.filter(c => has(c.name, c.email, c.city) || phoneHit(c.phone)),
    discounts: S().discounts.filter(d => has(d.code)) }; }
function sCount() { const q = u.sq.trim().toLowerCase(); if (!q) return 0; const f = sFind(q), k = sScope(); return k === 'all' ? f.pages.length + f.orders.length + f.products.length + f.customers.length + f.discounts.length : f[k].length; }
function searchSheet() {
  const raw = u.sq.trim(), q = raw.toLowerCase(), k = sScope();
  const hd = (t, key, n, shown) => `<div class="sgr"><h3 class="sgh">${t}</h3>${k === 'all' && n > shown ? `<button class="lnkb" data-a="sscope" data-id="${key}">Show all ${n}</button>` : ''}</div>`;
  if (!q) { u.sN = null;
    const r = recent(), os = [...S().orders].sort((a, b) => b.date - a.date).slice(0, 3);
    return (r.length ? `<div class="sgr"><h3 class="sgh">Recent searches</h3><button class="clr" data-a="sclear">Clear</button></div><div class="rchips">${r.map((x, i) => `<button data-a="srecent" data-id="${i}">${ic('search', 14)}${esc(x)}</button>`).join('')}</div>` : '')
      + `<h3 class="sgh">Recent orders</h3>` + os.map(o => `<a class="row" href="#/order/${o.no}" data-a="close">${ic('inbox', 20)}<span class="x">#${o.no} · ${esc(custName(o.cid))}<small>${money(o.total)} • ${dayLabel(o.date)}</small></span></a>`).join('');
  }
  const f = sFind(q), phoneHit = f.phoneHit; u.sN = { orders: f.orders.length, products: f.products.length, customers: f.customers.length, discounts: f.discounts.length }; u.sN.all = f.pages.length + u.sN.orders + u.sN.products + u.sN.customers + u.sN.discounts;
  const lim = k === 'all' ? { pages: 3, orders: 5, products: 5, customers: 5, discounts: 3 } : { [k]: 50 };
  const sub = (p, ...v) => { const m = v.find(x => String(x ?? '').toLowerCase().includes(q)); return m ? hl(m, q) : p; };
  const grp = (key, t, row) => { const all = f[key], n = lim[key] ? all.length : 0; return n ? hd(t, key, n, lim[key]) + all.slice(0, lim[key]).map(row).join('') : ''; };
  const out = grp('pages', 'Pages', ([l, h, i]) => `<a class="row" href="#/${h}" data-a="close">${ic(i, 20)}<span class="x"><span>${hl(l, q)}</span></span>${ic('chev', 16)}</a>`)
    + grp('orders', 'Orders', o => { const c = H.cust(o.cid); return `<a class="row" href="#/order/${o.no}" data-a="close">${ic('inbox', 20)}<span class="x"><span>${hl('#' + o.no, q)} · ${hl(custName(o.cid), q)}</span><small>${sub(money(o.total) + ' • ' + dayLabel(o.date), c?.email, o.tracking, o.code)}</small></span></a>`; })
    + grp('products', 'Products', p => `<a class="row" href="#/product/${p.id}" data-a="close">${thumb(p)}<span class="x"><span>${hl(p.title, q)}</span><small>${sub(H.stockOf(p) + ' available', p.sku, p.vendor, p.type, ...(p.tags || []), ...(p.variants || []).map(v => v.name))}</small></span></a>`)
    + grp('customers', 'Customers', c => `<a class="row" href="#/customer/${c.id}" data-a="close">${ic('user', 20)}<span class="x"><span>${hl(c.name, q)}</span><small>${phoneHit(c.phone) ? esc(c.phone) : sub(esc(c.city), c.email, c.city)}</small></span></a>`)
    + grp('discounts', 'Discounts', d => `<a class="row" href="#/discount/${encodeURIComponent(d.code)}" data-a="close">${ic('disc', 20)}<span class="x"><span>${hl(d.code, q)}</span><small>${discTxt(d)}</small></span></a>`)
    + (k !== 'all' && f[k].length > 50 ? `<button class="big wh" data-a="sopen" data-id="${k}">Show all ${f[k].length} in ${SSCOPE.find(x => x[0] === k)[1]}</button>` : '');
  if (out) return out;
  if (k !== 'all') return `<div class="empty">${ic('search', 28)}<b>No ${k} match “${esc(raw)}”</b>Try another word, or look everywhere.<button class="pb" data-a="sscope" data-id="all">Search everything</button></div>`;
  return `<div class="empty"><b>No results for “${esc(raw)}”</b>Try an order number, product, SKU, customer name, phone or discount code.</div>`;
}
/* the results follow every key, drawn with the next frame: letters typed within one frame share a redraw, and the new rows are laid out once with the frame
   instead of inside the key press; the count for a screen reader waits for a pause, so it is not read out letter by letter */
function sSoon() { if (!sSoon.f) sSoon.f = requestAnimationFrame(() => { sSoon.f = 0; sPaint(); }); }
/* once something is typed, each place to look shows how many it found, as in the reference app */
function sChipN() { document.querySelectorAll('.ssc [data-a=sscope]').forEach(b => { const n = u.sN ? u.sN[b.dataset.id] : null; let c = b.querySelector('.cn');
  if (n == null) { if (c) c.remove(); b.classList.remove('none'); return; } if (!c) { c = document.createElement('span'); c.className = 'cn'; b.append(c); } if (c.textContent !== String(n)) c.textContent = n; b.classList.toggle('none', !n); }); }
function sPaint() { if (sSoon.f) { cancelAnimationFrame(sSoon.f); sSoon.f = 0; } const r = $('#sres'), h = r && searchSheet(), ch = !!r && h !== r.__h; if (ch) { r.innerHTML = h; r.__h = h; } sChipN(); clearTimeout(sPaint.t); sPaint.t = setTimeout(() => { const c = $('#scount'); if (!c) return; const q = u.sq.trim(), n = q ? sCount() : 0; c.textContent = q ? (n ? plural(n, 'result') : 'No results') : ''; }, 600); return ch; }

/* ---------- sheets ---------- */
function nameSheet(el) { if (!el) return; if (el.querySelector('[data-in=sq]')) { el.removeAttribute('aria-labelledby'); el.setAttribute('aria-label', 'Search'); } else H.nameDialog(el, 'Options'); }
function openSheet(html, full) { const pan = sheet.classList.contains('on') && sheet.querySelector('.pan'), sc = pan && pan.querySelector('.pb2')?.scrollTop;
  if (pan && pan.classList.contains('full') === !!full) { pan.innerHTML = `<div class="grab" aria-hidden="true"></div>${html}`; nameSheet(pan); const b = pan.querySelector('.pb2'); if (b && sc) b.scrollTop = sc; return; }
  if (ghostSheet.fresh) phone.querySelectorAll('.sghost').forEach(g => g.remove()); // one sheet replaces another: no slide-away in between
  if (!sheet.classList.contains('on')) openSheet.ret = document.activeElement; sheet.innerHTML = `<div class="scrim" data-a="close"></div><div class="pan ${full ? 'full' : ''}" role="dialog" aria-modal="true"><div class="grab" aria-hidden="true"></div>${html}</div>`; nameSheet(sheet.querySelector('.pan')); sheet.classList.add('on'); const f = sheet.querySelector('[autofocus]'), pn = sheet.querySelector('.pan'); setTimeout(() => { if (f) f.focus(); else if (pn && pn.isConnected) { pn.setAttribute('tabindex', '-1'); pn.focus({ preventScroll: true }); } }, 60); }
/* v: how fast a flick was going (px per ms), so the sheet leaves at that speed */
function closeSheet(v) { const was = sheet.classList.contains('on'); if (was) ghostSheet(typeof v === 'number' ? v : 0); sheet.classList.remove('on'); sheet.innerHTML = ''; if (was) H.focusBack(openSheet.ret); openSheet.ret = null; }
/* The sheet itself is emptied at once, so what is open and where focus goes stay exactly as before. A copy that cannot be
   tapped, focused or read aloud then slides down (about 150 ms, speeding up) while the dark backdrop fades. */
/* a copy that only looks like the original: nothing in it can be tapped, focused, found or read aloud */
function lifeless(el) { const c = el.cloneNode(true); [c, ...c.querySelectorAll('*')].forEach(x => { for (const a of Array.from(x.attributes)) if (/^(id|name|for|form|href|role|tabindex|autofocus|data-.+|aria-.+)$/.test(a.name)) x.removeAttribute(a.name); }); return c; }
function ghostSheet(v) { try {
  const pan = sheet.querySelector('.pan'), scrim = sheet.querySelector('.scrim');
  if (!pan || !pan.animate || calm()) return;
  const h = pan.offsetHeight, m = getComputedStyle(pan).transform, y0 = m && m !== 'none' ? new DOMMatrixReadOnly(m).m42 : 0, o0 = scrim ? +getComputedStyle(scrim).opacity : 0;
  const g = document.createElement('div'); g.className = 'sghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
  const gp = lifeless(pan);
  if (scrim) { const gs = document.createElement('div'); gs.className = 'scrim'; g.appendChild(gs); }
  g.appendChild(gp); phone.appendChild(g);
  const b = pan.querySelector('.pb2'), gb = gp.querySelector('.pb2'); if (b && gb) gb.scrollTop = b.scrollTop;
  const left = h + 30 - y0, ms = v > 0.3 ? Math.max(90, Math.min(200, left / v * 1.5)) : 150, ease = v > 0.3 ? 'cubic-bezier(.25,.6,.4,1)' : 'cubic-bezier(.4,0,1,1)';
  const a = gp.animate([{ transform: `translateY(${y0}px)` }, { transform: `translateY(${h + 30}px)` }], { duration: ms, easing: ease, fill: 'forwards' });
  if (scrim) g.firstChild.animate([{ opacity: o0 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
  const done = () => g.remove(); a.onfinish = done; setTimeout(done, ms + 150);
  ghostSheet.fresh = true; Promise.resolve().then(() => { ghostSheet.fresh = false; });
} catch (e) { phone.querySelectorAll('.sghost').forEach(g => g.remove()); } } // the slide is only decoration: closing goes on regardless
/* drag up: open the sheet to full height, settling with a soft stop */
function growSheet(pan, top) { const h = pan.offsetHeight; buzz('tick');
  const fin = () => { pan.classList.add('big'); pan.style.height = ''; pan.style.maxHeight = ''; };
  if (!pan.animate || calm()) return fin();
  try { var a = pan.animate([{ height: h + 'px' }, { height: top + 'px' }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' }); } catch (e) { return fin(); } a.onfinish = () => { fin(); a.cancel(); }; }
const sheetHead = (t, r = '') => `<div class="ph"><span><button class="cb" data-a="close" aria-label="Close">${H.ic('x', 18)}</button></span><span class="c">${t}</span><span class="r">${r}</span></div>`;
function confirmSheet(title, text, ok, fn, red, keep = 'Cancel') { u.cfn = fn; closeSheet(); openSheet(`<div class="pb2"><div class="confirm" style="padding-top:12px"><h3>${esc(title)}</h3><p>${esc(text)}</p><button class="big ${red ? 'red' : ''}" data-a="cfok">${esc(ok)}</button><button class="big wh" data-a="close">${esc(keep)}</button></div></div>`); }
function formSheet(title, fields, fn, okLabel = 'Save') { u.ffn = fn; openSheet(sheetHead(title, `<button class="pb dk" form="sf">${okLabel}</button>`) + `<div class="pb2"><form id="sf" data-f="sheet">${fields}</form></div>`); }
function sortSheet(map, k, desc, act) { openSheet(sheetHead('Sort by') + `<div class="pb2"><div class="acts">${Object.entries(map).map(([key, [l]]) => `<button data-a="${act}" data-id="${key}" class="${key === k ? 'sel' : ''}"><span style="flex:1">${l}</span>${key === k ? `<span class="sdir">${desc ? (key === 'date' || key === 'created' || key === 'last' ? 'Newest first' : /name|title|type|vendor|city/.test(key) ? 'Z to A' : 'Highest first') : (key === 'date' || key === 'created' || key === 'last' ? 'Oldest first' : /name|title|type|vendor|city/.test(key) ? 'A to Z' : 'Lowest first')}</span>${ic(desc ? 'arr' : 'arru', 18)}` : ''}</button>`).join('')}</div><p class="hint">Tap the selected option again to switch direction.</p></div>`); }
function filterSheet(defs, F, act, count) { openSheet(sheetHead('Filters', fCount(F) ? `<button class="lnk2" data-a="${act}" data-id="reset">Reset</button>` : '') + `<div class="pb2">${Object.keys(defs).map(k => { const o = optsOf(defs, k); return o.length ? `<div class="fgrp"><h3>${defs[k][0]}</h3><div class="fopts">${o.map(([v, t]) => `<button class="${F[k] === v ? 'on' : ''}" data-a="${act}" data-id="${k}|${esc(v)}" aria-pressed="${F[k] === v}">${F[k] === v ? ic('check', 14, 2.6) : ''}${esc(t)}</button>`).join('')}</div></div>` : ''; }).join('')}</div><div class="pf"><span>${count()}</span><button class="pb dk" data-a="close">Show results</button></div>`); }
function setF(F, id) { if (id === 'reset') Object.keys(F).forEach(k => F[k] = ''); else { const i = id.indexOf('|'), k = id.slice(0, i), v = id.slice(i + 1); F[k] = F[k] === v ? '' : v; } }
const fld = (name, label, v = '', extra = '') => `<label class="fld"><span>${label}</span><input name="${name}" value="${esc(v)}" ${extra}></label>`;

const A = {
  close: () => closeSheet(),
  cfok: () => { const f = u.cfn; if (sheet.querySelector('[data-a=cfok].red')) buzz('heavy'); closeSheet(); f && f(); },
  drop: () => { if (u.drop) closeDrop(); else { u.drop = true; draw(); } },
  tab: id => { u.ordTab = id; u.ordLim = 50; if (cur().r === 'orders') tabIn('tab', id, '#olist', ordList); },
  ordclear: () => { u.ordQ = ''; u.ordF = { pay: '', ful: '', ch: '' }; u.ordLim = 50; draw(); fadeIn($('#olist', scr)); const i = $('[data-in=ordQ]', scr); if (i) i.focus({ preventScroll: true }); },
  pmoreload: () => moreIn('#plist', '.pr', () => { u.prodLim = (u.prodLim || 50) + 50; return prodList(); }),
  prodclear: () => { u.prodQ = ''; u.prodF = { type: '', stock: '', vendor: '' }; u.prodLim = 50; draw(); fadeIn($('#plist', scr)); const i = $('[data-in=prodQ]', scr); if (i) i.focus({ preventScroll: true }); },
  cmoreload: () => moreIn('#clist', '.li', () => { u.custLim = (u.custLim || 50) + 50; return custList(); }),
  custclear: () => { u.custQ = ''; u.custLim = 50; const l = $('#clist', scr), i = $('[data-in=custQ]', scr); if (l) { l.innerHTML = custList(); fadeIn(l); } if (i) { i.value = ''; i.focus({ preventScroll: true }); } },
  cordsall: id => { const c = H.cust(id); if (!c) return; u.cOrdAll = id; moreIn('#cords', '.li', () => cOrds(c, custOrders(c))); },
  imoreload: () => moreIn('#ilist', '.pr', () => { u.invLim = (u.invLim || 50) + 50; return invList(); }),
  invclear: () => { u.invQ = ''; u.invLim = 50; const l = $('#ilist', scr), i = $('[data-in=invQ]', scr); if (l) { l.innerHTML = invList(); fadeIn(l); } if (i) { i.value = ''; i.focus({ preventScroll: true }); } },
  ordmoreload: () => moreIn('#olist', '.li', () => { u.ordLim = (u.ordLim || 50) + 50; return ordList(); }),
  ptab: id => { u.prodTab = id; u.prodLim = 50; if (cur().r === 'products') tabIn('ptab', id, '#plist', prodList); },
  dtab: id => { if (!DTABS.some(([k]) => k === id)) return; u.dTab = id; if (cur().r === 'discounts') tabIn('dtab', id, '#dlist', discList); else draw(); },
  discclear: () => { u.discQ = ''; const i = $('[data-in=discQ]', scr), l = $('#dlist', scr); if (!i || !l) return draw(); i.value = ''; l.innerHTML = discList(); fadeIn(l); i.focus({ preventScroll: true }); },
  dordsall: code => { const d = S().discounts.find(x => x.code === code); if (!d) return; u.dOrdAll = code; moreIn('#dords', '.li', () => dOrds(d, discOrders(code))); },
  metric: id => homeMetric(id),
  amet: k => aMetric(k),
  dash: () => openSheet(dashSheet()),
  dchart: k => { const D = dash(); D.chart = k === 'bar' ? 'bar' : 'line'; lsSet(DASH, D); sheet.querySelectorAll('[data-a=dchart]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === D.chart))); buzz('tick'); if (cur().r === 'home') draw(); },
  gtoggle: () => { const b = scr.querySelector('[aria-controls="gd-b"]'); if (!b) return; const on = b.getAttribute('aria-expanded') !== 'true', n = document.getElementById('gd-n');
    fold(b, on); if (n) n.classList.toggle('on', !on); lsSet(GOPEN, on); },
  gstep: k => { const b = scr.querySelector(`[aria-controls="gs-${k}"]`); if (!b) return; const on = b.getAttribute('aria-expanded') !== 'true';
    scr.querySelectorAll('.gs [aria-expanded="true"]').forEach(x => fold(x, false)); fold(b, on); u.gstep = on ? k : '-'; },
  ghide: () => undoable(() => { S().flags.guideHidden = true; save('Setup guide hidden'); draw(); const f = scr.querySelector('.hrow .pill'); if (f) f.focus({ preventScroll: true }); }),
  gshow: () => { S().flags.guideHidden = false; closeSheet(); save('The setup guide is back on Home'); if (cur().r === 'home') draw(); else go('home'); },
  tipoff: id => tipAway(id, 'off', 'Tip dismissed'),
  tipsnooze: id => tipAway(id, 'snooze', `You’ll see this tip again in ${SNOOZE} days`),
  tipvote: k => { const [id, v] = k.split('|'); tipAway(id, v === 'y' ? 'helpful' : 'unhelpful', v === 'y' ? 'Glad it helped' : 'Thanks. You won’t see this tip again.'); },
  range: () => openSheet(sheetHead('Date range') + `<div class="pb2"><div class="acts">${[[1, 'Today'], [7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']].map(([v, l]) => `<button data-a="setrange" data-id="${v}">${l}<span style="flex:1"></span>${v === u.range ? ic('check', 18) : ''}</button>`).join('')}</div></div>`),
  setrange: v => { buzz('select'); u.range = +v; closeSheet(); draw(); },
  ordsort: () => sortSheet(OSORT, u.ordSort, u.ordDesc, 'setsort'),
  setsort: k => { buzz('select'); if (u.ordSort === k) u.ordDesc = !u.ordDesc; else { u.ordSort = k; u.ordDesc = k !== 'cust'; } draw(); { const l = $('#olist', scr); if (l) ghostList(l); } A.ordsort(); },
  ordfilt: () => filterSheet(OFILT, u.ordF, 'setof', () => plural(ordRows().length, 'order')),
  setof: id => { buzz('select'); setF(u.ordF, id); u.ordLim = 50; draw(); { const l = $('#olist', scr); if (l) ghostList(l); } A.ordfilt(); },
  unof: k => { buzz('select'); u.ordF[k] = ''; draw(); { const l = $('#olist', scr); if (l) ghostList(l); } },
  prodsort: () => sortSheet(PSORT, u.prodSort, u.prodDesc, 'setpsort'),
  setpsort: k => { buzz('select'); if (u.prodSort === k) u.prodDesc = !u.prodDesc; else { u.prodSort = k; u.prodDesc = k === 'created' || k === 'stock'; } draw(); A.prodsort(); },
  prodfilt: () => filterSheet(PFILT, u.prodF, 'setpf', () => plural(prodRows().length, 'product')),
  setpf: id => { buzz('select'); setF(u.prodF, id); u.prodLim = 50; draw(); A.prodfilt(); },
  unpf: k => { u.prodF[k] = ''; u.prodLim = 50; draw(); },
  custsort: () => sortSheet(CSORT, u.custSort, u.custDesc, 'setcsort'),
  setcsort: k => { if (u.custSort === k) u.custDesc = !u.custDesc; else { u.custSort = k; u.custDesc = k === 'spent' || k === 'n' || k === 'last'; } draw(); A.custsort(); },
  ordmore: () => openSheet(`<div class="pb2"><div class="acts"><h3>Orders</h3><a href="#/drafts" data-a="close">${ic('draft', 20)}Draft orders</a><a href="#/checkouts" data-a="close">${ic('cart', 20)}Abandoned checkouts</a><button data-a="ordcsv">${ic('down', 20)}Copy orders as CSV</button></div></div>`),
  ordcsv: () => { const rows = [['Order', 'Date', 'Customer', 'Total', 'Payment', 'Fulfillment'], ...ordRows().map(o => ['#' + o.no, new Date(o.date).toLocaleDateString('en-CA'), custName(o.cid), o.total, o.payment, o.fulfill])]; copy(H.csv(rows), 'Orders copied'); closeSheet(); },
  prodmore: () => openSheet(`<div class="pb2"><div class="acts"><h3>Products</h3><a href="#/inventory" data-a="close">${ic('inv', 20)}Inventory</a><a href="index.html#admin-collections" target="_blank" rel="noopener">${ic('layers', 20)}Collections</a><a href="index.html#admin-giftcards" target="_blank" rel="noopener">${ic('gift', 20)}Gift cards</a></div></div>`),
  alerts: () => { openSheet(sheetHead('Alerts') + `<div class="pb2" id="alist">${alertsBody()}</div>`, true); },
  readall: () => { markRead(H.alertsList().map(a => a[1])); const l = $('#alist'), b = sheet.querySelector('[data-a=readall]'), had = b && b === document.activeElement; if (!l) return draw();
    l.innerHTML = alertsBody(); fadeIn(l, 150); bellDot(); if (had) { const f = l.querySelector('.alrt') || sheet.querySelector('.ph .cb'); if (f) f.focus({ preventScroll: true }); } toast('All alerts marked as read'); },
  aread: i => { const a = H.alertsList()[+i]; if (!a) return; markRead([a[1]]); closeSheet(); const h = a[2]; go(h.startsWith('edit-') ? 'product/' + h.slice(5) : h === 'admin-checkouts' ? 'checkouts' : (u.ordTab = 'unpaid', 'orders')); draw(); },
  acct: () => openSheet(`<div class="pb2"><div class="row" style="cursor:default"><span class="av">${esc(H.initials(S().store.name))}</span><span class="x"><b>${esc(S().store.name)}</b><small>${esc((S().store.name || 'store').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}.haat.store</small></span>${ic('check', 18)}</div><div class="acts"><a href="index.html#admin" target="_blank" rel="noopener">${ic('desk', 20)}Open web admin</a><a href="index.html#settings-general" target="_blank" rel="noopener">${ic('gear', 20)}Store settings</a><a href="index.html#shop" target="_blank" rel="noopener">${ic('store', 20)}View your store</a></div></div>`),
  srecent: i => { const q = recent()[+i]; if (q == null) return; u.sq = q; const n = $('[data-in="sq"]'); if (n) { n.value = q; n.focus(); } sPaint(); },
  adef: k => { const d = ADEF[k]; if (!d) return; const s = H.stats(u.range); buzz('tap');
    openSheet(sheetHead(d[0]) + `<div class="pb2"><p class="defp">${d[1]}</p><div class="defn"><small>${u.range === 1 ? 'Today' : 'Last ' + u.range + ' days'}</small><b>${d[2](s)}</b></div></div>`); },
  sx: k => { const i = document.querySelector(`[data-in="${k}"]`); if (!i) return; i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); buzz('tick'); },
  sclear: () => { try { localStorage.removeItem(RECENT); } catch (e) {} sPaint(); const n = $('[data-in="sq"]'); if (n) n.focus(); },
  sscope: k => { if (!SSCOPE.some(([x]) => x === k)) return; const from = document.activeElement, inRes = from && from.closest && from.closest('#sres'); u.sScope = k;
    sheet.querySelectorAll('[data-a=sscope]').forEach(b => { if (!b.closest('.ssc')) return; const on = b.dataset.id === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    const n = $('[data-in="sq"]'); if (n) n.placeholder = sPh(k); const r = $('#sres'); if (sPaint() && r) { r.scrollTop = 0; fadeIn(r); }
    const c = sheet.querySelector('.ssc .on'); if (c) c.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); if (inRes && c) c.focus({ preventScroll: true }); },
  sopen: k => { const q = u.sq.trim(); remember(q); closeSheet();
    if (k === 'orders') { u.ordTab = 'all'; u.ordF = { pay: '', ful: '', ch: '' }; u.ordQ = q; u.ordLim = 50; } else if (k === 'products') { u.prodTab = 'all'; u.prodF = { type: '', stock: '', vendor: '' }; u.prodQ = q; u.prodLim = 50; }
    else if (k === 'customers') { u.custQ = q; u.custLim = 50; } else if (k === 'discounts') { u.dTab = 'all'; u.discQ = q; } else return; go(k); },
  sdisc: code => { remember(u.sq); closeSheet(); go('discount/' + encodeURIComponent(code)); },
  search: () => { u.sq = ''; const k = sScope(); openSheet(`<div class="ph" style="grid-template-columns:minmax(0,1fr) auto;gap:8px"><label class="srch">${ic('search', 18)}<input data-in="sq" type="search" enterkeyhint="search" placeholder="${sPh(k)}" aria-label="Search everything" autocomplete="off" autofocus>${sx('sq')}</label><button class="pb" data-a="close">Cancel</button></div>
    <div class="chips ssc" role="group" aria-label="Search in">${SSCOPE.map(([x, l]) => `<button class="${x === k ? 'on' : ''}" data-a="sscope" data-id="${x}" aria-pressed="${x === k}">${l}</button>`).join('')}</div><p class="sro" id="scount" aria-live="polite"></p><div class="pb2" id="sres">${searchSheet()}</div>`, true); },
  create: () => buzz('tap') || openSheet(`<div class="pb2"><div class="acts"><h3>Create</h3><button data-a="neworder">${ic('inbox', 20)}Order</button><button data-a="newprod">${ic('tag', 20)}Product</button><button data-a="newcust">${ic('user', 20)}Customer</button><button data-a="newdisc">${ic('disc', 20)}Discount code</button><button data-a="qsale">${ic('regi', 20)}Quick sale</button></div></div>`),
  qsale: () => { closeSheet(); go('sale'); },
  qsadd: id => { const p = H.prod(id); if (!p) return; if (!p.variants.length) { if (qsAdd(p)) draw(); return; }
    openSheet(sheetHead(esc(p.title)) + `<div class="pb2"><p class="hint" style="margin:0 0 4px">Choose ${esc((p.option || 'an option').toLowerCase())}</p>${p.variants.map((v, k) => { const st = qsLeft(p, v); return `<button class="row" data-a="qsvar" data-id="${esc(p.id)}|${k}" ${st ? '' : 'disabled'}><span class="x">${esc(v.name)}<small>${st ? st + ' in stock' : 'Sold out'}</small></span><b style="font-weight:600">${money(+v.price || p.price)}</b></button>`; }).join('')}</div>`); },
  qsvar: k => { const [id, i] = k.split('|'), p = H.prod(id), v = p && p.variants[+i]; if (!v) return; if (qsAdd(p, v)) { closeSheet(); draw(); } },
  qsmore: () => { qsO().lim += 60; $('#qslist').innerHTML = qsList(); },
  qscustom: () => formSheet('Custom amount', fld('amt', 'Amount (₹)', '', 'type="number" inputmode="decimal" min="0" step="any" autocomplete="off" autofocus') + fld('what', 'What it’s for (optional)', '', 'maxlength="60" autocomplete="off"'), fd => {
    const a = Math.round((+fd.amt || 0) * 100) / 100; if (!(a > 0)) return 'Enter an amount above zero'; if (a > 1e7) return 'That amount is too large for one line';
    qsO().items.push({ pid: '', title: String(fd.what || '').trim().slice(0, 60) || 'Custom amount', kind: 'custom', color: '#8a8a8a', img: '', variant: '', price: a, qty: 1, custom: true }); buzz('tick'); draw(); }, 'Add'),
  qsreview: () => { if (qsO().items.length) qsStep('cart'); },
  qsback: () => qsStep('sell'),
  qsclear: () => confirmSheet('Clear this sale?', 'Everything in it is taken out. This can’t be undone.', 'Clear sale', () => { u.qs = qsNew(); draw(); scr.scrollTop = 0; }, 1, 'Keep sale'),
  qsclose: () => { const Q = qsO(); if (Q.step === 'done' || !Q.items.length) u.qs = null; else toast('Sale kept. Open Quick sale to finish it.'); leave('home'); },
  qsq: k => { const [i, d] = k.split('|').map(Number), Q = qsO(), l = Q.items[i]; if (!l) return;
    if (d > 0) { const p = l.pid && H.prod(l.pid), v = p && l.variant ? p.variants.find(x => x.name === l.variant) : null, st = p ? qsLeft(p, v) : Infinity; if (l.qty + 1 > st) return toast(`Only ${st} in stock`, true); }
    l.qty += d; if (l.qty < 1) Q.items.splice(i, 1); if (!Q.items.length) Q.step = 'sell'; draw(); },
  qsrm: k => { const Q = qsO(); Q.items.splice(+k, 1); if (!Q.items.length) Q.step = 'sell'; draw(); },
  qspickc: () => { u.cq = ''; u.cpAct = 'qssetc'; openSheet(sheetHead('Customer') + `<div class="pb2"><label class="srch" style="margin-bottom:6px">${ic('search', 18)}<input data-in="cq" placeholder="Search customers" aria-label="Search customers" autocomplete="off" autofocus>${sx('cq')}</label><div id="cpl">${custPick()}</div></div>`, true); },
  qssetc: id => { qsO().cid = id === '-' ? '' : id; closeSheet(); draw(); },
  qsdisc: () => { const Q = qsO(), T = qsTotals(), codes = S().discounts.filter(d => H.discState(d) === 'active' && d.type !== 'ship');
    formSheet('Discount', `<div class="seg" role="radiogroup" aria-label="Kind of discount" style="margin:0 0 10px">${[[false, '₹ Amount'], [true, '% Percent']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${Q.pct === k}" data-a="qspct" data-id="${k ? 1 : 0}">${l}</button>`).join('')}</div>
      ${fld('off', Q.pct ? 'Percent off' : 'Amount off (₹)', Q.off && !Q.code ? Q.off : '', 'type="number" inputmode="decimal" min="0" step="any" autocomplete="off" id="qsoff"')}
      ${codes.length ? `<h3 class="sgh">Or use a discount code</h3>${codes.map(d => { const ok = T.sub >= (d.min || 0), why = ok ? H.discWhy(d.code, Q.items, Q.cid) : ''; return `<button type="button" class="row" data-a="qscode" data-id="${esc(d.code)}" ${ok && !why ? '' : 'disabled'}>${ic('disc', 20)}<span class="x">${esc(d.code)}<small>${!ok ? 'Needs a sale of ' + money(d.min) + ' or more' : why ? esc(why) : discTxt(d)}</small></span>${Q.code === d.code ? ic('check', 18) : ''}</button>`; }).join('')}` : ''}
      ${T.disc || Q.code ? '<button type="button" class="big wh" data-a="qsnodisc" style="margin-top:14px">Remove discount</button>' : ''}`, fd => {
      const v = Math.round((+fd.off || 0) * 100) / 100, Q2 = qsO(), sub = qsTotals().sub; if (v < 0) return 'Enter a discount of zero or more';
      if (Q2.pct && v > 100) return 'A discount can’t be more than 100%'; if (!Q2.pct && v > sub) return 'The discount can’t be more than the subtotal, ' + money(sub);
      Q2.off = v; if (v) Q2.code = ''; draw(); }, 'Apply'); },
  qspct: k => { const Q = qsO(); Q.pct = k === '1'; sheet.querySelectorAll('[data-a=qspct]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === k))); const f = $('#qsoff'), l = f && f.closest('.fld').querySelector('span'); if (l) l.textContent = Q.pct ? 'Percent off' : 'Amount off (₹)'; if (f) f.focus(); },
  qscode: code => { const Q = qsO(); Q.code = code; Q.off = 0; closeSheet(); draw(); toast(code + ' applied'); },
  qsnodisc: () => { const Q = qsO(); Q.code = ''; Q.off = 0; closeSheet(); draw(); },
  qsnote: () => formSheet('Note', `<label class="fld"><span>Note for this sale</span><textarea name="note" maxlength="500" rows="3" autofocus>${esc(qsO().note)}</textarea></label>`, fd => { qsO().note = String(fd.note || '').trim().slice(0, 500); draw(); }, 'Done'),
  qsm: k => { if (!PAYM[k]) return; qsO().method = k; draw(); },
  qsten: v => { qsO().tendered = String(v); draw(); },
  qsdone: () => { const Q = qsO(), T = qsTotals(); if (!Q.items.length) return;
    const ten = Q.method === 'cash' ? Math.round((+Q.tendered || 0) * 100) / 100 : T.total;
    if (ten < T.total) { const f = $('[data-in="qsten"]'); if (f) { f.scrollIntoView({ block: 'center' }); f.focus(); } return toast(Q.tendered ? 'Cash received is less than the total' : 'Enter the cash received, or tap Exact', true); }
    for (const i of Q.items) { if (!i.pid) continue; const p = H.prod(i.pid), v = p && i.variant ? p.variants.find(x => x.name === i.variant) : null;
      if (!p || (i.variant && !v)) return toast(`${i.title} is no longer one of your products. Take it out to finish the sale.`, true);
      const st = qsLeft(p, v); if (i.qty > st) return toast(st ? `Only ${st} of ${i.title}${i.variant ? ' (' + i.variant + ')' : ''} left in stock` : `${i.title} is sold out`, true); }
    const no = H.nextNo(), now = Date.now(), items = Q.items.map(i => ({ ...i })), change = Math.round((ten - T.total) * 100) / 100, how = PAYM[Q.method][0], { manual, ...tot } = T;
    H.takeStock(items);
    S().orders.push({ date: now, cid: Q.cid, items, ...tot, channel: 'Point of Sale', no, payment: 'paid', fulfill: 'fulfilled', ship: 'pickup', tracking: '', note: Q.note, tags: [],
      events: [{ t: now, m: 'Sold in person with Quick sale in the Haat app' }, ...(manual ? [{ t: now, m: `Discount of ${money(manual)} given at the counter` }] : []), { t: now + 1, m: `Payment of ${money(T.total)} received by ${how}${Q.method === 'cash' ? ` (change ${money(change)})` : ''}` }],
      pos: { method: Q.method, tendered: ten, change } });
    if (!save(`Sale #${no} complete`)) { S().orders.pop(); H.restock(items); return; } // nothing is half-saved when the phone is full
    u.qs = { ...qsNew(), step: 'done', last: no }; coverOld(true); draw(); scr.scrollTop = 0; },
  qsnew: () => { u.qs = qsNew(); coverOld(true); draw(); scr.scrollTop = 0; },
  msec: id => menuSec(id),
  mclose: () => leave('home'),
  msettings: () => openSheet(sheetHead('Settings') + `<div class="pb2"><div class="mg" style="border:0;padding-top:0">
    <a class="row" href="index.html#settings-general" target="_blank" rel="noopener">${ic('gear', 20)}<span class="x">Store settings<small>Payments, shipping, taxes and staff, in the web admin</small></span>${ic('ext', 16)}</a>
    <button class="row" data-a="theme">${ic('eye', 20)}<span class="x">Appearance<small>${THEMES.find(x => x[0] === themePref())[1]}</small></span>${ic('chev', 16)}</button>
    <div class="row tg" style="cursor:default">${ic('vib', 20)}<label class="x" for="vibt">Vibration<small>Light taps when you press buttons and finish tasks</small></label><label class="tog"><input type="checkbox" id="vibt" data-chg="vib" ${vibOn() ? 'checked' : ''} aria-label="Vibration"><i></i></label></div>
    ${S().flags && S().flags.guideHidden ? `<button class="row" data-a="gshow">${ic('check', 20)}<span class="x">Show the setup guide<small>Put it back on Home</small></span></button>` : ''}
    <button class="row" data-a="reset" style="border-bottom:0">${ic('reset', 20)}<span class="x">Reset demo data<small>Put back the sample store and orders</small></span></button></div></div>`),
  neworder: () => { closeSheet(); u.no = null; go('neworder'); },
  newprod: () => { closeSheet(); u.pd = null; go('product/new'); },
  newcust: () => formSheet('Add customer', fld('name', 'Full name', '', 'required autocomplete="name"') + fld('email', 'Email', '', 'type="email" required autocomplete="email"') + fld('phone', 'Phone', '', 'inputmode="tel" autocomplete="tel"') + fld('city', 'City', '', 'required') + fld('address', 'Address', '', 'autocomplete="street-address"'), fd => {
    const id = 'c' + Date.now().toString(36), c = { id, name: fd.name.trim(), email: fd.email.trim(), phone: fd.phone.trim(), city: fd.city.trim(), address: fd.address.trim(), created: Date.now() };
    if (!c.name || !c.email || !c.city) return 'Fill in name, email and city';
    const err = H.custCheck(c); if (err) return err;
    S().customers.push(c); save('Customer added'); go('customer/' + id); }, 'Add'),
  newdisc: () => { u.dEdit = ''; formSheet('Create discount', discFields({}), fd => {
    const code = String(fd.code || '').trim().toUpperCase().replace(/\s+/g, ''); if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return 'Use 3 to 20 letters or numbers'; if (S().discounts.some(d => d.code === code)) return 'That code already exists';
    const v = discVals(fd, null); if (typeof v === 'string') return v;
    S().discounts.unshift({ code, ...v, active: true }); if (!save('Discount created')) return; closeSheet(); go('discount/' + encodeURIComponent(code)); }, 'Create'); },
  disc: code => { closeSheet(); go('discount/' + encodeURIComponent(code)); },
  dedit: code => { const d = S().discounts.find(x => x.code === code); if (!d) return; u.dEdit = d.code; formSheet('Edit ' + esc(d.code), discFields(d), fd => {
    const v = discVals(fd, d); if (typeof v === 'string') return v; Object.assign(d, v); if (!save('Discount saved')) return; if (cur().r === 'discount') patchK(vDiscount(cur().id)); else draw(); }); },
  dtype: k => { const f = $('#sf'); if (!f || !f.type || !DTYPES.some(([x]) => x === k)) return; f.type.value = k; buzz('tick');
    sheet.querySelectorAll('[data-a=dtype]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === k)));
    const w = $('#dvalw'), l = w && w.querySelector('.fld span'); if (w) w.hidden = k === 'ship'; if (l) l.textContent = dValLbl(k); dLive(); },
  dgen: () => { const f = $('#sf'); if (!f || !f.code) return; const A2 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c;
    do { const r = new Uint8Array(8); crypto.getRandomValues(r); c = Array.from(r, x => A2[x % A2.length]).join(''); } while (S().discounts.some(d => d.code === c));
    f.code.value = c; dLive(); },
  dsmore: code => { const d = S().discounts.find(x => x.code === code); if (!d) return; const c = esc(d.code);
    openSheet(`<div class="pb2"><div class="acts"><h3>${c}</h3><button data-a="copy" data-id="${c}">${ic('copy', 20)}Copy code</button><button data-a="dedit" data-id="${c}">${ic('disc', 20)}Edit value</button><a href="index.html#admin-discounts" target="_blank" rel="noopener">${ic('eye', 20)}View on web admin</a><button class="red" data-a="dsdel" data-id="${c}">${ic('trash', 20)}Delete discount</button></div></div>`); },
  dsdel: code => { const d = S().discounts.find(x => x.code === code); if (!d) return;
    confirmSheet(`Delete ${d.code}?`, 'Customers can’t use this code any more. Orders that used it keep their discount. You can undo this for a few seconds.', 'Delete discount', () => undoable(() => { S().discounts = S().discounts.filter(x => x !== d); if (!save('Discount deleted')) return; leave('discounts'); }), 1, 'Keep discount'); },
  copy: t => copy(t, 'Copied'),
  risk: no => { const o = S().orders.find(x => x.no === +no), c = H.cust(o.cid), st = c ? H.custStats(c) : { n: 0 }, avg = S().orders.reduce((a, x) => a + x.total, 0) / Math.max(1, S().orders.length);
    const ck = [[true, 'Payment was processed by Haat', o.payment === 'pending' ? 'Payment has not been captured yet' : 'Card or UPI details matched the bank records'], [!!c && !!c.address, 'Billing and shipping address match', c ? esc(c.city) + ', India' : 'No address on the order'], [o.total <= 3000, o.total > 3000 ? 'Order value is higher than usual' : 'Order value is typical', money(o.total) + ' against an average of ' + money(Math.round(avg))], [st.n > 1, st.n > 1 ? 'Returning customer' : 'First order from this customer', plural(st.n, 'order') + ' so far']];
    openSheet(sheetHead('Order risk') + `<div class="pb2"><div class="risk ${o.total > 3000 ? 'med' : ''}" style="margin:4px 0 6px"><i class="on"></i><i class="${o.total > 3000 ? 'on' : ''}"></i><i></i></div><p style="margin:0 0 10px;font-weight:600">${o.total > 3000 ? 'Medium' : 'Low'} risk of fraud</p>${ck.map(([ok, t, d]) => `<div class="rk"><span class="rki ${ok ? 'ok' : 'warn'}">${ok ? ic('check', 14, 2.6) : '!'}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}<p class="hint" style="padding:12px 0 0">${o.total > 3000 ? 'Check the order details before you ship it.' : 'You can fulfil this order as usual.'}</p></div>`); },
  print: no => { const o = S().orders.find(x => x.no === +(no || cur().id)); if (!o) return; closeSheet();
    let el = document.getElementById('pslip'); if (!el) { el = document.createElement('div'); el.id = 'pslip'; document.body.append(el); }
    el.innerHTML = H.slipHtml(o); document.body.classList.add('printing');
    clearTimeout(A.print.t); if (A.print.done) window.removeEventListener('afterprint', A.print.done);
    const done = A.print.done = () => { clearTimeout(A.print.t); document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.onPrinted = done; window.addEventListener('afterprint', done); H.printPage('Packing slip #' + o.no);
    if (!(window.Android && window.Android.print)) A.print.t = setTimeout(done, 1500); },
  oshare: no => { const o = S().orders.find(x => x.no === +no); if (!o) return; closeSheet(); const t = H.orderText(o);
    if (window.Android && window.Android.share) return window.Android.share(t);
    if (navigator.share) return navigator.share({ text: t }).catch(() => {});
    A.copy(t); },
  ocust: no => { const o = S().orders.find(x => x.no === +no), c = H.cust(o.cid); openSheet(`<div class="pb2"><div class="acts"><h3>${esc(c.name)}</h3><a href="#/customer/${c.id}" data-a="close">${ic('user', 20)}View customer</a><button data-a="caddr" data-id="${c.id}">${ic('clip', 20)}Edit shipping address</button><button data-a="copy" data-id="${esc(c.email)}">${ic('mail', 20)}Copy email</button><button data-a="copy" data-id="${esc(c.phone)}">${ic('call', 20)}Copy phone number</button><button data-a="copy" data-id="${esc(c.name + ', ' + (c.address || '') + ', ' + c.city)}">${ic('clip', 20)}Copy shipping address</button></div></div>`); },
  fulmore: no => { const o = S().orders.find(x => x.no === +no); openSheet(`<div class="pb2"><div class="acts"><h3>Fulfillment</h3>
    ${o.fulfill === 'unfulfilled' && !o.cancelled && o.payment !== 'refunded' ? `<a href="#/fulfil/${o.no}" data-a="close">${H.ic('truck', 20)}Mark as fulfilled</a>` : ''}
    ${o.fulfill === 'fulfilled' ? `<button data-a="trk" data-id="${o.no}">${H.ic('truck', 20)}${o.tracking ? 'Edit tracking' : 'Add tracking'}</button>` : ''}
    ${o.tracking ? `<button data-a="copy" data-id="${esc(o.tracking)}">${ic('clip', 20)}Copy tracking number</button>` : ''}
    <button data-a="print" data-id="${o.no}">${ic('print', 20)}Print packing slip</button></div></div>`); },
  trk: no => { const o = S().orders.find(x => x.no === +no); formSheet('Tracking', fld('awb', 'Tracking number', o.tracking || '', 'autofocus autocomplete="off"') + `<label class="fld sel"><span>Shipping carrier</span><select name="carrier">${Object.keys(CARRIERS).map(x => `<option ${x === (o.carrier || 'Delhivery') ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`, fd => { o.tracking = fd.awb.trim(); o.carrier = fd.carrier; o.trackUrl = trackUrl(o.carrier, o.tracking); o.events.push({ t: Date.now(), m: o.tracking ? `Tracking updated: ${o.carrier} ${o.tracking}` : 'Tracking removed' }); save('Tracking saved'); draw(); }); },
  paymore: no => { const o = S().orders.find(x => x.no === +no); openSheet(`<div class="pb2"><div class="acts"><h3>Payment</h3>
    ${o.payment === 'pending' && !o.cancelled ? `<button data-a="markpaid" data-id="${o.no}">${ic('card', 20)}Mark as paid</button><a href="mailto:${esc(H.cust(o.cid)?.email || '')}?subject=${encodeURIComponent('Payment for order #' + o.no)}&body=${encodeURIComponent('Your order #' + o.no + ' comes to ' + money(o.total) + '. Reply to this email and we will send a payment link.')}">${ic('mail', 20)}Send invoice</a>` : ''}
    ${o.payment === 'paid' && !o.cancelled ? `<a href="#/refund/${o.no}" data-a="close">${ic('undo', 20)}Refund</a>` : ''}
    <button data-a="copy" data-id="${money(o.total)}">${ic('clip', 20)}Copy total</button></div></div>`); },
  carrier: () => { const curC = $('[name=carrier]').value; openSheet(sheetHead('Shipping carrier') + `<div class="pb2"><div class="acts">${Object.keys(CARRIERS).map(x => `<button data-a="setcar" data-id="${x}"><span style="flex:1">${x}</span>${x === curC ? ic('check', 18) : ''}</button>`).join('')}</div></div>`); },
  setcar: x => { $('[name=carrier]').value = x; $('#carl').textContent = x; $('#turl').value = trackUrl(x, $('[name=awb]').value.trim()); closeSheet(); },
  rfq: id => { const [k, d] = id.split('|'), o = S().orders.find(x => x.no === +u.rf.key), it = o.items[+k]; u.rf.q[+k] = Math.max(0, Math.min(it.qty - (it.refQty || 0), u.rf.q[+k] + +d)); draw(); },
  rfall: () => { const o = S().orders.find(x => x.no === +u.rf.key); u.rf.q = o.items.map(i => i.qty - (i.refQty || 0)); if (o.shipping && !o.shipRefunded) u.rf.ship = true; draw(); },
  rfdo: () => { const o = S().orders.find(x => x.no === +u.rf.key), R = u.rf, F = rfCalc(o); if (!(F.amt > 0)) return;
    confirmSheet(`Refund ${money(F.amt)}?`, `The money goes back to the customer's original payment method.${R.restock && F.n ? ' ' + plural(F.n, 'item') + ' go back into stock.' : ''}`, 'Refund ' + money(F.amt), () => {
      const back = []; o.items.forEach((i, k) => { if (R.q[k]) { i.refQty = (i.refQty || 0) + R.q[k]; back.push({ ...i, qty: R.q[k] }); } });
      if (R.restock && back.length) H.restock(back); if (R.ship) o.shipRefunded = true;
      o.refunds = [...(o.refunds || []), { t: Date.now(), amt: F.amt, reason: R.reason.trim() }]; o.refundedAmt = Math.round(((o.refundedAmt || 0) + F.amt) * 100) / 100;
      const full = o.refundedAmt >= o.total - .005; if (full) { o.payment = 'refunded'; delete o.refundedAmt; }
      o.events.push({ t: Date.now(), m: `Refunded ${money(F.amt)}${R.reason.trim() ? ' — ' + R.reason.trim() : ''}${R.restock && back.length ? ' and restocked ' + plural(F.n, 'item') : ''}` });
      u.rf = null; save(full ? 'Order refunded' : 'Refund issued'); go('order/' + o.no, true); }, 1); },
  dmore: id => { const d = S().drafts.find(x => x.id === id); openSheet(`<div class="pb2"><div class="acts"><h3>Draft #${esc(d.id)}</h3><a href="index.html#draft-${esc(d.id)}" target="_blank" rel="noopener">${ic('desk', 20)}Edit on web admin</a><button data-a="copy" data-id="#${esc(d.id)}">${ic('clip', 20)}Copy draft number</button><button class="red" data-a="ddel" data-id="${esc(d.id)}">${ic('trash', 20)}Delete draft</button></div></div>`); },
  ddel: id => confirmSheet(`Delete draft #${id}?`, 'This can’t be undone.', 'Delete draft', () => { S().drafts = S().drafts.filter(x => x.id !== id); save('Draft deleted'); go('drafts'); }, 1),
  dcollect: id => draftToOrder(id, false),
  dlater: id => draftToOrder(id, true),
  chk: id => { const c = S().checkouts.find(x => x.id === id), T = H.totals(c.items, '', 'standard'), link = location.href.split('#')[0].replace(/app\.html$/, 'index.html') + '#cart';
    openSheet(sheetHead('Checkout #' + esc(c.id)) + `<div class="pb2"><div class="row" style="cursor:default;padding-top:0">${ic('user', 20)}<span class="x">${esc(c.name)}<small>${esc(c.email || 'No email')}</small></span>${c.recovered ? '<span class="bd ok">Recovered</span>' : '<span class="bd">Not recovered</span>'}</div>
    ${c.items.map(i => `<div class="it">${thumb(i)}<span><b>${esc(i.title)}</b><span class="m">${esc(i.variant || '')}${i.variant ? ' · ' : ''}${money(i.price)}</span></span><span class="q">× ${i.qty}</span></div>`).join('')}
    <div class="kv tot"><span>Total</span><span>${money(T.total)}</span></div><p class="hint" style="padding:2px 0 10px">Left ${['Today', 'Yesterday'].includes(dayLabel(c.date)) ? dayLabel(c.date).toLowerCase() : 'on ' + dayLabel(c.date)} at ${tm(c.date)}${c.emailed ? ' • reminder sent ' + dayLabel(c.emailed).toLowerCase() : ''}</p>
    ${c.recovered ? '' : `<a class="big" data-a="chkmail" data-id="${esc(c.id)}" href="mailto:${esc(c.email || '')}?subject=${encodeURIComponent('You left something in your cart')}&body=${encodeURIComponent('Hello ' + c.name + ',\n\nYour items are still waiting. Finish your order here: ' + link)}">${ic('mail', 18)}Send recovery email</a>`}
    <button class="big wh" data-a="copy" data-id="${esc(link)}" style="margin-top:8px">${ic('link', 18)}Copy checkout link</button></div>`); },
  chkmail: id => { const c = S().checkouts.find(x => x.id === id), a = sheet.querySelector('[data-a=chkmail]'); c.emailed = Date.now(); save('Recovery email ready to send'); draw(); A.chk(id); if (a) location.href = a.href; },
  ctags: id => { const c = H.cust(id); formSheet('Tags', fld('tags', 'Tags, separated by commas', (c.tags || []).join(', '), 'autofocus autocomplete="off"'), fd => { c.tags = [...new Set(fd.tags.split(',').map(x => x.trim()).filter(Boolean))]; save('Changes saved'); draw(); }); },
  pcancel: () => { readForm(); const leave = () => { const k = u.pd.key; u.pd = null; if (k === 'new') go('products'); else draw(); }; if (pSnap() === u.pd.orig) leave(); else confirmSheet('Discard all unsaved changes?', 'If you discard changes, you’ll lose any edits you made since you last saved.', 'Discard changes', leave, 1); },
  pmore: () => { const p = H.prod(u.pd.key); openSheet(`<div class="pb2"><div class="acts"><h3>${esc(p.title)}</h3><button data-a="pdup">${ic('copy', 20)}Duplicate</button><button data-a="parch">${ic('inv', 20)}${p.status === 'archived' ? 'Unarchive product' : 'Archive product'}</button><a href="index.html#item-${esc(p.id)}" target="_blank" rel="noopener">${ic('eye', 20)}View in store</a><a href="index.html#edit-${esc(p.id)}" target="_blank" rel="noopener">${ic('desk', 20)}Edit on web admin</a><button data-a="copy" data-id="${esc(p.sku)}">${ic('clip', 20)}Copy SKU</button><button class="red" data-a="pdel">${ic('trash', 20)}Delete product</button></div></div>`); },
  pdup: () => { const p = H.prod(u.pd.key), id = 'p' + Date.now().toString(36), cp = { ...JSON.parse(JSON.stringify(p)), id, title: 'Copy of ' + p.title, status: 'draft', sku: '', created: Date.now() }; S().products.push(cp); S().collections.forEach(c => { if (c.pids.includes(p.id)) c.pids.push(id); }); u.pd = null; closeSheet(); save('Product duplicated'); go('product/' + id); },
  parch: () => { const p = H.prod(u.pd.key); closeSheet(); undoable(() => { p.status = p.status === 'archived' ? 'draft' : 'archived'; u.pd = null; save(p.status === 'archived' ? 'Product archived' : 'Product unarchived'); draw(); }); },
  pdel: () => { const p = H.prod(u.pd.key); confirmSheet(`Delete ${p.title}?`, 'Past orders keep their line items. You can undo this for a few seconds.', 'Delete product', () => undoable(() => { S().products = S().products.filter(x => x.id !== p.id); S().collections.forEach(c => c.pids = c.pids.filter(x => x !== p.id)); u.pd = null; save('Product deleted'); go('products'); }), 1); },
  omore: no => { const o = S().orders.find(x => x.no === +no); openSheet(`<div class="pb2"><div class="acts"><h3>Actions</h3>
    ${o.payment === 'pending' && !o.cancelled ? `<button data-a="markpaid" data-id="${o.no}">${ic('card', 20)}Mark as paid</button>` : ''}
    <button data-a="oshare" data-id="${o.no}">${ic('share', 20)}Share order details</button><button data-a="print" data-id="${o.no}">${ic('print', 20)}Print packing slip</button>
    <button data-a="dup" data-id="${o.no}">${ic('copy', 20)}Duplicate</button>
    ${o.payment === 'paid' && !o.cancelled ? `<a href="#/refund/${o.no}" data-a="close">${ic('undo', 20)}Refund</a>` : ''}
    ${o.fulfill === 'unfulfilled' && !o.cancelled && o.payment !== 'refunded' ? `<a href="#/fulfil/${o.no}" data-a="close">${H.ic('truck', 20)}Mark as fulfilled</a>` : ''}
    <button data-a="tags" data-id="${o.no}">${ic('hash', 20)}${(o.tags || []).length ? 'Edit tags' : 'Add tags'}</button>
    <a href="index.html#order-${o.no}" target="_blank" rel="noopener">${ic('eye', 20)}View on web admin</a>
    <button data-a="copy" data-id="#${o.no}">${ic('clip', 20)}Copy order number</button>
    ${o.fulfill === 'unfulfilled' && !o.cancelled && o.payment !== 'refunded' ? `<button class="red" data-a="ocancel" data-id="${o.no}">${H.ic('x', 20)}Cancel order</button>` : ''}
    ${rcptLinks(o)}</div></div>`); },
  markpaid: no => { closeSheet(); const o = S().orders.find(x => x.no === +no); undoable(() => { o.payment = 'paid'; o.events.push({ t: Date.now(), m: 'Payment of ' + money(o.total) + ' marked as received' }); save('Order marked as paid'); draw(); }); },
  refund: no => confirmSheet(`Refund order #${no}?`, 'The full amount is marked as refunded and the order drops out of sales totals.', 'Refund ' + money(S().orders.find(x => x.no === +no).total), () => { const o = S().orders.find(x => x.no === +no); o.payment = 'refunded'; o.events.push({ t: Date.now(), m: 'Refunded ' + money(o.total) }); save('Order refunded'); draw(); }, 1),
  ocancel: no => confirmSheet(`Cancel order #${no}?`, 'Items go back into stock. A paid order is refunded in full. You can undo this for a few seconds.', 'Cancel order', () => undoable(() => { const o = S().orders.find(x => x.no === +no); o.cancelled = true; if (o.payment === 'pending') o.voided = true; o.payment = 'refunded'; H.restock(o.items); o.events.push({ t: Date.now(), m: 'Order cancelled and items restocked' }); save('Order cancelled'); draw(); }), 1),
  dup: no => { const o = S().orders.find(x => x.no === +no); closeSheet(); u.no = { items: o.items.map(i => ({ ...i })), cid: o.cid, code: '', ship: o.ship === 'pickup' ? 'pickup' : 'standard', later: false }; go('neworder'); toast('Order copied into a new order'); },
  tags: no => { const o = S().orders.find(x => x.no === +no); formSheet('Tags', fld('tags', 'Tags, separated by commas', (o.tags || []).join(', '), 'autofocus autocomplete="off"'), fd => { o.tags = [...new Set(fd.tags.split(',').map(s => s.trim()).filter(Boolean))]; save('Changes saved'); draw(); }); },
  cedit: id => { const c = H.cust(id); if (!c) return; formSheet('Edit contact information', fld('name', 'Full name', c.name, 'required autocomplete="name" maxlength="80"') + fld('email', 'Email', c.email, 'type="email" required autocomplete="email" maxlength="120"') + fld('phone', 'Phone', c.phone || '', 'inputmode="tel" autocomplete="tel" maxlength="20"'), fd => {
    const n = { name: fd.name.trim(), email: fd.email.trim(), phone: fd.phone.trim() }, err = H.custCheck(n, c.id); if (err) return err;
    Object.assign(c, n); c.events = [...(c.events || []), { t: Date.now(), m: 'Contact information updated' }]; save('Customer updated'); draw(); }); },
  caddr: id => { const c = H.cust(id); if (!c) return; formSheet('Edit address', fld('address', 'Address', c.address || '', 'autocomplete="street-address" maxlength="160"') + fld('city', 'City', c.city || '', 'required autocomplete="address-level2" maxlength="60"'), fd => {
    const n = { address: fd.address.trim(), city: fd.city.trim() }; if (!n.city) return 'Add a city';
    Object.assign(c, n); c.events = [...(c.events || []), { t: Date.now(), m: 'Address updated' }]; save('Address saved'); draw(); }); },
  onote: no => { const o = S().orders.find(x => x.no === +no); if (!o) return; u.ffn = fd => { o.note = fd.note.trim().slice(0, 500); o.events.push({ t: Date.now(), m: o.note ? 'Order note updated' : 'Order note removed' }); save('Notes saved'); draw(); }; openSheet(sheetHead('Order notes', '<button class="pb dk" form="sf">Save</button>') + `<div class="pb2"><form id="sf" data-f="sheet"><label class="fld"><span>Notes</span><textarea name="note" maxlength="500" autofocus>${esc(o.note || '')}</textarea></label></form></div>`); },
  cnote: id => { const c = H.cust(id); u.ffn = fd => { c.note = fd.note.trim(); save('Note saved'); draw(); }; openSheet(sheetHead('Note', '<button class="pb dk" form="sf">Save</button>') + `<div class="pb2"><form id="sf" data-f="sheet"><label class="fld"><span>Note</span><textarea name="note" autofocus>${esc(c.note || '')}</textarea></label><p style="font-size:13px;color:var(--mute);margin:0">Only staff can see this note.</p></form></div>`); },
  cmore: id => { const c = H.cust(id); openSheet(`<div class="pb2"><div class="acts"><h3>${esc(c.name)}</h3><button data-a="custorder" data-id="${c.id}">${ic('inbox', 20)}Create order</button><button data-a="cedit" data-id="${c.id}">${ic('user', 20)}Edit contact information</button><button data-a="caddr" data-id="${c.id}">${ic('clip', 20)}Edit address</button><button data-a="copy" data-id="${esc(c.email)}">${ic('mail', 20)}Copy email</button><a href="index.html#customer-${c.id}" target="_blank" rel="noopener">${ic('eye', 20)}View on web admin</a></div></div>`); },
  custorder: id => { closeSheet(); u.no = { items: [], cid: id, code: '', ship: 'standard', later: false }; go('neworder'); },
  theme: () => openSheet(sheetHead('Appearance') + `<div class="pb2"><div class="acts" role="radiogroup" aria-label="Appearance">${THEMES.map(([k, l]) => `<button role="radio" aria-checked="${themePref() === k}" data-a="settheme" data-id="${k}">${ic(k === 'dark' ? 'moon' : k === 'light' ? 'sun' : 'phone', 20)}${l}${themePref() === k ? `<span style="margin-left:auto">${ic('check', 18)}</span>` : ''}</button>`).join('')}</div></div>`),
  settheme: k => { if (!THEMES.some(x => x[0] === k)) return; try { localStorage.setItem(THEME, k); } catch (e) {} applyTheme(); closeSheet(); draw(); },
  backup: () => openSheet(sheetHead('Back up and restore') + `<div class="pb2"><p style="margin:2px 0 14px;color:var(--mute)">Your store is kept on this phone only. If the app is removed, everything in it goes too. Save a backup file to your phone, Drive or a chat now and then, and you can bring it all back.</p>
    <div class="kv"><span>Last backup</span><span>${H.lastBackup() ? dayLabel(H.lastBackup()) + ' at ' + tm(H.lastBackup()) : 'Never'}</span></div>
    ${H.storeMeter()}
    <button class="big" data-a="bksave" style="margin-top:14px">${ic('dl', 18)}Save a backup</button>
    <label class="big wh" style="margin-top:10px" tabindex="0" data-kbclick>${ic('ul', 18)}Restore from a backup<input type="file" accept="application/json,.json" data-restore hidden></label>
    <p style="font-size:13px;color:var(--mute);margin:12px 0 0">Restoring replaces everything in the app with what is in the backup file.</p></div>`),
  bksave: () => { const t = H.backupText(), name = H.backupName();
    if (window.Android && window.Android.saveFile) { closeSheet(); window.Android.saveFile(name, t); return; }
    H.downloadText(name, t); H.markBackup(); closeSheet(); toast('Backup saved'); draw(); },
  reset: () => confirmSheet('Reset demo data?', 'Puts back the sample store, orders, customers and content, here and in the web admin. This can’t be undone.', 'Reset demo data', () => { H.reset(); u.pd = null; u.no = null; toast('Demo data reset'); go('home'); }, 1),
  /* new order */
  nocancel: () => { u.no = null; leave('orders'); },
  pick: () => { u.pick = new Set(); u.pq = ''; openSheet(pickSheet(), true); },
  pickdone: () => { const D = newOrder(); u.pick.forEach(k => { const [pid, vn] = k.split('|'), p = H.prod(pid), v = vn && p.variants.find(x => x.name === vn); const ex = D.items.find(i => i.pid === pid && i.variant === (vn || ''));
    if (ex) ex.qty++; else D.items.push({ pid, title: p.title, kind: p.kind, color: p.color, img: p.img || '', variant: vn || '', price: v ? (v.price ?? p.price) : p.price, qty: 1 }); }); closeSheet(); draw(); },
  noq: id => { const [k, d] = id.split('|'), it = newOrder().items[+k]; it.qty = Math.max(1, it.qty + +d); draw(); },
  norm: k => { newOrder().items.splice(+k, 1); draw(); },
  pickc: () => { u.cq = ''; u.cpAct = 'setc'; openSheet(sheetHead('Customer') + `<div class="pb2"><label class="srch" style="margin-bottom:6px">${ic('search', 18)}<input data-in="cq" placeholder="Search customers" aria-label="Search customers" autofocus>${sx('cq')}</label><div id="cpl">${custPick()}</div></div>`, true); },
  setc: id => { newOrder().cid = id; closeSheet(); draw(); },
  nodisc: () => { const D = newOrder(); formSheet('Discount', fld('code', 'Discount code', D.code, 'autofocus autocapitalize="characters" autocomplete="off"') + `<p style="font-size:13px;color:var(--mute);margin:0">Active codes: ${S().discounts.filter(d => H.discState(d) === 'active').map(d => esc(d.code)).join(', ') || 'none'}</p>`, fd => { const c = fd.code.trim().toUpperCase(), why = c ? H.discWhy(c, D.items, D.cid) : ''; if (why && !/^Add /.test(why)) return why; D.code = c; draw(); }, 'Apply'); },
  noship: () => openSheet(sheetHead('Shipping') + `<div class="pb2"><div class="acts">${[['standard', 'Standard', '4–6 days'], ['express', 'Express', '1–2 days'], ['free', 'Free shipping', ''], ['pickup', 'Pickup in store', 'Pune studio']].map(([k, l, s]) => `<button data-a="setship" data-id="${k}"><span style="flex:1">${l}${s ? `<small style="display:block;color:var(--mute);font-size:12px">${s}</small>` : ''}</span>${newOrder().ship === k ? ic('check', 18) : ''}</button>`).join('')}</div></div>`),
  setship: k => { newOrder().ship = k; closeSheet(); draw(); },
  nocreate: () => { const D = newOrder(); if (!D.items.length) return toast('Add at least one product'); if (!D.cid) { toast('Choose a customer first'); return A.pickc(); }
    const T = H.totals(D.items, D.code, D.ship, D.cid), no = H.nextNo(), now = Date.now();
    const ev = [{ t: now, m: 'Order created in the Haat app' }]; if (!D.later) ev.push({ t: now + 1000, m: `Payment of ${money(T.total)} collected in person` });
    S().orders.push({ no, date: now, cid: D.cid, items: D.items.map(i => ({ ...i })), ...T, channel: 'Haat app', ship: D.ship, payment: D.later ? 'pending' : 'paid', fulfill: D.ship === 'pickup' && !D.later ? 'fulfilled' : 'unfulfilled', tracking: '', note: '', tags: [], events: ev });
    H.takeStock(D.items); u.no = null; save(D.later ? 'Order created' : 'Payment collected'); go('order/' + no, true); },
  /* product edit */
  stp: id => { const [k, d] = id.split('|'); buzz('tap'); setStock(k, readStock(k) + +d); draw(); },
  pkind: k => { readForm(); u.pd.p.kind = k; draw(); },
  pstatus: () => openSheet(sheetHead('Product status') + `<div class="pb2"><div class="acts">${[['active', 'Active', 'Sell in your store'], ['draft', 'Draft', 'Hidden from your store'], ['archived', 'Archived', 'Hidden and taken out of lists']].map(([k, l, s]) => `<button data-a="setps" data-id="${k}"><span style="flex:1">${l}<small style="display:block;color:var(--mute);font-size:12px">${s}</small></span>${u.pd.p.status === k ? ic('check', 18) : ''}</button>`).join('')}</div></div>`),
  setps: k => { readForm(); u.pd.p.status = k; closeSheet(); draw(); },
  ptype: () => formSheet('Type', fld('v', 'Product type', u.pd.p.type, 'autofocus'), fd => { u.pd.p.type = fd.v.trim(); draw(); }, 'Done'),
  pvendor: () => formSheet('Vendor', fld('v', 'Vendor', u.pd.p.vendor, 'autofocus'), fd => { u.pd.p.vendor = fd.v.trim(); draw(); }, 'Done'),
  ptags: () => formSheet('Tags', fld('v', 'Tags, separated by commas', (u.pd.p.tags || []).join(', '), 'autofocus'), fd => { u.pd.p.tags = [...new Set(fd.v.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))]; draw(); }, 'Done'),
  prmimg: () => { readForm(); u.pd.p.img = ''; draw(); },
  pdesc: () => { readForm(); openSheet(sheetHead('Description', '<button class="pb dk" data-a="pdescok">Done</button>') + `<div class="pb2"><textarea id="descEd" class="desced" placeholder="Describe the product: what it is made of, sizes, how to care for it" aria-label="Description" autofocus>${esc(u.pd.p.desc || '')}</textarea><p class="hint" style="padding:6px 0 0"><span id="descN">${(u.pd.p.desc || '').length}</span> characters</p></div>`, true); },
  pdescok: () => { const t = $('#descEd'); if (t) u.pd.p.desc = t.value.trim(); closeSheet(); draw(); },
  pcols: () => openSheet(sheetHead('Collections', '<button class="pb dk" data-a="close">Done</button>') + `<div class="pb2">${S().collections.map(c => `<label class="ck" style="grid-template-columns:auto minmax(0,1fr)"><input type="checkbox" data-col="${c.id}" ${u.pd.cols.includes(c.id) ? 'checked' : ''}><span><b>${esc(c.title)}</b><small>${plural(c.pids.length, 'product')}</small></span></label>`).join('')}</div>`),
  /* share a product the way the reference app does: its name, price and web address, through the phone's own share sheet */
  pshare: () => { const p = u.pd && H.prod(u.pd.key); if (!p) return;
    const go2 = () => { const q = H.prod(p.id), link = H.prodLink(q), t = `${q.title} — ${money(q.price)}`; buzz('tap');
      if (window.Android && window.Android.share) return window.Android.share(t + '\n' + link);
      if (navigator.share) return navigator.share({ title: q.title, text: t, url: link }).catch(() => {});
      copy(link, 'Link copied'); };
    if (p.status === 'active') return go2();
    confirmSheet(`${p.title} is ${p.status === 'archived' ? 'archived' : 'a draft'}`, 'Customers can’t open its page until it’s active. Make it active now and share it?', 'Make active and share', () => { p.status = 'active'; if (u.pd && u.pd.p.id === p.id) { u.pd.p.status = 'active'; u.pd.orig = pSnap(); } save('Product is active'); draw(); go2(); }); },
  /* how the product shows in a search engine: a preview that follows the typing, and what each part is for */
  pseo: () => { readForm(); const p = u.pd.p, sd = H.seoOf(p);
    openSheet(sheetHead('Search engine listing', '<button class="pb dk" data-a="pseook">Done</button>') + `<div class="pb2"><p class="hint" style="padding:0 0 10px">How ${esc(p.title || 'this product')} can look in search results and when someone shares its link.</p><div class="serp" id="serp" aria-hidden="true">${serpHtml(sd)}</div>
      <label class="fld"><span>Page title</span><input id="seot" data-in="seo" maxlength="70" value="${esc(sd.own.title)}" placeholder="${esc(p.title || 'Product title')}" enterkeyhint="next"></label><p class="cnt" id="seotn" aria-live="polite">${cntTxt(sd.title, 70)}</p>
      <label class="fld"><span>Description</span><textarea id="seod" data-in="seo" maxlength="160" rows="3" placeholder="${esc(String(p.desc || '').slice(0, 160) || 'A line or two about the product')}">${esc(sd.own.desc)}</textarea></label><p class="cnt" id="seodn" aria-live="polite">${cntTxt(sd.desc, 160)}</p>
      <label class="fld"><span>Web address</span><input id="seoh" data-in="seo" maxlength="60" value="${esc(sd.own.handle)}" placeholder="${esc(H.handleOf(p.title))}" autocapitalize="off" autocomplete="off" spellcheck="false" enterkeyhint="done"></label><p class="cnt">${esc(H.storeHost())}/products/<b id="seohv">${esc(sd.handle)}</b></p></div>`, true); },
  pseook: () => { const g = id => ($('#' + id) || {}).value || '', own = H.seoOf({ title: u.pd.p.title, seo: { title: g('seot'), desc: g('seod'), handle: g('seoh') } }).own;
    u.pd.p.seo = own.title || own.desc || own.handle ? own : undefined; closeSheet(); draw(); },
  psave: () => { const d = u.pd, p = d.p; readForm(); if (!p.title.trim()) return toast('Give the product a title', true);
    if (!(p.price > 0)) return toast('Enter a price above zero', true);
    if (p.compare > 0 && p.compare <= p.price) return toast('Compare-at price should be higher than the price, or left empty', true);
    let tgt = H.prod(p.id); if (!tgt) { p.id = 'p' + Date.now().toString(36); p.sku = p.sku || 'KC-' + (100 + S().products.length + 1); S().products.push(p); tgt = p; } else Object.assign(tgt, p);
    tgt.stock = H.stockOf(tgt); S().collections.forEach(c => { const has = c.pids.includes(tgt.id), want = d.cols.includes(c.id); if (want && !has) c.pids.push(tgt.id); if (!want && has) c.pids = c.pids.filter(x => x !== tgt.id); });
    S().flags.product = true; u.pd = null; save('Changes saved'); go('product/' + tgt.id, true); }
};
function custPick() { const q = (u.cq || '').toLowerCase(), act = u.cpAct === 'qssetc' ? 'qssetc' : 'setc';
  return (act === 'qssetc' && !q ? `<button class="row" data-a="qssetc" data-id="-">${ic('user', 20)}<span class="x">Walk-in customer<small>No customer record for this sale</small></span>${qsO().cid ? '' : ic('check', 18)}</button>` : '')
    + S().customers.filter(c => !q || (c.name + c.email + c.city + (c.phone || '')).toLowerCase().includes(q)).map(c => `<button class="row" data-a="${act}" data-id="${c.id}">${ic('user', 20)}<span class="x">${esc(c.name)}<small>${esc(c.email)} • ${esc(c.city)}</small></span></button>`).join('') || '<div class="empty">No customers match</div>'; }
function readStock(k) { const p = u.pd.p; return k === 'ps' ? +p.stock || 0 : +p.variants[+k.slice(2)].stock || 0; }
function setStock(k, v) { const p = u.pd.p; v = Math.max(0, Math.round(+v || 0)); if (k === 'ps') p.stock = v; else p.variants[+k.slice(2)].stock = v; }
function readForm() { const p = u.pd && u.pd.p, f = $('#pf'); if (!p || !f) return; f.querySelectorAll('[data-pf]').forEach(el => { const k = el.dataset.pf; p[k] = ['price', 'compare', 'cost'].includes(k) ? Math.max(0, +el.value || 0) : k === 'title' ? el.value.replace(/\s*[\r\n]+\s*/g, ' ') : el.value; }); }
async function copy(t, m) { try { if (window.Android && window.Android.copy) { window.Android.copy(String(t)); toast(m || 'Copied'); return; } await navigator.clipboard.writeText(t); toast(m || 'Copied'); } catch (e) { toast('Copying was blocked here'); } }

/* ---------- router ---------- */
const cur = () => { const [r, id] = (location.hash.replace(/^#\/?/, '') || 'home').split('/'); return { r, id }; };
const keyOf = h => { const [r, id] = String(h).replace(/^#?\/?/, '').split('/'); return r + '/' + (id || ''); };
/* Is h the screen just before this one? Then going there is going back, so the phone's Back button never returns to the screen just left */
const isPrev = h => trail.length > 1 && trail[trail.length - 2] === keyOf(h);
function go(h, replace) { const url = '#/' + h;
  if (isPrev(h) && keyOf(h) !== lastR) { history.back(); return; }
  if (location.hash === url) { draw(); return; } // already here (say, after adding a discount on the discounts screen): just show the change
  if (replace) { history.replaceState(null, '', url); go.rep = true; draw(); } else location.hash = url; }
/* Cancel or Close: back to wherever this screen was opened from, or to h when it was the first screen */
function leave(h) { if (trail.length > 1) history.back(); else go(h, true); }
const TABOF = { discount: 'menu', home: 'home', orders: 'orders', order: 'orders', fulfil: 'orders', neworder: 'orders', draft: 'orders', refund: 'orders', live: 'menu', sale: 'menu', segments: 'menu', drafts: 'orders', checkouts: 'orders', products: 'products', product: 'products', inventory: 'products', menu: 'menu', customers: 'menu', customer: 'menu', analytics: 'menu', discounts: 'menu' };
const VIEWS = { discount: vDiscount, sale: vSale, draft: vDraft, refund: vRefund, live: vLive, home: vHome, orders: vOrders, drafts: vDrafts, checkouts: vCheckouts, order: vOrder, fulfil: vFulfil, neworder: vNewOrder, products: vProducts, product: vProduct, inventory: vInventory, customers: vCustomers, segments: vSegments, customer: vCustomer, menu: vMenu, analytics: vAnalytics, discounts: vDiscounts };
/* Moving between screens: a plain cover in the old screen's colours fades away over the new one, about 120 ms between tabs
   (the header stays put) and 150 ms into or out of a detail screen. It is only colour: nothing in it can be tapped, read or found. */
function coverOld(full) { try {
  if (calm() || !phone.animate) return;
  const pr = phone.getBoundingClientRect(), hd = scr.querySelector(':scope > .hd'), sh = scr.querySelector(':scope > .sh'), white = scr.classList.contains('wh');
  if (!white && !(hd && sh)) return;
  const c = document.createElement('div'); c.className = 'xf'; c.setAttribute('aria-hidden', 'true');
  if (white) c.style.background = getComputedStyle(scr).backgroundColor;
  else { const hb = hd.getBoundingClientRect().bottom - pr.top, st = sh.getBoundingClientRect().top - pr.top, b = document.createElement('i');
    if (full) c.style.background = getComputedStyle(hd).backgroundColor;
    b.style.cssText = `top:${Math.round(Math.max(hb, st))}px;background:${getComputedStyle(sh).backgroundColor};border-radius:${st >= hb - 1 ? '26px 26px 0 0' : '0'}`; c.appendChild(b); }
  phone.insertBefore(c, nav);
  const ms = full ? 150 : 120, a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  const done = () => c.remove(); a.onfinish = done; setTimeout(done, ms + 150);
} catch (e) { phone.querySelectorAll('.xf').forEach(x => x.remove()); } }
/* Into and out of the menu: a lifeless copy of the screen being left fades away over the new one (150 ms), so the dark menu
   seems to fade in over the app, and back out again. Leaving the menu, the copy also covers the tab bar as it comes back. */
function fadeCopy(over) { try {
  if (calm() || !phone.animate) return;
  const c = document.createElement('div'); c.className = 'xf xc' + (over ? ' up' : ''); c.setAttribute('aria-hidden', 'true'); c.inert = true;
  const bg = getComputedStyle(scr).backgroundColor; c.style.background = /^(transparent|rgba\(0, 0, 0, 0\))$/.test(bg) ? getComputedStyle(phone).backgroundColor : bg;
  for (const k of Array.from(scr.children)) c.appendChild(lifeless(k));
  phone.insertBefore(c, nav); c.scrollTop = scr.scrollTop;
  const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
  const done = () => c.remove(); a.onfinish = done; setTimeout(done, 300);
} catch (e) { phone.querySelectorAll('.xc').forEach(x => x.remove()); } }
/* Detail screens: once the big title scrolls under the top bar, a small copy of it fades into the bar */
const mini = { at: 0, tb: null };
/* a product's name box grows to show the whole name, as in the reference app; a WebView without field-sizing gets its height set by hand */
const FS = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));
function fitTa(t) { if (FS || !t) return; t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
const belowBar = (el, tb) => Math.max(1, el.getBoundingClientRect().bottom - scr.getBoundingClientRect().top + scr.scrollTop - tb.offsetHeight);
function miniTitle() {
  const tb = scr.querySelector(':scope > .tb'), h = scr.querySelector(':scope > .dh h1'), ti = !h && scr.querySelector(':scope > #pf .ttin'), c = tb && tb.querySelector('.c');
  mini.tb = tb; mini.at = 0; if (!tb) return;
  if (h && c && !c.textContent.trim()) { const t = h.cloneNode(true); t.querySelectorAll('.bd').forEach(b => b.remove());
    c.innerHTML = `<span class="mt" aria-hidden="true">${esc(t.textContent.trim())}</span>`; mini.at = Math.max(1, h.offsetTop + h.offsetHeight - tb.offsetHeight); }
  else if (ti && c && !c.textContent.trim()) { c.innerHTML = `<span class="mt" aria-hidden="true">${esc(ti.value.trim() || 'Product')}</span>`; mini.at = belowBar(ti, tb); }
  onScr();
}
function onScr() { const tb = mini.tb; if (!tb || !tb.isConnected) return; const y = scr.scrollTop; tb.classList.toggle('sc', y > 2); if (mini.at) tb.classList.toggle('mini', y > mini.at); }
scr.addEventListener('scroll', onScr, { passive: true });
/* the title's drop menu fades out with its backdrop (about 100 ms), then the screen redraws without it */
function closeDrop() { if (closeDrop.t) return; const d = scr.querySelector('.drop'), sc = scr.querySelector('.scrim.dd');
  const fin = () => { closeDrop.t = 0; if (u.drop) { u.drop = false; draw(); } };
  if (!d || calm()) return fin();
  d.classList.add('out'); if (sc) sc.classList.add('out'); closeDrop.t = setTimeout(fin, 100); }
let lastR = '';
const marks = {}, trail = []; // where each screen was scrolled to, and the screens passed through (to tell going back from going on)
/* Moving between screens, as the reference app does it: the new screen's title or top bar shows at once, and below it the
   screen shows first as a soft ghost of itself (its cards, tags and lines in place, its words and pictures as blurred
   blobs) that breathes as a shine passes over it, then melts into the real screen. The real screen is there from the start
   underneath, so taps, keys and screen readers reach it at once, and a touch hurries the rest along. Reduced motion: none of it. */
function ghostAt(root, top, bg, ms, round, o) { try {
  if (calm() || !phone.animate) return;
  phone.querySelectorAll('.ghst.p').forEach(x => x.remove());
  const pr = phone.getBoundingClientRect(), h = phone.clientHeight - top; if (h < 80) return;
  /* this frame: a plain cover in the screen's colour, so the tap is answered with very little work; a frame later the ghost is
     traced into it and fades in. Splitting the work keeps each frame short on a slow phone. */
  const g = document.createElement('div'); g.className = 'ghst p'; g.setAttribute('aria-hidden', 'true'); g.inert = true; g.style.background = bg;
  g.style.cssText += `left:0;right:0;top:${Math.round(top)}px;height:${Math.round(h)}px;` + (round ? 'border-radius:26px 26px 0 0' : '');
  phone.insertBefore(g, nav); if (!(o && o.sk)) setTimeout(() => g.isConnected && g.remove(), ms + 600); else H.hold(g, scr, ms - 220, 220); // a skeleton stays while the page is still loading
  requestAnimationFrame(() => requestAnimationFrame(() => { try { if (!g.isConnected) return; const q = phone.getBoundingClientRect();
    const t = H.ghost(root, { left: q.left, top: q.top + top, width: q.width, height: h }, bg, o); g.append(...t.childNodes);
    if (o && o.sk) { g.classList.add('sk'); g.querySelectorAll(':scope > div').forEach(d => d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out', fill: 'backwards' })); }
    else H.ghostPlay(g, ms); } catch (e) { g.remove(); } }));
} catch (e) { phone.querySelectorAll('.ghst.p').forEach(x => x.remove()); } }
/* Switching tabs (Home, Orders, Products) or a list's tab, sort or filter: the title and tabs stay, the space below shows a small
   spinning ring in the screen's own colour for a moment, then the new list fades in, whole. A touch hurries it. */
function spinAt(top, bg, hold, round) { try {
  if (calm() || !phone.animate) return;
  phone.querySelectorAll('.ghst.p').forEach(x => x.remove());
  const h = phone.clientHeight - top; if (h < 80) return;
  const g = document.createElement('div'); g.className = 'ghst p spn'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.style.cssText = `background:${bg};left:0;right:0;top:${Math.round(top)}px;height:${Math.round(h)}px;` + (round ? 'border-radius:26px 26px 0 0' : '');
  const vis = Math.min(h, phone.clientHeight - top - (nav.hidden ? 0 : 90)); // the ring sits in the middle of what can be seen
  g.innerHTML = H.spin(Math.max(40, Math.min(vis / 2, 360)) + 1);
  phone.insertBefore(g, nav);
  g.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 40, fill: 'backwards' });
  H.hold(g, scr, hold, 210); // stays longer while the new screen is still loading
} catch (e) { phone.querySelectorAll('.ghst.p').forEach(x => x.remove()); } }
/* a detail page (an order, a product, a customer) opens as its skeleton: its cards and headings in place and in their real words,
   everything else as grey bars and tiles, under a passing shine; then the page fades in */
const SKEEP = 'h1:not(.sro),h2,h3,.ttin,.row .x > b,.fld > span,.kv > span:first-child,.cdh .lnk';
/* a new screen: what stays in place (the top bar with Back, a tab's title, Home's dark summary) shows at once; the rest is ghosted */
function ghostScreen(ms, detail) { const pr = phone.getBoundingClientRect(), sh = scr.querySelector(':scope > .sh'), hd = scr.querySelector(':scope > .hd'), tb = scr.querySelector(':scope > .tb, :scope > .mtop');
  if (sh) { const st = sh.getBoundingClientRect().top - pr.top, hb = hd ? hd.getBoundingClientRect().bottom - pr.top : 0, rd = hd && st >= hb - 1 && getComputedStyle(sh).borderTopLeftRadius !== '0px';
    if (detail) ghostAt(scr, Math.max(st, 0), skelBg(sh), ms, rd, { sk: true, keep: SKEEP }); else spinAt(Math.max(st, 0), skelBg(sh), ms, rd); }
  else { const t = tb ? tb.getBoundingClientRect().bottom - pr.top : 0; if (detail) ghostAt(scr, t, skelBg(scr), ms, false, { sk: true, keep: SKEEP }); else spinAt(t, skelBg(scr), ms); } }
function skelBg(el) { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(b)) return b; } return getComputedStyle(phone).backgroundColor; }
/* a touch while a screen is still coming in hurries it along */
/* tapping a search box's clear button keeps the box focused, so the keyboard stays up */
phone.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('.sx')) e.preventDefault(); });
phone.addEventListener('pointerdown', () => phone.querySelectorAll('.ghst.p').forEach(x => x._go ? x._go() : x.getAnimations().forEach(a => { if (a.playbackRate < 4) a.updatePlaybackRate(4); })), true);
/* a list's tab changed: from the top of the list (or the bottom of the tabs, once scrolled) down, the new rows show as their ghost.
   Where it goes is measured before the list changes. */
function listSpot(l) { if (calm() || !phone.animate) return null; const pr = phone.getBoundingClientRect(), ch = scr.querySelector('.chips');
  return [Math.max(l.getBoundingClientRect().top, ch ? ch.getBoundingClientRect().bottom : 0, pr.top) - pr.top, skelBg(l)]; }
function ghostList(l, at) { const g = at === undefined ? listSpot(l) : at; if (!g) return fadeIn(l); spinAt(g[0], g[1], 200); }
function draw() {
  H.freshen();
  if (closeDrop.t) { clearTimeout(closeDrop.t); closeDrop.t = 0; u.drop = false; }
  const lastR0 = lastR.split('/')[0], { r, id } = cur(), v = VIEWS[r] || vHome, key = r + '/' + (id || ''), pushed = ['order', 'fulfil', 'neworder', 'product', 'customer', 'discount', 'draft', 'refund', 'sale'].includes(r);
  if (r !== 'refund' && u.rf) u.rf = null;
  if (r !== 'product' && u.pd) u.pd = null;
  if (r !== 'sale' && u.qs && u.qs.step === 'done') u.qs = null;
  if (r === 'product' && u.pd && u.pd.key === id) readForm();
  const moved = key !== lastR, back = moved && trail[trail.length - 2] === key, rep = go.rep; go.rep = false;
  if (!lastR) trail.push(key); else if (moved) { marks[lastR] = scr.scrollTop; if (back) trail.pop(); else if (rep) trail[trail.length - 1] = key; else { trail.push(key); if (trail.length > 40) trail.shift(); } }
  const keep = !moved ? scr.scrollTop : back ? marks[key] || 0 : 0; if (moved) u.drop = false; // going back returns to the same place in the list
  const menu = r === 'menu' || scr.classList.contains('mn'), sk = moved && lastR && !back && !menu && r !== 'sale', fromTab = !scr.querySelector(':scope > .tb');
  if (moved && lastR) { if (menu) fadeCopy(r !== 'menu'); else if (r === 'sale') coverOld(true); }
  CH.length = 0; scr.innerHTML = v(id); scr.className = pushed ? (['order', 'draft', 'product', 'customer', 'discount'].includes(r) ? 'wh cards' : 'wh') : r === 'menu' ? 'mn' : ''; $('.sbar').classList.toggle('dk', pushed);
  fitTa($('textarea.ttin', scr)); scr.scrollTop = keep; lastR = key; miniTitle();
  if (moved && lastR && back && !menu && r !== 'sale') fadeIn(scr, 170); // going back: the screen is already known, it just fades up
  if (sk) pushed ? ghostScreen(850, true) : ghostScreen(fromTab && TABOF[r] !== TABOF[lastR0] ? 300 : 260);
  /* out of the menu: the menu fades away over the new screen, which shows as its skeleton (Analytics, Live View) or a spinner (a list) */
  else if (moved && lastR0 === 'menu' && r !== 'menu' && r !== 'sale' && !back) ['analytics', 'live'].includes(r) ? ghostScreen(850, true) : ghostScreen(300);
  if (r === 'home') metInView(false); // the chosen number stays in view
  chipInView(false);
  const t = TABOF[r] || 'home', hideNav = ['fulfil', 'neworder', 'product', 'refund', 'menu', 'sale'].includes(r), unf = S().orders.some(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded' && !o.cancelled);
  nav.hidden = hideNav;
  nav.innerHTML = `<button class="nc" data-a="search" aria-label="Search">${ic('search', 22)}</button><div class="np" role="navigation" aria-label="Main">${[['home', 'home', 'Home'], ['orders', 'inbox', 'Orders'], ['products', 'tag', 'Products'], ['menu', 'menu', 'Menu']].map(([k, i, l]) => `<a href="#/${k}" class="${t === k ? 'on' : ''}" aria-label="${l}" ${t === k ? 'aria-current="page"' : ''}>${ic(i, 22)}${k === 'orders' && unf ? '<i class="n"></i>' : ''}</a>`).join('')}</div><button class="nc dk" data-a="create" aria-label="Create">${H.ic('plus', 22)}</button>`;
  document.title = (r === 'home' ? '' : (({ order: 'Order', draft: 'Draft', refund: 'Refund', live: 'Live View', sale: 'Quick sale', fulfil: 'Fulfil', neworder: 'New order', product: 'Product', customer: 'Customer', discount: 'Discount' })[r] || r[0].toUpperCase() + r.slice(1)) + ' · ') + 'Haat app';
}

/* the chosen tab in a row of tabs stays in view; a tap slides the row along, a fresh screen just starts there */
/* a list's tabs switch in place: the header, search and scroll stay, only the rows change, with the same short fade */
function tabIn(act, id, sel, html) { const l = $(sel, scr); if (!l) return draw(); buzz('select');
  scr.querySelectorAll(`.chips [data-a=${act}]`).forEach(b => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const at = listSpot(l); l.innerHTML = html(); ghostList(l, at); chipInView(true); }
/* Show more: the rows already there stay as they are (same elements, same place); only the new rows are added, and they ease in.
   When the pressed button goes away, the first new row takes the focus, so a screen reader carries on from there */
function moreIn(sel, row, html) { const l = $(sel, scr); if (!l) return; const n = l.querySelectorAll(row).length, t = document.createElement('div'); t.innerHTML = html();
  const a = [...l.children], b = [...t.children]; let i = 0; while (i < a.length && i < b.length && a[i].outerHTML === b[i].outerHTML) i++;
  const lost = a.slice(i).some(x => x.contains(document.activeElement)); a.slice(i).forEach(x => x.remove()); l.append(...b.slice(i));
  const fresh = [...l.querySelectorAll(row)].slice(n); fresh.forEach(r => fadeIn(r, 150));
  if (lost && fresh[0] && fresh[0].matches('a[href],button')) fresh[0].focus({ preventScroll: true }); }
function chipInView(slide) { const on = $('.chips .on', scr), row = on && on.parentElement; if (!row) return;
  const a = row.getBoundingClientRect(), b = on.getBoundingClientRect(), d = b.right > a.right - 12 ? b.right - a.right + 24 : b.left < a.left + 12 ? b.left - a.left - 24 : 0;
  if (d) row.scrollTo({ left: row.scrollLeft + d, behavior: slide && !calm() ? 'smooth' : 'auto' }); }
/* ---------- events ---------- */
phone.addEventListener('click', e => {
  const na = e.target.closest('#nav a'); if (na) buzz('select'); if (na && na.getAttribute('href') === location.hash) { e.preventDefault(); scr.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  // a link to the screen just before this one goes back to it, so history matches what the person did and Back never bounces
  const ln = e.target.closest('a[href^="#/"]'), lt = ln && ln.dataset.a;
  if (ln && (!lt || lt === 'close' || lt === 'tab') && isPrev(ln.getAttribute('href')) && keyOf(ln.getAttribute('href')) !== lastR) { e.preventDefault();
    if (lt === 'close') { if (ln.closest('#sres')) remember(u.sq); closeSheet(); } else if (lt === 'tab') u.ordTab = ln.dataset.id;
    history.back(); return; }
  const t = e.target.closest('[data-a]'); if (!t || t.tagName === 'INPUT') return;
  if (t.tagName === 'A' && t.dataset.a === 'close') { if (t.closest('#sres')) remember(u.sq); closeSheet(); return; }
  if (t.tagName === 'A' && t.dataset.a === 'tab') { u.ordTab = t.dataset.id; return; }
  if (t.tagName === 'A' && t.dataset.a === 'chkmail') { const c = S().checkouts.find(x => x.id === t.dataset.id); c.emailed = Date.now(); save('Recovery email ready to send'); draw(); return; }
  e.preventDefault(); const f = A[t.dataset.a]; if (f) f(t.dataset.id);
});
phone.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.f === 'comment') { const m = f.m.value.trim(); if (!m) return; const o = S().orders.find(x => x.no === +f.dataset.id); o.events.push({ t: Date.now(), m, c: 1 }); if (save('Comment posted')) posted(f, o.events); }
  if (f.dataset.f === 'ccomment') { const m = f.m.value.trim(); if (!m) return; const c = H.cust(f.dataset.id); c.events = [...(c.events || []), { t: Date.now(), m, c: 1 }]; if (save('Comment posted')) posted(f, custEvents(c, S().orders.filter(o => o.cid === c.id))); }
  if (f.dataset.f === 'fulfil') { const o = S().orders.find(x => x.no === +f.dataset.id), awb = f.awb.value.trim(), car = f.carrier.value; o.fulfill = 'fulfilled'; o.tracking = awb; o.carrier = car; o.trackUrl = trackUrl(car, awb);
    o.events.push({ t: Date.now(), m: awb ? `Shipped with ${car}, tracking ${awb}` : 'Marked as fulfilled' }); if (f.notify.checked) o.events.push({ t: Date.now() + 1, m: 'Shipping confirmation email sent to the customer' }); save('Order fulfilled'); go('order/' + o.no, true); }
  if (f.dataset.f === 'sheet') { const fd = Object.fromEntries(new FormData(f)), fn = u.ffn; const err = fn && fn(fd); if (typeof err === 'string') { toast(err, true); return; } if (sheet.classList.contains('on') && fn === u.ffn) closeSheet(); }
});
phone.addEventListener('input', e => {
  const t = e.target, k = t.dataset.in;
  if (k === 'ordQ') { u.ordQ = t.value; u.ordLim = 50; $('#olist').innerHTML = ordList(); }
  else if (k === 'prodQ') { u.prodQ = t.value; u.prodLim = 50; $('#plist').innerHTML = prodList(); }
  else if (k === 'custQ') { u.custQ = t.value; u.custLim = 50; $('#clist').innerHTML = custList(); }
  else if (k === 'discQ') { u.discQ = t.value; $('#dlist').innerHTML = discList(); }
  else if (k === 'dform') dLive();
  else if (k === 'seo') seoLive();
  else if (k === 'invQ') { u.invQ = t.value; u.invLim = 50; $('#ilist').innerHTML = invList(); }
  else if (k === 'sq') { u.sq = t.value; sSoon(); }
  else if (k === 'pq') { u.pq = t.value; $('#pkl').innerHTML = pickList(); }
  else if (k === 'cq') { u.cq = t.value; $('#cpl').innerHTML = custPick(); }
  else if (k === 'qsQ') { const Q = qsO(); Q.q = t.value; Q.lim = 60; $('#qslist').innerHTML = qsList(); }
  else if (k === 'qsten') { const Q = qsO(), ten = +t.value || 0, c = $('#qschg'); Q.tendered = t.value; if (c) c.textContent = money(Math.max(0, ten - qsTotals().total)); }
  else if (t.id === 'descEd') { const n = $('#descN'); if (n) n.textContent = t.value.length; }
  else if (k === 'awb') { const tu = $('#turl'); if (tu) tu.value = trackUrl($('[name=carrier]').value, t.value.trim()); }
  if (t.dataset.rfr !== undefined && u.rf) u.rf.reason = t.value;
  if (t.dataset.pf !== undefined && u.pd) { readForm(); pTop(); if (t.dataset.pf === 'title') { const m = $('.tb .mt', scr), h = $('#ptl', scr), v = t.value.trim() || 'Product'; fitTa(t); if (m) m.textContent = v; if (h) h.textContent = v; if (m && mini.tb) { mini.at = belowBar(t, mini.tb); onScr(); } } }
  if (t.dataset.pc !== undefined && u.pd) { u.pd.p.color = t.value; readForm(); draw(); }
});
phone.addEventListener('change', e => {
  const t = e.target;
  if (t.type === 'checkbox' && t.closest('.tog')) buzz(t.checked ? 'on' : 'off');
  if (t.dataset.restore !== undefined && t.files && t.files[0]) { const f = t.files[0]; t.value = '';
    if (f.size > 40 * 1024 * 1024) { toast('That file is too big to be a Haat backup', true); return; }
    f.text().then(txt => { const r = H.readBackup(txt); if (r.err) return toast(r.err, true);
      confirmSheet('Restore this backup?', `Everything in the app is replaced with the backup${r.saved ? ' from ' + longDate(r.saved) : ''}: ${plural(r.counts[0], 'product')}, ${plural(r.counts[1], 'order')} and ${plural(r.counts[2], 'customer')}.`, 'Restore', () => {
        const before = H.backupText(), err = H.restoreData(r.data); if (err) return toast(err, true);
        save.n = (save.n || 0) + 1; u.pd = null; u.rf = null;
        try { go('home', true); draw(); toast('Backup restored'); } catch (e) { H.restoreData(H.readBackup(before).data); draw(); toast('That backup could not be opened, so nothing changed', true); }
      }, 1); }, () => toast('Could not read that file', true)); return; }
  if (t.dataset.pimg !== undefined && t.files && t.files[0]) { const f = t.files[0]; toast('Adding photo…'); H.shrinkImage(f).then(d => { if (!u.pd) return; readForm(); u.pd.p.img = d; draw(); toast('Photo added — save to keep it'); }, e => toast(e.message, true)); t.value = ''; return; }
  if (t.dataset.stp) { setStock(t.dataset.stp, t.value); readForm(); draw(); }
  if (t.dataset.qsq) { const l = qsO().items[+t.dataset.qsq]; if (l) { const p = l.pid && H.prod(l.pid), v = p && l.variant ? p.variants.find(x => x.name === l.variant) : null, st = p ? qsLeft(p, v) : 9999, n = Math.max(1, Math.round(+t.value || 1)); if (n > st) toast(`Only ${st} in stock`, true); l.qty = Math.min(n, Math.max(1, st)); } draw(); }
  if (t.dataset.noq) { const it = newOrder().items[+t.dataset.noq]; it.qty = Math.max(1, Math.round(+t.value || 1)); draw(); }
  if (t.dataset.chg === 'later') { newOrder().later = t.checked; draw(); }
  if (t.dataset.chg === 'rfrestock') u.rf.restock = t.checked;
  if (t.dataset.chg === 'vib') { try { localStorage.setItem(VIBK, t.checked ? '1' : '0'); } catch (e) {} buzz.off = !t.checked; if (t.checked) { buzz.t = 0; buzz('on'); } toast(t.checked ? 'Vibration is on' : 'Vibration is off'); }
  /* the discount form: turning on an end date or a limit shows its field; an end date starts a week after the start */
  if (t.dataset.chg === 'dend') { const w = $('#dendw'), e = $('#sf [name=ends]'); if (w) w.hidden = !t.checked; if (t.checked && e && !e.value) { const sv = fromYmd(($('#sf [name=starts]') || {}).value); e.value = ymd(Math.max(isNaN(sv) ? 0 : sv, H.sod(Date.now())) + 7 * H.DAY); } dLive(); }
  if (t.dataset.chg === 'dlim') { const w = $('#dlimw'), i = $('#sf [name=limit]'); if (w) w.hidden = !t.checked; if (t.checked && i) { if (!i.value) i.value = 100; i.focus(); i.select(); } dLive(); }
  if (t.dataset.chg === 'rfship') { u.rf.ship = t.checked; draw(); }
  if (t.dataset.pk) { t.checked ? u.pick.add(t.dataset.pk) : u.pick.delete(t.dataset.pk); const s = sheet.querySelector('.pf span'); if (s) s.textContent = plural(u.pick.size, 'product') + ' selected'; }
  if (t.dataset.col) { const c = u.pd.cols; t.checked ? c.push(t.dataset.col) : c.splice(c.indexOf(t.dataset.col), 1); readForm(); draw(); }
  if (t.dataset.csub) { const c = H.cust(t.dataset.csub); c.unsub = !t.checked; save(t.checked ? 'Subscribed to email' : 'Unsubscribed from email'); draw(); }
  if (t.dataset.dact) { const d = S().discounts.find(x => x.code === t.dataset.dact); if (!d) return; d.active = t.checked; save(d.active ? 'Discount activated' : 'Discount paused'); if (cur().r === 'discount') patchK(vDiscount(cur().id)); else draw(); }
  if (t.dataset.inv) { const [pid, k] = t.dataset.inv.split('|'), p = H.prod(pid), v = Math.max(0, Math.round(+t.value || 0)), vr = p && +k >= 0 ? p.variants[+k] : null; if (!p || (+k >= 0 && !vr)) return;
    if (vr) vr.stock = v; else p.stock = v; p.stock = H.stockOf(p); t.value = v; const m = t.closest('.pr') && t.closest('.pr').querySelector('.m.ln'); if (m) m.outerHTML = invFacts(p, vr, v); save('Changes saved'); }
  if (t.dataset.pf) readForm();
  if (t.dataset.dm) { const D = dash(), k = t.dataset.dm;
    if (k === 'prev') D.prev = t.checked;
    else { const m = new Set(D.m); if (t.checked) m.add(k); else if (m.size > 1) m.delete(k); else { t.checked = true; return toast('Keep at least one number on Home', true); } D.m = Object.keys(DMETS).filter(x => m.has(x)); }
    lsSet(DASH, D); if (cur().r === 'home') draw(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('textarea.ttin')) { e.preventDefault(); e.target.blur(); return; }
 if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && (e.target.classList.contains('addp') || e.target.hasAttribute('data-kbclick'))) { e.preventDefault(); const i = e.target.querySelector('input'); if (i) i.click(); return; } if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in === 'sq') { e.preventDefault(); if (sSoon.f) sPaint(); const a = $('#sres a.row'); if (a) a.click(); return; }
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in === 'qsQ') { e.preventDefault(); qsEnter(e.target); return; } if (e.key === 'Tab' && sheet.classList.contains('on')) { H.trapTab(e, sheet.querySelector('.pan')); return; } if (e.key === 'Escape') { if (sheet.classList.contains('on')) closeSheet(); else if (u.drop) closeDrop(); } });
window.addEventListener('hashchange', () => { closeSheet(); draw(); });
/* ---------- appearance: follow the phone, or the choice in Menu > Appearance ---------- */
const THEME = 'haat-app-theme', THEMES = [['system', 'Same as phone'], ['light', 'Light'], ['dark', 'Dark']];
const themePref = () => { try { const t = localStorage.getItem(THEME); return THEMES.some(x => x[0] === t) ? t : 'system'; } catch (e) { return 'system'; } };
const sysDark = () => { try { if (window.Android && window.Android.isNight) return window.Android.isNight() === true; } catch (e) {} return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); };
function applyTheme() { const p = themePref(); document.documentElement.dataset.theme = p === 'dark' || (p === 'system' && sysDark()) ? 'dark' : 'light'; }
applyTheme(); if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
/* the Android shell reports back after the save-file dialog */
window.onSaved = ok => { if (ok) { H.markBackup(); toast('Backup saved'); if (cur().r === 'menu' || cur().r === 'home') draw(); } else toast('Backup not saved'); };
/* Android back button: close what is open first; the app shell then goes back a screen */
window.onBack = () => { if (sheet.classList.contains('on')) { closeSheet(); return true; } if (u.drop) { closeDrop(); return true; } if (cur().r === 'sale' && u.qs && u.qs.step === 'cart') { qsStep('sell'); return true; } return false; };
window.addEventListener('storage', e => { if (e.key === H.KEY) { H.reload(); save.n = (save.n || 0) + 1; if (!sheet.classList.contains('on') && !['product', 'neworder'].includes(cur().r)) draw(); } });
const clock = () => { const n = new Date(); $('.sbar .t').textContent = n.getHours() % 12 + (n.getHours() % 12 ? 0 : 12) + ':' + String(n.getMinutes()).padStart(2, '0'); };
clock(); setInterval(clock, 30000);
setInterval(() => { if (cur().r === 'live' && document.visibilityState === 'visible') liveTick(); }, 5000);
/* reading a chart. A finger: a sideways drag reads the day under it on every move, and the reading stays when the finger lifts; a tap reads the day tapped;
   an up-or-down swipe is left to scroll the page (the browser then cancels the pointer and the reading goes).
   A mouse reads where it points. Arrow keys move a day, Page Up and Page Down a week, Home and End go to the ends, Escape hides it. A tap anywhere else hides it */
let chg = null;
const chPlot = e => e.target.closest && e.target.closest('.chart .plot');
scr.addEventListener('pointerdown', e => { const pl = chPlot(e); if (!pl) return; chg = { pl, id: e.pointerId, x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' };
  if (chg.on) { try { pl.setPointerCapture(e.pointerId); } catch (x) { /* the pointer is already gone */ } chAt(pl, chX(pl, e.clientX)); } });
scr.addEventListener('pointermove', e => { const g = chg;
  if (g && g.id === e.pointerId) { if (!g.on) { const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y); if (dx < 4 || dx <= dy) return; g.on = true; } chAt(g.pl, chX(g.pl, e.clientX)); return; }
  if (e.pointerType === 'mouse' && !e.buttons) { const pl = chPlot(e); if (pl) chAt(pl, chX(pl, e.clientX)); } });
scr.addEventListener('pointerup', e => { const g = chg; if (!g || g.id !== e.pointerId) return; chg = null; if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 10) chAt(g.pl, chX(g.pl, e.clientX)); });
scr.addEventListener('pointercancel', e => { if (chg && chg.id === e.pointerId) { chHide(chg.pl); chg = null; } });
scr.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse' || chg) return; const pl = chPlot(e); if (pl && !pl.contains(e.relatedTarget) && document.activeElement !== pl) chHide(pl); });
document.addEventListener('pointerdown', e => { scr.querySelectorAll('.scrub.on').forEach(s => { if (!s.parentElement.contains(e.target)) chHide(s.parentElement); }); }, true);
scr.addEventListener('focusin', e => { const pl = e.target, c = pl.matches('.chart .plot') && CH[+pl.dataset.ch]; if (c && pl.matches(':focus-visible')) chAt(pl, c.i); });
scr.addEventListener('focusout', e => { if (e.target.matches('.chart .plot')) chHide(e.target); });
scr.addEventListener('keydown', e => { const pl = e.target, c = pl.matches('.chart .plot') && CH[+pl.dataset.ch]; if (!c) return;
  const on = !!$('.scrub.on', pl), d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7 }[e.key];
  if (e.key === 'Escape') { if (on) { chHide(pl); e.stopPropagation(); } return; }
  const i = d ? (on ? c.i + d : c.i) : e.key === 'Home' ? 0 : e.key === 'End' ? c.vals.length - 1 : null; if (i === null) return; e.preventDefault(); chAt(pl, i); });
/* drag a sheet by its handle or header: down to close it (a quick flick is enough), up to open a long sheet to full height */
let sw = null;
sheet.addEventListener('pointerdown', e => { if (!e.target.closest('.grab, .pan > .ph') || e.target.closest('button, input, a, label, select')) return; const pan = sheet.querySelector('.pan'); if (!pan) return;
  const b = pan.querySelector('.pb2'), top = sheet.clientHeight - 44;
  sw = { y: e.clientY, pan, d: 0, h: pan.offsetHeight, top, pts: [[e.timeStamp, e.clientY]], scrim: sheet.querySelector('.scrim'), grow: !pan.matches('.full, .big') && !!b && b.scrollHeight > b.clientHeight + 4 && pan.offsetHeight < top - 8 };
  pan.setPointerCapture(e.pointerId); pan.style.transition = 'none'; });
sheet.addEventListener('pointermove', e => { const s = sw; if (!s) return; const d = e.clientY - s.y; s.d = d; s.pts.push([e.timeStamp, e.clientY]); if (s.pts.length > 8) s.pts.shift();
  if (d >= 0) { s.pan.style.height = ''; s.pan.style.maxHeight = ''; s.pan.style.transform = `translateY(${d}px)`; if (s.scrim) s.scrim.style.opacity = Math.max(0, 1 - d / s.h).toFixed(3); }
  else if (s.grow) { s.pan.style.transform = ''; s.pan.style.maxHeight = 'none'; s.pan.style.height = Math.min(s.top, s.h - d) + 'px'; }
  else s.pan.style.transform = `translateY(${(-Math.sqrt(-d) * 1.6).toFixed(1)}px)`; }); // a long press up on a short sheet gives a little, then stops
const swEnd = e => { const s = sw; if (!s) return; sw = null; const { pan, d } = s;
  const t = e.timeStamp, r = s.pts.filter(q => q[0] >= t - 100), v = r.length > 1 && r[r.length - 1][0] > r[0][0] ? (r[r.length - 1][1] - r[0][1]) / (r[r.length - 1][0] - r[0][0]) : 0; // speed over the last 0.1 s, in px per ms
  if (d > 12 && (v > 0.45 || d > Math.min(150, s.h * 0.33))) { closeSheet(Math.max(0, v)); return; }
  if (d < -8 && s.grow && (v < -0.35 || d < -48)) { growSheet(pan, s.top); return; }
  if (s.scrim) { s.scrim.style.transition = 'opacity .2s'; s.scrim.style.opacity = ''; }
  if (d < 0 && s.grow) { const h = pan.offsetHeight; pan.style.height = ''; pan.style.maxHeight = ''; if (pan.animate && !calm() && h !== s.h) try { pan.animate([{ height: h + 'px' }, { height: s.h + 'px' }], { duration: 200, easing: 'cubic-bezier(.2,.9,.3,1)' }); } catch (x) { /* settles without the glide */ } return; }
  pan.style.transition = 'transform .22s cubic-bezier(.2,.9,.3,1)'; pan.style.transform = ''; };
sheet.addEventListener('pointerup', swEnd); sheet.addEventListener('pointercancel', swEnd);
try { if (!localStorage.getItem(H.KEY)) H.save(); } catch (e) {}
if (!location.hash) history.replaceState(null, '', '#/home');
draw();
}
