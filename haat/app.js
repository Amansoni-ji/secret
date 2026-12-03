{
/* Haat — an original commerce platform demo. All data lives in this browser (localStorage). */
const app = document.getElementById('app'), ov = document.getElementById('ov'), toastEl = document.getElementById('toast');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5, KEY = 'haat-demo-v1';
let seedN = 20261203;
const rnd = () => { let t = seedN += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const sod = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

/* ---------- icons ---------- */
const I = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', orders: 'M4 4h16v16H4zM4 13h4l2 3h4l2-3h4',
  tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  pct: 'M6.5 4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM17.5 15a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM19 5L5 19',
  bars: 'M4 20V10M10 20V4M16 20v-7M22 20H2', brush: 'M3 21c3 0 5-1 5-4a3 3 0 0 0-3-3c-2 0-2 3-2 7zM8 14L19 3l2 2-11 11',
  store: 'M3 9l2-5h14l2 5M3 9h18v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.4-1.4.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L6.8 7.3l-2-.3-1 3 2 1v2l-2 1 1 3 2-.3 1.4 1.4-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.4-1.4 2 .3 1-3-2-1z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', bag: 'M5 8h14l-1 13H6L5 8zM9 8V6a3 3 0 0 1 6 0v2',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.6M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6',
  check: 'M5 12l5 5L20 7', ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', back: 'M15 6l-6 6 6 6',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  desk: 'M3 4h18v12H3zM8 20h8M12 16v4', phone: 'M7 2h10v20H7zM11 18h2', copy: 'M8 8h12v12H8zM4 16V4h12'
};
const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const logo = () => `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="13" width="22" height="15" rx="3" fill="currentColor"/><rect x="12" y="19" width="8" height="9" rx="1.5" fill="#1e1631" opacity=".55"/><path d="M3 12l3-8h20l3 8a3.25 3.25 0 0 1-6.5 0 3.25 3.25 0 0 1-6.5 0 3.25 3.25 0 0 1-6.5 0A3.25 3.25 0 0 1 3 12z" fill="#ff6b2c"/></svg><span>haat</span>`;

/* ---------- product art (original illustrations) ---------- */
function artInner(kind, c) {
  const sh = '<ellipse cx="50" cy="89" rx="27" ry="4" fill="#000" opacity=".13"/>';
  const hl = (x, y, h) => `<rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="#fff" opacity=".35"/>`;
  const A = {
    jar: `${sh}<rect x="32" y="17" width="36" height="11" rx="3" fill="${c}"/><rect x="32" y="17" width="36" height="11" rx="3" fill="#000" opacity=".32"/><rect x="26" y="27" width="48" height="60" rx="10" fill="${c}"/>${hl(31, 33, 48)}<rect x="26" y="47" width="48" height="21" fill="#fff" opacity=".86"/><rect x="36" y="54" width="28" height="3.4" rx="1.7" fill="${c}"/><rect x="40" y="60" width="20" height="2.4" rx="1.2" fill="${c}" opacity=".6"/>`,
    tee: `${sh}<path d="M38 15h24l12 7 13 12-9 10-6-4v45H28V40l-6 4-9-10 13-12z" fill="${c}"/><path d="M62 15l12 7 13 12-9 10-6-4v45h-8z" fill="#000" opacity=".13"/><path d="M40 15q10 10 20 0" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2.5"/>${hl(33, 46, 30)}`,
    mug: `${sh}<path d="M66 42h6a10 10 0 0 1 0 20h-6" fill="none" stroke="${c}" stroke-width="7"/><path d="M66 42h6a10 10 0 0 1 0 20h-6" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="7"/><rect x="22" y="29" width="46" height="56" rx="7" fill="${c}"/><ellipse cx="45" cy="30" rx="23" ry="4" fill="#000" opacity=".28"/>${hl(28, 37, 40)}<rect x="22" y="58" width="46" height="5" fill="#fff" opacity=".4"/>`,
    bag: `${sh}<path d="M37 36V27a13 13 0 0 1 26 0v9" fill="none" stroke="${c}" stroke-width="4.5"/><path d="M37 36V27a13 13 0 0 1 26 0v9" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="4.5"/><path d="M21 35h58l-5 52H26z" fill="${c}"/><path d="M21 47h58M22 59h56M23 71h54" stroke="#000" stroke-opacity=".08" stroke-width="2"/><rect x="38" y="54" width="24" height="16" rx="2" fill="#fff" opacity=".8"/>`,
    bottle: `${sh}<rect x="42" y="11" width="16" height="9" rx="2" fill="#2a2230"/><rect x="41" y="19" width="18" height="12" fill="${c}"/><rect x="41" y="19" width="18" height="12" fill="#000" opacity=".15"/><path d="M41 31q-14 6-14 19v34a4 4 0 0 0 4 4h38a4 4 0 0 0 4-4V50q0-13-14-19z" fill="${c}"/>${hl(32, 50, 30)}<rect x="27" y="54" width="46" height="22" fill="#fff" opacity=".82"/><rect x="37" y="62" width="26" height="3.4" rx="1.7" fill="${c}"/>`,
    candle: `${sh}<path d="M50 14q8 10 0 18q-8-8 0-18z" fill="#ffb020"/><path d="M50 22q3 4 0 8q-3-4 0-8z" fill="#fff" opacity=".7"/><line x1="50" y1="31" x2="50" y2="37" stroke="#2a2230" stroke-width="1.6"/><rect x="26" y="36" width="48" height="51" rx="7" fill="${c}"/><ellipse cx="50" cy="38" rx="23" ry="4" fill="#fff" opacity=".5"/>${hl(31, 44, 36)}<rect x="34" y="56" width="32" height="15" rx="2" fill="#fff" opacity=".78"/>`
  };
  return A[kind] || A.jar;
}
const art = (p, cls = '') => p.img
  ? `<div class="${cls} art" style="--c:${esc(p.color)}"><img src="${esc(p.img)}" alt=""></div>`
  : `<div class="${cls} art" style="--c:${esc(p.color)}"><svg viewBox="0 0 100 100" aria-hidden="true">${artInner(p.kind, esc(p.color))}</svg></div>`;

/* ---------- state ---------- */
let S;
const ui = { ordTab: 'all', ordQ: '', prodTab: 'all', prodQ: '', custQ: '', sel: new Set(), range: 30, metric: 'sales', step: null, draft: null, device: 'desk', teSel: 'hero', teTab: 'sections', tdirty: false, pimg: null, form: null, code: '', palI: 0, dform: false, sort: 'new', variant: {}, qty: 1, last: '' };
const KINDS = ['jar', 'tee', 'mug', 'bag', 'bottle', 'candle'];
const PRESETS = { Marigold: ['#e2700b', '#fff8ee', '#2a1a0c'], Indigo: ['#2f4ac4', '#f5f6fb', '#141833'], Rose: ['#d23c6a', '#fff4f6', '#2b1019'], Charcoal: ['#1d1d1d', '#f3efe7', '#141414'] };
const FONTS = ['Sora', 'Fraunces', 'DM Sans', 'Space Grotesk', 'Inter'];
const SECNAME = { announce: 'Announcement bar', hero: 'Hero', featured: 'Featured products', banner: 'Image banner', newsletter: 'Newsletter' };

function seed() {
  const now = Date.now();
  const s = {
    v: 1, store: { name: 'Kesar & Co.', onboarded: false, goals: [] },
    settings: { cur: '₹', email: 'owner@kesar.example', shipping: 79, express: 149, freeOver: 999, tax: 5, payments: false, cod: true, domain: '' },
    flags: { product: false, theme: false, payments: false, shipping: false, domain: false, order: false, guideHidden: false },
    discounts: [
      { code: 'WELCOME10', type: 'percent', value: 10, min: 0, active: true },
      { code: 'FREESHIP', type: 'ship', value: 0, min: 499, active: true },
      { code: 'DIWALI200', type: 'fixed', value: 200, min: 1500, active: false }],
    theme: { primary: '#e2700b', bg: '#fff8ee', ink: '#2a1a0c', font: 'Sora', radius: 'soft',
      announcement: 'Free shipping on orders over ₹999', heroTitle: 'Small-batch goods from Indian makers',
      heroSub: 'Spices, textiles and home goods made in small runs, packed by hand and shipped across India.', heroCta: 'Shop all',
      featTitle: 'Bestsellers', featCount: 4, bannerTitle: 'Made in small batches, never in a factory',
      bannerText: 'Every jar, tee and candle comes from a maker we know by name.', bannerCta: 'Meet the makers',
      newsTitle: 'Get first pick of new batches', newsText: 'One email a month. Unsubscribe anytime.',
      sections: ['announce', 'hero', 'featured', 'banner', 'newsletter'].map(id => ({ id, on: true })) },
    products: [], customers: [], orders: [], cart: [], subs: 0
  };
  const P = [
    ['p1', 'Kesari Chai Masala', 'jar', '#c8551b', 349, 399, 'Spices', 'A warming blend of cardamom, clove, ginger and a little saffron, ground in small batches every week.'],
    ['p2', 'Indigo Block-Print Tee', 'tee', '#2f4f8f', 899, 0, 'Apparel', 'Soft cotton tee hand block-printed with natural indigo in Bagru, Rajasthan.'],
    ['p3', 'Terracotta Pour-Over Mug', 'mug', '#b5643c', 549, 0, 'Home', 'Wheel-thrown terracotta mug with a food-safe glaze inside. Holds 300 ml.'],
    ['p4', 'Jute Market Tote', 'bag', '#b89463', 699, 799, 'Accessories', 'A sturdy jute tote with cotton handles, sized for a full market run.'],
    ['p5', 'Cold-Pressed Coconut Oil', 'bottle', '#5f8f7a', 429, 0, 'Pantry', 'Wood-pressed from sun-dried copra in Kerala. Unrefined, 500 ml.'],
    ['p6', 'Sandalwood Soy Candle', 'candle', '#c98b5a', 799, 0, 'Home', 'Soy wax with sandalwood and vetiver, poured into a reusable glass. About 40 hours of burn.'],
    ['p7', 'Aam ka Achaar', 'jar', '#d99a12', 299, 0, 'Pantry', 'Grandmother-style raw mango pickle in cold-pressed mustard oil.'],
    ['p8', 'Handloom Cotton Kurta', 'tee', '#8f2f4f', 1499, 1799, 'Apparel', 'Handloom cotton kurta with a mandarin collar. New batch arriving soon.']];
  s.products = P.map(([id, title, kind, color, price, compare, type, desc], i) => ({
    id, title, kind, color, price, compare, cost: Math.round(price * .42), stock: 30 + Math.floor(rnd() * 120), sku: 'KC-' + (101 + i),
    status: id === 'p8' ? 'draft' : 'active', type, vendor: 'Kesar & Co.', tags: [type.toLowerCase()], desc, img: '', option: '', variants: [], created: now - (95 - i) * DAY }));
  const tee = s.products[1]; tee.option = 'Size'; tee.variants = ['S', 'M', 'L', 'XL'].map((n, i) => ({ name: n, price: 899, stock: [14, 32, 27, 9][i] })); tee.stock = 82;
  const N = [['Aarav Sharma', 'Jaipur'], ['Priya Nair', 'Kochi'], ['Rohan Mehta', 'Pune'], ['Ananya Iyer', 'Bengaluru'], ['Kabir Singh', 'Chandigarh'], ['Meera Joshi', 'Indore'],
    ['Arjun Reddy', 'Hyderabad'], ['Ishita Banerjee', 'Kolkata'], ['Vikram Patel', 'Ahmedabad'], ['Sana Qureshi', 'Lucknow'], ['Neha Gupta', 'Delhi'], ['Dev Malhotra', 'Guwahati']];
  s.customers = N.map(([name, city], i) => ({ id: 'c' + (i + 1), name, city, email: name.toLowerCase().replace(' ', '.') + '@mail.example', phone: '98' + String(10000000 + Math.floor(rnd() * 89999999)), address: (12 + i * 7) + ', ' + pick(['MG Road', 'Station Road', 'Lake View', 'Civil Lines', 'Park Street']), created: now - (90 - i * 3) * DAY }));
  S = s;
  const act = s.products.filter(p => p.status === 'active'), raw = [];
  for (let i = 0; i < 86; i++) {
    const ago = Math.max(.03, 90 * (1 - Math.sqrt(rnd())));
    const items = []; const n = 1 + Math.floor(rnd() ** 2 * 3);
    for (let k = 0; k < n; k++) {
      const p = pick(act); if (items.some(x => x.pid === p.id)) continue;
      const v = p.variants.length ? pick(p.variants).name : '';
      items.push({ pid: p.id, title: p.title, kind: p.kind, color: p.color, variant: v, price: p.price, qty: rnd() < .2 ? 2 : 1 });
    }
    const r = rnd(), r2 = rnd(); const code = r < .17 ? 'WELCOME10' : r < .22 ? 'FREESHIP' : '';
    const c = pick(s.customers);
    raw.push({ date: now - ago * DAY, ago, cid: c.id, items, ...totals(items, code), channel: r2 < .68 ? 'Online Store' : r2 < .9 ? 'Instagram' : 'Draft order' });
  }
  raw.sort((a, b) => a.date - b.date);
  let refunds = 0;
  s.orders = raw.map((o, i) => {
    const no = 1001 + i, pay = o.ago < 10 && rnd() < .12 ? 'pending' : (o.ago > 12 && o.ago < 50 && refunds < 2 && rnd() < .08 ? (refunds++, 'refunded') : 'paid');
    const ful = o.ago > 2.5 ? 'fulfilled' : 'unfulfilled';
    const ev = [{ t: o.date, m: 'Order placed on ' + o.channel }];
    if (pay !== 'pending') ev.push({ t: o.date + 6e4, m: `Payment of ${money(o.total)} received by ${pick(['UPI', 'card', 'net banking'])}` });
    const awb = 'DL' + Math.floor(1e8 + rnd() * 9e8);
    if (ful === 'fulfilled') ev.push({ t: o.date + 1.3 * DAY, m: 'Shipped with Delhivery, tracking ' + awb });
    if (pay === 'refunded') ev.push({ t: o.date + 5 * DAY, m: 'Refunded ' + money(o.total) + ' after return' });
    delete o.ago;
    return { ...o, no, payment: pay, fulfill: ful, ship: 'standard', tracking: ful === 'fulfilled' ? awb : '', note: '', events: ev };
  });
  return s;
}
function load() {
  try { const r = localStorage.getItem(KEY); if (r) { const d = JSON.parse(r); if (d && d.v === 1) return d; } } catch (e) { }
  return seed();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save — browser storage is full or blocked'); } }

/* ---------- helpers ---------- */
function money(n) { const v = Math.round(n * 100) / 100, f = v % 1 ? 2 : 0; return ((S && S.settings.cur) || '₹') + v.toLocaleString('en-IN', { minimumFractionDigits: f, maximumFractionDigits: f }); }
const tm = t => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
function fdate(t) {
  const n = Date.now(), d0 = sod(n);
  if (t >= d0) return 'Today at ' + tm(t);
  if (t >= d0 - DAY) return 'Yesterday at ' + tm(t);
  const d = new Date(t);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }) + ', ' + tm(t);
}
const sdate = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const prod = id => S.products.find(p => p.id === id);
const cust = id => S.customers.find(c => c.id === id);
const initials = n => (n || 'S').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const itemsCount = o => o.items.reduce((a, i) => a + i.qty, 0);
function totals(items, code, ship = 'standard') {
  const st = S.settings, sub = items.reduce((a, it) => a + it.price * it.qty, 0);
  const d = code ? S.discounts.find(x => x.code === String(code).toUpperCase() && x.active) : null;
  let disc = 0, free = false; const ok = d && sub >= (d.min || 0);
  if (ok) { if (d.type === 'percent') disc = Math.round(sub * d.value / 100); else if (d.type === 'fixed') disc = Math.min(sub, d.value); else free = true; }
  let shipping = ship === 'express' ? st.express : (sub - disc >= st.freeOver ? 0 : st.shipping);
  if (free && ship !== 'express') shipping = 0;
  const tax = Math.round((sub - disc) * st.tax) / 100;
  return { sub, disc, code: ok ? d.code : '', shipping, tax, total: Math.round((sub - disc + shipping + tax) * 100) / 100 };
}
const sess = t => { const d = Math.floor(t / DAY); const x = Math.sin(d * 12.9898) * 43758.5453; return Math.round(34 + (x - Math.floor(x)) * 28); };
function stats(days, off = 0) {
  const end = sod(Date.now()) + DAY - off * DAY, start = end - days * DAY;
  const os = S.orders.filter(o => o.date >= start && o.date < end), live = os.filter(o => o.payment !== 'refunded');
  const byDay = Array.from({ length: days }, (_, i) => {
    const ds = start + i * DAY, d = os.filter(o => o.date >= ds && o.date < ds + DAY);
    const sales = d.filter(o => o.payment !== 'refunded').reduce((a, o) => a + o.total, 0);
    return { ds, orders: d.length, sales, sessions: sess(ds) + d.length * 22 };
  });
  const sum = (a, f) => a.reduce((x, o) => x + f(o), 0);
  const gross = sum(os, o => o.sub), disc = sum(os, o => o.disc), ret = sum(os.filter(o => o.payment === 'refunded'), o => o.sub - o.disc);
  const ship = sum(live, o => o.shipping), tax = sum(live, o => o.tax), total = sum(live, o => o.total);
  const sessions = sum(byDay, d => d.sessions);
  const counts = {}; S.orders.forEach(o => counts[o.cid] = (counts[o.cid] || 0) + 1);
  const cs = [...new Set(os.map(o => o.cid))];
  return { os, byDay, gross, disc, ret, net: gross - disc - ret, ship, tax, total, orders: os.length, sessions,
    conv: sessions ? os.length / sessions * 100 : 0, aov: live.length ? total / live.length : 0,
    returning: cs.length ? cs.filter(c => counts[c] > 1).length / cs.length * 100 : 0,
    items: sum(os, itemsCount), fulfilled: os.filter(o => o.fulfill === 'fulfilled').length };
}
const chg = (a, b) => { if (!b) return a ? '<span class="d up">New</span>' : '<span class="d mute">—</span>'; const p = (a - b) / b * 100; return `<span class="d ${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '↑' : '↓'} ${Math.abs(p).toFixed(0)}%</span>`; };
function spark(vals) {
  const max = Math.max(1, ...vals), n = vals.length;
  const pts = vals.map((v, i) => `${(i / Math.max(1, n - 1) * 100).toFixed(1)},${(28 - v / max * 24).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
}
function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on'), 2600); }
function modal(html, cls = '') {
  ov.innerHTML = `<div class="scrim" data-act="close"></div><div class="mdl ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  ov.hidden = false; const f = ov.querySelector('.mdl input:not([type=hidden]),.mdl select,.mdl textarea'); if (f) f.focus();
}
function closeOv() { ov.innerHTML = ''; ov.hidden = true; }
function confirmBox(title, text, ok, fn) {
  ui.confirm = fn;
  modal(`<h2>${esc(title)}</h2><p class="mute" style="margin:0">${esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Cancel</button><button class="btn acc" data-act="confirm-ok">${esc(ok)}</button></div>`);
}
const payPill = o => o.payment === 'paid' ? '<span class="pill">Paid</span>' : o.payment === 'pending' ? '<span class="pill warn">Payment pending</span>' : '<span class="pill">Refunded</span>';
const fulPill = o => o.fulfill === 'fulfilled' ? '<span class="pill ok">Fulfilled</span>' : '<span class="pill warn">Unfulfilled</span>';
const stockOf = p => p.variants.length ? p.variants.reduce((a, v) => a + (+v.stock || 0), 0) : +p.stock || 0;

/* ---------- charts ---------- */
let obs = [];
function chart(el, cur, prev, labels, fy) {
  const draw = () => {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    const sm = W < 520, pad = { l: sm ? 44 : 60, r: 12, t: 14, b: 26 }, n = cur.length;
    const max = Math.max(1, ...cur, ...(prev || [])) * 1.12;
    const x = i => pad.l + (W - pad.l - pad.r) * (n < 2 ? .5 : i / (n - 1)), y = v => pad.t + (H - pad.t - pad.b) * (1 - v / max);
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = max * k / 4; g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/>`; if (!sm || k % 2 === 0) g += `<text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mute)">${esc(fy(v, true))}</text>`; }
    const step = Math.max(1, Math.round(n / (sm ? 3 : 6)));
    for (let i = 0; i < n; i += step) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--mute)">${esc(labels[i])}</text>`;
    const line = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const area = line(cur) + `L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`;
    el.querySelector('svg').innerHTML = `<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".22"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#ga)"/>${prev ? `<path d="${line(prev)}" fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"/>` : ''}<path d="${line(cur)}" fill="none" stroke="var(--acc)" stroke-width="2.2"/><line class="hl" x1="0" x2="0" y1="${pad.t}" y2="${H - pad.b}" stroke="var(--ink)" stroke-opacity=".25" visibility="hidden"/>`;
    el.onpointermove = e => {
      const r = el.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - pad.l) / ((W - pad.l - pad.r) / Math.max(1, n - 1)))));
      const tip = el.querySelector('.tip'), hl = el.querySelector('.hl');
      tip.textContent = `${labels[i]} · ${fy(cur[i])}${prev ? '  (prev ' + fy(prev[i]) + ')' : ''}`;
      tip.style.left = Math.min(W - 90, Math.max(90, x(i))) + 'px'; tip.style.top = y(cur[i]) + 'px'; tip.style.opacity = 1;
      hl.setAttribute('x1', x(i)); hl.setAttribute('x2', x(i)); hl.setAttribute('visibility', 'visible');
    };
    el.onpointerleave = () => { el.querySelector('.tip').style.opacity = 0; el.querySelector('.hl')?.setAttribute('visibility', 'hidden'); };
  };
  const ro = new ResizeObserver(draw); ro.observe(el); obs.push(ro);
}
const figHTML = (id, h = 300) => `<div class="fig" id="${id}" style="min-height:${h}px"><svg role="img" aria-label="Chart"></svg><div class="tip"></div></div>`;
const METRICS = {
  sales: ['Total sales', s => s.total, d => d.sales, v => money(Math.round(v))], sessions: ['Sessions', s => s.sessions, d => d.sessions, v => Math.round(v).toLocaleString('en-IN')],
  orders: ['Orders', s => s.orders, d => d.orders, v => Math.round(v * 10) / 10 + ''], conv: ['Conversion rate', s => s.conv, d => d.sessions ? d.orders / d.sessions * 100 : 0, v => v.toFixed(1) + '%']
};

/* ---------- landing ---------- */
function vLanding() {
  const F = [['tag', 'Products and inventory', 'Variants, pricing, cost and margin, stock that counts down with every sale.', 'admin-products'],
    ['orders', 'Orders and fulfilment', 'Filter, bulk-fulfil, add tracking, refund and keep a timeline for every order.', 'admin-orders'],
    ['brush', 'Storefront editor', 'Reorder sections, change colours and fonts, preview desktop and phone, then publish.', 'admin-theme'],
    ['bag', 'Checkout with discounts', 'Shipping rates, GST, discount codes, cash on delivery and test card payments.', 'shop'],
    ['bars', 'Analytics', 'Sales over time against the previous period, breakdowns, channels and top products.', 'admin-analytics'],
    ['user', 'Customers', 'Every buyer with their orders, lifetime spend and where they shop from.', 'admin-customers']];
  const plans = [['Starter', '₹499', 'For a first shop', ['Online store and checkout', 'Up to 100 products', 'Discount codes'], false],
    ['Grow', '₹1,499', 'For a shop that ships daily', ['Everything in Starter', 'Unlimited products', 'Analytics and reports', 'Staff accounts (3)'], true],
    ['Scale', '₹4,999', 'For several channels', ['Everything in Grow', 'Wholesale catalogues', 'Priority support', 'Staff accounts (15)'], false]];
  return [`<div class="lp">
  <header class="lphd band"><a class="logo" href="#home" style="color:#fff">${logo()}</a><nav><button data-act="jump" data-id="features">Features</button><button data-act="jump" data-id="pricing">Pricing</button><a href="#shop" style="padding:6px 0;color:#cfc6e3;text-decoration:none;font-weight:500">Demo store</a></nav><div class="sp"></div><a class="btn ghost" href="#admin">Log in</a><a class="btn acc" href="#signup">Start free</a></header>
  <section class="band" style="padding-top:0"><div class="lhero">
    <div><h1>Open your shop tonight. Sell everywhere tomorrow.</h1>
    <p>Haat gives makers and small brands a storefront, checkout, orders, inventory and analytics in one place.</p>
    <div class="row"><a class="btn acc" href="#signup" style="min-height:48px;padding:12px 22px">Start your free trial</a><a class="btn ghost" href="#shop" style="color:#fff;border-color:#4a3e66;min-height:48px">See the demo store</a></div>
    <div class="note">14 days free, no card needed. This is a working demo: everything you do stays in your browser.</div></div>
    <div class="herowrap"><div class="mock" id="mock"><div class="bar"><i></i><i></i><i></i><span>kesar.haat.store</span></div><div class="scaler" id="scaler">${sf(S.theme, { preview: true })}</div></div>
    <div class="ping"><div class="dot">${ic('bag', 20)}</div><div><b>New order #${S.orders.length ? S.orders[S.orders.length - 1].no + 1 : 1001}</b>${money(1248)} · Online Store</div></div></div>
  </div></section></div>
  <section class="band feat" id="features"><div class="in"><h2>Everything a small shop needs, already wired together</h2>
  <div class="fgrid">${F.map(([i, t, d, h]) => `<div class="fcard"><div class="fi">${ic(i, 22)}</div><h3>${t}</h3><p>${d}</p><a href="#${h}">Open it →</a></div>`).join('')}</div></div></section>
  <section class="band steps"><div class="in"><h2>From idea to first order in three steps</h2><div class="sgrid">
  <div><b>Add products</b>Photos or illustrations, prices, sizes and stock.</div><div><b>Make the store yours</b>Pick a palette and font, write your story, reorder sections.</div><div><b>Get paid and ship</b>Take the order, mark it fulfilled with tracking, watch the numbers move.</div></div></div></section>
  <section class="band price" id="pricing"><div class="in"><h2>Simple monthly plans</h2><div class="pgrid">${plans.map(([n, a, d, f, hot]) => `<div class="plan ${hot ? 'hot' : ''}"><b style="font:600 18px var(--hd)">${n}</b><span class="mute" style="${hot ? 'color:#cfc6e3' : ''}">${d}</span><div class="amt">${a}<small> /month</small></div><ul>${f.map(x => `<li>${x}</li>`).join('')}</ul><a class="btn ${hot ? 'acc' : ''}" href="#signup" style="margin-top:auto">Start free trial</a></div>`).join('')}</div>
  <p class="mute sm" style="margin-top:14px">Plans and prices are part of this demo product.</p></div></section>
  <footer class="band lpft"><a class="logo" href="#home">${logo()}</a><span>A demo commerce platform. No real payments are taken.</span><div class="sp"></div><a href="#admin">Admin</a><a href="#shop">Store</a></footer>`,
  () => { const m = $('#mock'), s = $('#scaler'); const ro = new ResizeObserver(() => { s.style.transform = `scale(${m.clientWidth / 1200})`; }); ro.observe(m); obs.push(ro); }];
}

/* ---------- auth ---------- */
function vSignup() {
  return [`<div class="auth"><a class="logo" href="#home">${logo()}</a><h1>Start your free trial</h1><p class="sub">14 days free. Set up takes about five minutes.</p>
  <form class="acard" data-form="signup" novalidate><div><label for="em">Email address</label><input id="em" name="email" type="email" autocomplete="email" required value="${esc(S.settings.email)}"></div>
  <div><label for="pw">Create a password</label><input id="pw" name="pw" type="password" autocomplete="new-password" required><div class="meter" style="margin-top:8px"><i id="meter"></i></div><p class="sm mute" id="mtxt" style="margin:6px 0 0">Use 8 or more characters with a number or symbol.</p></div>
  <p class="err" id="serr"></p><button class="btn dk" style="min-height:46px">Create account</button>
  <p class="sm mute" style="margin:0">Demo only: no account is created on a server and your password is not stored.</p></form>
  <p style="margin-top:18px">Already set up? <a href="#admin" style="color:#fff;font-weight:600">Go to admin</a></p></div>`];
}
function vOnboard() {
  const G = ['Sell online', 'Sell in person', 'Sell digital products', 'Move an existing store', 'Sell wholesale'];
  ui.goals = ui.goals || new Set(['Sell online']);
  return [`<div class="auth"><a class="logo" href="#home">${logo()}</a><h1>Let's set up your store</h1><p class="sub">Tell us a little so we can tailor your setup guide.</p>
  <form class="acard" data-form="onboard"><div><label>What do you want to do?</label><div class="chips">${G.map(g => `<button type="button" class="chip ${ui.goals.has(g) ? 'on' : ''}" data-act="goal" data-id="${g}">${ui.goals.has(g) ? ic('check', 14) : ic('plus', 14)}${g}</button>`).join('')}</div></div>
  <div><label for="sn">What should we call your store?</label><input id="sn" name="name" placeholder="My store" value="${S.store.onboarded ? esc(S.store.name) : ''}" maxlength="40"></div>
  <button class="btn dk" style="min-height:46px">Continue</button><button type="button" class="linkbtn" data-act="skip-onb">I'll do this later</button></form></div>`];
}

/* ---------- admin shell ---------- */
function shell(cur, inner) {
  const unf = S.orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded').length;
  const nav = [['admin', 'home', 'Home'], ['admin-orders', 'orders', 'Orders', unf], ['admin-products', 'tag', 'Products'], ['admin-customers', 'user', 'Customers'], ['admin-discounts', 'pct', 'Discounts'], ['admin-analytics', 'bars', 'Analytics']];
  return `<div class="adm"><aside class="side"><a class="logo" href="#home">${logo()}</a>
  <button class="storebtn" data-act="pal"><span class="av">${esc(initials(S.store.name))}</span>${esc(S.store.name)}</button>
  <nav>${nav.map(([h, i, t, n]) => `<a href="#${h}" class="${cur === h ? 'on' : ''}">${ic(i)}${t}${n ? `<span class="n">${n}</span>` : ''}</a>`).join('')}
  <div class="nh">Sales channels</div><a href="#admin-theme">${ic('brush')}Online store</a><a href="#shop">${ic('store')}View store</a>
  <a href="#admin-settings" class="${cur === 'admin-settings' ? 'on' : ''}" style="margin-top:8px">${ic('gear')}Settings</a></nav><div class="sp"></div></aside>
  <div class="mn"><header class="top"><button class="srch" data-act="pal">${ic('search')}<span>Search</span><kbd>Ctrl K</kbd></button><div class="sp"></div>
  <div id="savebar" class="savebar" hidden><span>Unsaved changes</span><button class="btn sm ghost" data-act="discard">Discard</button><button class="btn sm acc" data-act="savebar">Save</button></div>
  <span class="demo">Demo store · sample data</span><button class="av" data-act="pal" aria-label="Account">${esc(initials(S.store.name))}</button></header>
  <main class="pg">${inner}</main></div></div>`;
}

/* ---------- dashboard ---------- */
function vDash() {
  const r = ui.range, cur = stats(r), prev = stats(r, r), m = METRICS[ui.metric];
  const h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const unf = S.orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded').length, pend = S.orders.filter(o => o.payment === 'pending').length;
  const F = S.flags;
  const steps = [['product', 'Add or edit a product', 'Write a description, set a price and stock. Saved products show in your store right away.', 'product-new', 'Add product'],
    ['theme', 'Customise your online store', 'Choose colours and a font, write your hero text and reorder sections.', 'admin-theme', 'Customise theme'],
    ['payments', 'Set up payments', 'Turn on test card payments and cash on delivery for checkout.', 'admin-settings', 'Set up payments'],
    ['shipping', 'Review shipping rates', 'Check standard and express rates and your free-shipping threshold.', 'admin-settings', 'Review rates'],
    ['domain', 'Connect a domain', 'Give your store an address customers remember.', 'admin-settings', 'Add domain'],
    ['order', 'Place a test order', 'Buy something from your own store to see the whole flow end to end.', 'shop', 'Open store']];
  const done = steps.filter(s => F[s[0]]).length;
  const open = ui.step ?? (steps.find(s => !F[s[0]]) || [])[0];
  const recent = [...S.orders].sort((a, b) => b.date - a.date).slice(0, 5);
  const top = topProducts(cur.os).slice(0, 4), tmax = Math.max(1, ...top.map(t => t.sales));
  return [shell('admin', `<div class="ph"><h1 class="greet">${greet}, ${esc(S.store.name)}</h1><div class="sp"></div>
  <select data-ch="range" aria-label="Date range" style="width:auto">${[7, 30, 90].map(d => `<option value="${d}" ${d === r ? 'selected' : ''}>Last ${d} days</option>`).join('')}</select></div>
  <div class="actchips">${unf ? `<a class="btn sm" href="#admin-orders" data-act="otab" data-id="unfulfilled">${ic('truck', 16)}Fulfil ${unf} order${unf > 1 ? 's' : ''}</a>` : ''}${pend ? `<a class="btn sm" href="#admin-orders" data-act="otab" data-id="unpaid">Capture ${pend} payment${pend > 1 ? 's' : ''}</a>` : ''}<a class="btn sm" href="#product-new">${ic('plus', 16)}Add product</a></div>
  <div class="card np"><div class="kpis">${Object.entries(METRICS).map(([k, [l, f, d, fm]]) => `<button class="kpi ${k === ui.metric ? 'on' : ''}" data-act="metric" data-id="${k}"><span class="l">${l}</span><span class="v">${fm(f(cur))}</span>${chg(f(cur), f(prev))}${spark(cur.byDay.map(d))}</button>`).join('')}</div>
  <div style="padding:14px 8px 0">${figHTML('dchart', 280)}</div><div class="legend"><span><i></i>Last ${r} days</span><span><i class="pv"></i>Previous ${r} days</span></div></div>
  ${F.guideHidden ? '' : `<div class="card guide"><div class="row"><h2 style="margin:0">Setup guide</h2><div class="sp"></div><span class="sm mute">${done} of ${steps.length} done</span><div class="bar"><i style="width:${done / steps.length * 100}%"></i></div>${done === steps.length ? '<button class="btn sm" data-act="hideguide">Dismiss</button>' : ''}</div>
  <p class="mute sm" style="margin:6px 0 10px">Steps tick themselves off as you do them.</p>
  ${steps.map(([k, t, d, h, b]) => `<div class="step ${F[k] ? 'done' : ''}"><button data-act="step" data-id="${k}" aria-expanded="${open === k}"><span class="ck">${F[k] ? ic('check', 13) : ''}</span><span>${t}</span></button>${open === k ? `<div class="body"><p>${d}</p><a class="btn dk sm" href="#${h}">${b}</a></div>` : ''}</div>`).join('')}</div>`}
  <div class="grid2"><div class="card"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">Recent orders</h2><div class="sp"></div><a href="#admin-orders" class="sm">View all</a></div>
  ${recent.map(o => `<a class="line" href="#order-${o.no}" style="text-decoration:none"><b>#${o.no}</b><span class="mute sm">${esc(cust(o.cid)?.name || 'Guest')}</span><div class="sp"></div>${fulPill(o)}<b style="white-space:nowrap">${money(o.total)}</b></a>`).join('')}</div>
  <div class="card"><h2>Top products · last ${r} days</h2>${top.length ? top.map(t => `<div class="hbar"><span>${esc(t.title)}</span><b>${money(t.sales)}</b><div class="tr"><i style="width:${t.sales / tmax * 100}%"></i></div></div>`).join('') : '<p class="mute">No sales in this period yet.</p>'}</div></div>`),
  () => chart($('#dchart'), cur.byDay.map(METRICS[ui.metric][2]), prev.byDay.map(METRICS[ui.metric][2]), cur.byDay.map(d => sdate(d.ds)), m[3])];
}
function topProducts(os) {
  const t = {}; os.filter(o => o.payment !== 'refunded').forEach(o => o.items.forEach(i => { t[i.pid] = t[i.pid] || { title: i.title, sales: 0, qty: 0 }; t[i.pid].sales += i.price * i.qty; t[i.pid].qty += i.qty; }));
  return Object.values(t).sort((a, b) => b.sales - a.sales);
}

/* ---------- orders ---------- */
function ordFiltered() {
  const q = ui.ordQ.trim().toLowerCase();
  return [...S.orders].sort((a, b) => b.date - a.date).filter(o =>
    (ui.ordTab === 'all' || (ui.ordTab === 'unfulfilled' && o.fulfill === 'unfulfilled' && o.payment !== 'refunded') || (ui.ordTab === 'unpaid' && o.payment === 'pending') || (ui.ordTab === 'fulfilled' && o.fulfill === 'fulfilled'))
    && (!q || ('#' + o.no).includes(q) || String(o.no).includes(q) || (cust(o.cid)?.name || '').toLowerCase().includes(q) || o.channel.toLowerCase().includes(q)));
}
function ordTable() {
  const rows = ordFiltered(), all = rows.length && rows.every(o => ui.sel.has(o.no));
  return `${ui.sel.size ? `<div class="bulk"><span>${ui.sel.size} selected</span><button class="btn sm" data-act="bulk-ful">Mark as fulfilled</button><button class="btn sm" data-act="bulk-paid">Mark as paid</button><button class="btn sm ghost" data-act="bulk-clear">Clear</button></div>` : ''}
  <div class="scroll"><table><thead><tr><th style="width:36px"><input type="checkbox" data-chk="all" ${all ? 'checked' : ''} aria-label="Select all"></th><th>Order</th><th>Date</th><th>Customer</th><th>Channel</th><th class="num">Total</th><th>Payment</th><th>Fulfilment</th><th class="num">Items</th></tr></thead>
  <tbody>${rows.length ? rows.map(o => `<tr class="lk ${o.payment === 'refunded' ? 'void' : ''}" data-act="go" data-id="order-${o.no}"><td><input type="checkbox" data-chk="${o.no}" ${ui.sel.has(o.no) ? 'checked' : ''} aria-label="Select #${o.no}"></td><td><b>#${o.no}</b></td><td style="white-space:nowrap">${fdate(o.date)}</td><td>${esc(cust(o.cid)?.name || 'Guest')}</td><td>${esc(o.channel)}</td><td class="num">${money(o.total)}</td><td>${payPill(o)}</td><td>${fulPill(o)}</td><td class="num">${itemsCount(o)}</td></tr>`).join('') : `<tr><td colspan="9"><div class="empty">No orders match. Try another tab or search.</div></td></tr>`}</tbody></table></div>`;
}
function vOrders() {
  const s = stats(7), p = stats(7, 7);
  return [shell('admin-orders', `<div class="ph"><h1>Orders</h1><div class="sp"></div><button class="btn" data-act="csv-orders">${ic('copy', 16)}Copy CSV</button><button class="btn dk" data-act="new-order">Create order</button></div>
  <div class="card np"><div class="kpis" style="border:0">${[['Orders · 7 days', s.orders, p.orders], ['Items ordered', s.items, p.items], ['Returns', s.ret, p.ret, 1], ['Orders fulfilled', s.fulfilled, p.fulfilled]].map(([l, v, pv, mo]) => `<div class="kpi" style="cursor:default"><span class="l">${l}</span><span class="v">${mo ? money(v) : v}</span>${chg(v, pv)}</div>`).join('')}</div></div>
  <div class="card np"><div class="tabs">${[['all', 'All'], ['unfulfilled', 'Unfulfilled'], ['unpaid', 'Unpaid'], ['fulfilled', 'Fulfilled']].map(([k, l]) => `<button class="tab ${ui.ordTab === k ? 'on' : ''}" data-act="otab" data-id="${k}">${l}</button>`).join('')}
  <label class="q" style="margin:0">${ic('search', 16)}<input data-q="ord" value="${esc(ui.ordQ)}" placeholder="Search order, customer or channel" aria-label="Search orders"></label></div><div id="otbl">${ordTable()}</div></div>`)];
}
function vOrder(no) {
  const o = S.orders.find(x => x.no === no); if (!o) return vMissing('Order not found', 'admin-orders');
  const c = cust(o.cid), cOrders = S.orders.filter(x => x.cid === o.cid).length;
  return [shell('admin-orders', `<div class="ph"><a class="bk" href="#admin-orders" aria-label="Back to orders">${ic('back')}</a><h1>#${o.no}</h1>${payPill(o)}${fulPill(o)}<span class="mute sm">${fdate(o.date)} · ${esc(o.channel)}</span><div class="sp"></div>
  ${o.payment === 'paid' ? `<button class="btn" data-act="refund" data-id="${o.no}">Refund</button>` : ''}</div>
  <div class="two"><div>
  <div class="card"><div class="row" style="margin-bottom:6px">${fulPill(o)}<span class="mute sm">${itemsCount(o)} item${itemsCount(o) > 1 ? 's' : ''} · ${o.ship === 'express' ? 'Express' : 'Standard'} shipping</span></div>
  ${o.items.map(i => `<div class="line">${art(i, 'th')}<div><b>${esc(i.title)}</b>${i.variant ? `<div class="sm mute">${esc(i.variant)}</div>` : ''}</div><div class="sp"></div><span class="mute" style="white-space:nowrap">${money(i.price)} × ${i.qty}</span><b style="min-width:80px;text-align:right">${money(i.price * i.qty)}</b></div>`).join('')}
  ${o.fulfill === 'unfulfilled' && o.payment !== 'refunded' ? `<form class="row" data-form="fulfil" data-id="${o.no}" style="margin-top:12px"><input name="awb" placeholder="Tracking number (optional)" style="flex:1;min-width:180px"><button class="btn dk">${ic('truck', 16)}Mark as fulfilled</button></form>` : o.tracking ? `<p class="sm mute" style="margin:10px 0 0">Tracking: <b>${esc(o.tracking)}</b></p>` : ''}</div>
  <div class="card"><div class="row" style="margin-bottom:6px">${payPill(o)}</div>
  <div class="sumrow"><span>Subtotal · ${itemsCount(o)} items</span><span class="v">${money(o.sub)}</span></div>
  <div class="sumrow"><span>Discount${o.code ? ' · ' + esc(o.code) : ''}</span><span class="v">${o.disc ? '−' + money(o.disc) : money(0)}</span></div>
  <div class="sumrow"><span>Shipping</span><span class="v">${o.shipping ? money(o.shipping) : 'Free'}</span></div>
  <div class="sumrow"><span>GST ${S.settings.tax}%</span><span class="v">${money(o.tax)}</span></div>
  <div class="sumrow t"><span>Total</span><span class="v">${money(o.total)}</span></div>
  <div class="sumrow"><span>${o.payment === 'pending' ? 'Balance due' : o.payment === 'refunded' ? 'Refunded' : 'Paid by customer'}</span><b>${money(o.total)}</b></div>
  ${o.payment === 'pending' ? `<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn dk" data-act="markpaid" data-id="${o.no}">Mark as paid</button></div>` : ''}</div>
  <div class="card"><h2>Timeline</h2><form class="row" data-form="comment" data-id="${o.no}"><input name="m" placeholder="Leave a note for your team" style="flex:1;min-width:180px" maxlength="300"><button class="btn">Post</button></form>
  <div class="tl" style="margin-top:16px">${[...o.events].reverse().map(e => `<div>${esc(e.m)}<small>${fdate(e.t)}</small></div>`).join('')}</div></div></div>
  <div><div class="card"><h2>Customer</h2>${c ? `<a href="#customer-${c.id}" style="font-weight:600">${esc(c.name)}</a><p class="sm mute" style="margin:4px 0 12px">${cOrders} order${cOrders > 1 ? 's' : ''}</p>
  <h2 style="font-size:14px;margin-bottom:4px">Contact</h2><p class="sm" style="margin:0 0 12px;overflow-wrap:anywhere">${esc(c.email)}<br>${esc(c.phone)}</p>
  <h2 style="font-size:14px;margin-bottom:4px">Shipping address</h2><p class="sm" style="margin:0">${esc(c.name)}<br>${esc(c.address)}<br>${esc(c.city)}${c.pin ? ' ' + esc(c.pin) : ''}, India</p>` : '<p class="mute">Guest checkout</p>'}</div>
  <div class="card"><h2>Notes</h2><p class="sm mute" style="margin:0">${o.note ? esc(o.note) : 'No notes from the customer.'}</p></div></div></div>`)];
}

/* ---------- products ---------- */
function prodFiltered() {
  const q = ui.prodQ.trim().toLowerCase();
  return S.products.filter(p => (ui.prodTab === 'all' || (ui.prodTab === 'out' ? stockOf(p) === 0 : p.status === ui.prodTab))
    && (!q || [p.title, p.type, p.vendor, p.sku, ...p.tags].join(' ').toLowerCase().includes(q)));
}
function prodTable() {
  const rows = prodFiltered(), all = rows.length && rows.every(p => ui.sel.has(p.id));
  return `${ui.sel.size ? `<div class="bulk"><span>${ui.sel.size} selected</span><button class="btn sm" data-act="bulk-status" data-id="active">Set active</button><button class="btn sm" data-act="bulk-status" data-id="draft">Set draft</button><button class="btn sm red" data-act="bulk-del">Delete</button><button class="btn sm ghost" data-act="bulk-clear">Clear</button></div>` : ''}
  <div class="scroll"><table><thead><tr><th style="width:36px"><input type="checkbox" data-chk="all" ${all ? 'checked' : ''} aria-label="Select all"></th><th>Product</th><th>Status</th><th>Inventory</th><th class="num">Price</th><th>Type</th><th>Vendor</th></tr></thead><tbody>
  ${rows.length ? rows.map(p => { const st = stockOf(p); return `<tr class="lk" data-act="go" data-id="edit-${p.id}"><td><input type="checkbox" data-chk="${p.id}" ${ui.sel.has(p.id) ? 'checked' : ''} aria-label="Select ${esc(p.title)}"></td><td><div class="pc">${art(p, 'th')}${esc(p.title)}</div></td><td>${p.status === 'active' ? '<span class="pill ok">Active</span>' : '<span class="pill">Draft</span>'}</td><td style="white-space:nowrap" class="${st === 0 ? 'dn' : st < 15 ? '' : ''}">${st === 0 ? '<b class="dn">Out of stock</b>' : st + ' in stock' + (p.variants.length ? ` for ${p.variants.length} variants` : '')}${st > 0 && st < 15 ? ' <span class="pill warn">Low</span>' : ''}</td><td class="num">${money(p.price)}</td><td>${esc(p.type)}</td><td>${esc(p.vendor)}</td></tr>`; }).join('')
  : `<tr><td colspan="7"><div class="empty">No products here yet. <a href="#product-new">Add a product</a></div></td></tr>`}</tbody></table></div>`;
}
function vProducts() {
  return [shell('admin-products', `<div class="ph"><h1>Products</h1><div class="sp"></div><button class="btn" data-act="csv-products">${ic('copy', 16)}Copy CSV</button><a class="btn dk" href="#product-new">${ic('plus', 16)}Add product</a></div>
  <div class="card np"><div class="tabs">${[['all', 'All'], ['active', 'Active'], ['draft', 'Draft'], ['out', 'Out of stock']].map(([k, l]) => `<button class="tab ${ui.prodTab === k ? 'on' : ''}" data-act="ptab" data-id="${k}">${l}</button>`).join('')}
  <label class="q" style="margin:0">${ic('search', 16)}<input data-q="prod" value="${esc(ui.prodQ)}" placeholder="Search products, SKU or tags" aria-label="Search products"></label></div><div id="ptbl">${prodTable()}</div></div>`)];
}
function vrowsHTML(values, old) {
  if (!values.length) return '<p class="sm mute" style="margin:0">Add an option like Size or Colour to sell variants with their own price and stock.</p>';
  return `<div class="scroll"><table class="vt"><thead><tr><th>Variant</th><th>Price</th><th>Stock</th></tr></thead><tbody>${values.map((v, i) => { const o = old.find(x => x.name === v) || {}; return `<tr><td><b>${esc(v)}</b><input type="hidden" name="vn-${i}" value="${esc(v)}"></td><td><input name="vp-${i}" type="number" min="0" step="0.01" value="${o.price ? o.price : ''}" placeholder="Same as product" aria-label="${esc(v)} price"></td><td><input name="vs-${i}" type="number" min="0" step="1" value="${o.stock ?? 0}" aria-label="${esc(v)} stock"></td></tr>`; }).join('')}</tbody></table></div>`;
}
function vEdit(id) {
  const ex = id ? prod(id) : null; if (id && !ex) return vMissing('Product not found', 'admin-products');
  const p = ex || { id: '', title: '', desc: '', kind: 'jar', color: '#ff6b2c', price: '', compare: '', cost: '', stock: 0, sku: '', status: 'active', type: '', vendor: S.store.name, tags: [], option: '', variants: [], img: '' };
  ui.form = 'pform'; ui.pimg = p.img;
  return [shell('admin-products', `<div class="ph"><a class="bk" href="#admin-products" aria-label="Back to products">${ic('back')}</a><h1>${ex ? esc(p.title) : 'Add product'}</h1>${ex ? (p.status === 'active' ? '<span class="pill ok">Active</span>' : '<span class="pill">Draft</span>') : ''}<div class="sp"></div>${ex ? `<a class="btn" href="#item-${p.id}">${ic('eye', 16)}View in store</a>` : ''}<button class="btn acc" form="pform">Save</button></div>
  <form id="pform" data-form="product" data-id="${esc(p.id)}" class="two" novalidate><div>
  <div class="card" style="display:grid;gap:14px"><div><label for="pt">Title</label><input id="pt" name="title" required maxlength="120" value="${esc(p.title)}" placeholder="Short-sleeve cotton tee"></div>
  <div><label for="pd">Description</label><textarea id="pd" name="desc" maxlength="2000">${esc(p.desc)}</textarea></div></div>
  <div class="card"><h2>Media</h2><div class="mediarow"><div id="pmedia">${art({ ...p, img: ui.pimg })}</div><div style="display:grid;gap:10px">
  <div class="grid2"><div><label for="pk">Illustration</label><select id="pk" name="kind">${KINDS.map(k => `<option ${k === p.kind ? 'selected' : ''}>${k}</option>`).join('')}</select></div><div><label for="pc">Colour</label><input id="pc" type="color" name="color" value="${esc(p.color)}"></div></div>
  <div><label for="pimg">Or upload a photo (JPEG, PNG or WebP, up to 800 KB)</label><input id="pimg" type="file" accept="image/jpeg,image/png,image/webp"></div>
  ${p.img ? '<button type="button" class="btn sm" data-act="rmimg" style="justify-self:start">Remove photo</button>' : ''}</div></div></div>
  <div class="card"><h2>Pricing</h2><div class="grid3"><div><label for="pp">Price</label><input id="pp" name="price" type="number" min="0" step="0.01" required value="${p.price}"></div><div><label for="pcmp">Compare-at price</label><input id="pcmp" name="compare" type="number" min="0" step="0.01" value="${p.compare || ''}"></div><div><label for="pcost">Cost per item</label><input id="pcost" name="cost" type="number" min="0" step="0.01" value="${p.cost}"></div></div><p class="margin" id="margin"></p></div>
  <div class="card"><h2>Inventory</h2><div class="grid2"><div><label for="psku">SKU</label><input id="psku" name="sku" value="${esc(p.sku)}" maxlength="40"></div><div><label for="pst">Quantity</label><input id="pst" name="stock" type="number" min="0" step="1" value="${p.variants.length ? stockOf(p) : p.stock}" ${p.variants.length ? 'disabled title="Set per variant below"' : ''}></div></div></div>
  <div class="card"><h2>Variants</h2><div class="grid2" style="margin-bottom:12px"><div><label for="pon">Option name</label><input id="pon" name="option" value="${esc(p.option)}" placeholder="Size"></div><div><label for="pov">Values, separated by commas</label><input id="pov" name="values" value="${esc(p.variants.map(v => v.name).join(', '))}" placeholder="S, M, L"></div></div><div id="vrows">${vrowsHTML(p.variants.map(v => v.name), p.variants)}</div></div>
  ${ex ? `<div class="row"><button type="button" class="btn red" data-act="delprod" data-id="${p.id}">Delete product</button></div>` : ''}
  </div><div>
  <div class="card"><h2>Status</h2><select name="status" aria-label="Status"><option value="active" ${p.status === 'active' ? 'selected' : ''}>Active</option><option value="draft" ${p.status === 'draft' ? 'selected' : ''}>Draft</option></select><p class="sm mute" style="margin:8px 0 0">Draft products are hidden from your store.</p></div>
  <div class="card" style="display:grid;gap:12px"><h2 style="margin:0">Organisation</h2><div><label for="pty">Product type</label><input id="pty" name="type" value="${esc(p.type)}" list="types"><datalist id="types">${[...new Set(S.products.map(x => x.type))].map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
  <div><label for="pv">Vendor</label><input id="pv" name="vendor" value="${esc(p.vendor)}"></div><div><label for="ptg">Tags</label><input id="ptg" name="tags" value="${esc(p.tags.join(', '))}" placeholder="summer, gift"></div></div>
  <div class="card"><h2>In your store</h2><div id="pprev" style="max-width:220px"></div></div></div></form>`),
  () => { pformLive(); }];
}
function pformLive() {
  const f = $('#pform'); if (!f) return;
  const v = n => f.elements[n]?.value ?? '';
  const price = +v('price') || 0, cost = +v('cost') || 0, cmp = +v('compare') || 0;
  $('#margin').textContent = price && cost ? `Profit ${money(price - cost)} per item · margin ${((price - cost) / price * 100).toFixed(1)}%` : 'Add price and cost to see your margin.';
  const tmp = { kind: v('kind'), color: v('color'), img: ui.pimg };
  $('#pmedia').innerHTML = art(tmp);
  $('#pprev').innerHTML = `<div class="sf" style="--p:${S.theme.primary};--b:${S.theme.bg};--i:${S.theme.ink};--f:'${S.theme.font}';--r2:${rad(S.theme.radius)};padding:12px;border-radius:12px"><div class="pcard">${art(tmp)}<b>${esc(v('title') || 'Product title')}</b><div class="pr">${money(price)}${cmp > price ? `<s>${money(cmp)}</s>` : ''}</div></div></div>`;
}
const rad = r => ({ sharp: '0px', soft: '10px', round: '22px' }[r] || '10px');

/* ---------- customers ---------- */
function custStats(c) { const os = S.orders.filter(o => o.cid === c.id); return { n: os.length, spent: os.filter(o => o.payment !== 'refunded').reduce((a, o) => a + o.total, 0), last: os.length ? Math.max(...os.map(o => o.date)) : 0 }; }
function custTable() {
  const q = ui.custQ.trim().toLowerCase();
  const rows = S.customers.filter(c => !q || [c.name, c.email, c.city].join(' ').toLowerCase().includes(q)).map(c => ({ c, ...custStats(c) })).sort((a, b) => b.spent - a.spent);
  return `<div class="scroll"><table><thead><tr><th>Customer</th><th>Email</th><th>Location</th><th class="num">Orders</th><th class="num">Amount spent</th></tr></thead><tbody>${rows.length ? rows.map(({ c, n, spent }) => `<tr class="lk" data-act="go" data-id="customer-${c.id}"><td><div class="pc"><span class="av" style="background:var(--plum2)">${esc(initials(c.name))}</span>${esc(c.name)}</div></td><td>${esc(c.email)}</td><td>${esc(c.city)}</td><td class="num">${n}</td><td class="num">${money(spent)}</td></tr>`).join('') : '<tr><td colspan="5"><div class="empty">No customers match.</div></td></tr>'}</tbody></table></div>`;
}
function vCustomers() {
  return [shell('admin-customers', `<div class="ph"><h1>Customers</h1><span class="mute">${S.customers.length} customers</span><div class="sp"></div><button class="btn dk" data-act="new-cust">${ic('plus', 16)}Add customer</button></div>
  <div class="card np"><div class="tabs"><label class="q" style="margin:0;max-width:none">${ic('search', 16)}<input data-q="cust" value="${esc(ui.custQ)}" placeholder="Search name, email or city" aria-label="Search customers"></label></div><div id="ctbl">${custTable()}</div></div>`)];
}
function vCustomer(id) {
  const c = cust(id); if (!c) return vMissing('Customer not found', 'admin-customers');
  const st = custStats(c), os = S.orders.filter(o => o.cid === id).sort((a, b) => b.date - a.date);
  return [shell('admin-customers', `<div class="ph"><a class="bk" href="#admin-customers" aria-label="Back to customers">${ic('back')}</a><h1>${esc(c.name)}</h1><span class="mute">${esc(c.city)} · customer since ${sdate(c.created)}</span></div>
  <div class="two"><div><div class="card np"><div class="kpis" style="border:0;grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi" style="cursor:default"><span class="l">Amount spent</span><span class="v">${money(st.spent)}</span></div><div class="kpi" style="cursor:default"><span class="l">Orders</span><span class="v">${st.n}</span></div><div class="kpi" style="cursor:default"><span class="l">Last order</span><span class="v" style="font-size:17px">${st.last ? sdate(st.last) : '—'}</span></div></div></div>
  <div class="card np"><div class="scroll"><table><thead><tr><th>Order</th><th>Date</th><th class="num">Total</th><th>Payment</th><th>Fulfilment</th></tr></thead><tbody>${os.length ? os.map(o => `<tr class="lk" data-act="go" data-id="order-${o.no}"><td><b>#${o.no}</b></td><td>${fdate(o.date)}</td><td class="num">${money(o.total)}</td><td>${payPill(o)}</td><td>${fulPill(o)}</td></tr>`).join('') : '<tr><td colspan="5"><div class="empty">No orders yet.</div></td></tr>'}</tbody></table></div></div></div>
  <div><div class="card"><h2>Contact</h2><p style="margin:0;overflow-wrap:anywhere">${esc(c.email)}<br>${esc(c.phone)}</p><h2 style="margin-top:14px">Address</h2><p style="margin:0">${esc(c.address)}<br>${esc(c.city)}${c.pin ? ' ' + esc(c.pin) : ''}, India</p></div></div></div>`)];
}

/* ---------- discounts ---------- */
const dDesc = d => d.type === 'percent' ? `${d.value}% off` : d.type === 'fixed' ? `${money(d.value)} off` : 'Free standard shipping';
function vDiscounts() {
  const used = c => S.orders.filter(o => o.code === c).length;
  return [shell('admin-discounts', `<div class="ph"><h1>Discounts</h1><div class="sp"></div><button class="btn dk" data-act="dform">${ic('plus', 16)}Create discount</button></div>
  ${ui.dform ? `<form class="card" data-form="discount" style="display:grid;gap:12px" novalidate><h2 style="margin:0">New discount code</h2><div class="grid2"><div><label for="dc">Code</label><input id="dc" name="code" required maxlength="20" placeholder="SUMMER15" style="text-transform:uppercase"></div><div><label for="dt">Type</label><select id="dt" name="type"><option value="percent">Percentage off</option><option value="fixed">Fixed amount off</option><option value="ship">Free shipping</option></select></div>
  <div><label for="dv">Value (% or ${esc(S.settings.cur)})</label><input id="dv" name="value" type="number" min="0" step="1" value="10"></div><div><label for="dm">Minimum order (${esc(S.settings.cur)})</label><input id="dm" name="min" type="number" min="0" step="1" value="0"></div></div>
  <p class="err" id="derr"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="dform">Cancel</button><button class="btn acc">Save discount</button></div></form>` : ''}
  <div class="card np"><div class="scroll"><table><thead><tr><th>Code</th><th>Offer</th><th>Status</th><th class="num">Used</th><th></th></tr></thead><tbody>${S.discounts.length ? S.discounts.map(d => `<tr><td><b>${esc(d.code)}</b></td><td>${dDesc(d)}${d.min ? ` on orders over ${money(d.min)}` : ''}</td><td><button class="btn sm ghost" data-act="dtoggle" data-id="${esc(d.code)}" aria-label="Toggle ${esc(d.code)}">${d.active ? '<span class="pill ok">Active</span>' : '<span class="pill">Paused</span>'}</button></td><td class="num">${used(d.code)}</td><td class="num"><button class="btn sm ghost red" data-act="ddel" data-id="${esc(d.code)}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5"><div class="empty">No discounts yet.</div></td></tr>'}</tbody></table></div></div>
  <p class="sm mute">Customers type these codes at checkout. Paused codes are refused.</p>`)];
}

/* ---------- analytics ---------- */
function vAnalytics() {
  const r = ui.range, s = stats(r), p = stats(r, r);
  const ch = {}; s.os.filter(o => o.payment !== 'refunded').forEach(o => ch[o.channel] = (ch[o.channel] || 0) + o.total);
  const chs = Object.entries(ch).sort((a, b) => b[1] - a[1]), cmax = Math.max(1, ...chs.map(c => c[1]));
  const top = topProducts(s.os).slice(0, 6), tmax = Math.max(1, ...top.map(t => t.sales));
  const K = [['Gross sales', s.gross, p.gross, money], ['Returning customer rate', s.returning, p.returning, v => v.toFixed(1) + '%'], ['Orders', s.orders, p.orders, v => v], ['Average order value', s.aov, p.aov, money], ['Conversion rate', s.conv, p.conv, v => v.toFixed(2) + '%']];
  const B = [['Gross sales', s.gross], ['Discounts', -s.disc], ['Returns', -s.ret], ['Net sales', s.net], ['Shipping charges', s.ship], ['Taxes', s.tax], ['Total sales', s.total]];
  return [shell('admin-analytics', `<div class="ph"><h1>Analytics</h1><span class="mute sm">vs previous ${r} days</span><div class="sp"></div><select data-ch="range" aria-label="Date range" style="width:auto">${[7, 30, 90].map(d => `<option value="${d}" ${d === r ? 'selected' : ''}>Last ${d} days</option>`).join('')}</select></div>
  <div class="card np"><div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));border:0">${K.map(([l, v, pv, f]) => `<div class="kpi" style="cursor:default"><span class="l">${l}</span><span class="v">${f(v)}</span>${chg(v, pv)}</div>`).join('')}</div></div>
  <div class="two" style="grid-template-columns:minmax(0,1fr) 340px"><div class="card"><h2>Total sales over time</h2><p class="v" style="font:600 26px var(--hd);margin:0 0 8px">${money(s.total)}</p>${figHTML('achart', 300)}<div class="legend" style="padding:8px 0 0"><span><i></i>Last ${r} days</span><span><i class="pv"></i>Previous ${r} days</span></div></div>
  <div class="card"><h2>Total sales breakdown</h2>${B.map(([l, v], i) => `<div class="sumrow ${i === B.length - 1 ? 't' : ''}"><span>${l}</span><span class="v">${v < 0 ? '−' + money(-v) : money(v)}</span></div>`).join('')}</div></div>
  <div class="grid2"><div class="card"><h2>Sales by channel</h2>${chs.length ? chs.map(([c, v]) => `<div class="hbar"><span>${esc(c)}</span><b>${money(v)}</b><div class="tr"><i style="width:${v / cmax * 100}%"></i></div></div>`).join('') : '<p class="mute">No sales in this period.</p>'}</div>
  <div class="card"><h2>Sales by product</h2>${top.length ? top.map(t => `<div class="hbar"><span>${esc(t.title)} <span class="mute sm">· ${t.qty} sold</span></span><b>${money(t.sales)}</b><div class="tr"><i style="width:${t.sales / tmax * 100}%"></i></div></div>`).join('') : '<p class="mute">No sales in this period.</p>'}</div></div>
  <div class="card"><h2>Sessions over time</h2>${figHTML('schart', 220)}</div>`),
  () => { const L = s.byDay.map(d => sdate(d.ds)); chart($('#achart'), s.byDay.map(d => d.sales), p.byDay.map(d => d.sales), L, v => money(Math.round(v))); chart($('#schart'), s.byDay.map(d => d.sessions), p.byDay.map(d => d.sessions), L, v => Math.round(v) + ''); }];
}

/* ---------- settings ---------- */
function vSettings() {
  const st = S.settings; ui.form = 'sform';
  const slug = S.store.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'store';
  return [shell('admin-settings', `<div class="ph"><h1>Settings</h1><div class="sp"></div><button class="btn acc" form="sform">Save</button></div>
  <form id="sform" class="card" data-form="settings" novalidate>
  <div class="setgrid"><div><h2>Store details</h2><p>Shown in your store header, emails and receipts.</p></div><div class="grid2"><div><label for="s1">Store name</label><input id="s1" name="name" value="${esc(S.store.name)}" maxlength="40" required></div><div><label for="s2">Contact email</label><input id="s2" name="email" type="email" value="${esc(st.email)}"></div><div><label for="s3">Currency symbol</label><select id="s3" name="cur">${['₹', '$', '€', '£'].map(c => `<option ${c === st.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div></div>
  <div class="setgrid"><div><h2>Payments</h2><p>Test mode only — no real money moves in this demo.</p></div><div style="display:grid;gap:12px"><label class="tg"><input type="checkbox" name="payments" ${st.payments ? 'checked' : ''}>Accept card payments (test mode, use 4242 4242 4242 4242)</label><label class="tg"><input type="checkbox" name="cod" ${st.cod ? 'checked' : ''}>Accept cash on delivery</label></div></div>
  <div class="setgrid"><div><h2>Shipping</h2><p>Flat rates across India. Standard is free above the threshold.</p></div><div class="grid3"><div><label for="s4">Standard (${esc(st.cur)})</label><input id="s4" name="shipping" type="number" min="0" value="${st.shipping}"></div><div><label for="s5">Express (${esc(st.cur)})</label><input id="s5" name="express" type="number" min="0" value="${st.express}"></div><div><label for="s6">Free over (${esc(st.cur)})</label><input id="s6" name="freeOver" type="number" min="0" value="${st.freeOver}"></div></div></div>
  <div class="setgrid"><div><h2>Taxes</h2><p>GST added at checkout on the discounted subtotal.</p></div><div style="max-width:200px"><label for="s7">GST rate (%)</label><input id="s7" name="tax" type="number" min="0" max="40" step="0.5" value="${st.tax}"></div></div>
  <div class="setgrid"><div><h2>Domain</h2><p>Your free address is ${esc(slug)}.haat.store. Saving a custom domain here records it for the demo; no DNS changes are made.</p></div><div><label for="s8">Custom domain</label><input id="s8" name="domain" value="${esc(st.domain)}" placeholder="shop.yourbrand.in"></div></div>
  <div class="setgrid"><div><h2>Demo data</h2><p>Put back the sample store, orders and customers.</p></div><div><button type="button" class="btn red" data-act="reset">Reset demo data</button></div></div></form>`)];
}
function vMissing(t, back) { return [shell(back, `<div class="card empty"><h2>${esc(t)}</h2><p><a href="#${back}">Go back</a></p></div>`)]; }

/* ---------- theme editor ---------- */
function vTheme() {
  if (!ui.draft) { ui.draft = JSON.parse(JSON.stringify(S.theme)); ui.tdirty = false; }
  const t = ui.draft;
  const fld = (k, l, ta) => `<div><label for="tf-${k}">${l}</label>${ta ? `<textarea id="tf-${k}" data-tf="${k}" style="min-height:80px">${esc(t[k])}</textarea>` : `<input id="tf-${k}" data-tf="${k}" value="${esc(t[k])}">`}</div>`;
  const F = { announce: fld('announcement', 'Text'), hero: fld('heroTitle', 'Heading') + fld('heroSub', 'Text', 1) + fld('heroCta', 'Button label'),
    featured: fld('featTitle', 'Heading') + `<div><label for="tf-featCount">Products to show</label><select id="tf-featCount" data-tf="featCount">${[2, 4, 8].map(n => `<option ${n == t.featCount ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`,
    banner: fld('bannerTitle', 'Heading') + fld('bannerText', 'Text', 1) + fld('bannerCta', 'Button label'), newsletter: fld('newsTitle', 'Heading') + fld('newsText', 'Text') };
  const panel = ui.teTab === 'sections' ? t.sections.map((s, i) => `<div class="secrow ${ui.teSel === s.id ? 'on' : ''} ${s.on ? '' : 'off'}"><div class="sechd"><button class="nm" data-act="te-sel" data-id="${s.id}">${SECNAME[s.id]}</button>
    <button class="ib" data-act="te-mv" data-id="${i}:-1" aria-label="Move up" ${i ? '' : 'disabled'}>${ic('up', 16)}</button><button class="ib" data-act="te-mv" data-id="${i}:1" aria-label="Move down" ${i < t.sections.length - 1 ? '' : 'disabled'}>${ic('down', 16)}</button><button class="ib" data-act="te-vis" data-id="${i}" aria-label="${s.on ? 'Hide' : 'Show'} section">${ic(s.on ? 'eye' : 'eyeoff', 16)}</button></div>${ui.teSel === s.id ? `<div class="secbody">${F[s.id]}</div>` : ''}</div>`).join('')
    : `<div style="display:grid;gap:16px"><div><label>Colour presets</label><div class="presets">${Object.entries(PRESETS).map(([n, c]) => `<button class="preset" data-act="te-preset" data-id="${n}"><span>${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${n}</button>`).join('')}</div></div>
    <div class="grid3">${[['primary', 'Accent'], ['bg', 'Background'], ['ink', 'Text']].map(([k, l]) => `<div><label for="tf-${k}">${l}</label><input type="color" id="tf-${k}" data-tf="${k}" value="${esc(t[k])}"></div>`).join('')}</div>
    <div><label for="tf-font">Heading font</label><select id="tf-font" data-tf="font">${FONTS.map(f => `<option ${f === t.font ? 'selected' : ''}>${f}</option>`).join('')}</select></div>
    <div><label>Corners</label><div class="seg">${['sharp', 'soft', 'round'].map(r => `<button data-act="te-rad" data-id="${r}" class="${t.radius === r ? 'on' : ''}">${r[0].toUpperCase() + r.slice(1)}</button>`).join('')}</div></div></div>`;
  return [`<div class="te"><header class="tetop"><a href="#admin" aria-label="Exit editor">${ic('back')}</a><b>Online store</b><span class="pill ok">Live theme</span><span class="sm mute">${ui.tdirty ? 'Unsaved changes' : 'All changes published'}</span><div class="sp"></div>
  <div class="seg"><button data-act="te-dev" data-id="desk" class="${ui.device === 'desk' ? 'on' : ''}" aria-label="Desktop preview">${ic('desk', 16)}</button><button data-act="te-dev" data-id="phone" class="${ui.device === 'phone' ? 'on' : ''}" aria-label="Phone preview">${ic('phone', 16)}</button></div>
  <a class="btn sm" href="#shop">${ic('ext', 15)}View</a><button class="btn sm" data-act="te-discard" ${ui.tdirty ? '' : 'disabled'}>Discard</button><button class="btn sm acc" data-act="te-save" ${ui.tdirty ? '' : 'disabled'}>Save</button></header>
  <div class="tebody"><aside class="tepanel"><div class="seg" style="width:100%;margin-bottom:12px"><button style="flex:1" class="${ui.teTab === 'sections' ? 'on' : ''}" data-act="te-tab" data-id="sections">Sections</button><button style="flex:1" class="${ui.teTab === 'theme' ? 'on' : ''}" data-act="te-tab" data-id="theme">Theme settings</button></div>${panel}</aside>
  <div class="tepv ${ui.device}"><div class="pvframe" id="pv">${sf(t, { preview: true })}</div></div></div></div>`];
}
function teRefresh() {
  $('#pv').innerHTML = sf(ui.draft, { preview: true });
  const s = $('.tetop .sm.mute'); if (s) s.textContent = 'Unsaved changes';
  $$('[data-act=te-discard],[data-act=te-save]').forEach(b => b.disabled = false);
}

/* ---------- storefront ---------- */
const cartLines = () => S.cart.map(l => { const p = prod(l.pid); if (!p || p.status !== 'active') return null; const v = p.variants.find(x => x.name === l.variant); return { ...l, p, title: p.title, kind: p.kind, color: p.color, img: p.img, price: v && v.price ? +v.price : p.price }; }).filter(Boolean);
const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);
function heroArt(t) {
  const ps = S.products.filter(p => p.status === 'active').slice(0, 3);
  const pos = [[40, 70, 170], [190, 30, 210], [345, 85, 150]];
  return `<svg viewBox="0 0 520 330" role="img" aria-label="Featured products"><circle cx="270" cy="170" r="150" fill="${t.primary}" opacity=".16"/><circle cx="270" cy="170" r="104" fill="${t.primary}" opacity=".14"/><rect x="20" y="262" width="480" height="14" rx="7" fill="${t.ink}" opacity=".12"/>${ps.map((p, i) => `<svg x="${pos[i][0]}" y="${pos[i][1]}" width="${pos[i][2]}" height="${pos[i][2] * 1.08}" viewBox="0 0 100 100">${artInner(p.kind, esc(p.color))}</svg>`).join('')}</svg>`;
}
function pcard(p) {
  const st = stockOf(p);
  const b = st === 0 ? '<span class="bdg">Sold out</span>' : p.compare > p.price ? '<span class="bdg">Sale</span>' : '';
  return `<a class="pcard" href="#item-${p.id}">${art(p).replace(/<\/div>$/, b + '</div>')}<b>${esc(p.title)}</b><div class="pr">${money(p.price)}${p.compare > p.price ? `<s>${money(p.compare)}</s>` : ''}</div></a>`;
}
function sf(t, o = {}) {
  const st = `--p:${esc(t.primary)};--b:${esc(t.bg)};--i:${esc(t.ink)};--f:'${esc(t.font)}';--r2:${rad(t.radius)}`;
  const act = S.products.filter(p => p.status === 'active');
  const SEC = {
    hero: () => `<section class="shero"><div><h1>${esc(t.heroTitle)}</h1><p>${esc(t.heroSub)}</p><a class="sbtn" href="#catalog">${esc(t.heroCta)}</a></div>${heroArt(t)}</section>`,
    featured: () => `<section class="sec"><h2>${esc(t.featTitle)}</h2><div class="grid">${act.slice(0, +t.featCount).map(pcard).join('') || '<p>No active products yet.</p>'}</div></section>`,
    banner: () => `<section class="sec banner"><h2>${esc(t.bannerTitle)}</h2><p>${esc(t.bannerText)}</p><a class="sbtn" href="#catalog">${esc(t.bannerCta)}</a></section>`,
    newsletter: () => `<section class="sec news"><h2 style="margin-bottom:6px">${esc(t.newsTitle)}</h2><p style="margin:0;opacity:.75">${esc(t.newsText)}</p><form data-form="news"><input type="email" name="e" required placeholder="Email address" aria-label="Email address"><button class="sbtn">Subscribe</button></form></section>`
  };
  const on = id => t.sections.find(s => s.id === id && s.on);
  const body = o.body ?? t.sections.filter(s => s.on && s.id !== 'announce').map(s => SEC[s.id]()).join('');
  return `<div class="sf ${o.preview ? 'pv' : ''}" style="${st}">${on('announce') ? `<div class="ann">${esc(t.announcement)}</div>` : ''}
  <header class="sfh"><a class="sfname" href="#shop">${esc(S.store.name)}</a><nav><a href="#shop">Home</a><a href="#catalog">Catalogue</a></nav><div class="sp"></div><button class="cartb" data-act="cart" aria-label="Cart, ${cartCount()} items">${ic('bag', 22)}${cartCount() ? `<b class="cc">${cartCount()}</b>` : ''}</button></header>
  ${body}<footer class="sff"><b>${esc(S.store.name)}</b><span>${esc(S.settings.email)}</span><div class="sp"></div><span>Powered by Haat</span></footer></div>`;
}
const back = () => `<a class="backpill" href="#admin">${ic('back', 16)}Admin</a>`;
function vShop() { return [sf(S.theme) + back()]; }
function vCatalog() {
  let ps = S.products.filter(p => p.status === 'active');
  ps = ui.sort === 'low' ? ps.sort((a, b) => a.price - b.price) : ui.sort === 'high' ? ps.sort((a, b) => b.price - a.price) : ps.sort((a, b) => b.created - a.created);
  return [sf(S.theme, { body: `<section class="sec"><div class="row" style="margin-bottom:22px"><h2 style="margin:0">All products</h2><div class="sp"></div><select data-ch="sort" aria-label="Sort" style="width:auto;background:transparent;color:inherit"><option value="new" ${ui.sort === 'new' ? 'selected' : ''}>Newest</option><option value="low" ${ui.sort === 'low' ? 'selected' : ''}>Price, low to high</option><option value="high" ${ui.sort === 'high' ? 'selected' : ''}>Price, high to low</option></select></div><div class="grid">${ps.map(pcard).join('') || '<p>No products yet.</p>'}</div></section>` }) + back()];
}
function vItem(id) {
  const p = prod(id);
  if (!p || p.status !== 'active') return [sf(S.theme, { body: `<section class="sec"><h2>This product isn't available</h2><a class="sbtn" href="#catalog">Browse the catalogue</a></section>` }) + back()];
  if (ui.last !== id) { ui.qty = 1; ui.variant[id] = (p.variants.find(v => +v.stock > 0) || p.variants[0] || {}).name || ''; ui.last = id; }
  const v = p.variants.find(x => x.name === ui.variant[id]), price = v && v.price ? +v.price : p.price, st = v ? +v.stock : +p.stock;
  return [sf(S.theme, { body: `<section class="pdp">${art(p)}<div><span class="lbl">${esc(p.type)}</span><h1>${esc(p.title)}</h1><div class="pr">${money(price)}${p.compare > price ? `<s>${money(p.compare)}</s>` : ''}</div>
  ${p.variants.length ? `<span class="lbl">${esc(p.option || 'Option')}</span><div class="opts">${p.variants.map(x => `<button class="opt ${x.name === ui.variant[id] ? 'on' : ''}" data-act="pick-var" data-id="${esc(x.name)}" ${+x.stock > 0 ? '' : 'disabled'}>${esc(x.name)}</button>`).join('')}</div>` : ''}
  <span class="lbl">Quantity</span><div class="row" style="margin:6px 0 18px"><div class="qty"><button data-act="qty" data-id="-1" aria-label="Decrease">−</button><span>${ui.qty}</span><button data-act="qty" data-id="1" aria-label="Increase">+</button></div><span style="opacity:.7;font-size:14px">${st > 0 ? (st < 10 ? `Only ${st} left` : 'In stock') : 'Sold out'}</span></div>
  <div style="display:grid;gap:10px;max-width:420px"><button class="sbtn o" data-act="add" data-id="${p.id}" ${st > 0 ? '' : 'disabled'}>Add to cart</button><button class="sbtn" data-act="buy" data-id="${p.id}" ${st > 0 ? '' : 'disabled'}>Buy it now</button></div>
  <p style="margin-top:24px;opacity:.85;max-width:34em">${esc(p.desc)}</p></div></section>` }) + back()];
}
function cartDrawer() {
  const ls = cartLines(), sub = ls.reduce((a, l) => a + l.price * l.qty, 0);
  modal(`<div class="row"><h2>Your cart</h2><div class="sp"></div><button class="btn sm ghost" data-act="close" aria-label="Close">${ic('x', 16)}</button></div>
  ${ls.length ? ls.map((l, i) => `<div class="line">${art(l, 'th')}<div style="flex:1"><b>${esc(l.title)}</b>${l.variant ? `<div class="sm mute">${esc(l.variant)}</div>` : ''}<div class="row sm" style="margin-top:4px"><button class="btn sm" data-act="cq" data-id="${i}:-1" aria-label="Decrease">−</button><b>${l.qty}</b><button class="btn sm" data-act="cq" data-id="${i}:1" aria-label="Increase">+</button><button class="linkbtn sm" data-act="cq" data-id="${i}:x">Remove</button></div></div><b style="white-space:nowrap">${money(l.price * l.qty)}</b></div>`).join('')
  + `<div class="sumrow t"><span>Subtotal</span><span class="v">${money(sub)}</span></div><p class="sm mute" style="margin:0">Shipping, GST and discount codes at checkout.</p><a class="btn acc" href="#checkout" data-act="close-go" style="min-height:48px">Check out</a>` : '<p class="mute">Your cart is empty.</p><a class="btn" href="#catalog" data-act="close-go">Browse products</a>'}`, 'drawer');
}
function sumHTML(ship) {
  const ls = cartLines(), T = totals(ls, ui.code, ship);
  return `${ls.map(l => `<div class="line"><div style="position:relative">${art(l, 'th')}<span style="position:absolute;top:-7px;right:-7px;background:var(--i);color:var(--b);border-radius:99px;font-size:11px;min-width:20px;height:20px;display:grid;place-items:center">${l.qty}</span></div><div style="flex:1"><b>${esc(l.title)}</b>${l.variant ? `<div style="font-size:13px;opacity:.7">${esc(l.variant)}</div>` : ''}</div><b style="white-space:nowrap">${money(l.price * l.qty)}</b></div>`).join('')}
  <div class="row" style="margin:14px 0;flex-wrap:nowrap"><input id="code" placeholder="Discount code" value="${esc(ui.code)}" aria-label="Discount code"><button type="button" class="sbtn o" data-act="apply-code" style="min-height:40px;padding:8px 16px">Apply</button></div>
  ${ui.code && !T.code ? `<p class="cerr" style="margin:-6px 0 10px">${esc(ui.code)} isn't valid for this order.</p>` : ''}
  <div class="sumrow"><span>Subtotal</span><span class="v">${money(T.sub)}</span></div>${T.code ? `<div class="sumrow"><span>Discount · ${esc(T.code)}</span><span class="v">${T.disc ? '−' + money(T.disc) : 'Free shipping'}</span></div>` : ''}
  <div class="sumrow"><span>Shipping</span><span class="v">${T.shipping ? money(T.shipping) : 'Free'}</span></div><div class="sumrow"><span>GST ${S.settings.tax}%</span><span class="v">${money(T.tax)}</span></div>
  <div class="sumrow t" style="font-size:19px"><span>Total</span><span class="v">${money(T.total)}</span></div>`;
}
function vCheckout() {
  if (!cartLines().length) return [sf(S.theme, { body: `<section class="sec"><h2>Your cart is empty</h2><a class="sbtn" href="#catalog">Browse products</a></section>` }) + back()];
  const st = S.settings, ship = ui.ship || 'standard', T = totals(cartLines(), ui.code, 'standard');
  const f = (n, l, ty = 'text', ac = '', extra = '') => `<div><label for="co-${n}">${l}</label><input id="co-${n}" name="${n}" type="${ty}" autocomplete="${ac}" ${extra} value="${esc((ui.co || {})[n] || '')}"></div>`;
  return [sf(S.theme, { body: `<div class="co"><form data-form="checkout" novalidate><h2 style="margin-top:0">Contact</h2>${f('email', 'Email', 'email', 'email')}
  <h2>Delivery</h2>${f('name', 'Full name', 'text', 'name')}${f('phone', 'Mobile number (10 digits)', 'tel', 'tel', 'inputmode="numeric"')}${f('address', 'Address', 'text', 'street-address')}<div class="grid2">${f('city', 'City', 'text', 'address-level2')}${f('pin', 'PIN code', 'text', 'postal-code', 'inputmode="numeric"')}</div>
  <h2>Shipping method</h2><label class="radio"><input type="radio" name="ship" value="standard" ${ship === 'standard' ? 'checked' : ''}>Standard · 4–6 days<span class="v">${T.shipping ? money(T.shipping) : 'Free'}</span></label><label class="radio"><input type="radio" name="ship" value="express" ${ship === 'express' ? 'checked' : ''}>Express · 1–2 days<span class="v">${money(st.express)}</span></label>
  <h2>Payment</h2>${st.payments ? `<label class="radio"><input type="radio" name="pay" value="card" checked>Card</label><div id="cardf" style="display:grid;gap:10px">${f('card', 'Card number', 'text', 'cc-number', 'inputmode="numeric" placeholder="4242 4242 4242 4242"')}<div class="grid2">${f('exp', 'Expiry (MM/YY)', 'text', 'cc-exp', 'placeholder="12/29"')}${f('cvc', 'CVC', 'text', 'cc-csc', 'inputmode="numeric" placeholder="123"')}</div><p class="testnote" style="margin:0">Test mode: use 4242 4242 4242 4242. No money is charged.</p></div>` : ''}
  ${st.cod ? `<label class="radio"><input type="radio" name="pay" value="cod" ${st.payments ? '' : 'checked'}>Cash on delivery</label>` : ''}${!st.payments && !st.cod ? '<p class="cerr">This store has no payment method turned on. Turn one on in Settings → Payments.</p>' : ''}
  <p class="cerr" id="cerr" role="alert"></p><button class="sbtn" style="min-height:52px;font-size:16px" ${!st.payments && !st.cod ? 'disabled' : ''}>Place order</button><a href="#catalog" style="font-size:14px">← Keep shopping</a></form>
  <aside id="csum">${sumHTML(ship)}</aside></div>` }) + back()];
}
function vThanks(no) {
  const o = S.orders.find(x => x.no === no); if (!o) return vShop();
  const c = cust(o.cid);
  return [sf(S.theme, { body: `<section class="sec" style="max-width:640px;margin:auto"><p class="lbl">Order #${o.no}</p><h2>Thank you, ${esc(c ? c.name.split(' ')[0] : 'friend')}!</h2>
  <p>Your order is confirmed. We've sent the details to ${esc(c?.email || 'your email')} and will let you know when it ships.</p>
  ${o.items.map(i => `<div class="line">${art(i, 'th')}<div style="flex:1"><b>${esc(i.title)}</b>${i.variant ? ` · ${esc(i.variant)}` : ''} × ${i.qty}</div><b>${money(i.price * i.qty)}</b></div>`).join('')}
  <div class="sumrow t"><span>Total ${o.payment === 'pending' ? '(pay on delivery)' : 'paid'}</span><span class="v">${money(o.total)}</span></div>
  <div class="row" style="margin-top:20px"><a class="sbtn" href="#catalog">Continue shopping</a><a class="sbtn o" href="#order-${o.no}">See it in admin</a></div></section>` }) + back()];
}

/* ---------- command palette ---------- */
function palItems(q) {
  q = q.trim().toLowerCase();
  const pages = [['Home', 'admin'], ['Orders', 'admin-orders'], ['Products', 'admin-products'], ['Add product', 'product-new'], ['Customers', 'admin-customers'], ['Discounts', 'admin-discounts'], ['Analytics', 'admin-analytics'], ['Online store editor', 'admin-theme'], ['Settings', 'admin-settings'], ['View store', 'shop']].map(([t, h]) => ({ t, h, k: 'Page' }));
  const it = [...pages, ...S.products.map(p => ({ t: p.title, h: 'edit-' + p.id, k: 'Product' })), ...[...S.orders].reverse().map(o => ({ t: '#' + o.no + ' · ' + (cust(o.cid)?.name || ''), h: 'order-' + o.no, k: 'Order' })), ...S.customers.map(c => ({ t: c.name, h: 'customer-' + c.id, k: 'Customer' }))];
  return (q ? it.filter(x => x.t.toLowerCase().includes(q)) : pages).slice(0, 12);
}
function palList() {
  const its = palItems($('#palq')?.value || ''); ui.palI = Math.min(ui.palI, Math.max(0, its.length - 1));
  $('#palr').innerHTML = its.length ? its.map((x, i) => `<li><a href="#${x.h}" data-act="close-go" class="${i === ui.palI ? 'on' : ''}">${ic(x.k === 'Page' ? 'ext' : x.k === 'Product' ? 'tag' : x.k === 'Order' ? 'orders' : 'user', 16)}${esc(x.t)}<small>${x.k}</small></a></li>`).join('') : '<li class="empty">Nothing found</li>';
}
function openPal() { ui.palI = 0; modal(`<div class="pi">${ic('search')}<input id="palq" placeholder="Search pages, products, orders, customers" aria-label="Search"><kbd>Esc</kbd></div><ul id="palr"></ul>`, 'pal'); palList(); }

/* ---------- router ---------- */
function view(h) {
  let m;
  if (h === 'home') return vLanding();
  if (h === 'signup') return vSignup();
  if (h === 'onboarding') return vOnboard();
  if (h === 'admin') return vDash();
  if (h === 'admin-orders') return vOrders();
  if (h === 'admin-products') return vProducts();
  if (h === 'product-new') return vEdit(null);
  if (h === 'admin-customers') return vCustomers();
  if (h === 'admin-discounts') return vDiscounts();
  if (h === 'admin-analytics') return vAnalytics();
  if (h === 'admin-settings') return vSettings();
  if (h === 'admin-theme') return vTheme();
  if (h === 'shop') return vShop();
  if (h === 'catalog') return vCatalog();
  if (h === 'checkout') return vCheckout();
  if (m = h.match(/^order-(\d+)$/)) return vOrder(+m[1]);
  if (m = h.match(/^edit-([\w-]+)$/)) return vEdit(m[1]);
  if (m = h.match(/^customer-([\w-]+)$/)) return vCustomer(m[1]);
  if (m = h.match(/^item-([\w-]+)$/)) return vItem(m[1]);
  if (m = h.match(/^thanks-(\d+)$/)) return vThanks(+m[1]);
  return vLanding();
}
let curHash = null;
function render() {
  obs.forEach(o => o.disconnect()); obs = [];
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (h !== curHash) { if (curHash === 'admin-theme' && h !== 'admin-theme') { if (ui.tdirty) toast('Unsaved theme changes were discarded'); ui.draft = null; ui.tdirty = false; } if (!/^item-/.test(h)) ui.last = ''; ui.sel.clear(); ui.form = null; }
  const nav = h !== curHash; curHash = h;
  const [html, after] = view(h);
  app.innerHTML = html; if (after) after();
  if (nav) { window.scrollTo(0, 0); document.title = (h.startsWith('admin') || /^(order|edit|customer|product)-/.test(h) ? 'Haat admin' : /^(shop|catalog|item|checkout|thanks)/.test(h) ? S.store.name : 'Haat — commerce platform'); }
}
const go = h => { if (location.hash.slice(1) === h) render(); else location.hash = h; };

/* ---------- actions ---------- */
function csv(rows) { return rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n'); }
async function copyText(text, label) {
  try { await navigator.clipboard.writeText(text); toast(label + ' copied to clipboard'); }
  catch (e) { modal(`<h2>${esc(label)}</h2><p class="mute sm" style="margin:0">Copying was blocked here. Select all and copy:</p><textarea readonly style="min-height:240px;font:12px monospace">${esc(text)}</textarea><button class="btn" data-act="close">Done</button>`); }
}
function addToCart(pid, variant, qty) {
  const l = S.cart.find(x => x.pid === pid && x.variant === variant);
  if (l) l.qty += qty; else S.cart.push({ pid, variant, qty });
  save();
}
const ACT = {
  close: closeOv, 'close-go': () => closeOv(),
  jump: id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
  goal: g => { ui.goals.has(g) ? ui.goals.delete(g) : ui.goals.add(g); render(); },
  'skip-onb': () => { S.store.onboarded = true; save(); go('admin'); },
  pal: openPal, go: h => go(h),
  metric: k => { ui.metric = k; render(); },
  step: k => { ui.step = ui.step === k ? '' : k; render(); },
  hideguide: () => { S.flags.guideHidden = true; save(); render(); },
  otab: k => { ui.ordTab = k; ui.sel.clear(); if (location.hash.slice(1) !== 'admin-orders') location.hash = 'admin-orders'; else render(); },
  ptab: k => { ui.prodTab = k; ui.sel.clear(); render(); },
  'bulk-clear': () => { ui.sel.clear(); render(); },
  'bulk-ful': () => { let n = 0; S.orders.forEach(o => { if (ui.sel.has(o.no) && o.fulfill === 'unfulfilled' && o.payment !== 'refunded') { o.fulfill = 'fulfilled'; o.events.push({ t: Date.now(), m: 'Marked as fulfilled' }); n++; } }); ui.sel.clear(); save(); render(); toast(n ? `${n} order${n > 1 ? 's' : ''} marked as fulfilled` : 'Nothing to fulfil in the selection'); },
  'bulk-paid': () => { let n = 0; S.orders.forEach(o => { if (ui.sel.has(o.no) && o.payment === 'pending') { o.payment = 'paid'; o.events.push({ t: Date.now(), m: 'Payment of ' + money(o.total) + ' marked as received' }); n++; } }); ui.sel.clear(); save(); render(); toast(n ? `${n} payment${n > 1 ? 's' : ''} captured` : 'No pending payments in the selection'); },
  'bulk-status': st => { S.products.forEach(p => { if (ui.sel.has(p.id)) p.status = st; }); const n = ui.sel.size; ui.sel.clear(); save(); render(); toast(`${n} product${n > 1 ? 's' : ''} set to ${st}`); },
  'bulk-del': () => confirmBox(`Delete ${ui.sel.size} product${ui.sel.size > 1 ? 's' : ''}?`, 'Past orders keep their line items. This cannot be undone.', 'Delete', () => { S.products = S.products.filter(p => !ui.sel.has(p.id)); S.cart = S.cart.filter(l => prod(l.pid)); ui.sel.clear(); save(); render(); toast('Products deleted'); }),
  'confirm-ok': () => { const f = ui.confirm; closeOv(); if (f) f(); },
  'csv-orders': () => copyText(csv([['Order', 'Date', 'Customer', 'Channel', 'Subtotal', 'Discount', 'Shipping', 'Tax', 'Total', 'Payment', 'Fulfilment'], ...ordFiltered().map(o => ['#' + o.no, new Date(o.date).toLocaleString('en-IN'), cust(o.cid)?.name || '', o.channel, o.sub, o.disc, o.shipping, o.tax, o.total, o.payment, o.fulfill])]), 'Orders CSV'),
  'csv-products': () => copyText(csv([['Title', 'SKU', 'Status', 'Price', 'Compare at', 'Cost', 'Stock', 'Type', 'Vendor', 'Tags'], ...prodFiltered().map(p => [p.title, p.sku, p.status, p.price, p.compare, p.cost, stockOf(p), p.type, p.vendor, p.tags.join('; ')])]), 'Products CSV'),
  'new-order': () => modal(`<h2>Create order</h2><form data-form="draft" style="display:grid;gap:12px"><div><label for="dcu">Customer</label><select id="dcu" name="cid">${S.customers.map(c => `<option value="${c.id}">${esc(c.name)} · ${esc(c.city)}</option>`).join('')}</select></div>
    <div class="grid2"><div><label for="dpr">Product</label><select id="dpr" name="pid">${S.products.filter(p => p.status === 'active').map(p => `<option value="${p.id}">${esc(p.title)} · ${money(p.price)}</option>`).join('')}</select></div><div><label for="dq">Quantity</label><input id="dq" name="qty" type="number" min="1" value="1"></div></div>
    <label class="tg"><input type="checkbox" name="due" checked>Payment due later</label><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn acc">Create order</button></div></form>`),
  markpaid: no => { const o = S.orders.find(x => x.no === +no); o.payment = 'paid'; o.events.push({ t: Date.now(), m: 'Payment of ' + money(o.total) + ' marked as received' }); save(); render(); toast('Order marked as paid'); },
  refund: no => confirmBox(`Refund order #${no}?`, 'The full amount is marked as refunded and the order drops out of sales totals.', 'Refund', () => { const o = S.orders.find(x => x.no === +no); o.payment = 'refunded'; o.events.push({ t: Date.now(), m: 'Refunded ' + money(o.total) }); save(); render(); toast('Order refunded'); }),
  rmimg: () => { ui.pimg = ''; pformLive(); showSave(); },
  delprod: id => confirmBox('Delete this product?', 'Past orders keep their line items. This cannot be undone.', 'Delete', () => { S.products = S.products.filter(p => p.id !== id); S.cart = S.cart.filter(l => l.pid !== id); save(); go('admin-products'); toast('Product deleted'); }),
  discard: () => { render(); },
  savebar: () => { const f = ui.form && document.getElementById(ui.form); if (f) f.requestSubmit(); },
  'new-cust': () => modal(`<h2>Add customer</h2><form data-form="cust" style="display:grid;gap:12px" novalidate><div class="grid2"><div><label for="nc1">Full name</label><input id="nc1" name="name" required></div><div><label for="nc2">Email</label><input id="nc2" name="email" type="email" required></div><div><label for="nc3">Phone</label><input id="nc3" name="phone" inputmode="numeric"></div><div><label for="nc4">City</label><input id="nc4" name="city"></div></div><div><label for="nc5">Address</label><input id="nc5" name="address"></div><p class="err" id="ncerr"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn acc">Save customer</button></div></form>`),
  dform: () => { ui.dform = !ui.dform; render(); },
  dtoggle: c => { const d = S.discounts.find(x => x.code === c); d.active = !d.active; save(); render(); toast(`${c} ${d.active ? 'activated' : 'paused'}`); },
  ddel: c => confirmBox(`Delete ${c}?`, 'Customers will no longer be able to use this code.', 'Delete', () => { S.discounts = S.discounts.filter(x => x.code !== c); save(); render(); }),
  reset: () => confirmBox('Reset demo data?', 'Your products, orders, customers, theme and settings go back to the sample store.', 'Reset', () => { seedN = 20261203; S = seed(); save(); go('admin'); toast('Demo data reset'); }),
  'te-tab': k => { ui.teTab = k; render(); },
  'te-sel': k => { ui.teSel = ui.teSel === k ? '' : k; render(); },
  'te-dev': k => { ui.device = k; render(); },
  'te-vis': i => { const s = ui.draft.sections[+i]; s.on = !s.on; ui.tdirty = true; render(); },
  'te-mv': d => { const [i, dir] = d.split(':').map(Number), a = ui.draft.sections, j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; ui.tdirty = true; render(); },
  'te-preset': n => { const [p, b, i] = PRESETS[n]; Object.assign(ui.draft, { primary: p, bg: b, ink: i }); ui.tdirty = true; render(); },
  'te-rad': r => { ui.draft.radius = r; ui.tdirty = true; render(); },
  'te-discard': () => { ui.draft = null; render(); },
  'te-save': () => { S.theme = JSON.parse(JSON.stringify(ui.draft)); S.flags.theme = true; ui.tdirty = false; save(); render(); toast('Theme published to your store'); },
  cart: () => cartDrawer(),
  cq: d => { const [i, k] = d.split(':'); const ls = cartLines(), l = ls[+i]; if (!l) return; const real = S.cart.find(x => x.pid === l.pid && x.variant === l.variant); if (k === 'x') S.cart = S.cart.filter(x => x !== real); else { real.qty += +k; if (real.qty < 1) S.cart = S.cart.filter(x => x !== real); } save(); cartDrawer(); $$('.cartb').forEach(b => b.outerHTML = `<button class="cartb" data-act="cart" aria-label="Cart, ${cartCount()} items">${ic('bag', 22)}${cartCount() ? `<b class="cc">${cartCount()}</b>` : ''}</button>`); if (location.hash === '#checkout') render(); },
  'pick-var': v => { ui.variant[ui.last] = v; render(); },
  qty: d => { ui.qty = Math.max(1, Math.min(20, ui.qty + +d)); render(); },
  add: id => { addToCart(id, ui.variant[id] || '', ui.qty); render(); cartDrawer(); },
  buy: id => { addToCart(id, ui.variant[id] || '', ui.qty); go('checkout'); },
  'apply-code': () => { ui.code = ($('#code')?.value || '').trim().toUpperCase(); const f = $('[data-form=checkout]'); $('#csum').innerHTML = sumHTML(f ? new FormData(f).get('ship') : 'standard'); toast(ui.code ? (totals(cartLines(), ui.code).code ? 'Discount applied' : 'That code is not valid for this order') : 'Discount removed'); }
};
function showSave() { const b = $('#savebar'); if (b) b.hidden = false; }

/* ---------- forms ---------- */
const SUB = {
  signup: fd => {
    const e = String(fd.get('email')).trim(), p = String(fd.get('pw'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return $('#serr').textContent = 'Enter a valid email address.';
    if (p.length < 8) return $('#serr').textContent = 'Use at least 8 characters for your password.';
    S.settings.email = e; save(); go('onboarding');
  },
  onboard: fd => { S.store.name = String(fd.get('name')).trim() || 'My Store'; S.store.goals = [...ui.goals]; S.store.onboarded = true; save(); go('admin'); toast('Welcome to Haat, ' + S.store.name); },
  fulfil: (fd, f) => { const o = S.orders.find(x => x.no === +f.dataset.id); const awb = String(fd.get('awb')).trim(); o.fulfill = 'fulfilled'; o.tracking = awb; o.events.push({ t: Date.now(), m: awb ? 'Shipped, tracking ' + awb : 'Marked as fulfilled' }); save(); render(); toast('Order fulfilled'); },
  comment: (fd, f) => { const m = String(fd.get('m')).trim(); if (!m) return; S.orders.find(x => x.no === +f.dataset.id).events.push({ t: Date.now(), m: 'Note: ' + m }); save(); render(); },
  draft: fd => {
    const p = prod(fd.get('pid')), q = Math.max(1, +fd.get('qty') || 1); if (!p) return;
    const items = [{ pid: p.id, title: p.title, kind: p.kind, color: p.color, variant: p.variants[0]?.name || '', price: p.price, qty: q }];
    const no = Math.max(1000, ...S.orders.map(o => o.no)) + 1, T = totals(items, ''), now = Date.now(), due = fd.get('due');
    S.orders.push({ no, date: now, cid: fd.get('cid'), items, ...T, channel: 'Draft order', payment: due ? 'pending' : 'paid', fulfill: 'unfulfilled', ship: 'standard', tracking: '', note: '', events: [{ t: now, m: 'Order created by staff' }, ...(due ? [] : [{ t: now, m: 'Payment of ' + money(T.total) + ' marked as received' }])] });
    save(); closeOv(); go('order-' + no); toast('Order #' + no + ' created');
  },
  product: (fd, f) => {
    const title = String(fd.get('title')).trim(); if (!title) { toast('Add a title before saving'); $('#pt').focus(); return; }
    const price = +fd.get('price'); if (!(price >= 0) || fd.get('price') === '') { toast('Add a price before saving'); $('#pp').focus(); return; }
    const names = String(fd.get('values') || '').split(',').map(s => s.trim()).filter(Boolean);
    const variants = [...new Set(names)].map((n, i) => ({ name: n, price: fd.get('vp-' + i) === '' || fd.get('vp-' + i) == null ? 0 : +fd.get('vp-' + i), stock: Math.max(0, Math.floor(+fd.get('vs-' + i) || 0)) }));
    const data = { title, desc: String(fd.get('desc')), kind: fd.get('kind'), color: fd.get('color'), price, compare: +fd.get('compare') || 0, cost: +fd.get('cost') || 0, sku: String(fd.get('sku')).trim(), status: fd.get('status'), type: String(fd.get('type')).trim(), vendor: String(fd.get('vendor')).trim(), tags: String(fd.get('tags')).split(',').map(s => s.trim()).filter(Boolean), option: variants.length ? String(fd.get('option')).trim() || 'Option' : '', variants, img: ui.pimg || '' };
    data.stock = variants.length ? variants.reduce((a, v) => a + v.stock, 0) : Math.max(0, Math.floor(+fd.get('stock') || 0));
    let id = f.dataset.id;
    if (id) Object.assign(prod(id), data); else { id = 'p' + Date.now().toString(36); S.products.unshift({ id, created: Date.now(), ...data }); }
    S.flags.product = true; save(); toast('Product saved'); go('edit-' + id);
  },
  cust: fd => {
    const name = String(fd.get('name')).trim(), email = String(fd.get('email')).trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return $('#ncerr').textContent = 'Add a name and a valid email.';
    if (S.customers.some(c => c.email.toLowerCase() === email.toLowerCase())) return $('#ncerr').textContent = 'A customer with this email already exists.';
    S.customers.push({ id: 'c' + Date.now().toString(36), name, email, phone: String(fd.get('phone')).trim(), city: String(fd.get('city')).trim() || '—', address: String(fd.get('address')).trim(), created: Date.now() });
    save(); closeOv(); render(); toast('Customer added');
  },
  discount: fd => {
    const code = String(fd.get('code')).trim().toUpperCase().replace(/\s+/g, ''), type = fd.get('type'), value = +fd.get('value') || 0, min = +fd.get('min') || 0;
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return $('#derr').textContent = 'Use 3–20 letters or numbers.';
    if (S.discounts.some(d => d.code === code)) return $('#derr').textContent = 'That code already exists.';
    if (type !== 'ship' && value <= 0) return $('#derr').textContent = 'Enter a value above zero.';
    if (type === 'percent' && value > 100) return $('#derr').textContent = 'A percentage can be at most 100.';
    S.discounts.unshift({ code, type, value, min, active: true }); ui.dform = false; save(); render(); toast(code + ' created');
  },
  settings: fd => {
    const st = S.settings, n = k => Math.max(0, +fd.get(k) || 0);
    S.store.name = String(fd.get('name')).trim() || S.store.name; st.email = String(fd.get('email')).trim(); st.cur = fd.get('cur');
    const pay = !!fd.get('payments'), cod = !!fd.get('cod');
    if (pay || cod) S.flags.payments = true;
    st.payments = pay; st.cod = cod;
    const sh = [n('shipping'), n('express'), n('freeOver')];
    S.flags.shipping = true;
    [st.shipping, st.express, st.freeOver] = sh; st.tax = Math.min(40, n('tax'));
    const dom = String(fd.get('domain')).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (dom && !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(dom)) { toast('That domain does not look right'); $('#s8').focus(); return; }
    st.domain = dom; if (dom) S.flags.domain = true;
    save(); render(); toast('Settings saved');
  },
  news: (fd, f) => { const e = String(fd.get('e')).trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return toast('Enter a valid email'); S.subs++; save(); f.reset(); toast('Subscribed — thank you!'); },
  checkout: (fd, f) => {
    const g = k => String(fd.get(k) || '').trim(), err = m => { $('#cerr').textContent = m; };
    ui.co = Object.fromEntries(['email', 'name', 'phone', 'address', 'city', 'pin'].map(k => [k, g(k)]));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g('email'))) return err('Enter a valid email.');
    if (!g('name')) return err('Enter your full name.');
    const ph = g('phone').replace(/\D/g, '').slice(-10); if (!/^[6-9]\d{9}$/.test(ph)) return err('Enter a 10-digit mobile number.');
    if (!g('address') || !g('city')) return err('Enter your address and city.');
    if (!/^\d{6}$/.test(g('pin'))) return err('Enter a 6-digit PIN code.');
    const pay = fd.get('pay'); if (!pay) return err('Choose a payment method.');
    if (pay === 'card') {
      const num = g('card').replace(/\s/g, '');
      if (num !== '4242424242424242') return err('Test mode accepts only 4242 4242 4242 4242.');
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(g('exp'))) return err('Enter expiry as MM/YY.');
      if (!/^\d{3,4}$/.test(g('cvc'))) return err('Enter the 3-digit CVC.');
    }
    const ls = cartLines();
    for (const l of ls) { const v = l.p.variants.find(x => x.name === l.variant); const st = v ? +v.stock : +l.p.stock; if (st < l.qty) return err(`Only ${st} of ${l.title}${l.variant ? ' (' + l.variant + ')' : ''} left. Update your cart.`); }
    let c = S.customers.find(x => x.email.toLowerCase() === g('email').toLowerCase());
    if (!c) { c = { id: 'c' + Date.now().toString(36), created: Date.now() }; S.customers.push(c); }
    Object.assign(c, { name: g('name'), email: g('email'), phone: g('phone'), address: g('address'), city: g('city'), pin: g('pin') });
    const ship = fd.get('ship') || 'standard', items = ls.map(l => ({ pid: l.pid, title: l.title, kind: l.kind, color: l.color, img: l.img, variant: l.variant, price: l.price, qty: l.qty }));
    const T = totals(items, ui.code, ship), no = Math.max(1000, ...S.orders.map(o => o.no)) + 1, now = Date.now();
    ls.forEach(l => { const v = l.p.variants.find(x => x.name === l.variant); if (v) { v.stock -= l.qty; l.p.stock = stockOf(l.p); } else l.p.stock -= l.qty; });
    S.orders.push({ no, date: now, cid: c.id, items, ...T, channel: 'Online Store', ship, payment: pay === 'card' ? 'paid' : 'pending', fulfill: 'unfulfilled', tracking: '', note: '', events: [{ t: now, m: 'Order placed on Online Store' }, ...(pay === 'card' ? [{ t: now, m: `Payment of ${money(T.total)} captured (test card)` }] : [{ t: now, m: 'Cash on delivery: ' + money(T.total) + ' to collect' }])] });
    S.cart = []; ui.code = ''; ui.ship = ''; S.flags.order = true; save(); go('thanks-' + no);
  }
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('input,select,textarea,label.tg')) return;
  const a = e.target.closest('[data-act]'); if (!a) return;
  const fn = ACT[a.dataset.act]; if (!fn) return;
  const isLink = a.tagName === 'A' && a.getAttribute('href');
  if (!isLink) e.preventDefault();
  fn(a.dataset.id, a, e);
});
document.addEventListener('submit', e => { const f = e.target, fn = SUB[f.dataset.form]; if (fn) { e.preventDefault(); fn(new FormData(f), f); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.chk) {
    const isP = !!$('#ptbl'), rows = isP ? prodFiltered().map(p => p.id) : ordFiltered().map(o => o.no);
    if (t.dataset.chk === 'all') { t.checked ? rows.forEach(r => ui.sel.add(r)) : ui.sel.clear(); }
    else { const k = isP ? t.dataset.chk : +t.dataset.chk; t.checked ? ui.sel.add(k) : ui.sel.delete(k); }
    if (isP) $('#ptbl').innerHTML = prodTable(); else $('#otbl').innerHTML = ordTable();
    return;
  }
  if (t.dataset.ch === 'range') { ui.range = +t.value; render(); return; }
  if (t.dataset.ch === 'sort') { ui.sort = t.value; render(); return; }
  if (t.id === 'pimg' && t.files[0]) {
    const fl = t.files[0]; if (fl.size > 800 * 1024) { toast('That image is over 800 KB — pick a smaller one'); t.value = ''; return; }
    const r = new FileReader(); r.onload = () => { ui.pimg = r.result; pformLive(); showSave(); }; r.readAsDataURL(fl); return;
  }
  if (t.name === 'ship' && t.closest('[data-form=checkout]')) { ui.ship = t.value; $('#csum').innerHTML = sumHTML(t.value); return; }
  if (t.name === 'pay' && $('#cardf')) { $('#cardf').hidden = t.value !== 'card'; return; }
  if (t.dataset.tf) { const k = t.dataset.tf; ui.draft[k] = k === 'featCount' ? +t.value : t.value; ui.tdirty = true; teRefresh(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.q === 'ord') { ui.ordQ = t.value; ui.sel.clear(); $('#otbl').innerHTML = ordTable(); return; }
  if (t.dataset.q === 'prod') { ui.prodQ = t.value; ui.sel.clear(); $('#ptbl').innerHTML = prodTable(); return; }
  if (t.dataset.q === 'cust') { ui.custQ = t.value; $('#ctbl').innerHTML = custTable(); return; }
  if (t.id === 'palq') { ui.palI = 0; palList(); return; }
  if (t.id === 'pw') { const v = t.value, sc = (v.length >= 8) + (v.length >= 12) + /\d/.test(v) + /[^\w]/.test(v) + /[A-Z]/.test(v); const m = $('#meter'); m.style.width = sc * 20 + '%'; m.style.background = sc < 3 ? 'var(--badt)' : sc < 4 ? 'var(--warnt)' : 'var(--okt)'; $('#mtxt').textContent = sc < 3 ? 'Add characters, a number or a symbol to make it stronger.' : sc < 4 ? 'Good. A little longer is even better.' : 'Strong password.'; return; }
  if (t.dataset.tf && t.type !== 'color' && t.tagName !== 'SELECT') { ui.draft[t.dataset.tf] = t.value; ui.tdirty = true; teRefresh(); return; }
  if (t.dataset.tf && t.type === 'color') { ui.draft[t.dataset.tf] = t.value; ui.tdirty = true; teRefresh(); return; }
  const pf = t.closest('#pform');
  if (pf) {
    showSave();
    if (t.name === 'values') {
      const old = $$('#vrows tbody tr').map(r => ({ name: r.querySelector('input[type=hidden]').value, price: r.querySelector('[name^=vp]').value, stock: r.querySelector('[name^=vs]').value }));
      const vals = [...new Set(t.value.split(',').map(s => s.trim()).filter(Boolean))];
      $('#vrows').innerHTML = vrowsHTML(vals, old);
      const st = $('#pst'); st.disabled = vals.length > 0;
    }
    pformLive(); return;
  }
  if (t.closest('#sform')) showSave();
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPal(); return; }
  if (e.key === 'Escape' && !ov.hidden) { closeOv(); return; }
  if ($('#palq') && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
    const its = palItems($('#palq').value);
    if (e.key === 'Enter') { e.preventDefault(); const x = its[ui.palI]; if (x) { closeOv(); go(x.h); } return; }
    e.preventDefault(); ui.palI = (ui.palI + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % Math.max(1, its.length); palList();
  }
});
window.addEventListener('hashchange', () => { if (!ov.hidden) closeOv(); render(); });

S = load();
render();
}
