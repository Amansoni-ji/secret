{
/* Haat — an original commerce platform demo. All data lives in this browser (localStorage). */
const app = document.getElementById('app'), ov = document.getElementById('ov'), toastEl = document.getElementById('toast');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5, KEY = 'haat-demo-v2';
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
  check: 'M5 12l5 5L20 7', ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', back: 'M19 12H5M11 6l-6 6 6 6',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  desk: 'M3 4h18v12H3zM8 20h8M12 16v4', phone: 'M7 2h10v20H7zM11 18h2', copy: 'M8 8h12v12H8zM4 16V4h12',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9zM10 20.5a2.2 2.2 0 0 0 4 0', menu: 'M4 6h16M4 12h16M4 18h16',
  draft: 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h4', cart: 'M3 4h2.2l2.3 11h10.8l2-8H6M9.5 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17.5 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', box: 'M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5L12 12l8.5-4.5M12 12v9',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-1-2-2.5-4-4.5-4a2 2 0 0 0 0 4M12 7c1-2 2.5-4 4.5-4a2 2 0 0 1 0 4',
  doc: 'M6 3h9l4 4v14H6zM9 10h6M9 14h6M9 18h3', bank: 'M3 10l9-6 9 6M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 21h18',
  sec: 'M4 4h16v6H4zM4 14h16v6H4z', out: 'M9 4H4v16h5M16 8l4 4-4 4M20 12H9',
  pal: 'M12 3a9 9 0 1 0 0 18c1 0 1.6-.7 1.6-1.5 0-1.2-1-1.6-1-2.6 0-.9.7-1.4 1.7-1.4H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01'
};
const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const logo = () => `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="13" width="22" height="15" rx="3" fill="currentColor"/><rect x="12" y="19" width="8" height="9" rx="1.5" fill="#4ac26b" opacity=".6"/><path d="M3 12l3-8h20l3 8a3.25 3.25 0 0 1-6.5 0 3.25 3.25 0 0 1-6.5 0 3.25 3.25 0 0 1-6.5 0A3.25 3.25 0 0 1 3 12z" fill="#4ac26b"/></svg><span>haat</span>`;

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
    candle: `${sh}<path d="M50 14q8 10 0 18q-8-8 0-18z" fill="#ffb020"/><path d="M50 22q3 4 0 8q-3-4 0-8z" fill="#fff" opacity=".7"/><line x1="50" y1="31" x2="50" y2="37" stroke="#2a2230" stroke-width="1.6"/><rect x="26" y="36" width="48" height="51" rx="7" fill="${c}"/><ellipse cx="50" cy="38" rx="23" ry="4" fill="#fff" opacity=".5"/>${hl(31, 44, 36)}<rect x="34" y="56" width="32" height="15" rx="2" fill="#fff" opacity=".78"/>`,
    custom: `${sh}<path d="M28 12h44v74l-5.5-4-5.5 4-5.5-4-5.5 4-5.5-4-5.5 4-5.5-4-5.5 4z" fill="${c}"/><path d="M37 27h26M37 37h26M37 47h16" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/><path d="M37 66h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` // a custom amount rung up in Quick sale
  };
  return A[kind] || A.jar;
}
const SAFE_IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const art = (p, cls = '') => p.img && SAFE_IMG.test(p.img)
  ? `<div class="${cls} art" style="--c:${esc(p.color)}"><img src="${esc(p.img)}" alt=""></div>`
  : `<div class="${cls} art" style="--c:${esc(p.color)}"><svg viewBox="0 0 100 100" aria-hidden="true">${artInner(p.kind, esc(p.color))}</svg></div>`;

/* ---------- state ---------- */
let S;
const ui = { ordTab: 'all', ordQ: '', prodTab: 'all', prodQ: '', custQ: '', invQ: '', invPage: 0, catN: 24, sel: new Set(), range: 30, metric: 'sales', step: null, draft: null, device: 'desk', teSel: 'hero', teTab: 'sections', tePage: 'home', tdirty: false, pimg: null, form: null, code: '', gift: '', ckid: '', palI: 0, dform: false, sort: 'new', col: '', variant: {}, qty: 1, last: '', dd: null, gcform: false, newgc: '', bill: 'month' };
const KINDS = ['jar', 'tee', 'mug', 'bag', 'bottle', 'candle'];
const PRESETS = { Monochrome: ['#121212', '#ffffff', '#121212'], Marigold: ['#e2700b', '#fff8ee', '#2a1a0c'], Indigo: ['#2f4ac4', '#f5f6fb', '#141833'], Rose: ['#d23c6a', '#fff4f6', '#2b1019'], Forest: ['#1f6b45', '#f4f7f2', '#13261b'], Sand: ['#1d1d1d', '#f3efe7', '#141414'] };
const FONTS = ['Inter', 'Sora', 'Fraunces', 'DM Sans', 'Space Grotesk'];
const SECNAME = { announce: 'Announcement bar', hero: 'Hero', featured: 'Featured products', banner: 'Image banner', newsletter: 'Newsletter' };
const THEME_NAME = 'Haat Essentials', CUR = { '₹': 'INR', '$': 'USD', '€': 'EUR', '£': 'GBP' };

function seed() {
  const now = Date.now();
  const s = {
    v: 2, store: { name: 'Kesar & Co.', onboarded: false, goals: [] },
    settings: { cur: '₹', email: 'owner@kesar.example', shipping: 79, express: 149, freeOver: 999, tax: 5, payments: false, cod: true, domain: '' },
    flags: { product: false, theme: false, payments: false, shipping: false, domain: false, order: false, guideHidden: false },
    discounts: [
      { code: 'WELCOME10', type: 'percent', value: 10, min: 0, active: true },
      { code: 'FREESHIP', type: 'ship', value: 0, min: 499, active: true },
      { code: 'DIWALI200', type: 'fixed', value: 200, min: 1500, active: false }],
    theme: { primary: '#121212', bg: '#ffffff', ink: '#121212', font: 'Inter', radius: 'sharp', saved: now - 3 * DAY,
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
  s.products[6].stock = 6;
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
  const it = (pid, qty, variant = '') => { const p = s.products.find(x => x.id === pid); return { pid, title: p.title, kind: p.kind, color: p.color, img: '', variant, price: p.price, qty }; };
  s.collections = [
    { id: 'col1', title: 'Kitchen and pantry', desc: 'Spices, oils and pickles from small kitchens.', pids: ['p1', 'p5', 'p7'], created: now - 60 * DAY },
    { id: 'col2', title: 'Wear', desc: 'Hand block-printed and handloom clothing.', pids: ['p2', 'p8'], created: now - 50 * DAY },
    { id: 'col3', title: 'Home and gifting', desc: 'Mugs, candles and totes for the home, or for someone else\'s.', pids: ['p3', 'p4', 'p6'], created: now - 40 * DAY }];
  s.giftcards = [
    { code: 'HAAT-7Q4K-2M9P', initial: 1000, balance: 1000, note: 'Festive giveaway winner', active: true, created: now - 12 * DAY },
    { code: 'HAAT-3HXW-8RTN', initial: 500, balance: 120, note: 'Sorry for the late delivery', active: true, created: now - 34 * DAY }];
  s.posts = [
    { id: 'b1', title: 'How our chai masala is made', status: 'published', created: now - 20 * DAY, body: 'Every Monday we toast whole spices in small iron pans: green cardamom from Idukki, cloves, black pepper, cinnamon bark and dried ginger.\n\nThe spices cool overnight and are ground the next morning, a kilo at a time, so the oils stay in the powder and not on the machine. A pinch of saffron goes into each batch at the very end.\n\nWe pack on the same day and print the grind date on every jar. Use it within three months for the strongest cup.' },
    { id: 'b2', title: 'Meet the block printers of Bagru', status: 'published', created: now - 45 * DAY, body: 'Bagru is a small town outside Jaipur where families have printed cloth by hand for generations.\n\nOur indigo tees are printed by a family workshop that carves its own teak blocks and dyes with natural indigo. Each color is printed, dried in the sun and washed before the next one goes on.\n\nNo two pieces come out quite the same. Small shifts in the print are the mark of a hand, not a fault.' }];
  s.pages = [
    { id: 'g1', title: 'About us', status: 'published', created: now - 90 * DAY, body: 'Kesar & Co. started as a single stall at a Sunday market in Pune, selling chai masala ground that morning.\n\nToday we work with eleven makers across India: spice blenders, block printers, potters, oil pressers and candle makers. We visit every one of them, pay on time, and sell only what we would use at home.' },
    { id: 'g2', title: 'Contact', status: 'published', created: now - 90 * DAY, body: 'Email us at owner@kesar.example and we reply within one working day.\n\nOur studio is in Pune. Visits are by appointment only.' },
    { id: 'g3', title: 'Shipping and returns', status: 'published', created: now - 88 * DAY, body: 'We ship across India within two working days. Standard delivery takes 4 to 6 days and is free on orders over ₹999. Express delivery takes 1 to 2 days.\n\nIf something arrives damaged, write to us within 7 days with a photo and we will replace it or refund you in full. Food items cannot be returned once opened.' }];
  s.drafts = [{ id: 'D1', created: now - 2 * DAY, status: 'open', cid: 'c5', items: [it('p6', 2), it('p3', 1)], code: '', ship: 'standard', note: 'Corporate gift enquiry by phone. Confirm gift wrapping before sending the invoice.' }];
  s.checkouts = [
    { id: 'C1001', date: now - .4 * DAY, email: s.customers[2].email, name: s.customers[2].name, items: [it('p4', 1), it('p1', 2)], recovered: false },
    { id: 'C1002', date: now - 3.2 * DAY, email: 'tara.k@mail.example', name: 'Tara Kapoor', items: [it('p2', 1, 'M')], recovered: false },
    { id: 'C1003', date: now - 8 * DAY, email: s.customers[6].email, name: s.customers[6].name, items: [it('p6', 1)], recovered: true }];
  s.checkouts.forEach(c => c.total = totals(c.items, '').total);
  return s;
}
function fill(d) { if (!d.flags || typeof d.flags !== 'object' || Array.isArray(d.flags)) d.flags = { product: false, theme: false, payments: false, shipping: false, domain: false, order: false, guideHidden: false }; if (!Array.isArray(d.segments)) d.segments = DEFAULT_SEGS(); if (!d.cfg) d.cfg = DEFAULT_CFG(); if (!Array.isArray(d.staff)) d.staff = DEFAULT_STAFF(); if (!Array.isArray(d.locs)) d.locs = DEFAULT_LOCS(); if (!Array.isArray(d.campaigns)) d.campaigns = DEFAULT_CAMPAIGNS(); if (!Array.isArray(d.autos)) d.autos = DEFAULT_AUTOS(); if (!Array.isArray(d.markets)) d.markets = DEFAULT_MARKETS(); ['collections', 'giftcards', 'posts', 'pages', 'drafts', 'checkouts', 'cart', 'orders', 'products', 'customers', 'discounts'].forEach(k => { if (!Array.isArray(d[k])) d[k] = []; }); sinceFirst(d); cleanDiscounts(d); return d; }
/* A discount's numbers are always numbers and its type one of the three, whatever a backup or an old version stored,
   so a screen that shows them never shows anything else */
function cleanDiscounts(d) { if (!Array.isArray(d.discounts)) d.discounts = []; d.discounts = d.discounts.filter(x => x && typeof x === 'object' && typeof x.code === 'string' && x.code);
  d.discounts.forEach(x => { const n = v => { v = +v; return isFinite(v) && v > 0 ? v : 0; }; x.value = n(x.value); x.min = n(x.min); if (!['percent', 'fixed', 'ship'].includes(x.type)) x.type = 'percent'; x.active = x.active === undefined ? true : !!x.active;
    ['starts', 'ends'].forEach(k => { if (!(isFinite(+x[k]) && +x[k] > 0)) delete x[k]; else x[k] = +x[k]; }); if (x.starts && x.ends && x.ends <= x.starts) delete x.ends;
    x.limit = Math.floor(n(x.limit)); if (!x.limit) delete x.limit; if (x.once) x.once = true; else delete x.once; }); }
/* A customer joins with their first order at the latest, so 'Since' and the timeline never show a join date after an order */
function sinceFirst(d) { const f = {}; d.orders.forEach(o => { if (o && o.cid && typeof o.date === 'number' && !(f[o.cid] <= o.date)) f[o.cid] = o.date; }); d.customers.forEach(c => { if (c && f[c.id] < c.created) c.created = f[c.id] - 6e4; }); }
/* ---------- backup and restore: the store lives only in this browser or phone, so let people keep a copy ---------- */
const BK_LAST = 'haat-last-backup';
const backupName = () => 'haat-backup-' + new Date().toISOString().slice(0, 10) + '.json';
function backupText() { return JSON.stringify({ app: 'haat', kind: 'backup', saved: Date.now(), data: S }); }
function lastBackup() { try { return +localStorage.getItem(BK_LAST) || 0; } catch (e) { return 0; } }
function markBackup() { try { localStorage.setItem(BK_LAST, String(Date.now())); } catch (e) {} }
/* The setup guide has the same steps on the web admin and in the phone app, and each ticks itself off as it is done */
const GUIDE = ['product', 'theme', 'payments', 'shipping', 'domain', 'order', 'backup'];
const guideDone = k => k === 'backup' ? lastBackup() > 0 : !!(S.flags && S.flags[k]);
/* Read a backup without applying it: returns { err } or { data, saved, counts } */
function readBackup(text) {
  const bad = { err: 'That file is not a Haat backup' }, dmg = { err: 'That backup is damaged and was not restored' };
  let b; try { b = JSON.parse(text); } catch (e) { return bad; }
  const d = b && b.app === 'haat' && b.kind === 'backup' ? b.data : null, obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(d) || d.v !== 2 || !obj(d.store) || !obj(d.settings)) return bad;
  for (const k of ['products', 'customers', 'orders', 'discounts']) if (!Array.isArray(d[k])) return dmg;
  for (const k of ['collections', 'giftcards', 'posts', 'pages', 'drafts', 'checkouts', 'cart', 'segments', 'staff', 'locs', 'campaigns', 'autos', 'markets']) if (d[k] !== undefined && !Array.isArray(d[k])) return dmg;
  const str = x => typeof x === 'string' && x.length > 0, num = x => typeof x === 'number' && isFinite(x);
  if (!d.products.every(p => obj(p) && str(p.id) && typeof p.title === 'string' && num(p.price) && (p.variants === undefined || Array.isArray(p.variants)) && (p.tags === undefined || Array.isArray(p.tags)))) return dmg;
  if (!d.customers.every(c => obj(c) && str(c.id) && typeof c.name === 'string' && typeof c.email === 'string')) return dmg;
  if (!d.orders.every(o => obj(o) && num(o.no) && num(o.total) && num(o.date) && Array.isArray(o.items) && Array.isArray(o.events) && o.items.every(obj))) return dmg;
  if (!d.discounts.every(x => obj(x) && str(x.code))) return dmg;
  return { data: d, saved: num(b.saved) ? b.saved : 0, counts: [d.products.length, d.orders.length, d.customers.length] };
}
/* Replace the whole store with a checked backup. Missing parts come from the sample store; unsafe photos are dropped. */
function restoreData(d) {
  const keep = seedN, base = seed(); seedN = keep;
  for (const k of Object.keys(base)) if (d[k] === undefined || d[k] === null) d[k] = base[k];
  d.products.forEach(p => { if (p.img && !(typeof p.img === 'string' && SAFE_IMG.test(p.img))) p.img = ''; if (!Array.isArray(p.variants)) p.variants = []; if (!Array.isArray(p.tags)) p.tags = []; });
  const prev = S; S = fill(d); if (!save()) { S = prev; return 'Not enough storage to restore this backup'; }
  return '';
}
/* ---------- packing slip and order summary, shared by the website and the app ---------- */
const SHIPN = { express: 'Express', free: 'Free', pickup: 'Pickup in store' };
function slipHtml(o) {
  const c = cust(o.cid), st = S.store, cell = 'padding:8px 0;border-bottom:1px solid #ddd';
  return `<div class="slip" style="color:#000;font-size:14px;line-height:1.45"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><b style="font-size:18px">${esc(st.name)}</b><div style="color:#555;font-size:13px">Packing slip</div></div><div style="text-align:right;font-size:13px">Order #${o.no}<br>${sdate(o.date)}</div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0"><div><div style="color:#555;font-size:13px">Ship to</div>${c ? `${esc(c.name)}<br>${esc(c.address || '')}<br>${esc(c.city || '')}, India${c.phone ? '<br>' + esc(c.phone) : ''}` : 'Guest'}</div><div><div style="color:#555;font-size:13px">Shipping method</div>${SHIPN[o.ship] || 'Standard'}${o.tracking ? `<br><span style="font-size:13px">${esc(o.carrier || 'Tracking')} ${esc(o.tracking)}</span>` : ''}</div></div>
  <table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left;${cell}">Item</th><th style="text-align:right;${cell}">Quantity</th></tr></thead><tbody>${o.items.map(i => `<tr><td style="${cell}">${esc(i.title)}${i.variant ? ' · ' + esc(i.variant) : ''}</td><td style="text-align:right;${cell}">${+i.qty || 0}</td></tr>`).join('')}</tbody></table>
  ${o.note ? `<p style="margin:14px 0 0;font-size:13px"><b>Note:</b> ${esc(o.note)}</p>` : ''}<p style="color:#555;font-size:13px;margin:16px 0 0;text-align:center">Thank you for shopping with us!</p></div>`;
}
/* plain text for sharing an order with a courier, a packer or the customer */
function orderText(o) {
  const c = cust(o.cid);
  return [`Order #${o.no} · ${S.store.name}`, sdate(o.date), '', ...o.items.map(i => `${+i.qty || 0} × ${i.title}${i.variant ? ' (' + i.variant + ')' : ''}`), '', `Total: ${money(o.total)}${o.payment === 'pending' ? ' (payment pending)' : ''}`,
    ...(c ? ['', 'Ship to:', c.name, c.address || '', (c.city || '') + ', India', ...(c.phone ? [c.phone] : [])] : []), ...(o.tracking ? ['', `Tracking: ${o.carrier ? o.carrier + ' ' : ''}${o.tracking}`] : [])].join('\n');
}
/* the WebView in the Android app ignores window.print(), so the app shell prints instead */
function printPage(title) { if (window.Android && window.Android.print) window.Android.print(title || document.title); else window.print(); }
function downloadText(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
function load() {
  try { const r = localStorage.getItem(KEY); if (r) { const d = JSON.parse(r); if (d && d.v === 2) return fill(d); } } catch (e) { }
  return fill(seed());
}
/* Returns false when the browser refuses to store the data (usually storage full); the warning then stays up instead of being replaced by a success message */
const QUOTA = 5242880; let SLEN = 0;
function storeUse() { if (!SLEN) try { SLEN = (localStorage.getItem(KEY) || '').length; } catch (e) { /* storage blocked */ } return { n: SLEN, pct: Math.min(100, Math.round(SLEN / QUOTA * 100)), mb: (SLEN / 1048576).toFixed(1), of: (QUOTA / 1048576).toFixed(0) }; }
const FULL_MSG = 'Storage is almost full. Save a backup, then remove product photos you do not need.';
function storeMeter() { const u = storeUse(), warn = u.pct >= 80; return `<div class="smeter${warn ? ' warn' : ''}"><div class="smrow"><span>Storage used</span><span>${u.mb} MB of ${u.of} MB (${u.pct}%)</span></div><div class="smbar" role="progressbar" aria-label="Storage used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${u.pct}"><span style="width:${Math.max(2, u.pct)}%"></span></div>${warn ? `<p>${FULL_MSG}</p>` : ''}</div>`; }
function save() { save.n = (save.n || 0) + 1; freshen(); try { const t = JSON.stringify(S); localStorage.setItem(KEY, t); SLEN = t.length; if (!window.HAAT_DATA_ONLY && !save.warned && storeUse().pct >= 80) { save.warned = true; setTimeout(() => toast(FULL_MSG, true), 1200); } return true; } catch (e) { toast('Could not save — storage is full. Remove some product photos and try again.', true); return false; } }

/* ---------- helpers ---------- */
/* WhatsApp: Indian 10-digit numbers get the 91 country code; anything that is not 11-15 digits gets no link */
const waNum = ph => { let d = String(ph || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '0') d = d.slice(1); if (d.length === 10) d = '91' + d; return /^\d{11,15}$/.test(d) ? d : ''; };
const waLink = (ph, text) => { const n = waNum(ph); return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : ''; };
const telNum = ph => String(ph || '').replace(/[^\d+]/g, '');
/* how a product shows in a search engine and in a shared link: its own title, description and web address if the owner set them,
   otherwise ones made from the product. own holds only what the owner typed */
const handleOf = t => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'product';
function seoOf(p) { const s = p && p.seo && typeof p.seo === 'object' ? p.seo : {}, str = v => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
  const own = { title: str(s.title).slice(0, 70), desc: str(s.desc).slice(0, 160), handle: str(s.handle) ? handleOf(s.handle) : '' };
  return { title: own.title || (p && p.title) || 'Product', desc: own.desc || str(p && p.desc).slice(0, 160), handle: own.handle || handleOf(p && p.title), own }; }
const storeHost = () => (S.settings.domain || slug() + '.haat.store');
const prodLink = p => 'https://' + storeHost() + '/products/' + seoOf(p).handle;
/* a receipt to send a customer, line by line, as a text message or an email */
function receiptText(o) {
  const c = cust(o.cid), first = c && c.name ? String(c.name).split(' ')[0] : '';
  const L = [`${first ? 'Hi ' + first + ', h' : 'H'}ere is your receipt from ${S.store.name}.`, '', `Order #${o.no} · ${sdate(o.date)}`, ...o.items.map(i => `${+i.qty || 0} × ${i.title}${i.variant ? ' (' + i.variant + ')' : ''} — ${money(i.price * i.qty)}`), '',
    `Subtotal: ${money(o.sub)}`, ...(o.disc ? [`Discount${o.code ? ' (' + o.code + ')' : ''}: −${money(o.disc)}`] : []), `Shipping: ${o.shipping ? money(o.shipping) : 'Free'}`, `GST: ${money(o.tax)}`, `Total: ${money(o.total)}`,
    o.payment === 'refunded' ? 'Refunded' : o.payment === 'pending' ? 'Payment pending' : 'Paid', ...(o.tracking ? ['', `Tracking: ${o.carrier ? o.carrier + ' ' : ''}${o.tracking}`] : []), '', 'Thank you for shopping with us!'];
  return L.join('\n');
}
function orderMsg(o, c) {
  const hi = 'Hi ' + String(c.name || '').split(' ')[0] + ', ', st = S.store.name;
  if (o.cancelled) return `${hi}your order #${o.no} from ${st} has been cancelled.`;
  if (o.payment === 'pending') return `${hi}your order #${o.no} from ${st} comes to ${money(o.total)}. Reply here and we will send a payment link.`;
  if (o.fulfill === 'fulfilled') return `${hi}your order #${o.no} from ${st} is on its way${o.carrier ? ' with ' + o.carrier : ''}.${o.trackUrl ? ' Track it here: ' + o.trackUrl : o.tracking ? ' Tracking number: ' + o.tracking : ''}`;
  return `${hi}thank you for your order #${o.no} of ${money(o.total)} from ${st}. We will message you when it ships.`;
}
/* one set of rules for adding or editing a customer, used by the website and the app */
function custCheck(c, selfId) {
  if (!c.name) return 'Add a name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return 'Enter a valid email';
  if (S.customers.some(x => x.id !== selfId && String(x.email).toLowerCase() === c.email.toLowerCase())) return 'A customer with this email already exists';
  if (c.phone && !/^\+?[\d\s()-]{7,20}$/.test(c.phone)) return 'Enter a phone number using digits only';
  return '';
}
const contactHtml = (c, msg) => { const t = telNum(c.phone), w = waLink(c.phone, msg); return `<a class="lnk" href="mailto:${esc(c.email)}">${esc(c.email)}</a>${t ? `<br><a class="lnk" href="tel:${esc(t)}">${esc(c.phone)}</a>` : ''}${w ? `<br><a class="btn sm" style="margin-top:8px" href="${esc(w)}" target="_blank" rel="noopener">Message on WhatsApp</a>` : ''}`; };
/* one number format each for whole rupees and for paise, made once: lists and charts format hundreds of amounts */
const NF = {};
function money(n) { const v = Math.round(n * 100) / 100, f = v % 1 ? 2 : 0; return ((S && S.settings.cur) || '₹') + (NF[f] || (NF[f] = new Intl.NumberFormat('en-IN', { minimumFractionDigits: f, maximumFractionDigits: f }))).format(v); }
/* Date formatters are built once and reused: building one per call made long lists slow on phones */
const DTF = {};
const fmtd = (t, o, loc = 'en-IN') => { const k = loc + JSON.stringify(o); return (DTF[k] || (DTF[k] = new Intl.DateTimeFormat(loc, o))).format(t); };
const tm = t => fmtd(t, { hour: 'numeric', minute: '2-digit' });
function fdate(t) {
  const n = Date.now(), d0 = sod(n);
  if (t >= d0) return 'Today at ' + tm(t);
  if (t >= d0 - DAY) return 'Yesterday at ' + tm(t);
  const d = new Date(t);
  return fmtd(t, { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }) + ', ' + tm(t);
}
const sdate = t => fmtd(t, { day: 'numeric', month: 'short' });
/* Look-ups by id are used for every row of every list, so keep an index instead of scanning the whole list each time.
   The index rebuilds itself when the list is replaced or grows or shrinks, and checks every hit against the live list. */
const IDX = {};
function byId(key, id) {
  const a = S[key]; if (!Array.isArray(a)) return undefined;
  let c = IDX[key];
  if (!c || c.a !== a || c.n !== a.length) { c = IDX[key] = { a, n: a.length, m: new Map() }; a.forEach((x, i) => { if (x && !c.m.has(x.id)) c.m.set(x.id, i); }); }
  const i = c.m.get(id); if (i === undefined) return undefined;
  const x = a[i]; if (x && x.id === id) return x;
  IDX[key] = null; return a.find(y => y && y.id === id);
}
const prod = id => byId('products', id);
const cust = id => byId('customers', id);
const initials = n => (n || 'S').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const itemsCount = o => o.items.reduce((a, i) => a + i.qty, 0);
/* A discount can have dates and limits, as in the reference app: it starts on a day, can end on a day, can be used a set number of
   times in all and once by each customer. Its state says whether a customer can use it now; paused is the owner's own switch */
const discUses = code => (S.orders || []).filter(o => o.code === code && !o.cancelled).length;
const usedBy = (cid, code) => !!cid && (S.orders || []).some(o => o.cid === cid && o.code === code && !o.cancelled);
function discState(d, now = Date.now()) {
  if (!d.active) return 'paused';
  if (d.starts && d.starts > now) return 'scheduled';
  if ((d.ends && d.ends <= now) || (d.limit && discUses(d.code) >= d.limit)) return 'expired';
  return 'active';
}
const DSTATE = { active: 'Active', scheduled: 'Scheduled', expired: 'Expired', paused: 'Paused' };
/* the dates and limits in a few words: 'From 15 Dec until 31 Dec', '100 uses in all', 'One use per customer' */
function discRules(d) { const r = [], yr = t => fmtd(t, { day: 'numeric', month: 'short', ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
  if (d.starts && d.ends) r.push(`From ${yr(d.starts)} until ${yr(d.ends - 1)}`); else if (d.starts && d.starts > Date.now()) r.push(`Starts ${yr(d.starts)}`); else if (d.ends) r.push(`Until ${yr(d.ends - 1)}`);
  if (d.limit) r.push(`${d.limit} ${d.limit === 1 ? 'use' : 'uses'} in all`); if (d.once) r.push('One use per customer'); return r; }
/* why a code can't be used on this cart now, in words for the person at the till or checkout; '' when it can */
function discWhy(code, items, cid, who = 'This customer has') {
  const d = code ? S.discounts.find(x => x.code === String(code).toUpperCase()) : null; if (!d) return 'There is no discount with that code';
  const s = discState(d), sub = items.reduce((a, it) => a + it.price * it.qty, 0);
  if (s === 'paused') return `${d.code} is paused`;
  if (s === 'scheduled') return `${d.code} starts on ${fmtd(d.starts, { day: 'numeric', month: 'short' })}`;
  if (s === 'expired') return d.ends && d.ends <= Date.now() ? `${d.code} ended on ${fmtd(d.ends - 1, { day: 'numeric', month: 'short' })}` : `${d.code} has been used as many times as it can be`;
  if (d.once && usedBy(cid, d.code)) return `${who} already used ${d.code}`;
  if (d.min && sub < d.min) return `Add ${money(d.min - sub)} more to use ${d.code}`;
  return '';
}
function totals(items, code, ship = 'standard', cid) {
  const st = S.settings, sub = items.reduce((a, it) => a + it.price * it.qty, 0);
  const d = code ? S.discounts.find(x => x.code === String(code).toUpperCase() && discState(x) === 'active') : null;
  let disc = 0, free = false; const ok = d && sub >= (d.min || 0) && !(d.once && usedBy(cid, d.code));
  if (ok) { if (d.type === 'percent') disc = Math.round(sub * d.value / 100); else if (d.type === 'fixed') disc = Math.min(sub, d.value); else free = true; }
  let shipping = ship === 'free' ? 0 : ship === 'express' ? st.express : (sub - disc >= st.freeOver ? 0 : st.shipping);
  if (free && ship === 'standard') shipping = 0;
  if (!items.length) shipping = 0;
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
  return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--viz)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
}
function toast(m, sticky) { if (!sticky && Date.now() < (toast.hold || 0)) return; toast.hold = sticky ? Date.now() + 5000 : 0; toastEl.classList.remove('act'); toastEl.textContent = m; toastEl.classList.toggle('bad', !!sticky); toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on'), sticky ? 5000 : 2600); }
if (!window.HAAT_DATA_ONLY && window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyWTheme());
if (!window.HAAT_DATA_ONLY) ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => { toast.hold = 0; }, true)); // an error holds the toast only until the next click or key
function modal(html, cls = '') {
  if (ov.hidden) modal.ret = document.activeElement;
  ov.innerHTML = `<div class="scrim" data-act="close"></div><div class="mdl ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  ov.hidden = false; nameDialog(ov.querySelector('.mdl'), { menu: 'Account menu', pal: 'Search' }[cls.trim()] || 'Dialog');
  focusIn(ov.querySelector('.mdl'));
}
/* keyboard: Tab and Shift+Tab stay inside an open dialog */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function trapTab(e, root) { if (e.key !== 'Tab' || !root) return; const f = [...root.querySelectorAll(FOCUSABLE)].filter(x => x.getClientRects().length); if (!f.length) { e.preventDefault(); return; }
  const a = f[0], z = f[f.length - 1], cur = document.activeElement; if (e.shiftKey && (cur === a || !root.contains(cur))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && (cur === z || !root.contains(cur))) { e.preventDefault(); a.focus(); } }
/* focus goes into a dialog when it opens and back to what opened it when it closes */
function focusIn(root) { if (!root) return; const f = root.querySelector('[autofocus]') || root.querySelector('input:not([type=hidden]):not([hidden]),select,textarea'); if (f) { f.focus(); return; } root.setAttribute('tabindex', '-1'); root.focus({ preventScroll: true }); }
function focusBack(el) { if (el && el.isConnected && el.getClientRects().length) el.focus({ preventScroll: true }); }
/* gives a dialog an accessible name: its heading if it has one, otherwise the fallback */
function nameDialog(d, fallback) { if (!d) return; const h = d.querySelector('h1,h2,h3,.ph .c'); if (h && h.textContent.trim()) { h.id = h.id || 'dlg-t'; d.setAttribute('aria-labelledby', h.id); d.removeAttribute('aria-label'); } else { d.removeAttribute('aria-labelledby'); d.setAttribute('aria-label', fallback); } }
function closeOv() { const was = !ov.hidden; ov.innerHTML = ''; ov.hidden = true; if (was) focusBack(modal.ret); modal.ret = null; }
/* Undo: keep a copy of the store from just before a destructive action and offer it in the toast for a few seconds.
   Any later save makes the copy stale, so Undo then refuses instead of throwing away newer changes. */
function undoable(fn) {
  const snap = JSON.stringify(S), n0 = save.n || 0; fn();
  if ((save.n || 0) === n0 || !toastEl.classList.contains('on') || toastEl.classList.contains('bad')) return;
  const n = save.n, b = document.createElement('button'); b.type = 'button'; b.className = 'undo'; b.textContent = 'Undo';
  toastEl.append(b); toastEl.classList.add('act'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on', 'act'), 7000);
  b.onclick = () => {
    if ((save.n || 0) !== n) return toast('Can’t undo after another change', true);
    const cur = S; S = JSON.parse(snap); if (!save()) { S = cur; return; }
    ui.sel.clear(); render(); toast('Undone');
  };
}
/* Phone photos are several MB. Shrink to at most 900px on the long side as JPEG so they fit in browser storage. */
function shrinkImage(file, max = 900) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type || 'image/')) return rej(new Error('Use a JPEG, PNG or WebP photo'));
    if (file.size > 30 * 1024 * 1024) return rej(new Error('That photo is over 30 MB'));
    const r = new FileReader(); r.onerror = () => rej(new Error('Could not read that photo'));
    r.onload = () => {
      const im = new Image(); im.onerror = () => rej(new Error('That file is not a usable image'));
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight, 1)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        let q = .82, d = c.toDataURL('image/jpeg', q); while (d.length > 260000 && q > .45) { q -= .12; d = c.toDataURL('image/jpeg', q); }
        SAFE_IMG.test(d) ? res(d) : rej(new Error('That file is not a usable image'));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
function confirmBox(title, text, ok, fn) {
  ui.confirm = fn;
  modal(`<h2>${esc(title)}</h2><p class="mute" style="margin:0">${esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Cancel</button><button class="btn ${/^(Delete|Refund|Reset)/.test(ok) ? 'crit' : 'acc'}" data-act="confirm-ok">${esc(ok)}</button></div>`);
}
const payPill = o => o.voided ? '<span class="pill full">Voided</span>' : o.payment === 'paid' ? (o.refundedAmt ? '<span class="pill full">Partially refunded</span>' : '<span class="pill full">Paid</span>') : o.payment === 'pending' ? '<span class="pill ora half">Payment pending</span>' : '<span class="pill full">Refunded</span>';
const fulPill = o => o.fulfill === 'fulfilled' ? '<span class="pill full">Fulfilled</span>' : '<span class="pill warn ring">Unfulfilled</span>';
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
    el.querySelector('svg').innerHTML = `<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--viz)" stop-opacity=".16"/><stop offset="1" stop-color="var(--viz)" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#ga)"/>${prev ? `<path d="${line(prev)}" fill="none" stroke="var(--viz2)" stroke-width="1.5" stroke-dasharray="4 4"/>` : ''}<path d="${line(cur)}" fill="none" stroke="var(--viz)" stroke-width="2"/><line class="hl" x1="0" x2="0" y1="${pad.t}" y2="${H - pad.b}" stroke="var(--ink)" stroke-opacity=".25" visibility="hidden"/>`;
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
function scaleMock(m, s, w = 1200) { if (!m || !s) return; const ro = new ResizeObserver(() => { s.style.transform = `scale(${m.clientWidth / w})`; }); ro.observe(m); obs.push(ro); }
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const slug = () => S.store.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'store';
function vLanding() {
  const F = [['tag', 'Products and inventory', 'Variants, pricing, cost and margin, collections, and stock that counts down with every sale.', 'admin-products'],
    ['orders', 'Orders and fulfillment', 'Draft orders, bulk fulfillment, tracking numbers, refunds and a timeline on every order.', 'admin-orders'],
    ['brush', 'Storefront editor', 'Reorder sections, pick colors and fonts, preview desktop and phone, then publish.', 'admin-online'],
    ['bag', 'Checkout that converts', 'Shipping rates, GST, discount codes, gift cards, cash on delivery and test card payments.', 'shop'],
    ['bars', 'Analytics and finance', 'Sales against the previous period, channel and product breakdowns, payouts and fees.', 'admin-analytics'],
    ['cart', 'Recover lost sales', 'See checkouts that were started but not finished, and send the shopper a reminder.', 'admin-checkouts']];
  const yr = ui.bill === 'year';
  const plans = [['Starter', 499, 'For your first shop', ['Online store and checkout', 'Up to 100 products', 'Discount codes and gift cards'], false],
    ['Grow', 1499, 'For a shop that ships every day', ['Everything in Starter', 'Unlimited products', 'Analytics and finance reports', 'Staff accounts (3)'], true],
    ['Scale', 4999, 'For brands on several channels', ['Everything in Grow', 'Wholesale catalogs', 'Priority support', 'Staff accounts (15)'], false]];
  return [`<div class="lp">
  <header class="lphd band"><a class="logo" href="#home" aria-label="Haat home">${logo()}</a><nav aria-label="Site"><button data-act="jump" data-id="features">Features</button><button data-act="jump" data-id="pricing">Pricing</button><a href="#shop">Demo store</a></nav><div class="sp"></div><a class="login" href="#admin">Log in</a><a class="wpill sm" href="#signup">Start for free</a></header><main>
  <section class="band" style="padding-top:0"><div class="lhero">
    <div><h1>Open your shop tonight. Sell everywhere tomorrow.</h1>
    <p>Haat gives makers and small brands a storefront, checkout, orders, inventory and analytics in one place.</p>
    <div class="row" style="gap:12px"><a class="wpill" href="#signup">Start for free</a><a class="wpill o" href="#shop">See the demo store</a></div>
    <div class="note">14 days free, no card needed. This is a working demo: everything you do stays in your browser.</div></div>
    <div class="herowrap"><div class="mock" id="mock"><div class="bar"><i></i><i></i><i></i><span>${esc(slug())}.haat.store</span></div><div class="scaler" id="scaler">${sf(S.theme, { preview: true })}</div></div>
    <div class="ping"><div class="dot">${ic('bag', 20)}</div><div><b>New order #${nextNo()}</b>${money(1248)} · Online Store</div></div></div>
  </div></section>
  <section class="band feat" id="features"><div class="in"><span class="eyebrow">Everything included</span><h2>Everything a small shop needs, already wired together</h2>
  <div class="fgrid">${F.map(([i, t, d, h]) => `<div class="fcard"><div class="fi">${ic(i, 22)}</div><h3>${t}</h3><p>${d}</p><a href="#${h}">Open it →</a></div>`).join('')}</div></div></section>
  <section class="band steps"><div class="in"><h2>From idea to first order in three steps</h2><div class="sgrid">
  <div><span>1</span><b>Add products</b>Photos or illustrations, prices, sizes and stock.</div><div><span>2</span><b>Make the store yours</b>Pick a palette and font, write your story, reorder sections.</div><div><span>3</span><b>Get paid and ship</b>Take the order, fulfill it with tracking, watch the numbers move.</div></div></div></section>
  <section class="band price" id="pricing"><div class="in"><h2>Pick a plan that grows with you</h2>
  <div class="billtog" role="group" aria-label="Billing period"><button data-act="bill" data-id="month" class="${yr ? '' : 'on'}" aria-pressed="${!yr}">Pay monthly</button><button data-act="bill" data-id="year" class="${yr ? 'on' : ''}" aria-pressed="${yr}">Pay yearly <small>save 25%</small></button></div>
  <div class="pgrid">${plans.map(([n, a, d, f, hot]) => `<div class="plan ${hot ? 'hot' : ''}">${hot ? '<span class="tagl">Most popular</span>' : ''}<b class="pn">${n}</b><span class="pd">${d}</span><div class="amt">${inr(yr ? a * .75 : a)}<small> /month</small></div><span class="pd">${yr ? 'Billed yearly as ' + inr(a * .75 * 12) : 'Billed every month'}</span><ul>${f.map(x => `<li>${ic('check', 16)}${x}</li>`).join('')}</ul><a class="wpill ${hot ? '' : 'k'}" href="#signup" style="margin-top:auto">Start free trial</a></div>`).join('')}</div>
  <p class="pd" style="margin-top:16px">Plans and prices are part of this demo product.</p></div></section>
  </main><footer class="band lpft"><a class="logo" href="#home" aria-label="Haat home">${logo()}</a><span>A demo commerce platform. No real payments are taken.</span><div class="sp"></div><a href="#admin">Admin</a><a href="#shop">Store</a><a href="#signup">Start for free</a></footer></div>`,
  () => scaleMock($('#mock'), $('#scaler'))];
}

/* ---------- auth ---------- */
function vSignup() {
  return [`<main class="auth"><form class="acard" data-form="signup" novalidate><a class="logo" href="#home" aria-label="Haat home">${logo()}</a><div><h1>Create a Haat account</h1><p class="mute" style="margin:4px 0 0">One last step before starting your free trial.</p></div>
  <div><label for="em">Email</label><input id="em" name="email" type="email" autocomplete="email" required value="${esc(S.settings.email)}"></div>
  <div><label for="pw">Password</label><input id="pw" name="pw" type="password" autocomplete="new-password" required><div class="meter" style="margin-top:8px"><i id="meter"></i></div><p class="sm mute" id="mtxt" style="margin:6px 0 0">Use 8 or more characters with a number or symbol.</p></div>
  <p class="err" id="serr"></p><button class="btn acc big">Create Haat account</button>
  <p class="sm mute" style="margin:0">Demo only: no account is created on a server and your password is not stored.</p>
  <p style="margin:0">Already have an account? <a class="lnk" href="#admin">Log in →</a></p></form></main>`];
}
function vOnboard() {
  const G = [['Sell online', 'store'], ['Sell in person', 'user'], ['Sell digital products', 'doc'], ['Move an existing store', 'ext'], ['Sell wholesale', 'box']];
  ui.goals = ui.goals || new Set(['Sell online']);
  return [`<main class="auth"><form class="acard wide" data-form="onboard"><a class="logo" href="#home" aria-label="Haat home">${logo()}</a><div><h1>Where would you like to sell?</h1><p class="mute" style="margin:4px 0 0">Pick all that apply. We'll tailor your setup guide.</p></div>
  <div class="tiles">${G.map(([g, i]) => `<button type="button" class="tile ${ui.goals.has(g) ? 'on' : ''}" data-act="goal" data-id="${g}" aria-pressed="${ui.goals.has(g)}">${ic(i, 20)}<span>${g}</span><i class="ck">${ui.goals.has(g) ? ic('check', 12) : ''}</i></button>`).join('')}</div>
  <div><label for="sn">Store name</label><input id="sn" name="name" placeholder="My store" value="${S.store.onboarded ? esc(S.store.name) : ''}" maxlength="40"></div>
  <div class="row" style="justify-content:space-between"><button type="button" class="linkbtn" data-act="skip-onb">Skip all</button><button class="btn acc big">Next</button></div></form></main>`];
}

/* ---------- admin shell ---------- */
const NAV = [
  ['admin', 'home', 'Home'],
  ['admin-orders', 'orders', 'Orders', 'unf', [['admin-drafts', 'Drafts'], ['admin-checkouts', 'Abandoned checkouts']]],
  ['admin-products', 'tag', 'Products', '', [['admin-collections', 'Collections'], ['admin-inventory', 'Inventory'], ['admin-giftcards', 'Gift cards']]],
  ['admin-customers', 'user', 'Customers', '', [['admin-segments', 'Segments']]], ['admin-marketing', 'mkt', 'Marketing', '', [['admin-campaigns', 'Campaigns'], ['admin-automations', 'Automations']]], ['admin-discounts', 'pct', 'Discounts'], ['admin-markets', 'globe', 'Markets'], ['admin-finance', 'bank', 'Finance'], ['admin-analytics', 'bars', 'Analytics', '', [['admin-reports', 'Reports'], ['admin-live', 'Live View']]]];
const CHAN = ['admin-online', 'store', 'Online Store', '', [['admin-blog', 'Blog posts'], ['admin-pages', 'Pages']]];
function shell(cur, inner) {
  const unf = S.orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded').length, al = alertsList().length;
  const item = ([h, i, t, n, subs = []]) => {
    const inSub = subs.some(s => s[0] === cur), open = cur === h || inSub;
    return `<a href="#${h}" class="${cur === h ? 'on' : inSub ? 'par' : ''}" ${cur === h ? 'aria-current="page"' : ''}>${ic(i, 18)}${t}${n === 'unf' && unf ? `<span class="n">${unf}</span>` : ''}</a>${open ? subs.map(([sh, st]) => `<a href="#${sh}" class="sub ${cur === sh ? 'on' : ''}" ${cur === sh ? 'aria-current="page"' : ''}>${st}</a>`).join('') : ''}`;
  };
  return `<div class="adm2"><header class="tb"><div class="l"><button class="tbic menu" data-act="nav" aria-label="Menu">${ic('menu', 20)}</button><a class="logo" href="#admin" aria-label="Haat admin home">${logo()}</a></div>
  <div class="c"><button class="tsrch" data-act="pal">${ic('search', 16)}<span>Search</span><kbd>Ctrl K</kbd></button>
  <div id="savebar" class="savebar"><span>Unsaved changes</span><button class="btn sm ghost" data-act="discard">Discard</button><button class="btn sm" data-act="savebar">Save</button></div></div>
  <div class="r"><button class="tbic" data-act="alerts" aria-label="Alerts${al ? ', ' + al + ' new' : ''}">${ic('bell', 20)}${al ? '<i class="dot"></i>' : ''}</button><button class="tbacc" data-act="acct" aria-haspopup="dialog"><span class="av" aria-hidden="true">${esc(initials(S.store.name))}</span><span class="nm">${esc(S.store.name)}</span><span class="sro">, account menu</span></button></div></header>
  <div class="frame"><aside class="side2" aria-label="Main"><nav aria-label="Admin">${NAV.map(item).join('')}
  <div class="nh">Sales channels</div><div class="chan">${item(CHAN)}<a class="eye" href="#shop" aria-label="View your online store" title="View your online store">${ic('eye', 16)}</a></div><div class="chan">${item(POSCH)}</div></nav>
  <div class="sp"></div><a href="#admin-settings" class="${cur === 'admin-settings' ? 'on' : ''}">${ic('gear', 18)}Settings</a></aside>
  <main class="pg${/^(admin$|order-|draft-|edit-|product-new|customer-|collection-|segment-|campaign-|automation-|market-|post-|webpage-)/.test(location.hash.slice(1)) ? ' nar' : ''}">${inner}</main></div><div class="navscrim" data-act="nav"></div></div>`;
}

/* ---------- dashboard ---------- */
function vDash() {
  const r = ui.range, cur = stats(r), prev = stats(r, r), m = METRICS[ui.metric];
  const h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const unf = S.orders.filter(o => o.fulfill === 'unfulfilled' && o.payment !== 'refunded').length, pend = S.orders.filter(o => o.payment === 'pending').length;
  const F = S.flags;
  const steps = [['product', 'Add or edit a product', 'Write a description, set a price and stock. Saved products show in your store right away.', 'product-new', 'Add product'],
    ['theme', 'Customize your online store', 'Choose colors and a font, write your hero text and reorder sections.', 'admin-online', 'Customize theme'],
    ['payments', 'Set up payments', 'Turn on test card payments and cash on delivery for checkout.', 'settings-payments', 'Set up payments'],
    ['shipping', 'Review shipping rates', 'Check standard and express rates and your free-shipping threshold.', 'settings-shipping', 'Review rates'],
    ['domain', 'Connect a domain', 'Give your store an address customers remember.', 'settings-domains', 'Add domain'],
    ['order', 'Place a test order', 'Buy something from your own store to see the whole flow end to end.', 'shop', 'Open store'],
    ['backup', 'Back up your store', 'Your store is kept in this browser. Save a backup file now and then, so you can bring everything back on a new computer or phone.', 'settings-demo', 'Back up now']];
  const done = GUIDE.filter(guideDone).length;
  const open = ui.step ?? (steps.find(s => !guideDone(s[0])) || [])[0];
  const recent = [...S.orders].sort((a, b) => b.date - a.date).slice(0, 5);
  const top = topProducts(cur.os).slice(0, 4), tmax = Math.max(1, ...top.map(t => t.sales));
  return [shell('admin', `<div class="ph"><h1 class="greet">${greet}, ${esc(S.store.name)}</h1><div class="sp"></div>
  <select data-ch="range" aria-label="Date range" style="width:auto">${[7, 30, 90].map(d => `<option value="${d}" ${d === r ? 'selected' : ''}>Last ${d} days</option>`).join('')}</select></div>
  <div class="actchips">${unf ? `<a class="btn sm" href="#admin-orders" data-act="otab" data-id="unfulfilled">${ic('truck', 16)}Fulfill ${unf} order${unf > 1 ? 's' : ''}</a>` : ''}${pend ? `<a class="btn sm" href="#admin-orders" data-act="otab" data-id="unpaid">Capture ${pend} payment${pend > 1 ? 's' : ''}</a>` : ''}<a class="btn sm" href="#product-new">${ic('plus', 16)}Add product</a></div>
  <div class="card np"><div class="kpis">${Object.entries(METRICS).map(([k, [l, f, d, fm]]) => `<button class="kpi ${k === ui.metric ? 'on' : ''}" data-act="metric" data-id="${k}"><span class="l">${l}</span><span class="v">${fm(f(cur))}</span>${chg(f(cur), f(prev))}${spark(cur.byDay.map(d))}</button>`).join('')}</div>
  <div style="padding:14px 8px 0">${figHTML('dchart', 280)}</div><div class="legend"><span><i></i>Last ${r} days</span><span><i class="pv"></i>Previous ${r} days</span></div></div>
  ${F.guideHidden ? '' : `<div class="card guide"><div class="row"><h2 style="margin:0">Setup guide</h2><div class="sp"></div><span class="sm mute">${done} of ${steps.length} done</span><div class="bar"><i style="width:${done / steps.length * 100}%"></i></div>${done === steps.length ? '<button class="btn sm" data-act="hideguide">Dismiss</button>' : ''}</div>
  <p class="mute sm" style="margin:6px 0 10px">Steps tick themselves off as you do them.</p>
  ${steps.map(([k, t, d, h, b]) => `<div class="step ${guideDone(k) ? 'done' : ''}"><button data-act="step" data-id="${k}" aria-expanded="${open === k}"><span class="ck">${guideDone(k) ? ic('check', 13) : ''}</span><span>${t}</span></button>${open === k ? `<div class="body"><p>${d}</p><a class="btn dk sm" href="#${h}">${b}</a></div>` : ''}</div>`).join('')}</div>`}
  <div class="grid2"><div class="card"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">Recent orders</h2><div class="sp"></div><a href="#admin-orders" class="sm">View all</a></div>
  ${recent.map(o => `<a class="line" href="#order-${o.no}" style="text-decoration:none"><b>#${o.no}</b><span class="mute sm">${esc(cust(o.cid)?.name || 'Guest')}</span><div class="sp"></div>${fulPill(o)}<b style="white-space:nowrap">${money(o.total)}</b></a>`).join('')}</div>
  <div class="card"><h2>Top products · last ${r} days</h2>${top.length ? top.map(t => `<div class="hbar"><span>${esc(t.title)}</span><b>${money(t.sales)}</b><div class="tr"><i style="width:${t.sales / tmax * 100}%"></i></div></div>`).join('') : '<p class="mute">No sales in this period yet.</p>'}</div></div>`),
  () => chart($('#dchart'), cur.byDay.map(METRICS[ui.metric][2]), prev.byDay.map(METRICS[ui.metric][2]), cur.byDay.map(d => sdate(d.ds)), m[3])];
}
function topProducts(os) {
  const t = {}; os.filter(o => o.payment !== 'refunded').forEach(o => o.items.forEach(i => { const k = i.pid || 'custom:' + i.title; t[k] = t[k] || { title: i.title, sales: 0, qty: 0 }; t[k].sales += i.price * i.qty; t[k].qty += i.qty; }));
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
  const R = idxRows('ord', ordFiltered()), rows = R.page, all = rows.length && rows.every(o => ui.sel.has(o.no));
  return `${idxBar('ord')}${ui.sel.size ? `<div class="bulk"><span>${ui.sel.size} selected</span><button class="btn sm" data-act="bulk-ful">Mark as fulfilled</button><button class="btn sm" data-act="bulk-paid">Mark as paid</button><button class="btn sm ghost" data-act="bulk-clear">Clear</button></div>` : ''}
  <div class="scroll"><table><thead><tr><th style="width:36px"><input type="checkbox" data-chk="all" ${all ? 'checked' : ''} aria-label="Select all"></th><th>Order</th><th>Date</th><th>Customer</th><th>Channel</th><th class="num">Total</th><th>Payment</th><th>Fulfillment</th><th class="num">Items</th></tr></thead>
  <tbody>${rows.length ? rows.map(o => `<tr class="lk ${o.payment === 'refunded' ? 'void' : ''}" data-act="go" data-id="order-${o.no}"><td><input type="checkbox" data-chk="${o.no}" ${ui.sel.has(o.no) ? 'checked' : ''} aria-label="Select #${o.no}"></td><td><b>#${o.no}</b></td><td style="white-space:nowrap">${fdate(o.date)}</td><td>${esc(cust(o.cid)?.name || 'Guest')}</td><td>${esc(o.channel)}</td><td class="num">${money(o.total)}</td><td>${payPill(o)}</td><td>${fulPill(o)}</td><td class="num">${itemsCount(o)}</td></tr>`).join('') : `<tr><td colspan="9"><div class="empty">No orders match. Try another tab or search.</div></td></tr>`}</tbody></table></div>${R.pager}`;
}
function vOrders() {
  const s = stats(7), p = stats(7, 7);
  return [shell('admin-orders', `<div class="ph"><h1 class="ti">${ic('orders', 20)}Orders</h1><div class="sp"></div><button class="btn" data-act="csv-orders">Export</button><a class="btn dk" href="#draft-new">Create order</a></div>
  <div class="card np"><div class="kpis" style="border:0">${[['Orders · 7 days', s.orders, p.orders], ['Items ordered', s.items, p.items], ['Returns', s.ret, p.ret, 1], ['Orders fulfilled', s.fulfilled, p.fulfilled]].map(([l, v, pv, mo]) => `<div class="kpi" style="cursor:default"><span class="l">${l}</span><span class="v">${mo ? money(v) : v}</span>${chg(v, pv)}</div>`).join('')}</div></div>
  <div class="card np"><div class="tabs">${[['all', 'All'], ['unfulfilled', 'Unfulfilled'], ['unpaid', 'Unpaid'], ['fulfilled', 'Fulfilled']].map(([k, l]) => `<button class="tab ${ui.ordTab === k ? 'on' : ''}" data-act="otab" data-id="${k}">${l}</button>`).join('')}
  <label class="q" style="margin:0">${ic('search', 16)}<input data-q="ord" value="${esc(ui.ordQ)}" placeholder="Search order, customer or channel" aria-label="Search orders"></label></div><div id="otbl">${ordTable()}</div></div>`)];
}
function vOrder(no) {
  const o = S.orders.find(x => x.no === no); if (!o) return vMissing('Order not found', 'admin-orders');
  const c = cust(o.cid), cOrders = S.orders.filter(x => x.cid === o.cid).length;
  return [shell('admin-orders', `<div class="ph"><a class="bk" href="#admin-orders" aria-label="Back to orders">${ic('back')}</a><h1>#${o.no}</h1>${o.cancelled ? '<span class="pill">Canceled</span>' : ''}${payPill(o)}${fulPill(o)}<span class="mute sm">${fdate(o.date)} · ${esc(o.channel)}</span><div class="sp"></div>
  ${o.payment === 'paid' ? `<button class="btn" data-act="refund" data-id="${o.no}">Refund</button>` : ''}<button class="btn" data-act="slip" data-id="${o.no}">Print</button>
  <div class="popw"><button class="btn" data-act="pop" aria-haspopup="menu">More actions ${ic('down', 14)}</button><div class="pop" role="menu" hidden><button role="menuitem" data-act="odup" data-id="${o.no}">${ic('layers', 16)}Duplicate</button><button role="menuitem" data-act="slip" data-id="${o.no}">${ic('doc', 16)}Print packing slip</button>${o.cancelled || o.fulfill === 'fulfilled' ? '' : `<button role="menuitem" class="red" data-act="ocancel" data-id="${o.no}">${ic('x', 16)}Cancel order</button>`}</div></div></div>
  <div class="two"><div>
  <div class="card"><div class="row" style="margin-bottom:6px">${fulPill(o)}<span class="mute sm">${itemsCount(o)} item${itemsCount(o) > 1 ? 's' : ''} · ${o.ship === 'pickup' ? 'Sold in person' : (({ express: 'Express', free: 'Free' })[o.ship] || 'Standard') + ' shipping'}</span></div>
  ${o.items.map(i => `<div class="line">${art(i, 'th')}<div><b>${esc(i.title)}</b>${i.variant ? `<div class="sm mute">${esc(i.variant)}</div>` : ''}</div><div class="sp"></div><span class="mute" style="white-space:nowrap">${money(i.price)} × ${i.qty}</span><b style="min-width:80px;text-align:right">${money(i.price * i.qty)}</b></div>`).join('')}
  ${o.fulfill === 'unfulfilled' && o.payment !== 'refunded' ? `<form class="row" data-form="fulfil" data-id="${o.no}" style="margin-top:12px"><input name="awb" placeholder="Tracking number (optional)" style="flex:1;min-width:180px"><button class="btn dk">${ic('truck', 16)}Mark as fulfilled</button></form>` : o.tracking ? `<p class="sm mute" style="margin:10px 0 0">Tracking: <b>${esc(o.tracking)}</b></p>` : ''}</div>
  <div class="card"><div class="row" style="margin-bottom:6px">${payPill(o)}</div>
  <div class="sumrow"><span>Subtotal · ${itemsCount(o)} item${itemsCount(o) === 1 ? '' : 's'}</span><span class="v">${money(o.sub)}</span></div>
  <div class="sumrow"><span>Discount${o.code ? ' · ' + esc(o.code) : ''}</span><span class="v">${o.disc ? '−' + money(o.disc) : money(0)}</span></div>
  <div class="sumrow"><span>Shipping</span><span class="v">${o.shipping ? money(o.shipping) : 'Free'}</span></div>
  <div class="sumrow"><span>GST ${S.settings.tax}%</span><span class="v">${money(o.tax)}</span></div>
  <div class="sumrow t"><span>Total</span><span class="v">${money(o.total)}</span></div>
  ${o.giftAmt ? `<div class="sumrow"><span>Paid by gift card ${gcMask(o.gift)}</span><b>${money(o.giftAmt)}</b></div>` : ''}<div class="sumrow"><span>${o.payment === 'pending' ? 'Balance due' : o.payment === 'refunded' ? 'Refunded' : 'Paid by customer'}</span><b>${money(o.total - (o.giftAmt || 0))}</b></div>
  ${o.payment === 'pending' ? `<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn dk" data-act="markpaid" data-id="${o.no}">Mark as paid</button></div>` : ''}</div>
  <div class="card"><h2>Timeline</h2><form class="row" data-form="comment" data-id="${o.no}"><input name="m" placeholder="Leave a note for your team" style="flex:1;min-width:180px" maxlength="300"><button class="btn">Post</button></form>
  <div class="tl" style="margin-top:16px">${[...o.events].reverse().map(e => `<div>${esc(e.m)}<small>${fdate(e.t)}</small></div>`).join('')}</div></div></div>
  <div><div class="card"><h2>Customer</h2>${c ? `<a href="#customer-${c.id}" style="font-weight:600">${esc(c.name)}</a><p class="sm mute" style="margin:4px 0 12px">${cOrders} order${cOrders > 1 ? 's' : ''}</p>
  <h2 style="font-size:14px;margin-bottom:4px">Contact</h2><p class="sm" style="margin:0 0 12px;overflow-wrap:anywhere">${contactHtml(c, orderMsg(o, c))}</p>
  <h2 style="font-size:14px;margin-bottom:4px">Shipping address</h2><p class="sm" style="margin:0">${esc(c.name)}<br>${esc(c.address)}<br>${esc(c.city)}${c.pin ? ' ' + esc(c.pin) : ''}, India</p>` : '<p class="mute">Guest checkout</p>'}</div>
  <div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Notes</h2><button class="btn sm" data-act="onote" data-id="${o.no}">Edit</button></div><p class="sm ${o.note ? '' : 'mute'}" style="margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">${o.note ? esc(o.note) : 'No notes from the customer.'}</p></div>
  ${convCard(o)}${tagsCard('otags', o.no, o.tags)}${riskCard(o)}</div></div>`)];
}

/* ---------- products ---------- */
function prodFiltered() {
  const q = ui.prodQ.trim().toLowerCase();
  return S.products.filter(p => (ui.prodTab === 'all' || (ui.prodTab === 'out' ? stockOf(p) === 0 : p.status === ui.prodTab))
    && (!q || [p.title, p.type, p.vendor, p.sku, ...p.tags].join(' ').toLowerCase().includes(q)));
}
function prodTable() {
  const R = idxRows('prod', prodFiltered()), rows = R.page, all = rows.length && rows.every(p => ui.sel.has(p.id));
  return `${idxBar('prod')}${ui.sel.size ? `<div class="bulk"><span>${ui.sel.size} selected</span><button class="btn sm" data-act="bulk-status" data-id="active">Set active</button><button class="btn sm" data-act="bulk-status" data-id="draft">Set draft</button><button class="btn sm" data-act="bulk-status" data-id="archived">Archive</button><button class="btn sm red" data-act="bulk-del">Delete</button><button class="btn sm ghost" data-act="bulk-clear">Clear</button></div>` : ''}
  <div class="scroll"><table><thead><tr><th style="width:36px"><input type="checkbox" data-chk="all" ${all ? 'checked' : ''} aria-label="Select all"></th><th>Product</th><th>Status</th><th>Inventory</th><th class="num">Sales channels</th><th class="num">Markets</th><th>Category</th><th>Vendor</th></tr></thead><tbody>
  ${rows.length ? rows.map(p => { const st = stockOf(p); return `<tr class="lk" data-act="go" data-id="edit-${p.id}"><td><input type="checkbox" data-chk="${p.id}" ${ui.sel.has(p.id) ? 'checked' : ''} aria-label="Select ${esc(p.title)}"></td><td><div class="pc">${art(p, 'th')}${esc(p.title)}</div></td><td>${prodPill(p)}</td><td style="white-space:nowrap" class="${st === 0 ? 'dn' : st < 15 ? '' : ''}">${st === 0 ? '<b class="dn">Out of stock</b>' : st + ' in stock' + (p.variants.length ? ` for ${p.variants.length} variants` : '')}${st > 0 && st < 15 ? ' <span class="pill warn">Low</span>' : ''}</td><td class="num">${p.status === 'archived' ? 0 : CHANNELS.length}</td><td class="num">${p.status === 'archived' ? 0 : S.markets.filter(m => m.active).length}</td><td>${esc(p.type || '—')}</td><td>${esc(p.vendor)}</td></tr>`; }).join('')
  : `<tr><td colspan="8"><div class="empty">No products here yet. <a href="#product-new">Add a product</a></div></td></tr>`}</tbody></table></div>${R.pager}`;
}
function vProducts() {
  return [shell('admin-products', `<div class="ph"><h1 class="ti">${ic('tag', 20)}Products</h1><div class="sp"></div><button class="btn" data-act="csv-products">Export</button><a class="btn dk" href="#product-new">Add product</a></div>
  <div class="card np"><div class="tabs">${[['all', 'All'], ['active', 'Active'], ['draft', 'Draft'], ['archived', 'Archived'], ['out', 'Out of stock']].map(([k, l]) => `<button class="tab ${ui.prodTab === k ? 'on' : ''}" data-act="ptab" data-id="${k}">${l}</button>`).join('')}
  <label class="q" style="margin:0">${ic('search', 16)}<input data-q="prod" value="${esc(ui.prodQ)}" placeholder="Search products, SKU or tags" aria-label="Search products"></label></div><div id="ptbl">${prodTable()}</div></div>`)];
}
function vrowsHTML(values, old) {
  if (!values.length) return '<p class="sm mute" style="margin:0">Add an option like Size or Color to sell variants with their own price and stock.</p>';
  return `<div class="scroll"><table class="vt"><thead><tr><th>Variant</th><th>Price</th><th>Stock</th></tr></thead><tbody>${values.map((v, i) => { const o = old.find(x => x.name === v) || {}; return `<tr><td><b>${esc(v)}</b><input type="hidden" name="vn-${i}" value="${esc(v)}"></td><td><input name="vp-${i}" type="number" min="0" step="0.01" value="${o.price ? o.price : ''}" placeholder="Same as product" aria-label="${esc(v)} price"></td><td><input name="vs-${i}" type="number" min="0" step="1" value="${o.stock ?? 0}" aria-label="${esc(v)} stock"></td></tr>`; }).join('')}</tbody></table></div>`;
}
function vEdit(id) {
  const ex = id ? prod(id) : null; if (id && !ex) return vMissing('Product not found', 'admin-products');
  const p = ex || { id: '', title: '', desc: '', kind: 'jar', color: '#ff6b2c', price: '', compare: '', cost: '', stock: 0, sku: '', status: 'active', type: '', vendor: S.store.name, tags: [], option: '', variants: [], img: '' };
  ui.form = 'pform'; ui.pimg = p.img;
  return [shell('admin-products', `<div class="ph"><a class="bk" href="#admin-products" aria-label="Back to products">${ic('back')}</a><h1>${ex ? esc(p.title) : 'Add product'}</h1>${ex ? (p.status === 'active' ? '<span class="pill ok">Active</span>' : '<span class="pill info">Draft</span>') : ''}<div class="sp"></div>${ex ? `<a class="btn" href="#item-${p.id}">${ic('eye', 16)}View in store</a>` : ''}<button class="btn acc" form="pform">Save</button></div>
  <form id="pform" data-form="product" data-id="${esc(p.id)}" class="two" novalidate><div>
  <div class="card" style="display:grid;gap:14px"><div><label for="pt">Title</label><input id="pt" name="title" required maxlength="120" value="${esc(p.title)}" placeholder="Short-sleeve cotton tee"></div>
  <div><label for="pd">Description</label><textarea id="pd" name="desc" maxlength="2000">${esc(p.desc)}</textarea></div></div>
  <div class="card"><h2>Media</h2><div class="mediarow"><div id="pmedia">${art({ ...p, img: ui.pimg })}</div><div style="display:grid;gap:10px">
  <div class="grid2"><div><label for="pk">Illustration</label><select id="pk" name="kind">${KINDS.map(k => `<option ${k === p.kind ? 'selected' : ''}>${k}</option>`).join('')}</select></div><div><label for="pc">Color</label><input id="pc" type="color" name="color" value="${esc(p.color)}"></div></div>
  <div><label for="pimg">Or upload a photo (large photos are made smaller to fit)</label><input id="pimg" type="file" accept="image/*"></div>
  ${p.img ? '<button type="button" class="btn sm" data-act="rmimg" style="justify-self:start">Remove photo</button>' : ''}</div></div></div>
  <div class="card"><h2>Pricing</h2><div class="grid3"><div><label for="pp">Price</label><input id="pp" name="price" type="number" min="0" step="0.01" required value="${p.price}"></div><div><label for="pcmp">Compare-at price</label><input id="pcmp" name="compare" type="number" min="0" step="0.01" value="${p.compare || ''}"></div><div><label for="pcost">Cost per item</label><input id="pcost" name="cost" type="number" min="0" step="0.01" value="${p.cost}"></div></div><p class="margin" id="margin"></p></div>
  <div class="card"><h2>Inventory</h2><div class="grid2"><div><label for="psku">SKU</label><input id="psku" name="sku" value="${esc(p.sku)}" maxlength="40"></div><div><label for="pst">Quantity</label><input id="pst" name="stock" type="number" min="0" step="1" value="${p.variants.length ? stockOf(p) : p.stock}" ${p.variants.length ? 'disabled title="Set per variant below"' : ''}></div></div></div>
  <div class="card"><h2>Variants</h2><div class="grid2" style="margin-bottom:12px"><div><label for="pon">Option name</label><input id="pon" name="option" value="${esc(p.option)}" placeholder="Size"></div><div><label for="pov">Values, separated by commas</label><input id="pov" name="values" value="${esc(p.variants.map(v => v.name).join(', '))}" placeholder="S, M, L"></div></div><div id="vrows">${vrowsHTML(p.variants.map(v => v.name), p.variants)}</div></div>
  <div class="card" style="display:grid;gap:12px"><h2 style="margin:0">Search engine listing</h2><div class="serp" id="serp" aria-hidden="true"></div>
  <div><label for="sgt">Page title</label><input id="sgt" name="seot" maxlength="70" value="${esc(seoOf(p).own.title)}" placeholder="${esc(p.title || 'Same as the product title')}"></div>
  <div><label for="sgd">Description</label><textarea id="sgd" name="seod" maxlength="160" rows="3" placeholder="${esc(String(p.desc || '').slice(0, 160) || 'Same as the start of the product description')}">${esc(seoOf(p).own.desc)}</textarea></div>
  <div><label for="sgh">Web address</label><input id="sgh" name="seoh" maxlength="60" value="${esc(seoOf(p).own.handle)}" placeholder="${esc(handleOf(p.title))}" autocapitalize="off" spellcheck="false"></div></div>
  ${ex ? `<div class="row"><button type="button" class="btn red" data-act="delprod" data-id="${p.id}">Delete product</button></div>` : ''}
  </div><div>
  <div class="card"><h2>Status</h2><select name="status" aria-label="Status"><option value="active" ${p.status === 'active' ? 'selected' : ''}>Active</option><option value="draft" ${p.status === 'draft' ? 'selected' : ''}>Draft</option><option value="archived" ${p.status === 'archived' ? 'selected' : ''}>Archived</option></select><p class="sm mute" style="margin:8px 0 0">Draft products are hidden from your store.</p></div>
  <div class="card" style="display:grid;gap:12px"><h2 style="margin:0">Organization</h2><div><label for="pty">Product type</label><input id="pty" name="type" value="${esc(p.type)}" list="types"><datalist id="types">${[...new Set(S.products.map(x => x.type))].map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
  <div><label for="pv">Vendor</label><input id="pv" name="vendor" value="${esc(p.vendor)}"></div><div><label for="ptg">Tags</label><input id="ptg" name="tags" value="${esc(p.tags.join(', '))}" placeholder="summer, gift"></div>
  <fieldset class="colpick" style="border:0;padding:0;margin:0"><legend style="font-size:13px;margin-bottom:6px;padding:0">Collections</legend>${S.collections.map(c => `<label class="tg"><input type="checkbox" name="cols" value="${c.id}" ${p.id && c.pids.includes(p.id) ? 'checked' : ''}>${esc(c.title)}</label>`).join('') || '<span class="sm mute">No collections yet.</span>'}</fieldset></div>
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
  const sd = seoOf({ title: v('title'), desc: v('desc'), seo: { title: v('seot'), desc: v('seod'), handle: v('seoh') } }), sp = $('#serp');
  if (sp) sp.innerHTML = `<small>${esc(storeHost())} › products › ${esc(sd.handle)}</small><b>${esc(sd.title)}</b><span>${esc(sd.desc || 'Add a description so people know what they will find.')}</span>`;
  $('#pprev').innerHTML = `<div class="sf" style="--p:${S.theme.primary};--b:${S.theme.bg};--i:${S.theme.ink};--f:'${S.theme.font}';--r2:${rad(S.theme.radius)};padding:12px;border-radius:12px"><div class="pcard">${art(tmp)}<b>${esc(v('title') || 'Product title')}</b><div class="pr">${money(price)}${cmp > price ? `<s>${money(cmp)}</s>` : ''}</div></div></div>`;
}
const rad = r => ({ sharp: '0px', soft: '10px', round: '22px' }[r] || '10px');

/* ---------- customers ---------- */
/* Customer totals for every customer in one pass over the orders. Worked out once per screen draw and after each save,
   instead of once per customer (2,000 customers x 5,000 orders was 10 million checks). */
let CSTATS = null;
const freshen = () => { CSTATS = null; };
function custStats(c) {
  if (!CSTATS || CSTATS.a !== S.orders || CSTATS.n !== S.orders.length) {
    const m = new Map(); for (const o of S.orders) { let r = m.get(o.cid); if (!r) m.set(o.cid, r = { n: 0, spent: 0, last: 0 }); r.n++; if (o.payment !== 'refunded') r.spent += o.total; if (o.date > r.last) r.last = o.date; }
    CSTATS = { a: S.orders, n: S.orders.length, m };
  }
  const r = CSTATS.m.get(c.id); return r ? { ...r } : { n: 0, spent: 0, last: 0 };
}
function custTable() {
  const q = ui.custQ.trim().toLowerCase();
  const rows0 = S.customers.filter(c => !q || [c.name, c.email, c.city].join(' ').toLowerCase().includes(q)).map(c => ({ c, ...custStats(c) }));
  const R = idxRows('cust', rows0), rows = R.page;
  return `${idxBar('cust')}<div class="scroll"><table><thead><tr><th>Customer</th><th>Email</th><th>Location</th><th class="num">Orders</th><th class="num">Amount spent</th></tr></thead><tbody>${rows.length ? rows.map(({ c, n, spent }) => `<tr class="lk" data-act="go" data-id="customer-${c.id}"><td><b>${esc(c.name)}</b></td><td>${esc(c.email)}</td><td>${esc(c.city)}</td><td class="num">${n}</td><td class="num">${money(spent)}</td></tr>`).join('') : '<tr><td colspan="5"><div class="empty">No customers match.</div></td></tr>'}</tbody></table></div>${R.pager}`;
}
function vCustomers() {
  return [shell('admin-customers', `<div class="ph"><h1 class="ti">${ic('user', 20)}Customers</h1><div class="sp"></div><button class="btn" data-act="csv-customers">Export</button><button class="btn dk" data-act="new-cust">Add customer</button></div>
  <div class="card np"><div class="tabs"><span class="tab on">All customers · ${S.customers.length}</span><label class="q">${ic('search', 16)}<input data-q="cust" value="${esc(ui.custQ)}" placeholder="Search name, email or city" aria-label="Search customers"></label></div><div id="ctbl">${custTable()}</div></div>`)];
}
function vCustomer(id) {
  const c = cust(id); if (!c) return vMissing('Customer not found', 'admin-customers');
  const st = custStats(c), os = S.orders.filter(o => o.cid === id).sort((a, b) => b.date - a.date);
  return [shell('admin-customers', `<div class="ph"><a class="bk" href="#admin-customers" aria-label="Back to customers">${ic('back')}</a><h1>${esc(c.name)}</h1><span class="mute">${esc(c.city)} · customer since ${sdate(c.created)}</span><div class="sp"></div><button class="btn dk" data-act="custorder" data-id="${c.id}">Create order</button></div>
  <div class="two"><div><div class="card np"><div class="kpis" style="border:0;grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi" style="cursor:default"><span class="l">Amount spent</span><span class="v">${money(st.spent)}</span></div><div class="kpi" style="cursor:default"><span class="l">Orders</span><span class="v">${st.n}</span></div><div class="kpi" style="cursor:default"><span class="l">Last order</span><span class="v" style="font-size:17px">${st.last ? sdate(st.last) : '—'}</span></div></div></div>
  <div class="card np"><div class="scroll"><table><thead><tr><th>Order</th><th>Date</th><th class="num">Total</th><th>Payment</th><th>Fulfillment</th></tr></thead><tbody>${os.length ? os.map(o => `<tr class="lk" data-act="go" data-id="order-${o.no}"><td><b>#${o.no}</b></td><td>${fdate(o.date)}</td><td class="num">${money(o.total)}</td><td>${payPill(o)}</td><td>${fulPill(o)}</td></tr>`).join('') : '<tr><td colspan="5"><div class="empty">No orders yet.</div></td></tr>'}</tbody></table></div></div>
  <div class="card"><h2>Timeline</h2><form class="row" data-form="ccomment" data-id="${c.id}"><input name="m" placeholder="Leave a comment about this customer" style="flex:1;min-width:180px" maxlength="300" aria-label="Comment"><button class="btn">Post</button></form>
  <div class="tl" style="margin-top:16px">${custEvents(c).map(e => `<div>${e.h ? `<a href="#${e.h}" class="lnk">${esc(e.m)}</a>` : esc(e.m)}<small>${fdate(e.t)}</small></div>`).join('')}</div></div></div>
  <div><div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Contact</h2><button class="btn sm" data-act="cedit" data-id="${c.id}">Edit</button></div><p style="margin:8px 0 0;overflow-wrap:anywhere">${contactHtml(c, 'Hi ' + c.name.split(' ')[0] + ', ')}</p><h2 style="margin-top:14px">Address</h2><p style="margin:0">${esc(c.address)}<br>${esc(c.city)}${c.pin ? ' ' + esc(c.pin) : ''}, India</p>
  <h2 style="margin-top:14px">Marketing</h2><label class="tg"><input type="checkbox" data-csub="${c.id}" ${c.unsub ? '' : 'checked'}>Subscribed to email</label></div>
  ${tagsCard('ctags', c.id, c.tags)}
  <form class="card" data-form="cnote" data-id="${c.id}"><h2>Notes</h2><textarea name="note" maxlength="1000" placeholder="Add a note about this customer" aria-label="Customer note" style="min-height:80px">${esc(c.note || '')}</textarea><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm">Save note</button></div></form></div></div>`)];
}

/* ---------- discounts ---------- */
const dDesc = d => d.type === 'percent' ? `${d.value}% off` : d.type === 'fixed' ? `${money(d.value)} off` : 'Free standard shipping';
function vDiscounts() {
  const used = c => S.orders.filter(o => o.code === c).length;
  return [shell('admin-discounts', `<div class="ph"><h1 class="ti">${ic('pct', 20)}Discounts</h1><div class="sp"></div><button class="btn dk" data-act="dform">Create discount</button></div>
  ${ui.dform ? `<form class="card" data-form="discount" style="display:grid;gap:12px" novalidate><h2 style="margin:0">New discount code</h2><div class="grid2"><div><label for="dc">Code</label><input id="dc" name="code" required maxlength="20" placeholder="SUMMER15" style="text-transform:uppercase"></div><div><label for="dt">Type</label><select id="dt" name="type"><option value="percent">Percentage off</option><option value="fixed">Fixed amount off</option><option value="ship">Free shipping</option></select></div>
  <div><label for="dv">Value (% or ${esc(S.settings.cur)})</label><input id="dv" name="value" type="number" min="0" step="1" value="10"></div><div><label for="dm">Minimum order (${esc(S.settings.cur)})</label><input id="dm" name="min" type="number" min="0" step="1" value="0"></div></div>
  <p class="err" id="derr"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="dform">Cancel</button><button class="btn acc">Save discount</button></div></form>` : ''}
  <div class="card np"><div class="scroll"><table><thead><tr><th>Title</th><th>Status</th><th>Method</th><th>Type</th><th class="num">Used</th><th><span class="sro">Actions</span></th></tr></thead><tbody>${S.discounts.length ? S.discounts.map(d => `<tr><td><b>${esc(d.code)}</b><div class="sm mute">${dDesc(d)}${d.min ? ` · minimum purchase of ${money(d.min)}` : ''}${discRules(d).map(x => ' · ' + esc(x)).join('')}</div></td><td><button class="btn sm ghost" data-act="dtoggle" data-id="${esc(d.code)}" aria-label="${DSTATE[discState(d)]}, ${d.active ? 'pause' : 'activate'} ${esc(d.code)}"><span class="pill${discState(d) === 'active' ? ' ok' : ''}">${DSTATE[discState(d)]}</span></button></td><td>Code</td><td>${d.type === 'ship' ? 'Free shipping' : 'Amount off order'}</td><td class="num">${used(d.code)}</td><td class="num"><button class="btn sm ghost red" data-act="ddel" data-id="${esc(d.code)}">Delete</button></td></tr>`).join('') : '<tr><td colspan="6"><div class="empty">No discounts yet.</div></td></tr>'}</tbody></table></div></div>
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
  return [shell('admin-analytics', `<div class="ph"><h1 class="ti">${ic('bars', 20)}Analytics</h1><span class="mute sm">vs previous ${r} days</span><div class="sp"></div><select data-ch="range" aria-label="Date range" style="width:auto">${[7, 30, 90].map(d => `<option value="${d}" ${d === r ? 'selected' : ''}>Last ${d} days</option>`).join('')}</select></div>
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
  const secs = [['set-store', 'store', 'Store details'], ['set-pay', 'bank', 'Payments'], ['set-ship', 'truck', 'Shipping and delivery'], ['set-tax', 'pct', 'Taxes and duties'], ['set-dom', 'ext', 'Domains'], ['set-demo', 'gear', 'Demo data']];
  return [shell('admin-settings', `${subHead('gear', 'Settings', '<button class="btn acc" form="sform">Save</button>')}
  <div class="setwrap"><nav class="setnav" aria-label="Settings sections">${secs.map(([id, i, t]) => `<button data-act="jump" data-id="${id}">${ic(i, 16)}${t}</button>`).join('')}</nav>
  <form id="sform" class="setcards" data-form="settings" novalidate>
  <section class="card" id="set-store"><h2>Store details</h2><p class="hint">Shown in your store header, emails and receipts.</p><div class="grid2"><div><label for="s1">Store name</label><input id="s1" name="name" value="${esc(S.store.name)}" maxlength="40" required></div><div><label for="s2">Contact email</label><input id="s2" name="email" type="email" value="${esc(st.email)}"></div><div><label for="s3">Store currency</label><select id="s3" name="cur">${[['₹', 'Indian rupee (INR ₹)'], ['$', 'US dollar (USD $)'], ['€', 'Euro (EUR €)'], ['£', 'British pound (GBP £)']].map(([c, l]) => `<option value="${c}" ${c === st.cur ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div></section>
  <section class="card" id="set-pay"><h2>Payments</h2><p class="hint">Test mode only. No real money moves in this demo.</p><div style="display:grid;gap:12px"><label class="tg"><input type="checkbox" name="payments" ${st.payments ? 'checked' : ''}>Accept card payments (test mode, use 4242 4242 4242 4242)</label><label class="tg"><input type="checkbox" name="cod" ${st.cod ? 'checked' : ''}>Accept cash on delivery</label></div></section>
  <section class="card" id="set-ship"><h2>Shipping and delivery</h2><p class="hint">Flat rates across India. Standard shipping is free above the threshold.</p><div class="grid3"><div><label for="s4">Standard (${esc(st.cur)})</label><input id="s4" name="shipping" type="number" min="0" value="${st.shipping}"></div><div><label for="s5">Express (${esc(st.cur)})</label><input id="s5" name="express" type="number" min="0" value="${st.express}"></div><div><label for="s6">Free over (${esc(st.cur)})</label><input id="s6" name="freeOver" type="number" min="0" value="${st.freeOver}"></div></div></section>
  <section class="card" id="set-tax"><h2>Taxes and duties</h2><p class="hint">GST is added at checkout on the discounted subtotal.</p><div style="max-width:200px"><label for="s7">GST rate (%)</label><input id="s7" name="tax" type="number" min="0" max="40" step="0.5" value="${st.tax}"></div></section>
  <section class="card" id="set-dom"><h2>Domains</h2><p class="hint">Your free address is <b>${esc(slug())}.haat.store</b>. Saving a custom domain records it for the demo; no DNS changes are made.</p><div style="max-width:420px"><label for="s8">Custom domain</label><input id="s8" name="domain" value="${esc(st.domain)}" placeholder="shop.yourbrand.in"></div></section>
  <section class="card" id="set-demo"><h2>Demo data</h2><p class="hint">Put back the sample store, orders, customers and content.</p><button type="button" class="btn red" data-act="reset">Reset demo data</button></section></form></div>`)];
}
function vMissing(t, back) { return [shell(back, `<div class="card empty"><h2>${esc(t)}</h2><p><a href="#${back}">Go back</a></p></div>`)]; }

/* ---------- online store: themes and editor ---------- */
function vOnline() {
  const t = S.theme;
  return [shell('admin-online', subHead('store', 'Themes', `<a class="btn" href="#shop">${ic('eye', 16)}View your store</a>`) + `
  <div class="card np themecard"><div class="tprev"><div class="mock flat" id="tmock"><div class="scaler" id="tscaler">${sf(t, { preview: true })}</div></div></div>
  <div class="tmeta"><div><span class="pill ok">Current theme</span><h2 style="margin:8px 0 2px;font-size:14px">${THEME_NAME}</h2><p class="sm mute" style="margin:0">Last saved ${t.saved ? fdate(t.saved) : 'never'} · Version 1.0</p></div><div class="sp"></div><a class="btn" href="#shop">Preview</a><a class="btn acc" href="#admin-theme">Customize</a></div></div>
  <div class="card"><h2>Theme styles</h2><p class="hint">Apply a color style to your live theme in one click. Fine-tune it later in the editor.</p><div class="presets wide">${Object.entries(PRESETS).map(([n, c]) => `<button class="preset" data-act="apply-preset" data-id="${n}"><span>${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${n}</button>`).join('')}</div></div>
  <div class="card"><h2>Online store content</h2><div class="row"><a class="btn" href="#admin-blog">${ic('doc', 16)}Blog posts</a><a class="btn" href="#admin-pages">${ic('doc', 16)}Pages</a><a class="btn" href="#admin-collections">${ic('layers', 16)}Collections</a></div></div>`),
  () => scaleMock($('#tmock'), $('#tscaler'))];
}
function tePreviewBody() {
  if (ui.tePage === 'catalog') return catalogBody();
  if (ui.tePage === 'product') { const p = S.products.find(x => x.status === 'active'); if (p) return itemBody(p, (p.variants.find(v => +v.stock > 0) || {}).name || '', 1); }
  return undefined;
}
function vTheme() {
  if (!ui.draft) { ui.draft = JSON.parse(JSON.stringify(S.theme)); ui.tdirty = false; }
  const t = ui.draft;
  const fld = (k, l, ta) => `<div><label for="tf-${k}">${l}</label>${ta ? `<textarea id="tf-${k}" data-tf="${k}" style="min-height:80px">${esc(t[k])}</textarea>` : `<input id="tf-${k}" data-tf="${k}" value="${esc(t[k])}">`}</div>`;
  const F = { announce: fld('announcement', 'Text'), hero: fld('heroTitle', 'Heading') + fld('heroSub', 'Text', 1) + fld('heroCta', 'Button label'),
    featured: fld('featTitle', 'Heading') + `<div><label for="tf-featCount">Products to show</label><select id="tf-featCount" data-tf="featCount">${[2, 4, 8].map(n => `<option ${n == t.featCount ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`,
    banner: fld('bannerTitle', 'Heading') + fld('bannerText', 'Text', 1) + fld('bannerCta', 'Button label'), newsletter: fld('newsTitle', 'Heading') + fld('newsText', 'Text'),
    header: '<p class="sm mute" style="margin:0">Shows your store name, menu and cart. Change the store name in Settings.</p>',
    footer: '<p class="sm mute" style="margin:0">Lists your visible pages, the journal and your contact email from Settings.</p>',
    main: `<p class="sm mute" style="margin:0">${ui.tePage === 'catalog' ? 'Shows every active product, with collection filters and sorting.' : 'Shows the product photo, price, options, quantity and buy buttons.'} It updates from your products automatically.</p>` };
  const row = (id, name, ctl) => `<div class="secrow ${ui.teSel === id ? 'on' : ''} ${ctl && !ctl.s.on ? 'off' : ''}"><div class="sechd"><button class="nm" data-act="te-sel" data-id="${id}" aria-expanded="${ui.teSel === id}">${ic('sec', 16)}<span>${name}</span></button>${ctl ? ctl.html : ''}</div>${ui.teSel === id ? `<div class="secbody">${F[id]}</div>` : ''}</div>`;
  const vis = i => { const s = t.sections[i]; return `<button class="ib vis" data-act="te-vis" data-id="${i}" aria-label="${s.on ? 'Hide' : 'Show'} ${SECNAME[s.id]}">${ic(s.on ? 'eye' : 'eyeoff', 16)}</button>`; };
  const ai = t.sections.findIndex(s => s.id === 'announce'), tpl = t.sections.map((s, i) => ({ s, i })).filter(x => x.s.id !== 'announce');
  const PAGES = { home: 'Home page', catalog: 'Catalog', product: 'Product page' };
  const panel = ui.teTab === 'sections' ? `<div class="tgrp"><h3>Header</h3>${ai >= 0 ? row('announce', SECNAME.announce, { s: t.sections[ai], html: vis(ai) }) : ''}${row('header', 'Header')}</div>
    <div class="tgrp"><h3>Template</h3>${ui.tePage === 'home' ? tpl.map(({ s, i }, k) => row(s.id, SECNAME[s.id], { s, html: `<button class="ib" data-act="te-mv" data-id="${i}:-1" aria-label="Move ${SECNAME[s.id]} up" ${k ? '' : 'disabled'}>${ic('up', 16)}</button><button class="ib" data-act="te-mv" data-id="${i}:1" aria-label="Move ${SECNAME[s.id]} down" ${k < tpl.length - 1 ? '' : 'disabled'}>${ic('down', 16)}</button>${vis(i)}` })).join('') : row('main', ui.tePage === 'catalog' ? 'Product grid' : 'Product information')}</div>
    <div class="tgrp"><h3>Footer</h3>${row('footer', 'Footer')}</div>`
    : `<div style="display:grid;gap:16px;padding:4px"><div><label>Color schemes</label><div class="presets">${Object.entries(PRESETS).map(([n, c]) => `<button class="preset" data-act="te-preset" data-id="${n}"><span>${c.map(x => `<i style="background:${x}"></i>`).join('')}</span>${n}</button>`).join('')}</div></div>
    <div class="grid3">${[['primary', 'Accent'], ['bg', 'Background'], ['ink', 'Text']].map(([k, l]) => `<div><label for="tf-${k}">${l}</label><input type="color" id="tf-${k}" data-tf="${k}" value="${esc(t[k])}"></div>`).join('')}</div>
    <div><label for="tf-font">Heading font</label><select id="tf-font" data-tf="font">${FONTS.map(f => `<option ${f === t.font ? 'selected' : ''}>${f}</option>`).join('')}</select></div>
    <div><label>Corner radius</label><div class="seg">${['sharp', 'soft', 'round'].map(r => `<button data-act="te-rad" data-id="${r}" class="${t.radius === r ? 'on' : ''}">${r[0].toUpperCase() + r.slice(1)}</button>`).join('')}</div></div></div>`;
  return [`<div class="te"><header class="tetop"><a class="tex" href="#admin-online" aria-label="Exit editor">${ic('back')}</a><b class="tname">${THEME_NAME}</b><span class="pill ok">Live</span><div class="sp"></div>
  <select data-ch="tepage" aria-label="Page to edit" class="tpage">${Object.entries(PAGES).map(([v, l]) => `<option value="${v}" ${ui.tePage === v ? 'selected' : ''}>${l}</option>`).join('')}</select><div class="sp"></div>
  <span class="sm mute tst">${ui.tdirty ? 'Unsaved changes' : 'All changes saved'}</span>
  <div class="seg"><button data-act="te-dev" data-id="desk" class="${ui.device === 'desk' ? 'on' : ''}" aria-label="Desktop preview">${ic('desk', 16)}</button><button data-act="te-dev" data-id="phone" class="${ui.device === 'phone' ? 'on' : ''}" aria-label="Phone preview">${ic('phone', 16)}</button></div>
  <a class="btn sm ghost" href="#shop" aria-label="View store">${ic('ext', 16)}</a><button class="btn sm" data-act="te-discard" ${ui.tdirty ? '' : 'disabled'}>Discard</button><button class="btn sm acc" data-act="te-save" ${ui.tdirty ? '' : 'disabled'}>Save</button></header>
  <div class="tebody"><nav class="terail" aria-label="Editor panels"><button class="${ui.teTab === 'sections' ? 'on' : ''}" data-act="te-tab" data-id="sections" aria-label="Sections" title="Sections">${ic('sec', 20)}</button><button class="${ui.teTab === 'theme' ? 'on' : ''}" data-act="te-tab" data-id="theme" aria-label="Theme settings" title="Theme settings">${ic('pal', 20)}</button></nav>
  <aside class="tepanel"><h2 class="tph">${ui.teTab === 'sections' ? PAGES[ui.tePage] : 'Theme settings'}</h2>${panel}</aside>
  <div class="tepv ${ui.device}"><div class="pvframe" id="pv" role="region" aria-label="Store preview">${sf(t, { preview: true, body: tePreviewBody() })}</div></div></div></div>`];
}
function teRefresh() {
  $('#pv').innerHTML = sf(ui.draft, { preview: true, body: tePreviewBody() });
  const s = $('.tetop .tst'); if (s) s.textContent = 'Unsaved changes';
  $$('[data-act=te-discard],[data-act=te-save]').forEach(b => b.disabled = false);
}

/* ---------- storefront ---------- */
const cartLines = () => S.cart.map(l => { const p = prod(l.pid); if (!p || p.status !== 'active') return null; const v = p.variants.find(x => x.name === l.variant); return { ...l, p, title: p.title, kind: p.kind, color: p.color, img: p.img, price: v && v.price ? +v.price : p.price }; }).filter(Boolean);
const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);
const pubPages = () => S.pages.filter(x => x.status === 'published');
const pubPosts = () => S.posts.filter(x => x.status === 'published');
function heroArt(t) {
  const ps = S.products.filter(p => p.status === 'active').slice(0, 3);
  const pos = [[40, 70, 170], [190, 30, 210], [345, 85, 150]];
  return `<svg viewBox="0 0 520 330" role="img" aria-label="Featured products"><circle cx="270" cy="170" r="150" fill="${esc(t.primary)}" opacity=".1"/><circle cx="270" cy="170" r="104" fill="${esc(t.primary)}" opacity=".08"/><rect x="20" y="262" width="480" height="14" rx="7" fill="${esc(t.ink)}" opacity=".1"/>${ps.map((p, i) => `<svg x="${pos[i][0]}" y="${pos[i][1]}" width="${pos[i][2]}" height="${pos[i][2] * 1.08}" viewBox="0 0 100 100">${artInner(p.kind, esc(p.color))}</svg>`).join('')}</svg>`;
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
    hero: () => `<section class="shero"><div><h1>${esc(t.heroTitle)}</h1><p>${esc(t.heroSub)}</p><a class="sbtn" href="#catalog" data-act="col" data-id="">${esc(t.heroCta)}</a></div>${heroArt(t)}</section>`,
    featured: () => `<section class="sec"><h2>${esc(t.featTitle)}</h2><div class="grid">${act.slice(0, +t.featCount).map(pcard).join('') || '<p>No active products yet.</p>'}</div></section>`,
    banner: () => `<section class="sec banner"><h2>${esc(t.bannerTitle)}</h2><p>${esc(t.bannerText)}</p><a class="sbtn" href="${pubPages().length ? '#info-' + pubPages()[0].id : '#catalog'}">${esc(t.bannerCta)}</a></section>`,
    newsletter: () => `<section class="sec news"><h2 style="margin-bottom:6px">${esc(t.newsTitle)}</h2><p style="margin:0;opacity:.75">${esc(t.newsText)}</p><form data-form="news"><input type="email" name="e" required placeholder="Email address" aria-label="Email address"><button class="sbtn">Subscribe</button></form></section>`
  };
  const on = id => t.sections.find(s => s.id === id && s.on);
  const body = o.body ?? t.sections.filter(s => s.on && s.id !== 'announce').map(s => SEC[s.id]()).join('');
  return `<div class="sf ${o.preview ? 'pv' : ''}" style="${st}">${on('announce') ? `<div class="ann" role="region" aria-label="Announcement">${esc(t.announcement)}</div>` : ''}
  ${o.preview ? '<div class="sfh">' : '<header class="sfh">'}<a class="sfname" href="#shop">${esc(S.store.name)}</a><nav aria-label="Store menu"><a href="#shop">Home</a><a href="#catalog" data-act="col" data-id="">Catalog</a>${pubPosts().length ? '<a href="#blog">Journal</a>' : ''}</nav><div class="sp"></div><button class="cartb" data-act="cart" aria-label="Cart, ${cartCount()} items">${ic('bag', 22)}${cartCount() ? `<b class="cc">${cartCount()}</b>` : ''}</button>${o.preview ? '</div>' : '</header>'}
  ${o.preview ? '<div>' : '<main id="sfmain">'}${body}${o.preview ? '</div>' : '</main>'}${o.preview ? '<div class="sff">' : '<footer class="sff">'}<div class="fcol"><b>${esc(S.store.name)}</b><span>${esc(S.settings.email)}</span></div><nav class="flinks" aria-label="Footer">${pubPages().map(p => `<a href="#info-${p.id}">${esc(p.title)}</a>`).join('')}${pubPosts().length ? '<a href="#blog">Journal</a>' : ''}</nav><div class="sp"></div><span class="cp">© ${new Date().getFullYear()} ${esc(S.store.name)} · Powered by Haat</span>${o.preview ? '</div>' : '</footer>'}</div>`;
}
const back = () => `<nav aria-label="Admin"><a class="backpill" href="#admin">${ic('back', 16)}Admin</a></nav>`;
function vShop() { return [sf(S.theme) + back()]; }
function catalogBody() {
  const c = ui.col && S.collections.find(x => x.id === ui.col);
  let ps = S.products.filter(p => p.status === 'active' && (!c || c.pids.includes(p.id)));
  ps = ui.sort === 'low' ? ps.sort((a, b) => a.price - b.price) : ui.sort === 'high' ? ps.sort((a, b) => b.price - a.price) : ps.sort((a, b) => b.created - a.created);
  return `<section class="sec"><h1 class="ctitle">${c ? esc(c.title) : 'Products'}</h1>${c && c.desc ? `<p class="cdesc">${esc(c.desc)}</p>` : ''}
  ${S.collections.length ? `<div class="chipsr" role="group" aria-label="Collections"><button class="fchip ${c ? '' : 'on'}" data-act="col" data-id="" aria-pressed="${!c}">All</button>${S.collections.map(x => `<button class="fchip ${c && c.id === x.id ? 'on' : ''}" data-act="col" data-id="${x.id}" aria-pressed="${!!(c && c.id === x.id)}">${esc(x.title)}</button>`).join('')}</div>` : ''}
  <div class="row cbar"><span class="cnt">${ps.length} product${ps.length === 1 ? '' : 's'}</span><div class="sp"></div><label class="sl" for="sortsel">Sort by</label><select id="sortsel" data-ch="sort"><option value="new" ${ui.sort === 'new' ? 'selected' : ''}>Date, new to old</option><option value="low" ${ui.sort === 'low' ? 'selected' : ''}>Price, low to high</option><option value="high" ${ui.sort === 'high' ? 'selected' : ''}>Price, high to low</option></select></div>
  <div class="grid">${ps.slice(0, ui.catN).map(pcard).join('') || '<p>No products in this collection yet.</p>'}</div>${ps.length > ui.catN ? `<div class="cmore"><p>Showing ${ui.catN} of ${ps.length} products</p><button class="sbtn o" data-act="catmore">Load more</button></div>` : ''}</section>`;
}
function vCatalog() { return [sf(S.theme, { body: catalogBody() }) + back()]; }
function itemBody(p, vn, qty) {
  const v = p.variants.find(x => x.name === vn), price = v && +v.price ? +v.price : p.price, st = v ? +v.stock : +p.stock;
  return `<section class="pdp">${art(p)}<div><span class="lbl">${esc(S.store.name.toUpperCase())}</span><h1>${esc(p.title)}</h1><div class="pr">${money(price)}${p.compare > price ? `<s>${money(p.compare)}</s>` : ''}</div>
  ${p.variants.length ? `<span class="lbl">${esc(p.option || 'Option')}</span><div class="opts">${p.variants.map(x => `<button class="opt ${x.name === vn ? 'on' : ''}" data-act="pick-var" data-id="${esc(x.name)}" ${+x.stock > 0 ? '' : 'disabled'} aria-pressed="${x.name === vn}">${esc(x.name)}</button>`).join('')}</div>` : ''}
  <span class="lbl">Quantity</span><div class="row" style="margin:6px 0 20px"><div class="qty"><button data-act="qty" data-id="-1" aria-label="Decrease quantity">−</button><span>${qty}</span><button data-act="qty" data-id="1" aria-label="Increase quantity">+</button></div><span style="opacity:.7;font-size:14px">${st > 0 ? (st < 10 ? `Low stock: ${st} left` : 'In stock') : 'Sold out'}</span></div>
  <div style="display:grid;gap:10px;max-width:440px"><button class="sbtn o" data-act="add" data-id="${p.id}" ${st > 0 ? '' : 'disabled'}>Add to cart</button><button class="sbtn" data-act="buy" data-id="${p.id}" ${st > 0 ? '' : 'disabled'}>Buy it now</button></div>
  <p style="margin-top:26px;opacity:.85;max-width:34em">${esc(p.desc)}</p></div></section>`;
}
function vItem(id) {
  const p = prod(id);
  if (!p || p.status !== 'active') return [sf(S.theme, { body: `<section class="sec"><h2>This product isn't available</h2><a class="sbtn" href="#catalog">Browse the catalog</a></section>` }) + back()];
  if (ui.last !== id) { ui.qty = 1; ui.variant[id] = (p.variants.find(v => +v.stock > 0) || p.variants[0] || {}).name || ''; ui.last = id; }
  return [sf(S.theme, { body: itemBody(p, ui.variant[id], ui.qty) }) + back()];
}
function cartDrawer() {
  const ls = cartLines(), sub = ls.reduce((a, l) => a + l.price * l.qty, 0);
  modal(`<div class="row"><h2>Your cart</h2><div class="sp"></div><button class="btn sm ghost" data-act="close" aria-label="Close">${ic('x', 16)}</button></div>
  ${ls.length ? ls.map((l, i) => `<div class="line">${art(l, 'th')}<div style="flex:1"><b>${esc(l.title)}</b>${l.variant ? `<div class="sm mute">${esc(l.variant)}</div>` : ''}<div class="row sm" style="margin-top:4px"><button class="btn sm" data-act="cq" data-id="${i}:-1" aria-label="Decrease">−</button><b>${l.qty}</b><button class="btn sm" data-act="cq" data-id="${i}:1" aria-label="Increase">+</button><button class="linkbtn sm" data-act="cq" data-id="${i}:x">Remove</button></div></div><b style="white-space:nowrap">${money(l.price * l.qty)}</b></div>`).join('')
  + `<div class="sumrow t"><span>Estimated total</span><span class="v">${money(sub)}</span></div><p class="sm mute" style="margin:0">Taxes, discounts and shipping calculated at checkout.</p><a class="btn acc big" href="#checkout" data-act="close-go">Check out</a>` : '<p class="mute">Your cart is empty.</p><a class="btn" href="#catalog" data-act="close-go">Continue shopping</a>'}`, 'drawer');
}
const giftOf = () => ui.gift ? S.giftcards.find(x => x.code === ui.gift && x.active && x.balance > 0) : null;
const ckLine = l => `<div class="ckline"><div class="thw">${art(l, 'th')}<span class="q">${l.qty}</span></div><div style="flex:1"><b>${esc(l.title)}</b>${l.variant ? `<div class="vt2">${esc(l.variant)}</div>` : ''}</div><span class="v">${money(l.price * l.qty)}</span></div>`;
function sumHTML(ship) {
  const ls = cartLines(), T = totals(ls, ui.code, ship), g = giftOf(), gAmt = g ? Math.min(g.balance, T.total) : 0, n = ls.reduce((a, l) => a + l.qty, 0);
  return `${ls.map(ckLine).join('')}
  <div class="codebox"><div class="fl"><input id="code" placeholder=" " value="${esc(T.code ? '' : ui.code)}" autocomplete="off"><label for="code">Discount code or gift card</label></div><button type="button" class="apply" data-act="apply-code">Apply</button></div>
  ${ui.code && !T.code ? `<p class="cerr" style="margin:-4px 0 8px">Enter a valid discount code or gift card</p>` : ''}
  ${T.code ? `<span class="ctag">${ic('tag', 14)}${esc(T.code)}<button type="button" data-act="rmcode" aria-label="Remove discount ${esc(T.code)}">${ic('x', 12)}</button></span>` : ''}
  <div class="sumrow"><span>Subtotal · ${n} item${n === 1 ? '' : 's'}</span><span class="v">${money(T.sub)}</span></div>
  ${T.code ? `<div class="sumrow"><span>${T.disc ? 'Order discount' : 'Shipping discount'}</span><span class="v">${T.disc ? '−' + money(T.disc) : 'FREE'}</span></div>` : ''}
  <div class="sumrow"><span>Shipping</span><span class="v">${T.shipping ? money(T.shipping) : 'FREE'}</span></div>
  <div class="sumrow"><span>Estimated GST (${S.settings.tax}%)</span><span class="v">${money(T.tax)}</span></div>
  ${g ? `<div class="sumrow"><span>Gift card ${gcMask(g.code)} <button type="button" class="linkbtn" data-act="rmgift">Remove</button></span><span class="v">−${money(gAmt)}</span></div>` : ''}
  <div class="sumrow ttl"><span>Total</span><span class="v"><small>${CUR[S.settings.cur] || ''}</small>${money(T.total - gAmt)}</span></div>`;
}
function ckShell(inner, aside) {
  return `<div class="cko" style="--f:'${esc(S.theme.font)}'"><header class="ckhd"><div class="in"><a class="nm" href="#shop">${esc(S.store.name)}</a><a href="#catalog" aria-label="Back to the store">${ic('bag', 22)}</a></div></header>
  <main class="ckb"><div class="ckl">${inner}</div><div class="ckr"><details class="ckd" open><summary><span>${ic('cart', 16)}Order summary</span>${ic('down', 16)}</summary><div id="csum">${aside}</div></details></div></main></div>`;
}
const fl = (n, l, ty = 'text', ac = '', extra = '') => `<div class="fl"><input id="co-${n}" name="${n}" type="${ty}" autocomplete="${ac}" placeholder=" " ${extra} value="${esc((ui.co || {})[n] || '')}"><label for="co-${n}">${l}</label></div>`;
function vCheckout() {
  if (!cartLines().length) return [sf(S.theme, { body: `<section class="sec"><h1 style="font-size:1.5em">Your cart is empty</h1><a class="sbtn" href="#catalog">Continue shopping</a></section>` }) + back()];
  const st = S.settings, ship = ui.ship || 'standard', T = totals(cartLines(), ui.code, 'standard'), card = st.payments, cod = st.cod;
  return [ckShell(`<form data-form="checkout" novalidate><h1 class="sro">Checkout</h1><h2>Contact</h2>${fl('email', 'Email', 'email', 'email')}
  <label class="tg"><input type="checkbox" name="news" checked>Email me with news and offers</label>
  <h2>Delivery</h2><div class="fl"><select id="co-country" name="country"><option>India</option></select><label for="co-country">Country/Region</label></div>
  ${fl('name', 'Full name', 'text', 'name')}${fl('address', 'Address', 'text', 'street-address')}<div class="grid2">${fl('city', 'City', 'text', 'address-level2')}${fl('pin', 'PIN code', 'text', 'postal-code', 'inputmode="numeric" maxlength="6"')}</div>${fl('phone', 'Phone', 'tel', 'tel', 'inputmode="numeric"')}
  <h2>Shipping method</h2><div class="rg"><label class="radio"><input type="radio" name="ship" value="standard" ${ship === 'standard' ? 'checked' : ''}><span>Standard<small>4 to 6 business days</small></span><b class="v">${T.shipping ? money(T.shipping) : 'FREE'}</b></label><label class="radio"><input type="radio" name="ship" value="express" ${ship === 'express' ? 'checked' : ''}><span>Express<small>1 to 2 business days</small></span><b class="v">${money(st.express)}</b></label></div>
  <h2>Payment</h2><p class="ckhint">All transactions are secure and encrypted.</p>
  ${card || cod ? `<div class="rg">${card ? `<label class="radio"><input type="radio" name="pay" value="card" checked><span>Credit or debit card</span></label><div class="paybox" id="cardf">${fl('card', 'Card number', 'text', 'cc-number', 'inputmode="numeric"')}<div class="grid2">${fl('exp', 'Expiration date (MM/YY)', 'text', 'cc-exp')}${fl('cvc', 'Security code', 'text', 'cc-csc', 'inputmode="numeric"')}</div>${fl('cname', 'Name on card', 'text', 'cc-name')}<p class="testnote">Test mode: use 4242 4242 4242 4242 with any future date. No money is charged.</p></div>` : ''}${cod ? `<label class="radio"><input type="radio" name="pay" value="cod" ${card ? '' : 'checked'}><span>Cash on Delivery (COD)</span></label>` : ''}</div>` : '<p class="cerr">This store has no payment method turned on. Turn one on in Settings → Payments.</p>'}
  <p class="cerr" id="cerr" role="alert"></p><button class="pay" ${card || cod ? '' : 'disabled'}>${card ? 'Pay now' : 'Complete order'}</button><a href="#catalog" class="ckback">Return to store</a></form>`, sumHTML(ship)) + back()];
}
function orderSum(o) {
  return `${o.items.map(ckLine).join('')}<div style="height:12px"></div>
  <div class="sumrow"><span>Subtotal</span><span class="v">${money(o.sub)}</span></div>${o.disc ? `<div class="sumrow"><span>Discount · ${esc(o.code)}</span><span class="v">−${money(o.disc)}</span></div>` : ''}
  <div class="sumrow"><span>Shipping</span><span class="v">${o.shipping ? money(o.shipping) : 'FREE'}</span></div><div class="sumrow"><span>GST</span><span class="v">${money(o.tax)}</span></div>
  ${o.giftAmt ? `<div class="sumrow"><span>Gift card ${gcMask(o.gift)}</span><span class="v">−${money(o.giftAmt)}</span></div>` : ''}
  <div class="sumrow ttl"><span>Total</span><span class="v"><small>${CUR[S.settings.cur] || ''}</small>${money(o.total - (o.giftAmt || 0))}</span></div>`;
}
function vThanks(no) {
  const o = S.orders.find(x => x.no === no); if (!o) return vShop();
  const c = cust(o.cid), due = o.total - (o.giftAmt || 0), contact = pubPages().find(p => /contact/i.test(p.title));
  const pm = o.payment === 'pending' ? 'Cash on Delivery (COD) · ' + money(due) : due > 0 ? 'Card ending in 4242 · ' + money(due) : 'Gift card';
  return [ckShell(`<div class="tyw"><div class="tyhd"><span class="tyck">${ic('check', 24)}</span><div><span class="ckhint" style="margin:0">Order #${o.no}</span><h2 style="margin:0">Thank you, ${esc(c ? c.name.split(' ')[0] : 'friend')}!</h2></div></div>
  <div class="tybox"><h3>Your order is confirmed</h3><p>You'll receive a confirmation email at ${esc(c?.email || 'your email')} soon, and another when it ships.</p></div>
  <div class="tybox"><h3>Order details</h3><div class="grid2"><div><h4>Contact information</h4><p style="overflow-wrap:anywhere">${esc(c?.email || '')}</p><h4>Shipping address</h4><p>${esc(c?.name || '')}<br>${esc(c?.address || '')}<br>${esc(c?.city || '')} ${esc(c?.pin || '')}<br>India</p></div>
  <div><h4>Payment method</h4><p>${pm}${o.giftAmt && due > 0 ? '<br>Gift card · ' + money(o.giftAmt) : ''}</p><h4>Shipping method</h4><p>${o.ship === 'express' ? 'Express' : 'Standard'}</p></div></div></div>
  <div class="row" style="justify-content:space-between;gap:16px"><span class="ckhint" style="margin:0">Need help? ${contact ? `<a href="#info-${contact.id}">Contact us</a>` : esc(S.settings.email)}</span><a class="pay" style="width:auto;padding:0 28px;margin:0" href="#catalog">Continue shopping</a></div>
  <p class="ckhint" style="margin:0">Demo: <a href="#order-${o.no}">see this order in the admin</a></p></div>`, orderSum(o)) + back()];
}

/* ---------- command palette ---------- */
function palItems(q) {
  q = q.trim().toLowerCase();
  const pages = [['Home', 'admin'], ['Orders', 'admin-orders'], ['Create order', 'draft-new'], ['Drafts', 'admin-drafts'], ['Abandoned checkouts', 'admin-checkouts'], ['Products', 'admin-products'], ['Add product', 'product-new'], ['Collections', 'admin-collections'], ['Inventory', 'admin-inventory'], ['Gift cards', 'admin-giftcards'], ['Customers', 'admin-customers'], ['Finance', 'admin-finance'], ['Analytics', 'admin-analytics'], ['Discounts', 'admin-discounts'], ['Themes', 'admin-online'], ['Theme editor', 'admin-theme'], ['Blog posts', 'admin-blog'], ['Pages', 'admin-pages'], ['Settings', 'admin-settings'], ['Segments', 'admin-segments'], ['Reports', 'admin-reports'], ['Live View', 'admin-live'], ['Point of Sale', 'admin-pos'], ['Open register', 'pos'], ['Marketing', 'admin-marketing'], ['Campaigns', 'admin-campaigns'], ['Automations', 'admin-automations'], ['Markets', 'admin-markets'], ['Plan', 'settings-plan'], ['Users and permissions', 'settings-users'], ['Payments settings', 'settings-payments'], ['Checkout settings', 'settings-checkout'], ['Shipping and delivery', 'settings-shipping'], ['Taxes and duties', 'settings-taxes'], ['Locations', 'settings-locations'], ['Domains', 'settings-domains'], ['Notifications', 'settings-notifications'], ['Policies', 'settings-policies'], ['General settings', 'settings-general'], ['Demo data', 'settings-demo'], ['Create segment', 'segment-new'], ['Create campaign', 'campaign-new'], ['Add market', 'market-new'], ['Add collection', 'collection-new'], ['Add blog post', 'post-new'], ['Add page', 'webpage-new'], ['Sign up', 'signup'], ['View store', 'shop']].map(([t, h]) => ({ t, h, k: 'Page' }));
  const it = [...pages, ...S.products.map(p => ({ t: p.title, h: 'edit-' + p.id, k: 'Product' })), ...[...S.orders].reverse().map(o => ({ t: '#' + o.no + ' · ' + (cust(o.cid)?.name || ''), h: 'order-' + o.no, k: 'Order' })), ...S.customers.map(c => ({ t: c.name, h: 'customer-' + c.id, k: 'Customer' })), ...S.collections.map(c => ({ t: c.title, h: 'collection-' + c.id, k: 'Collection' })), ...Object.entries(REPORTS).map(([k, r]) => ({ t: r[0], h: 'report-' + k, k: 'Report' })), ...S.segments.map(x => ({ t: x.name, h: 'segment-' + x.id, k: 'Segment' })), ...S.campaigns.map(x => ({ t: x.name, h: 'campaign-' + x.id, k: 'Campaign' })), ...S.autos.map(x => ({ t: x.name, h: 'automation-' + x.id, k: 'Automation' })), ...S.markets.map(x => ({ t: x.name, h: 'market-' + x.id, k: 'Market' }))];
  return (q ? it.filter(x => x.t.toLowerCase().includes(q)) : pages).slice(0, 12);
}
function palList() {
  const its = palItems($('#palq')?.value || ''); ui.palI = Math.min(ui.palI, Math.max(0, its.length - 1));
  $('#palr').innerHTML = its.length ? its.map((x, i) => `<li><a href="#${x.h}" data-act="close-go" class="${i === ui.palI ? 'on' : ''}">${ic(({ Page: 'ext', Product: 'tag', Order: 'orders', Customer: 'user', Collection: 'layers', Report: 'chart', Segment: 'user', Campaign: 'flow', Automation: 'fwd', Market: 'globe' })[x.k] || 'ext', 16)}${esc(x.t)}<small>${x.k}</small></a></li>`).join('') : '<li class="empty">Nothing found</li>';
}
function openPal() { ui.palI = 0; modal(`<div class="pi">${ic('search')}<input id="palq" placeholder="Search pages, products, orders, customers" aria-label="Search"><kbd>Esc</kbd></div><ul id="palr"></ul>`, 'pal'); palList(); }

/* ---------- router ---------- */
const ROUTES = { home: vLanding, signup: vSignup, onboarding: vOnboard, admin: vDash, 'admin-orders': vOrders, 'admin-drafts': vDrafts, 'admin-checkouts': vCheckouts,
  'admin-products': vProducts, 'product-new': () => vEdit(null), 'admin-collections': vCollections, 'admin-inventory': vInventory, 'admin-giftcards': vGiftcards,
  'admin-customers': vCustomers, 'admin-discounts': vDiscounts, 'admin-analytics': vAnalytics, 'admin-finance': vFinance, 'admin-settings': () => vSet('general'),
  'admin-online': vOnline, 'admin-theme': vTheme, 'admin-blog': () => vContentList('post'), 'admin-pages': () => vContentList('page'), 'admin-segments': vSegments, 'segment-new': () => vSegment(null), 'admin-reports': vReports, 'admin-live': vLive, 'admin-pos': vPosAdmin, pos: vPos, 'admin-marketing': vMarketing, 'admin-campaigns': vCampaigns, 'admin-automations': vAutomations, 'campaign-new': () => vCampaign(null), 'admin-markets': vMarkets, 'market-new': () => vMarket(null),
  shop: vShop, catalog: vCatalog, checkout: vCheckout, blog: vBlogStore };
const orNew = (m, f) => f(m[1] === 'new' ? null : m[1]);
const PAT = [[/^settings-([\w-]+)$/, m => vSet(m[1])], [/^campaign-([\w-]+)$/, m => vCampaign(m[1])], [/^automation-([\w-]+)$/, m => vAutomation(m[1])], [/^market-([\w-]+)$/, m => vMarket(m[1])], [/^segment-([\w-]+)$/, m => vSegment(m[1])], [/^report-([\w-]+)$/, m => vReport(m[1])], [/^order-(\d+)$/, m => vOrder(+m[1])], [/^draft-([\w-]+)$/, m => orNew(m, vDraft)], [/^edit-([\w-]+)$/, m => vEdit(m[1])],
  [/^collection-([\w-]+)$/, m => orNew(m, vCollection)], [/^customer-([\w-]+)$/, m => vCustomer(m[1])],
  [/^post-([\w-]+)$/, m => orNew(m, id => vContentEdit('post', id))], [/^webpage-([\w-]+)$/, m => orNew(m, id => vContentEdit('page', id))],
  [/^item-([\w-]+)$/, m => vItem(m[1])], [/^thanks-(\d+)$/, m => vThanks(+m[1])], [/^article-([\w-]+)$/, m => vArticle('post', m[1])], [/^info-([\w-]+)$/, m => vArticle('page', m[1])]];
function view(h) {
  if (Object.hasOwn(ROUTES, h)) return ROUTES[h]();
  for (const [re, f] of PAT) { const m = h.match(re); if (m) return f(m); }
  return vLanding();
}
const ADMIN_RE = /^(admin|pos$|settings-|campaign-|automation-|market-|segment-|report-|order-|edit-|customer-|product-|draft-|collection-|post-|webpage-)/, STORE_RE = /^(shop|catalog|item-|checkout|thanks-|blog|article-|info-)/;
let curHash = null;
const WTHEME = 'haat-web-theme', WTHEMES = [['system', 'Same as device'], ['light', 'Light'], ['dark', 'Dark']];
function wthemePref() { try { const v = localStorage.getItem(WTHEME); return WTHEMES.some(t => t[0] === v) ? v : 'system'; } catch (e) { return 'system'; } }
const wsysDark = () => !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
function applyWTheme() { const p = wthemePref(), h = decodeURIComponent(location.hash.slice(1)), dark = ADMIN_RE.test(h) && h !== 'pos' && (p === 'dark' || (p === 'system' && wsysDark())); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }
/* The coming page as a soft ghost of itself, traced from the real layout just drawn (as the reference app shows a page that
   is still loading): its cards, fields, tags and lines in their own colours, its words, icons and pictures as soft blobs.
   box is the part of the viewport to cover; bg the colour behind it. Shared by the website and the phone app. */
/* o.sk: a skeleton instead of a ghost (a detail page opening): words become plain grey bars, pictures grey tiles, coloured
   tags grey pills, while what matches o.keep (headings, the title, row labels) is drawn as its real words */
function hGhost(root, box, bg, o) {
  o = o || {}; const sk = !!o.sk, keep = o.keep || '', ink = sk ? getComputedStyle(root).color : '';
  const top = box.top, bot = box.top + box.height, left = box.left, right = box.left + box.width, S1 = [], S2 = [], rg = document.createRange();
  let n = 0;
  const parts = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); return m ? m[1].split(/[\s,\/]+/).filter(Boolean).map(Number) : null; };
  const alpha = c => { const p = parts(c); return !p ? 0 : p.length > 3 ? p[3] : 1; };
  const tint = (c, k) => { const p = parts(c) || [128, 128, 128]; return `rgba(${p[0]},${p[1]},${p[2]},${k})`; };
  const put = (to, x, y, w, h, css, inner, shine) => { if (n > 320 || w < 2 || h < 1 || y + h <= top || y >= bot || x + w <= left || x >= right) return; n++;
    to.push(`<i${shine ? ' class="gsh"' : ''} style="left:${Math.round(x - left)}px;top:${Math.round(y - top)}px;width:${Math.round(w)}px;height:${Math.round(h)}px;${css}">${inner || ''}</i>`); };
  const words = (t, cs) => { rg.selectNodeContents(t); const fs = parseFloat(cs.fontSize) || 14, col = tint(sk ? ink : cs.color, sk ? .11 : .55);
    for (const r of rg.getClientRects()) { const h = Math.min(r.height, Math.max(sk ? 8 : 5, fs * (sk ? .8 : .7))); put(S2, r.left, r.top + (r.height - h) / 2, r.width, h, `background:${col};border-radius:${h / 2}px` + (sk ? '' : `;box-shadow:0 0 4px ${col}`), '', sk); } };
  const chroma = c => { const p = parts(c); return p ? Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]) : 0; };
  /* the real words of a heading or label, in its own type, where it sits */
  const real = (c, r, cs, txt) => put(S2, r.left, r.top, r.width, r.height, `font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-size:${cs.fontSize};font-family:${cs.fontFamily.replace(/"/g, "'")};line-height:${cs.lineHeight};letter-spacing:${cs.letterSpacing};color:${cs.color};padding:${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft};white-space:${c.tagName === 'TEXTAREA' ? 'pre-wrap' : cs.whiteSpace};text-align:${cs.textAlign};overflow:hidden;overflow-wrap:break-word`, esc(txt));
  /* a heading's own words (not its tags) drawn as they are, line by line where they wrap */
  const said = (t, cs) => { rg.selectNodeContents(t); const rs = [...rg.getClientRects()], f = `font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-size:${cs.fontSize};font-family:${cs.fontFamily.replace(/"/g, "'")};line-height:${cs.lineHeight};letter-spacing:${cs.letterSpacing};color:${cs.color};white-space:nowrap;overflow:visible`;
    if (rs.length === 1) return put(S2, rs[0].left, rs[0].top, rs[0].width + 2, rs[0].height, f, esc(t.data.trim()));
    const b = rg.getBoundingClientRect(); put(S2, b.left, b.top, b.width + 2, b.height, f.replace('white-space:nowrap', 'white-space:normal') + `;text-indent:${rs.length ? rs[0].left - b.left : 0}px`, esc(t.data.replace(/\s+/g, ' ').trim())); };
  const walk = (el, ecs, kp) => {
    for (let c = el.firstChild; c && n <= 320; c = c.nextSibling) {
      if (c.nodeType === 3) { if (c.data.trim()) (kp ? said : words)(c, ecs || getComputedStyle(el)); continue; }
      if (c.nodeType !== 1 || c.classList.contains('ghst') || c.classList.contains('xr')) continue;
      const r = c.getBoundingClientRect(); if (r.bottom <= top || r.top >= bot || !r.width || !r.height) continue;
      const cs = getComputedStyle(c); if (cs.visibility === 'hidden' || +cs.opacity < .05 || cs.position === 'fixed') continue;
      const tag = c.tagName.toLowerCase(), rad = cs.borderRadius;
      if (keep && (tag === 'textarea' || tag === 'input') && c.matches(keep)) { if (c.value) { real(c, r, cs, c.value); continue; } }
      if (sk && (tag === 'img' || (tag === 'svg' && (r.width > 30 || r.height > 30)))) { put(S1, r.left, r.top, r.width, r.height, `background:${tint(ink, .09)};border-radius:${rad === '0px' ? '12px' : rad}`, '', true); continue; }
      if (sk && tag === 'svg') { const k = c.cloneNode(true); k.removeAttribute('class'); put(S2, r.left, r.top, r.width, r.height, `color:${cs.color};opacity:.6`, k.outerHTML); continue; }
      if (tag === 'img') { put(S2, r.left, r.top, r.width, r.height, `border-radius:${rad};overflow:hidden`, `<img src="${c.currentSrc || c.src}" alt="">`); continue; }
      if (tag === 'svg') { if (r.width > 30 && r.height > 30) { const k = c.cloneNode(true); k.removeAttribute('class'); put(S2, r.left, r.top, r.width, r.height, `border-radius:${rad}`, k.outerHTML); }
        else put(S2, r.left + r.width * .1, r.top + r.height * .1, r.width * .8, r.height * .8, `background:${tint(cs.color, .45)};border-radius:50%`); continue; }
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'canvas' || tag === 'video') {
        const fb = alpha(cs.backgroundColor) > .04 && cs.backgroundColor !== bg, fl = parseFloat(cs.borderTopWidth) > 0 && alpha(cs.borderTopColor) > .05;
        if (fb || fl) put(S1, r.left, r.top, r.width, r.height, (fb ? `background:${cs.backgroundColor};` : '') + (fl ? `box-shadow:inset 0 0 0 1px ${cs.borderTopColor};` : '') + `border-radius:${rad}`);
        if (tag !== 'canvas' && tag !== 'video' && c.value && c.type !== 'checkbox' && c.type !== 'radio' && c.type !== 'range') { const fs = parseFloat(cs.fontSize) || 14, pl = parseFloat(cs.paddingLeft) || 8, h = fs * .7;
          put(S2, r.left + pl, r.top + Math.min(r.height / 2, fs * 1.1) - h / 2, Math.min(r.width - pl * 2, c.value.length * fs * .52), h, `background:${tint(sk ? ink : cs.color, sk ? .085 : .55)};border-radius:${h / 2}px`, '', sk); }
        continue; }
      const bgc = cs.backgroundColor, bw = parseFloat(cs.borderTopWidth) > 0 && alpha(cs.borderTopColor) > .05, bb = parseFloat(cs.borderBottomWidth) > 0 && alpha(cs.borderBottomColor) > .05;
      let css = '';
      if (alpha(bgc) > .04 && bgc !== bg) css += sk && (chroma(bgc) > 30 || r.height < 52 && c.matches('.bd,.pill,button:not(.row),.pb,[class*=bd]')) ? `background:${tint(ink, .085)};` : `background:${bgc};`;
      if (sk && css && c.matches('.bd,[class*=bd]') && chroma(bgc) > 30) { put(S1, r.left, r.top, r.width, r.height, css + `border-radius:${rad}`, '', true); continue; }
      if (/url\(/.test(cs.backgroundImage)) css += `background:${tint(cs.color, .14)};`;
      if (cs.boxShadow !== 'none' && css) css += `box-shadow:${cs.boxShadow};`;
      if (bw && parseFloat(cs.borderLeftWidth) > 0) css += `box-shadow:inset 0 0 0 1px ${cs.borderTopColor};`;
      if (css) put(S1, r.left, r.top, r.width, r.height, css + `border-radius:${rad}`);
      else if (bw) put(S1, r.left, r.top, r.width, 1, `background:${cs.borderTopColor}`);
      if (bb && !(bw && parseFloat(cs.borderLeftWidth) > 0)) put(S1, r.left, r.bottom - 1, r.width, 1, `background:${cs.borderBottomColor}`);
      walk(c, cs, keep && !(sk && c.matches('.bd,[class*=bd]')) && (kp || c.matches(keep)));
    }
  };
  try { walk(root); } catch (e) { /* a part that cannot be traced is left plain */ }
  const g = document.createElement('div'); g.className = 'ghst' + (sk ? ' sk' : ''); g.setAttribute('aria-hidden', 'true'); g.inert = true; g.style.background = bg;
  g.innerHTML = `<div class="ghs">${S1.join('')}</div><div class="ght">${S2.join('')}</div>`;
  return g;
}
/* How a ghost plays: its shapes fade in over the plain cover, it breathes while a shine passes left to right, then melts
   away as the real page underneath comes through. ms is the whole time; the last ~150 ms are the melt. Only opacity and
   movement are animated (no blur), so a phone's graphics chip plays it without redrawing anything. */
/* Waiting for the real page: the spinner or skeleton stays at least its usual time, and longer if the new page is still
   loading (pictures in view still coming in, the type not yet ready), up to a few seconds; then it fades away. */
function hReady(root, cap) {
  const vis = [...(root || document).querySelectorAll('img')].filter(i => { if (i.complete) return false; const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  const all = Promise.all([document.fonts ? document.fonts.ready : 0, ...vis.map(i => new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }))]);
  return Promise.race([all, new Promise(r => setTimeout(r, cap))]);
}
function hHold(g, root, min, fade) {
  let done = false;
  const out = f => { if (done || !g.isConnected) return; done = true; const a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: f, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = () => g.remove(); setTimeout(() => g.remove(), f + 300); };
  g._go = () => out(Math.min(fade, 120)); // a touch: finish now
  new Promise(r => setTimeout(r, min)).then(() => hReady(root, 4000)).then(() => out(fade));
  setTimeout(() => out(fade), min + 4600);
}
const hSpin = top => `<svg class="spin" viewBox="0 0 24 24" style="top:${Math.round(top) - 13}px"><circle cx="12" cy="12" r="9.5"/></svg>`;
function hGhostPlay(g, ms, sk) {
  if (sk) { const k = 1 - Math.min(.5, 220 / ms), a = g.animate([{ opacity: 1 }, { opacity: 1, offset: k }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    g.querySelectorAll(':scope > div').forEach(d => d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out', fill: 'backwards' }));
    const done = () => g.remove(); a.onfinish = done; setTimeout(done, ms + 400); return a; }
  const k = 1 - Math.min(.55, 150 / ms), t = g.querySelector('.ght'), s = g.querySelector('.ghs'), e = 'cubic-bezier(.4,0,.2,1)';
  const a = g.animate([{ opacity: 1 }, { opacity: 1, offset: k }, { opacity: 0 }], { duration: ms, easing: e, fill: 'forwards' });
  if (t) t.animate([{ opacity: 0 }, { opacity: .7, offset: .2 }, { opacity: .42, offset: k * .7 }, { opacity: .7, offset: k }, { opacity: .5 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  if (s) s.animate([{ opacity: 0 }, { opacity: .85, offset: .2 }, { opacity: .7, offset: k * .7 }, { opacity: .85 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  const done = () => g.remove(); a.onfinish = done; setTimeout(done, ms + 400); return a;
}
const wcalm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.visibilityState === 'hidden';
/* Website, as in the app: a list page or a table's tab shows a small spinner below its title, then fades in; a page for one
   thing (an order, a product, a customer, a shop item) shows its skeleton (headings in real words, grey shining strips for
   the rest), then fades in. Each waits longer if the page is still loading. */
const WKEEP = 'h1,h2,h3,h4,th,label';
function wshim(el, ms, mode, below) { try {
  if (!el || wcalm() || !el.animate) return;
  document.querySelectorAll('.ghst.w').forEach(x => x.remove());
  const r = el.getBoundingClientRect(), bt = below ? below.getBoundingClientRect().bottom : r.top, top = Math.max(r.top, bt, 0), h = Math.min(r.bottom, innerHeight) - top; if (h < 60 || r.width < 120) return;
  let bg = ''; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(b)) { bg = b; break; } }
  const c = bg || getComputedStyle(document.body).backgroundColor, g = document.createElement('div'); g.className = 'ghst w ' + (mode === 'spin' ? 'spn' : 'sk'); g.setAttribute('aria-hidden', 'true'); g.inert = true; g.style.background = c;
  Object.assign(g.style, { left: r.left + 'px', top: top + 'px', width: r.width + 'px', height: h + 'px' });
  document.body.appendChild(g);
  if (mode === 'spin') { g.innerHTML = hSpin(Math.max(48, Math.min(h / 2, 260))); hHold(g, el, ms, 200); return; }
  requestAnimationFrame(() => requestAnimationFrame(() => { try { if (!g.isConnected || !el.isConnected) return g.remove();
    g.append(...hGhost(el, { left: r.left, top, width: r.width, height: h }, c, { sk: true, keep: WKEEP }).childNodes);
    g.querySelectorAll(':scope > div').forEach(d => d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out', fill: 'backwards' }));
    hHold(g, el, ms, 220); } catch (e) { g.remove(); } })); // traced a frame later, so each frame stays short
} catch (e) { document.querySelectorAll('.ghst.w').forEach(x => x.remove()); } }
function render() {
  freshen();
  obs.forEach(o => o.disconnect()); obs = [];
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (h !== curHash) {
    if (curHash === 'admin-theme' && h !== 'admin-theme') { if (ui.tdirty) toast('Unsaved theme changes were discarded'); ui.draft = null; ui.tdirty = false; }
    if (!/^item-/.test(h)) ui.last = '';
    if (!/^draft-/.test(h)) ui.dd = null;
    if (h !== 'admin-giftcards') { ui.gcform = false; ui.newgc = ''; }
    if (h !== 'admin-discounts') ui.dform = false;
    ui.staffForm = false; ui.locForm = false;
    ui.sel.clear(); ui.form = null;
  }
  const nav = h !== curHash, was = curHash; curHash = h;
  const [html, after] = view(h);
  app.innerHTML = html; applyWTheme(); if (after) after();
  const sn = $('.setx-nav'), son = sn && $('.setx-nav a.on'); if (son && sn.scrollWidth > sn.clientWidth) sn.scrollLeft = son.offsetLeft - 12;
  if (nav) { window.scrollTo(0, 0); if (was) { const ad = ADMIN_RE.test(h), one = ad ? !/^(admin|pos$|settings-)/.test(h) : /^(item-|article-|info-|thanks-|checkout)/.test(h), m = ad ? $('main.pg') : STORE_RE.test(h) ? $('.sf main') || $('.sf > :nth-child(3)') : null;
    wshim(m, one ? 630 : ad ? 300 : 280, one ? 'sk' : 'spin', ad && m ? m.querySelector(':scope > .ph') : null); } const ip = /^item-/.test(h) && prod(h.slice(5)), sd = ip && seoOf(ip); document.title = ADMIN_RE.test(h) ? S.store.name + ' · Haat admin' : sd ? sd.title + ' · ' + S.store.name : STORE_RE.test(h) ? S.store.name : 'Haat — commerce platform';
  let md = document.querySelector('meta[name=description]'); if (sd && sd.desc) { if (!md) { md = document.createElement('meta'); md.name = 'description'; document.head.append(md); } md.content = sd.desc; } else if (md) md.remove(); }
}
const go = h => { if (location.hash.slice(1) === h) render(); else location.hash = h; };

/* ---------- actions ---------- */
/* Text that starts like a spreadsheet formula gets a leading ' so Excel or Sheets shows it instead of running it */
function csv(rows) { return rows.map(r => r.map(v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^-?\d[\d.,]*$/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n'); }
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
  nav: () => $('.adm2')?.classList.toggle('open'),
  wtheme: k => { try { localStorage.setItem(WTHEME, k); } catch (e) { /* storage blocked */ } applyWTheme(); document.querySelectorAll('[data-act=wtheme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === k))); toast(k === 'system' ? 'Appearance follows your device' : (k === 'dark' ? 'Dark' : 'Light') + ' appearance on'); },
  acct: () => modal(`<div class="acmenu"><div class="row"><span class="av">${esc(initials(S.store.name))}</span><div><b>${esc(S.store.name)}</b><div class="sm mute">${esc(slug())}.haat.store</div></div></div><a href="#shop" data-act="close-go">${ic('store', 16)}View your store</a><a href="app.html">${ic('phone', 16)}Haat app for phones</a><a href="#admin-settings" data-act="close-go">${ic('gear', 16)}Settings</a><div class="acth" role="group" aria-label="Appearance"><span>Appearance</span><div class="seg">${WTHEMES.map(([k, l]) => `<button type="button" data-act="wtheme" data-id="${k}" aria-pressed="${wthemePref() === k}">${l === 'Same as device' ? 'Auto' : l}</button>`).join('')}</div></div><a href="#onboarding" data-act="close-go">${ic('ext', 16)}Store setup</a><a href="#home" data-act="close-go">${ic('out', 16)}Log out</a><p class="sm mute" style="margin:6px 8px 4px">Demo store · sample data kept in this browser</p></div>`, 'menu'),
  bill: k => { ui.bill = k; render(); },
  'apply-preset': n => { const [p, b, i] = PRESETS[n]; Object.assign(S.theme, { primary: p, bg: b, ink: i, saved: Date.now() }); S.flags.theme = true; save(); render(); toast(n + ' style applied to your store'); },
  rmcode: () => { ui.code = ''; refreshSum(); },
  'csv-customers': () => copyText(csv([['Name', 'Email', 'Phone', 'City', 'Orders', 'Amount spent'], ...S.customers.map(c => { const x = custStats(c); return [c.name, c.email, c.phone, c.city, x.n, x.spent]; })]), 'Customers CSV'),
  jump: id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
  goal: (g, a) => { ui.goals.has(g) ? ui.goals.delete(g) : ui.goals.add(g); const on = ui.goals.has(g); a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); a.querySelector('.ck').innerHTML = on ? ic('check', 12) : ''; },
  'skip-onb': () => { S.store.onboarded = true; save(); go('admin'); },
  pal: openPal, go: h => go(h),
  metric: k => { ui.metric = k; render(); },
  step: k => { ui.step = ui.step === k ? '' : k; render(); },
  hideguide: () => { S.flags.guideHidden = true; save(); render(); },
  otab: k => { ui.ordTab = k; IX.ord.page = 0; ui.sel.clear(); if (location.hash.slice(1) !== 'admin-orders') location.hash = 'admin-orders'; else { render(); wshim($('main.pg .card .scroll'), 200, 'spin'); } },
  ptab: k => { ui.prodTab = k; IX.prod.page = 0; ui.sel.clear(); render(); wshim($('main.pg .card .scroll'), 200, 'spin'); },
  'bulk-clear': () => { ui.sel.clear(); render(); },
  'bulk-ful': () => { let n = 0; S.orders.forEach(o => { if (ui.sel.has(o.no) && o.fulfill === 'unfulfilled' && o.payment !== 'refunded') { o.fulfill = 'fulfilled'; o.events.push({ t: Date.now(), m: 'Marked as fulfilled' }); n++; } }); ui.sel.clear(); save(); render(); toast(n ? `${n} order${n > 1 ? 's' : ''} marked as fulfilled` : 'Nothing to fulfil in the selection'); },
  'bulk-paid': () => undoable(() => { let n = 0; S.orders.forEach(o => { if (ui.sel.has(o.no) && o.payment === 'pending') { o.payment = 'paid'; o.events.push({ t: Date.now(), m: 'Payment of ' + money(o.total) + ' marked as received' }); n++; } }); ui.sel.clear(); save(); render(); toast(n ? `${n} payment${n > 1 ? 's' : ''} captured` : 'No pending payments in the selection'); }),
  'bulk-status': st => { S.products.forEach(p => { if (ui.sel.has(p.id)) p.status = st; }); const n = ui.sel.size; ui.sel.clear(); save(); render(); toast(`${n} product${n > 1 ? 's' : ''} set to ${st}`); },
  'bulk-del': () => confirmBox(`Delete ${ui.sel.size} product${ui.sel.size > 1 ? 's' : ''}?`, 'Past orders keep their line items. You can undo this for a few seconds.', 'Delete', () => undoable(() => { S.products = S.products.filter(p => !ui.sel.has(p.id)); S.cart = S.cart.filter(l => prod(l.pid)); S.collections.forEach(c => c.pids = c.pids.filter(prod)); ui.sel.clear(); save(); render(); toast('Products deleted'); })),
  'confirm-ok': () => { const f = ui.confirm; closeOv(); if (f) f(); },
  'csv-orders': () => copyText(csv([['Order', 'Date', 'Customer', 'Channel', 'Subtotal', 'Discount', 'Shipping', 'Tax', 'Total', 'Payment', 'Fulfillment'], ...idxApply('ord', ordFiltered()).map(o => ['#' + o.no, new Date(o.date).toLocaleString('en-IN'), cust(o.cid)?.name || '', o.channel, o.sub, o.disc, o.shipping, o.tax, o.total, o.payment, o.fulfill])]), 'Orders CSV'),
  'csv-products': () => copyText(csv([['Title', 'SKU', 'Status', 'Price', 'Compare at', 'Cost', 'Stock', 'Type', 'Vendor', 'Tags'], ...idxApply('prod', prodFiltered()).map(p => [p.title, p.sku, p.status, p.price, p.compare, p.cost, stockOf(p), p.type, p.vendor, p.tags.join('; ')])]), 'Products CSV'),
  markpaid: no => undoable(() => { const o = S.orders.find(x => x.no === +no); o.payment = 'paid'; o.events.push({ t: Date.now(), m: 'Payment of ' + money(o.total) + ' marked as received' }); save(); render(); toast('Order marked as paid'); }),
  refund: no => confirmBox(`Refund order #${no}?`, 'The full amount is marked as refunded and the order drops out of sales totals.', 'Refund', () => { const o = S.orders.find(x => x.no === +no); o.payment = 'refunded'; const g = o.gift && S.giftcards.find(x => x.code === o.gift); if (g) g.balance += o.giftAmt; o.events.push({ t: Date.now(), m: 'Refunded ' + money(o.total) + (g ? ' (' + money(o.giftAmt) + ' back to gift card)' : '') }); save(); render(); toast('Order refunded'); }),
  rmimg: () => { ui.pimg = ''; pformLive(); showSave(); },
  delprod: id => confirmBox('Delete this product?', 'Past orders keep their line items. You can undo this for a few seconds.', 'Delete', () => undoable(() => { S.products = S.products.filter(p => p.id !== id); S.cart = S.cart.filter(l => l.pid !== id); S.collections.forEach(c => c.pids = c.pids.filter(x => x !== id)); save(); go('admin-products'); toast('Product deleted'); })),
  discard: () => { render(); },
  savebar: () => { const f = ui.form && document.getElementById(ui.form); if (f) f.requestSubmit(); },
  cedit: id => { const c = cust(id); if (!c) return; modal(`<h2>Edit customer</h2><form data-form="cedit" data-id="${c.id}" style="display:grid;gap:12px" novalidate><div class="grid2"><div><label for="ce1">Full name</label><input id="ce1" name="name" value="${esc(c.name)}" maxlength="80" required></div><div><label for="ce2">Email</label><input id="ce2" name="email" type="email" value="${esc(c.email)}" maxlength="120" required></div><div><label for="ce3">Phone</label><input id="ce3" name="phone" inputmode="tel" value="${esc(c.phone || '')}" maxlength="20"></div><div><label for="ce4">City</label><input id="ce4" name="city" value="${esc(c.city || '')}" maxlength="60"></div></div><div><label for="ce5">Address</label><input id="ce5" name="address" value="${esc(c.address || '')}" maxlength="160"></div><p class="err" id="ceerr" role="alert"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn acc">Save</button></div></form>`); },
  onote: no => { const o = S.orders.find(x => x.no === +no); if (!o) return; modal(`<h2>Order notes</h2><form data-form="onote" data-id="${o.no}" style="display:grid;gap:12px"><div><label for="on1">Notes</label><textarea id="on1" name="note" maxlength="500" style="min-height:100px">${esc(o.note || '')}</textarea></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn acc">Save</button></div></form>`); },
  'new-cust': () => modal(`<h2>Add customer</h2><form data-form="cust" style="display:grid;gap:12px" novalidate><div class="grid2"><div><label for="nc1">Full name</label><input id="nc1" name="name" required></div><div><label for="nc2">Email</label><input id="nc2" name="email" type="email" required></div><div><label for="nc3">Phone</label><input id="nc3" name="phone" inputmode="numeric"></div><div><label for="nc4">City</label><input id="nc4" name="city"></div></div><div><label for="nc5">Address</label><input id="nc5" name="address"></div><p class="err" id="ncerr"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn acc">Save customer</button></div></form>`),
  dform: () => { ui.dform = !ui.dform; render(); },
  dtoggle: c => { const d = S.discounts.find(x => x.code === c); d.active = !d.active; save(); render(); toast(`${c} ${d.active ? 'activated' : 'paused'}`); },
  ddel: c => confirmBox(`Delete ${c}?`, 'Customers will no longer be able to use this code.', 'Delete', () => { S.discounts = S.discounts.filter(x => x.code !== c); save(); render(); }),
  bkup: () => { downloadText(backupName(), backupText()); markBackup(); toast('Backup downloaded'); render(); },
  reset: () => confirmBox('Reset demo data?', 'Your products, orders, customers, theme and settings go back to the sample store.', 'Reset', () => { seedN = 20261203; S = fill(seed()); Object.assign(ui, { code: '', gift: '', ckid: '', col: '', co: null }); save(); go('admin'); toast('Demo data reset'); }),
  'te-tab': k => { ui.teTab = k; render(); },
  'te-sel': k => { ui.teSel = ui.teSel === k ? '' : k; render(); },
  'te-dev': k => { ui.device = k; render(); },
  'te-vis': i => { const s = ui.draft.sections[+i]; s.on = !s.on; ui.tdirty = true; render(); },
  'te-mv': d => { const [i, dir] = d.split(':').map(Number), a = ui.draft.sections; let j = i + dir; while (j >= 0 && j < a.length && a[j].id === 'announce') j += dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; ui.tdirty = true; render(); },
  'te-preset': n => { const [p, b, i] = PRESETS[n]; Object.assign(ui.draft, { primary: p, bg: b, ink: i }); ui.tdirty = true; render(); },
  'te-rad': r => { ui.draft.radius = r; ui.tdirty = true; render(); },
  'te-discard': () => { ui.draft = null; render(); },
  'te-save': () => { S.theme = JSON.parse(JSON.stringify(ui.draft)); S.theme.saved = Date.now(); S.flags.theme = true; ui.tdirty = false; save(); render(); toast('Theme published to your store'); },
  cart: () => cartDrawer(),
  cq: d => { const [i, k] = d.split(':'); const ls = cartLines(), l = ls[+i]; if (!l) return; const real = S.cart.find(x => x.pid === l.pid && x.variant === l.variant); if (k === 'x') S.cart = S.cart.filter(x => x !== real); else { real.qty += +k; if (real.qty < 1) S.cart = S.cart.filter(x => x !== real); } save(); cartDrawer(); $$('.cartb').forEach(b => b.outerHTML = `<button class="cartb" data-act="cart" aria-label="Cart, ${cartCount()} items">${ic('bag', 22)}${cartCount() ? `<b class="cc">${cartCount()}</b>` : ''}</button>`); if (location.hash === '#checkout') render(); },
  'pick-var': v => { ui.variant[ui.last] = v; render(); },
  qty: d => { ui.qty = Math.max(1, Math.min(20, ui.qty + +d)); render(); },
  add: id => { addToCart(id, ui.variant[id] || '', ui.qty); render(); cartDrawer(); },
  buy: id => { addToCart(id, ui.variant[id] || '', ui.qty); go('checkout'); },
  'apply-code': () => {
    const v = ($('#code')?.value || '').trim().toUpperCase(), bare = v.replace(/[\s-]/g, '');
    if (!v) { ui.code = ''; refreshSum(); return; }
    const g = S.giftcards.find(x => x.code.replace(/-/g, '') === bare);
    if (g) { if (!g.active || g.balance <= 0) return toast('This gift card has no balance left'); ui.gift = g.code; refreshSum(); return toast('Gift card applied'); }
    const why = discWhy(v, cartLines(), '', 'You have'); if (why && !/^Add /.test(why)) return toast(why === 'There is no discount with that code' ? 'That code is not valid for this order' : why); ui.code = v; refreshSum(); toast(totals(cartLines(), ui.code).code ? 'Discount applied' : why || 'That code is not valid for this order');
  }
};
function showSave() { $('.tb')?.classList.add('dirty'); }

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
  product: (fd, f) => {
    const title = String(fd.get('title')).trim(); if (!title) { toast('Add a title before saving'); $('#pt').focus(); return; }
    const price = +fd.get('price'); if (!(price >= 0) || fd.get('price') === '') { toast('Add a price before saving'); $('#pp').focus(); return; }
    const cmp = +fd.get('compare') || 0; if (cmp > 0 && cmp <= price) { toast('Compare-at price should be higher than the price, or left empty', true); $('#pcmp').focus(); return; }
    const names = String(fd.get('values') || '').split(',').map(s => s.trim()).filter(Boolean);
    const variants = [...new Set(names)].map((n, i) => ({ name: n, price: fd.get('vp-' + i) === '' || fd.get('vp-' + i) == null ? 0 : +fd.get('vp-' + i), stock: Math.max(0, Math.floor(+fd.get('vs-' + i) || 0)) }));
    const data = { title, desc: String(fd.get('desc')), kind: fd.get('kind'), color: fd.get('color'), price, compare: +fd.get('compare') || 0, cost: +fd.get('cost') || 0, sku: String(fd.get('sku')).trim(), status: fd.get('status'), type: String(fd.get('type')).trim(), vendor: String(fd.get('vendor')).trim(), tags: String(fd.get('tags')).split(',').map(s => s.trim()).filter(Boolean), option: variants.length ? String(fd.get('option')).trim() || 'Option' : '', variants, img: ui.pimg || '' };
    data.stock = variants.length ? variants.reduce((a, v) => a + v.stock, 0) : Math.max(0, Math.floor(+fd.get('stock') || 0));
    const so = seoOf({ title, seo: { title: String(fd.get('seot') || ''), desc: String(fd.get('seod') || ''), handle: String(fd.get('seoh') || '') } }).own; data.seo = so.title || so.desc || so.handle ? so : undefined;
    let id = f.dataset.id;
    if (id) Object.assign(prod(id), data); else { id = 'p' + Date.now().toString(36); S.products.unshift({ id, created: Date.now(), ...data }); }
    const cols = fd.getAll('cols'); S.collections.forEach(c => { const has = c.pids.includes(id), want = cols.includes(c.id); if (want && !has) c.pids.push(id); if (!want && has) c.pids = c.pids.filter(x => x !== id); });
    S.flags.product = true; save(); toast('Product saved'); go('edit-' + id);
  },
  cedit: (fd, f) => {
    const c = cust(f.dataset.id); if (!c) return closeOv();
    const n = { name: String(fd.get('name')).trim(), email: String(fd.get('email')).trim(), phone: String(fd.get('phone')).trim(), city: String(fd.get('city')).trim(), address: String(fd.get('address')).trim() };
    const err = custCheck(n, c.id); if (err) return $('#ceerr').textContent = err + '.';
    Object.assign(c, n, { city: n.city || '—' }); c.events = [...(c.events || []), { t: Date.now(), m: 'Contact information updated' }];
    save(); closeOv(); render(); toast('Customer updated');
  },
  onote: (fd, f) => {
    const o = S.orders.find(x => x.no === +f.dataset.id); if (!o) return closeOv();
    o.note = String(fd.get('note')).trim().slice(0, 500); o.events.push({ t: Date.now(), m: o.note ? 'Order note updated' : 'Order note removed' });
    save(); closeOv(); render(); toast('Notes saved');
  },
  cust: fd => {
    const name = String(fd.get('name')).trim(), email = String(fd.get('email')).trim();
    const err = custCheck({ name, email, phone: String(fd.get('phone') || '').trim() }); if (err) return $('#ncerr').textContent = err + '.';
    S.customers.push({ id: 'c' + Date.now().toString(36), name, email, phone: String(fd.get('phone')).trim(), city: String(fd.get('city')).trim() || '—', address: String(fd.get('address')).trim(), created: Date.now() });
    save(); closeOv(); render(); toast('Customer added');
  },
  discount: fd => {
    const code = String(fd.get('code')).trim().toUpperCase().replace(/\s+/g, ''), type = fd.get('type'), value = +fd.get('value') || 0, min = +fd.get('min') || 0;
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return $('#derr').textContent = 'Use 3–20 letters or numbers.';
    if (S.discounts.some(d => d.code === code)) return $('#derr').textContent = 'That code already exists.';
    if (type !== 'ship' && value <= 0) return $('#derr').textContent = 'Enter a value above zero.';
    if (type === 'percent' && value > 100) return $('#derr').textContent = 'A percentage can be at most 100.';
    if (min < 0) return $('#derr').textContent = 'Minimum order cannot be below zero.';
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
    const ship = fd.get('ship') || 'standard', gc = giftOf(), pre = totals(cartLines(), ui.code, ship), dueNow = pre.total - (gc ? Math.min(gc.balance, pre.total) : 0);
    const pay = dueNow > 0 ? fd.get('pay') : 'gift'; if (!pay) return err('Choose a payment method.');
    if (pay === 'card') {
      const num = g('card').replace(/\s/g, '');
      if (num !== '4242424242424242') return err('Test mode accepts only 4242 4242 4242 4242.');
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(g('exp'))) return err('Enter expiry as MM/YY.');
      if (!/^\d{3,4}$/.test(g('cvc'))) return err('Enter the 3-digit CVC.');
    }
    const ls = cartLines();
    for (const l of ls) { const v = l.p.variants.find(x => x.name === l.variant); const st = v ? +v.stock : +l.p.stock; if (st < l.qty) return err(`Only ${st} of ${l.title}${l.variant ? ' (' + l.variant + ')' : ''} left. Update your cart.`); }
    let c = S.customers.find(x => x.email.toLowerCase() === g('email').toLowerCase());
    if (ui.code && c && usedBy(c.id, String(ui.code).toUpperCase()) && (S.discounts.find(x => x.code === String(ui.code).toUpperCase()) || {}).once) return err(`You have already used ${String(ui.code).toUpperCase()}. Remove the code to place your order.`);
    if (!c) { c = { id: 'c' + Date.now().toString(36), created: Date.now() }; S.customers.push(c); }
    Object.assign(c, { name: g('name'), email: g('email'), phone: g('phone'), address: g('address'), city: g('city'), pin: g('pin') });
    const items = ls.map(l => ({ pid: l.pid, title: l.title, kind: l.kind, color: l.color, img: l.img, variant: l.variant, price: l.price, qty: l.qty }));
    const T = totals(items, ui.code, ship, c.id), no = nextNo(), now = Date.now(), gAmt = gc ? Math.min(gc.balance, T.total) : 0, due = Math.round((T.total - gAmt) * 100) / 100;
    ls.forEach(l => { const v = l.p.variants.find(x => x.name === l.variant); if (v) { v.stock -= l.qty; l.p.stock = stockOf(l.p); } else l.p.stock -= l.qty; });
    if (gc) gc.balance = Math.round((gc.balance - gAmt) * 100) / 100;
    S.orders.push({ no, date: now, cid: c.id, items, ...T, ...(gc ? { gift: gc.code, giftAmt: gAmt } : {}), channel: 'Online Store', ship, payment: pay === 'cod' ? 'pending' : 'paid', fulfill: 'unfulfilled', tracking: '', note: '', events: [{ t: now, m: 'Order placed on Online Store' }, ...(gc ? [{ t: now, m: money(gAmt) + " paid with gift card " + gcMask(gc.code) }] : []), ...(pay === 'card' ? [{ t: now, m: 'Payment of ' + money(due) + ' captured (test card)' }] : pay === 'cod' ? [{ t: now, m: 'Cash on delivery: ' + money(due) + ' to collect' }] : [])] });
    const em = c.email.toLowerCase(); S.checkouts = S.checkouts.filter(x => x.id !== ui.ckid); S.checkouts.forEach(x => { if (x.email.toLowerCase() === em) x.recovered = true; });
    S.cart = []; ui.code = ''; ui.gift = ''; ui.ship = ''; ui.ckid = ''; S.flags.order = true; save(); go('thanks-' + no);
  }
};

/* ---------- extended admin: drafts, checkouts, collections, inventory, gift cards, content, finance ---------- */
const subHead = (icon, title, extra = '') => `<div class="ph"><h1 class="ti">${ic(icon, 20)}${title}</h1><div class="sp"></div>${extra}</div>`;
const nextNo = () => Math.max(1000, ...S.orders.map(o => o.no)) + 1;
function takeStock(items) { items.forEach(i => { const p = prod(i.pid); if (!p) return; const v = p.variants.find(x => x.name === i.variant); if (v) { v.stock = Math.max(0, v.stock - i.qty); p.stock = stockOf(p); } else p.stock = Math.max(0, p.stock - i.qty); }); }
const snap = l => ({ pid: l.pid, title: l.title, kind: l.kind, color: l.color, img: l.img || '', variant: l.variant || '', price: l.price, qty: l.qty });
const gcMask = c => '•••• ' + String(c).slice(-4);
const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function alertsList() {
  const a = [];
  S.products.filter(p => p.status === 'active' && stockOf(p) < 10).forEach(p => a.push(['Inventory', `${p.title} ${stockOf(p) ? 'is low on stock (' + stockOf(p) + ' left)' : 'is out of stock'}`, 'edit-' + p.id]));
  const pend = S.orders.filter(o => o.payment === 'pending').length; if (pend) a.push(['Payments', `${pend} order${pend > 1 ? 's are' : ' is'} waiting for payment`, 'admin-orders']);
  const ab = S.checkouts.filter(c => !c.recovered).length; if (ab) a.push(['Checkouts', `${ab} abandoned checkout${ab > 1 ? 's' : ''} not recovered`, 'admin-checkouts']);
  return a;
}

/* drafts */
function vDrafts() {
  const ds = [...S.drafts].sort((a, b) => b.created - a.created);
  return [shell('admin-drafts', subHead('draft', 'Drafts', '<a class="btn acc" href="#draft-new">Create order</a>') +
  `<div class="card np"><div class="scroll"><table><thead><tr><th>Draft</th><th>Date</th><th>Customer</th><th>Status</th><th class="num">Total</th></tr></thead><tbody>${ds.length ? ds.map(d => `<tr class="lk" data-act="go" data-id="${d.status === 'completed' ? 'order-' + d.orderNo : 'draft-' + d.id}"><td><b>#${esc(d.id)}</b></td><td>${fdate(d.created)}</td><td>${esc(cust(d.cid)?.name || '—')}</td><td>${d.status === 'completed' ? `<span class="pill">Completed · #${d.orderNo}</span>` : '<span class="pill ora">Open</span>'}</td><td class="num">${money(totals(d.items, d.code, d.ship).total)}</td></tr>`).join('')
  : '<tr><td colspan="5"><div class="empty">Create draft orders to take orders by phone, in person or over chat.<br><a href="#draft-new">Create order</a></div></td></tr>'}</tbody></table></div></div>`)];
}
function vDraft(id) {
  if (!ui.dd || ui.dd.key !== (id || 'new')) {
    const d = id ? S.drafts.find(x => x.id === id) : null;
    if (id && (!d || d.status !== 'open')) return d ? (go('order-' + d.orderNo), ['']) : vMissing('Draft not found', 'admin-drafts');
    ui.dd = d ? { key: id, cid: d.cid, items: d.items.map(i => ({ ...i })), code: d.code, ship: d.ship, note: d.note || '', due: false } : { key: 'new', cid: '', items: [], code: '', ship: 'standard', note: '', due: false };
  }
  const D = ui.dd, T = totals(D.items, D.code, D.ship, D.cid), c = cust(D.cid), n = D.items.reduce((a, i) => a + i.qty, 0);
  const opts = S.products.filter(p => p.status === 'active').flatMap(p => p.variants.length ? p.variants.map(v => `<option value="${p.id}|${esc(v.name)}">${esc(p.title)} · ${esc(v.name)} · ${money(+v.price || p.price)}</option>`) : [`<option value="${p.id}|">${esc(p.title)} · ${money(p.price)}</option>`]).join('');
  return [shell('admin-drafts', `<div class="ph"><a class="bk" href="#admin-drafts" aria-label="Back to drafts">${ic('back')}</a><h1>${id ? 'Draft #' + esc(id) : 'Create order'}</h1>${id ? '<span class="pill ora">Open</span>' : ''}</div>
  <div class="two"><div>
  <div class="card"><h2>Products</h2><div class="row"><select id="dp-pid" aria-label="Product" style="flex:2;min-width:200px;width:auto">${opts}</select><input id="dp-qty" type="number" min="1" value="1" aria-label="Quantity" style="width:80px"><button class="btn" data-act="dd-add">${ic('plus', 16)}Add</button></div>
  ${D.items.length ? D.items.map((i, k) => `<div class="line">${art(i, 'th')}<div style="flex:1"><b>${esc(i.title)}</b>${i.variant ? `<div class="sm mute">${esc(i.variant)}</div>` : ''}<div class="sm" style="color:var(--link)">${money(i.price)}</div></div><input type="number" min="1" value="${i.qty}" data-ddq="${k}" aria-label="Quantity of ${esc(i.title)}" style="width:72px"><b style="min-width:84px;text-align:right">${money(i.price * i.qty)}</b><button class="btn sm ghost" data-act="dd-rm" data-id="${k}" aria-label="Remove ${esc(i.title)}">${ic('x', 16)}</button></div>`).join('') : '<p class="mute" style="margin:12px 0 0">Add products to start the order.</p>'}</div>
  <div class="card"><h2>Payment</h2>
  <div class="sumrow"><span>Subtotal · ${n} item${n === 1 ? '' : 's'}</span><span class="v">${money(T.sub)}</span></div>
  <div class="sumrow" style="align-items:center"><span>Discount${T.code ? ' · ' + esc(T.code) : ''}</span><span class="row" style="gap:6px;flex-wrap:nowrap"><input id="dd-code" value="${esc(D.code)}" placeholder="Code" aria-label="Discount code" style="width:130px"><button class="btn sm" data-act="dd-code">Apply</button><span class="v" style="min-width:70px;text-align:right">${T.disc ? '−' + money(T.disc) : '—'}</span></span></div>
  ${D.code && !T.code ? '<p class="err" style="text-align:right;margin:0 0 4px">This code is not valid for this order.</p>' : ''}
  <div class="sumrow" style="align-items:center"><span>Shipping</span><span class="row" style="gap:6px;flex-wrap:nowrap"><select data-ddship aria-label="Shipping" style="width:auto">${[['standard', 'Standard'], ['express', 'Express'], ['free', 'Free shipping']].map(([v, l]) => `<option value="${v}" ${D.ship === v ? 'selected' : ''}>${l}</option>`).join('')}</select><span class="v" style="min-width:70px;text-align:right">${T.shipping ? money(T.shipping) : 'Free'}</span></span></div>
  <div class="sumrow"><span>GST ${S.settings.tax}%</span><span class="v">${money(T.tax)}</span></div>
  <div class="sumrow t"><span>Total</span><span class="v">${money(T.total)}</span></div>
  <label class="tg" style="margin-top:12px"><input type="checkbox" data-dddue ${D.due ? 'checked' : ''}>Payment due later</label>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="dd-save">Save draft</button><button class="btn acc" data-act="dd-done">${D.due ? 'Create order' : 'Mark as paid'}</button></div></div></div>
  <div><div class="card"><h2>Customer</h2><select data-ddcust aria-label="Customer"><option value="">Choose a customer</option>${S.customers.map(x => `<option value="${x.id}" ${x.id === D.cid ? 'selected' : ''}>${esc(x.name)} · ${esc(x.city)}</option>`).join('')}</select>
  ${c ? `<p class="sm" style="margin:12px 0 0;overflow-wrap:anywhere">${esc(c.email)}<br>${esc(c.phone)}<br>${esc(c.address)}, ${esc(c.city)}</p>` : ''}</div>
  <div class="card"><h2>Notes</h2><textarea data-ddnote placeholder="Notes for your team" style="min-height:80px" aria-label="Notes">${esc(D.note)}</textarea></div>
  ${id ? `<div><button class="btn red" data-act="dd-del" data-id="${esc(id)}">Delete draft</button></div>` : ''}</div></div>`)];
}

/* abandoned checkouts */
function vCheckouts() {
  const cs = [...S.checkouts].sort((a, b) => b.date - a.date);
  return [shell('admin-checkouts', subHead('cart', 'Abandoned checkouts') + `<p class="mute" style="margin:-6px 0 0">Shoppers who entered an email at checkout but didn't place the order. A checkout is marked recovered when the same email orders later.</p>
  <div class="card np"><div class="scroll"><table><thead><tr><th>Checkout</th><th>Date</th><th>Placed by</th><th>Recovery status</th><th class="num">Total</th></tr></thead><tbody>${cs.length ? cs.map(c => `<tr class="lk" data-act="ck" data-id="${esc(c.id)}"><td><b>#${esc(c.id)}</b></td><td>${fdate(c.date)}</td><td>${esc(c.name || c.email)}</td><td>${c.recovered ? '<span class="pill ok">Recovered</span>' : '<span class="pill">Not recovered</span>'}</td><td class="num">${money(c.total)}</td></tr>`).join('') : '<tr><td colspan="5"><div class="empty">No abandoned checkouts.</div></td></tr>'}</tbody></table></div></div>`)];
}
function trackCheckout() {
  const e = ($('#co-email')?.value || '').trim(), ls = cartLines(); if (!isEmail(e) || !ls.length) return;
  if (!ui.ckid) ui.ckid = 'C' + (Math.max(1000, ...S.checkouts.map(c => +String(c.id).slice(1) || 1000)) + 1);
  let c = S.checkouts.find(x => x.id === ui.ckid); if (!c) { c = { id: ui.ckid, recovered: false }; S.checkouts.push(c); }
  Object.assign(c, { date: Date.now(), email: e, name: ($('#co-name')?.value || '').trim(), items: ls.map(snap), total: totals(ls, ui.code, ui.ship || 'standard').total });
  save();
}

/* collections */
function vCollections() {
  return [shell('admin-collections', subHead('layers', 'Collections', '<a class="btn acc" href="#collection-new">Create collection</a>') + `<div class="card np"><div class="scroll"><table><thead><tr><th>Title</th><th class="num">Products</th><th>Product conditions</th></tr></thead><tbody>${S.collections.length ? S.collections.map(c => { const f = c.pids.map(prod).find(Boolean); return `<tr class="lk" data-act="go" data-id="collection-${c.id}"><td><div class="pc">${f ? art(f, 'th') : '<span class="th art" style="--c:#999"></span>'}${esc(c.title)}</div></td><td class="num">${c.pids.filter(prod).length}</td><td class="mute">Manually added</td></tr>`; }).join('')
  : '<tr><td colspan="3"><div class="empty">Group products so shoppers can browse them together. <a href="#collection-new">Create collection</a></div></td></tr>'}</tbody></table></div></div>`)];
}
function vCollection(id) {
  const c = id ? S.collections.find(x => x.id === id) : { id: '', title: '', desc: '', pids: [] };
  if (!c) return vMissing('Collection not found', 'admin-collections');
  ui.form = 'cform';
  return [shell('admin-collections', `<div class="ph"><a class="bk" href="#admin-collections" aria-label="Back to collections">${ic('back')}</a><h1>${id ? esc(c.title) : 'Create collection'}</h1><div class="sp"></div>${id ? `<a class="btn" href="#catalog" data-act="col" data-id="${c.id}">${ic('eye', 16)}View</a>` : ''}<button class="btn acc" form="cform">Save</button></div>
  <form id="cform" data-form="collection" data-id="${esc(c.id)}" class="two" novalidate><div>
  <div class="card" style="display:grid;gap:14px"><div><label for="ct">Title</label><input id="ct" name="title" required maxlength="80" value="${esc(c.title)}" placeholder="Summer collection"></div><div><label for="cd">Description</label><textarea id="cd" name="desc" maxlength="1000">${esc(c.desc)}</textarea></div></div>
  <div class="card np"><div style="padding:16px 18px 6px"><h2 style="margin:0">Products</h2><p class="sm mute" style="margin:4px 0 0">Tick the products in this collection.</p></div>${S.products.map(p => `<label class="line pick"><input type="checkbox" name="pid" value="${p.id}" ${c.pids.includes(p.id) ? 'checked' : ''}>${art(p, 'th')}<span style="flex:1">${esc(p.title)}</span>${p.status === 'active' ? '<span class="pill ok">Active</span>' : '<span class="pill info">Draft</span>'}</label>`).join('')}</div>
  ${id ? `<div><button type="button" class="btn red" data-act="delcol" data-id="${c.id}">Delete collection</button></div>` : ''}</div>
  <div><div class="card"><h2>Publishing</h2><p class="sm row" style="margin:0;gap:6px">${ic('store', 16)}Online Store</p><p class="sm mute" style="margin:8px 0 0">Shoppers can filter the catalog by this collection.</p></div></div></form>`)];
}

/* inventory */
function committedMap() { const m = new Map(); for (const o of S.orders) if (o.fulfill === 'unfulfilled' && o.payment !== 'refunded') for (const i of o.items) { const k = i.pid + '|' + (i.variant || ''); m.set(k, (m.get(k) || 0) + i.qty); } return m; }
const INV_PER = 50;
function invTable() {
  const q = ui.invQ.trim().toLowerCase(), cmm = committedMap();
  const all = S.products.flatMap(p => p.variants.length ? p.variants.map(v => ({ p, v })) : [{ p, v: null }]).filter(({ p, v }) => !q || [p.title, p.sku, v && v.name, p.vendor].join(' ').toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(all.length / INV_PER)); ui.invPage = Math.min(Math.max(0, ui.invPage), pages - 1);
  const a = ui.invPage * INV_PER, rows = all.slice(a, a + INV_PER);
  const pager = all.length > INV_PER ? `<div class="pager"><button class="btn sm" data-act="invpg" data-id="-1" ${ui.invPage === 0 ? 'disabled' : ''} aria-label="Previous page">${ic('back', 16)}</button><button class="btn sm" data-act="invpg" data-id="1" ${ui.invPage >= pages - 1 ? 'disabled' : ''} aria-label="Next page">${ic('fwd', 16)}</button><span class="sm mute">${a + 1}–${a + rows.length} of ${all.length}</span></div>` : '';
  return `<div class="scroll"><table><thead><tr><th>Product</th><th>SKU</th><th class="num">Committed</th><th class="num">Available</th><th class="num">On hand</th></tr></thead><tbody>${rows.map(({ p, v }) => { const av = v ? +v.stock : +p.stock, cm = cmm.get(p.id + '|' + (v ? v.name : '')) || 0; return `<tr><td><div class="pc">${art(p, 'th')}<div><a href="#edit-${p.id}" style="color:inherit">${esc(p.title)}</a>${v ? `<div class="sm mute" style="font-weight:400">${esc(p.option || 'Option')}: ${esc(v.name)}</div>` : ''}</div></div></td><td class="mute">${esc(p.sku || '—')}${v && p.sku ? '-' + esc(v.name) : ''}</td><td class="num">${cm}</td><td class="num"><input type="number" min="0" step="1" value="${av}" data-inv="${p.id}|${v ? esc(v.name) : ''}" data-cm="${cm}" aria-label="Available, ${esc(p.title)}${v ? ' ' + esc(v.name) : ''}" style="width:96px;text-align:right"></td><td class="num">${av + cm}</td></tr>`; }).join('') || `<tr><td colspan="5"><div class="empty">No products match “${esc(ui.invQ.trim())}”.</div></td></tr>`}</tbody></table></div>${pager}`;
}
function vInventory() {
  return [shell('admin-inventory', subHead('box', 'Inventory', '<span class="mute sm">Edits save automatically</span>') + `<div class="card np"><div class="tabs"><span class="tab on">All locations</span><label class="q">${ic('search', 16)}<input data-q="inv" value="${esc(ui.invQ)}" placeholder="Search product, SKU or vendor" aria-label="Search inventory"></label></div><div id="itbl">${invTable()}</div></div><p class="sm mute">Committed means units in unfulfilled orders. On hand is available plus committed.</p>`)];
}

/* gift cards */
const gcCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(8); crypto.getRandomValues(r); const s = [...r].map(x => A[x % A.length]).join(''); return 'HAAT-' + s.slice(0, 4) + '-' + s.slice(4); };
function vGiftcards() {
  const act = S.giftcards.filter(g => g.active && g.balance > 0), out = act.reduce((a, g) => a + g.balance, 0);
  return [shell('admin-giftcards', subHead('gift', 'Gift cards', '<button class="btn acc" data-act="gcform">Create gift card</button>') +
  (ui.gcform ? `<form class="card" data-form="giftcard" style="display:grid;gap:12px" novalidate><h2 style="margin:0">New gift card</h2><div class="grid2"><div><label for="gv">Initial value (${esc(S.settings.cur)})</label><input id="gv" name="value" type="number" min="1" step="1" value="1000" required></div><div><label for="gn">Note (optional)</label><input id="gn" name="note" maxlength="80" placeholder="Birthday gift for Priya"></div></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="gcform">Cancel</button><button class="btn acc">Create gift card</button></div></form>` : '') +
  (ui.newgc ? `<div class="card row"><div style="flex:1;min-width:220px"><b>Gift card created.</b> Give this code to the recipient.</div><code style="font:600 16px ui-monospace,monospace;background:var(--soft);padding:6px 10px;border-radius:8px">${esc(ui.newgc)}</code><button class="btn" data-act="gccopy" data-id="${esc(ui.newgc)}">${ic('copy', 16)}Copy code</button></div>` : '') +
  `<div class="card np"><div class="kpis" style="border:0;grid-template-columns:repeat(2,minmax(0,1fr))"><div class="kpi" style="cursor:default"><span class="l">Active gift cards</span><span class="v">${act.length}</span></div><div class="kpi" style="cursor:default"><span class="l">Outstanding balance</span><span class="v">${money(out)}</span></div></div></div>
  <div class="card np"><div class="scroll"><table><thead><tr><th>Code</th><th>Status</th><th>Note</th><th>Created</th><th class="num">Balance</th><th><span class="sro">Actions</span></th></tr></thead><tbody>${S.giftcards.length ? [...S.giftcards].reverse().map(g => `<tr><td><b style="white-space:nowrap">${gcMask(g.code)}</b></td><td>${!g.active ? '<span class="pill">Deactivated</span>' : g.balance <= 0 ? '<span class="pill">Used up</span>' : '<span class="pill ok">Active</span>'}</td><td>${esc(g.note || '—')}</td><td style="white-space:nowrap">${sdate(g.created)}</td><td class="num">${money(g.balance)} <span class="mute">/ ${money(g.initial)}</span></td><td class="num" style="white-space:nowrap"><button class="btn sm ghost" data-act="gccopy" data-id="${esc(g.code)}">Copy code</button><button class="btn sm ghost" data-act="gctoggle" data-id="${esc(g.code)}">${g.active ? 'Deactivate' : 'Reactivate'}</button></td></tr>`).join('') : '<tr><td colspan="6"><div class="empty">No gift cards yet.</div></td></tr>'}</tbody></table></div></div>
  <p class="sm mute">Customers type the code into the discount box at checkout; the balance pays part or all of the order.</p>`)];
}

/* content: blog posts and pages */
const CK = { post: ['posts', 'admin-blog', 'post-', 'article-', 'Blog post', 'Blog posts'], page: ['pages', 'admin-pages', 'webpage-', 'info-', 'Page', 'Pages'] };
function vContentList(k) {
  const [coll, list, ed, , one, many] = CK[k], items = [...S[coll]].sort((a, b) => (b.updated || b.created) - (a.updated || a.created));
  return [shell(list, subHead('doc', many, `<a class="btn acc" href="#${ed}new">Add ${one.toLowerCase()}</a>`) + `<div class="card np"><div class="scroll"><table><thead><tr><th>Title</th><th>Visibility</th><th>Updated</th></tr></thead><tbody>${items.length ? items.map(x => `<tr class="lk" data-act="go" data-id="${ed}${x.id}"><td><b>${esc(x.title)}</b><div class="sm mute">${esc(x.body.slice(0, 90))}${x.body.length > 90 ? '…' : ''}</div></td><td>${x.status === 'published' ? '<span class="pill ok">Visible</span>' : '<span class="pill">Hidden</span>'}</td><td style="white-space:nowrap">${fdate(x.updated || x.created)}</td></tr>`).join('') : `<tr><td colspan="3"><div class="empty">Nothing here yet. <a href="#${ed}new">Add ${one.toLowerCase()}</a></div></td></tr>`}</tbody></table></div></div>`)];
}
function vContentEdit(k, id) {
  const [coll, list, , st, one] = CK[k], x = id ? S[coll].find(y => y.id === id) : { id: '', title: '', body: '', status: 'published' };
  if (!x) return vMissing(one + ' not found', list);
  ui.form = 'ctform';
  return [shell(list, `<div class="ph"><a class="bk" href="#${list}" aria-label="Back">${ic('back')}</a><h1>${id ? esc(x.title) : 'Add ' + one.toLowerCase()}</h1><div class="sp"></div>${id && x.status === 'published' ? `<a class="btn" href="#${st}${x.id}">${ic('eye', 16)}View</a>` : ''}<button class="btn acc" form="ctform">Save</button></div>
  <form id="ctform" data-form="content" data-k="${k}" data-id="${esc(x.id)}" class="two" novalidate><div><div class="card" style="display:grid;gap:14px"><div><label for="xt">Title</label><input id="xt" name="title" required maxlength="120" value="${esc(x.title)}"></div><div><label for="xb">Content</label><textarea id="xb" name="body" style="min-height:300px" maxlength="20000">${esc(x.body)}</textarea><p class="sm mute" style="margin:6px 0 0">Leave a blank line between paragraphs.</p></div></div>${id ? `<div><button type="button" class="btn red" data-act="delcontent" data-id="${k}:${x.id}">Delete ${one.toLowerCase()}</button></div>` : ''}</div>
  <div><div class="card"><h2>Visibility</h2><select name="status" aria-label="Visibility"><option value="published" ${x.status === 'published' ? 'selected' : ''}>Visible</option><option value="hidden" ${x.status !== 'published' ? 'selected' : ''}>Hidden</option></select></div></div></form>`)];
}
const paras = s => esc(s).split(/\n\s*\n/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
function vBlogStore() {
  const ps = S.posts.filter(p => p.status === 'published').sort((a, b) => b.created - a.created);
  return [sf(S.theme, { body: `<section class="sec" style="max-width:820px;margin:auto"><h2>Journal</h2>${ps.map(p => `<a href="#article-${p.id}" class="post"><span class="lbl">${sdate(p.created)}</span><h3>${esc(p.title)}</h3><p>${esc(p.body.slice(0, 200))}${p.body.length > 200 ? '…' : ''}</p></a>`).join('') || '<p>No posts yet.</p>'}</section>` }) + back()];
}
function vArticle(k, id) {
  const [coll] = CK[k], x = S[coll].find(y => y.id === id && y.status === 'published');
  return [sf(S.theme, { body: x ? `<article class="sec prose">${k === 'post' ? `<a href="#blog" class="lbl" style="text-decoration:none">← Journal · ${sdate(x.created)}</a>` : ''}<h1>${esc(x.title)}</h1>${paras(x.body)}</article>` : `<section class="sec"><h2>This page isn't available</h2><a class="sbtn" href="#shop">Back to the store</a></section>` }) + back()];
}

/* finance */
function vFinance() {
  const FEE = 2, now = Date.now(), wk = t => { const d = new Date(sod(t)); return d.getTime() - ((d.getDay() + 6) % 7) * DAY; };
  const groups = {}; S.orders.filter(o => o.payment === 'paid').forEach(o => { const w = wk(o.date); (groups[w] = groups[w] || []).push(o); });
  const rows = Object.entries(groups).map(([w, os]) => { const gross = os.reduce((a, o) => a + o.total - (o.giftAmt || 0), 0), fee = Math.round(gross * FEE) / 100; return { pay: +w + 7 * DAY, n: os.length, gross, fee, net: gross - fee }; }).sort((a, b) => b.pay - a.pay);
  const pend = rows.filter(r => r.pay > now), bal = pend.reduce((a, r) => a + r.net, 0), next = pend.length ? Math.min(...pend.map(r => r.pay)) : wk(now) + 7 * DAY, st = stats(30);
  return [shell('admin-finance', subHead('bank', 'Finance') + `<p class="mute sm" style="margin:-6px 0 0">Worked out from your paid orders with a ${FEE}% payment fee, paid out every Monday for the previous week. No bank account is connected in this demo.</p>
  <div class="card row"><div><span class="mute sm">Payout balance</span><div style="font:650 26px var(--hd);white-space:nowrap">${money(bal)}</div></div><div class="sp"></div><div><span class="mute sm">Next payout</span><div style="font-weight:600">${sdate(next)}</div></div><div><span class="mute sm">GST collected · 30 days</span><div style="font-weight:600;white-space:nowrap">${money(st.tax)}</div></div><div><span class="mute sm">Gift card balance owed</span><div style="font-weight:600;white-space:nowrap">${money(S.giftcards.filter(g => g.active).reduce((a, g) => a + g.balance, 0))}</div></div></div>
  <div class="card np"><div style="padding:14px 18px 8px"><h2 style="margin:0">Payouts</h2></div><div class="scroll"><table><thead><tr><th>Payout date</th><th>Status</th><th class="num">Orders</th><th class="num">Gross</th><th class="num">Fees</th><th class="num">Net</th></tr></thead><tbody>${rows.map(r => `<tr><td style="white-space:nowrap">${sdate(r.pay)}</td><td>${r.pay > now ? '<span class="pill ora">Scheduled</span>' : '<span class="pill ok">Paid</span>'}</td><td class="num">${r.n}</td><td class="num">${money(r.gross)}</td><td class="num">−${money(r.fee)}</td><td class="num"><b>${money(r.net)}</b></td></tr>`).join('') || '<tr><td colspan="6"><div class="empty">No paid orders yet.</div></td></tr>'}</tbody></table></div></div>`)];
}

Object.assign(ACT, {
  alerts: () => { const a = alertsList(); modal(`<div class="row"><h2>Alerts</h2><div class="sp"></div><button class="btn sm ghost" data-act="close" aria-label="Close">${ic('x', 16)}</button></div>${a.length ? a.map(([k, m, h]) => `<a class="line" href="#${h}" data-act="close-go" style="text-decoration:none;display:block"><span class="sm mute">${k}</span><div>${esc(m)}</div></a>`).join('') : '<p class="mute">You\'re all caught up.</p>'}`); },
  'dd-add': () => { const [pid, vn] = $('#dp-pid').value.split('|'), p = prod(pid), q = Math.max(1, Math.floor(+$('#dp-qty').value || 1)); if (!p) return; const v = p.variants.find(x => x.name === vn), ex = ui.dd.items.find(i => i.pid === pid && i.variant === (vn || '')); if (ex) ex.qty += q; else ui.dd.items.push(snap({ pid, title: p.title, kind: p.kind, color: p.color, img: p.img, variant: vn || '', price: v && +v.price ? +v.price : p.price, qty: q })); render(); },
  'dd-rm': k => { ui.dd.items.splice(+k, 1); render(); },
  'dd-code': () => { ui.dd.code = ($('#dd-code').value || '').trim().toUpperCase(); render(); },
  'dd-save': () => { const D = ui.dd; if (!D.items.length) return toast('Add at least one product'); let d = D.key !== 'new' && S.drafts.find(x => x.id === D.key); if (!d) { d = { id: 'D' + (Math.max(0, ...S.drafts.map(x => +x.id.slice(1) || 0)) + 1), created: Date.now(), status: 'open' }; S.drafts.push(d); } Object.assign(d, { cid: D.cid, items: D.items, code: D.code, ship: D.ship, note: D.note }); save(); toast('Draft saved'); ui.dd = null; go('draft-' + d.id); },
  'dd-done': () => { const D = ui.dd; if (!D.items.length) return toast('Add at least one product'); if (!D.cid) return toast('Choose a customer first'); const T = totals(D.items, D.code, D.ship, D.cid), no = nextNo(), now = Date.now(); takeStock(D.items); S.orders.push({ no, date: now, cid: D.cid, items: D.items, ...T, channel: 'Draft order', ship: D.ship, payment: D.due ? 'pending' : 'paid', fulfill: 'unfulfilled', tracking: '', note: D.note, events: [{ t: now, m: 'Order created by staff' }, ...(D.due ? [] : [{ t: now, m: 'Payment of ' + money(T.total) + ' marked as received' }])] }); const d = S.drafts.find(x => x.id === D.key); if (d) Object.assign(d, { status: 'completed', orderNo: no }); ui.dd = null; save(); go('order-' + no); toast('Order #' + no + ' created'); },
  'dd-del': id => confirmBox('Delete this draft?', 'You can undo this for a few seconds.', 'Delete', () => undoable(() => { S.drafts = S.drafts.filter(x => x.id !== id); save(); go('admin-drafts'); toast('Draft deleted'); })),
  ck: id => { const c = S.checkouts.find(x => x.id === id); if (!c) return; modal(`<div class="row"><h2>Checkout #${esc(c.id)}</h2><div class="sp"></div><button class="btn sm ghost" data-act="close" aria-label="Close">${ic('x', 16)}</button></div><p class="mute" style="margin:0;overflow-wrap:anywhere">${esc(c.name || 'No name')} · ${esc(c.email)} · ${fdate(c.date)}</p>${c.items.map(i => `<div class="line">${art(i, 'th')}<div style="flex:1"><b>${esc(i.title)}</b>${i.variant ? ' · ' + esc(i.variant) : ''} × ${i.qty}</div><b>${money(i.price * i.qty)}</b></div>`).join('')}<div class="sumrow t"><span>Total</span><span class="v">${money(c.total)}</span></div><div class="row" style="justify-content:flex-end"><button class="btn acc" data-act="ckcopy" data-id="${esc(c.id)}">${ic('copy', 16)}Copy reminder message</button></div>`); },
  ckcopy: id => { const c = S.checkouts.find(x => x.id === id); copyText(`Hi ${(c.name || '').split(' ')[0] || 'there'}, you left ${c.items.map(i => i.title).join(', ')} in your cart at ${S.store.name} (total ${money(c.total)}). Reply to this message and we'll hold it for you.`, 'Reminder message'); },
  col: id => { ui.col = id || ''; ui.catN = 24; if (location.hash === '#catalog') render(); },
  catmore: () => { const n = ui.catN; ui.catN += 24; render(); const c = document.querySelectorAll('.sf .grid .pcard')[n]; if (c) c.focus({ preventScroll: true }); },
  delcol: id => confirmBox('Delete this collection?', 'Products stay in your store; only the grouping is removed.', 'Delete', () => { S.collections = S.collections.filter(x => x.id !== id); save(); go('admin-collections'); }),
  gcform: () => { ui.gcform = !ui.gcform; ui.newgc = ''; render(); },
  gccopy: c => copyText(c, 'Gift card code'),
  gctoggle: c => { const g = S.giftcards.find(x => x.code === c); g.active = !g.active; save(); render(); toast(g.active ? 'Gift card reactivated' : 'Gift card deactivated'); },
  delcontent: d => { const [k, id] = d.split(':'), [coll, list] = CK[k]; confirmBox('Delete this ' + CK[k][4].toLowerCase() + '?', 'This cannot be undone.', 'Delete', () => { S[coll] = S[coll].filter(y => y.id !== id); save(); go(list); }); },
  rmgift: () => { ui.gift = ''; refreshSum(); }
});
Object.assign(SUB, {
  collection: (fd, f) => { const title = String(fd.get('title')).trim(); if (!title) { toast('Add a title'); $('#ct').focus(); return; } const data = { title, desc: String(fd.get('desc')).trim(), pids: fd.getAll('pid') }; let id = f.dataset.id; if (id) Object.assign(S.collections.find(x => x.id === id), data); else { id = 'col' + Date.now().toString(36); S.collections.push({ id, created: Date.now(), ...data }); } save(); toast('Collection saved'); go('collection-' + id); },
  giftcard: fd => { const v = Math.floor(+fd.get('value') || 0); if (v < 1) return toast('Enter a value of at least 1'); let code; do code = gcCode(); while (S.giftcards.some(g => g.code === code)); S.giftcards.push({ code, initial: v, balance: v, note: String(fd.get('note')).trim(), active: true, created: Date.now() }); ui.gcform = false; ui.newgc = code; save(); render(); },
  content: (fd, f) => { const k = f.dataset.k, [coll, , ed] = CK[k], title = String(fd.get('title')).trim(); if (!title) { toast('Add a title'); $('#xt').focus(); return; } const data = { title, body: String(fd.get('body')).trim(), status: fd.get('status'), updated: Date.now() }; let id = f.dataset.id; if (id) Object.assign(S[coll].find(y => y.id === id), data); else { id = k[0] + Date.now().toString(36); S[coll].push({ id, created: Date.now(), ...data }); } save(); toast('Saved'); go(ed + id); }
});
function refreshSum() { const f = $('[data-form=checkout]'); if ($('#csum')) $('#csum').innerHTML = sumHTML(f ? new FormData(f).get('ship') : 'standard'); }

/* ---------- customer segments ---------- */
function DEFAULT_SEGS() { return [
  { id: 'sg1', name: 'Loyal customers', q: 'number_of_orders >= 8', created: Date.now() - 30 * DAY },
  { id: 'sg2', name: 'Big spenders', q: 'amount_spent >= 10000', created: Date.now() - 30 * DAY },
  { id: 'sg3', name: "Haven't ordered in a week", q: 'days_since_last_order > 7 AND number_of_orders >= 1', created: Date.now() - 20 * DAY },
  { id: 'sg4', name: 'Customers in Pune', q: "city = 'Pune'", created: Date.now() - 10 * DAY }]; }
const SEGF = {
  number_of_orders: c => custStats(c).n, amount_spent: c => custStats(c).spent,
  days_since_last_order: c => { const l = custStats(c).last; return l ? Math.floor((Date.now() - l) / DAY) : 9999; },
  customer_added_days_ago: c => Math.floor((Date.now() - c.created) / DAY), city: c => c.city };
function parseSeg(q) {
  const parts = String(q).trim().split(/\s+AND\s+/i).filter(Boolean);
  if (!parts.length) return { err: 'Write at least one condition, like number_of_orders >= 2' };
  const conds = [];
  for (const p of parts) {
    const m = p.match(/^(\w+)\s*(>=|<=|!=|=|>|<)\s*(.+)$/);
    if (!m) return { err: `Can't read “${p}”. Write a field, an operator and a value.` };
    if (!SEGF[m[1]]) return { err: `Unknown field “${m[1]}”. Use one of: ${Object.keys(SEGF).join(', ')}.` };
    const num = m[1] !== 'city', v = m[3].trim().replace(/^['"]|['"]$/g, '');
    if (num && (v === '' || isNaN(+v))) return { err: `${m[1]} needs a number.` };
    conds.push([m[1], m[2], num ? +v : v.toLowerCase()]);
  }
  return { conds };
}
function segMatch(conds) {
  return S.customers.filter(c => conds.every(([f, op, v]) => { let x = SEGF[f](c); if (typeof x === 'string') x = x.toLowerCase();
    return op === '=' ? x == v : op === '!=' ? x != v : op === '>' ? x > v : op === '<' ? x < v : op === '>=' ? x >= v : x <= v; }));
}
const segCount = q => { const r = parseSeg(q); return r.err ? 0 : segMatch(r.conds).length; };
function vSegments() {
  const n = Math.max(1, S.customers.length);
  return [shell('admin-segments', subHead('user', 'Segments', '<a class="btn acc" href="#segment-new">Create segment</a>') + `<div class="card np"><div class="scroll"><table><thead><tr><th>Segment name</th><th class="num">Customers</th><th class="num">% of customers</th><th>Last edited</th></tr></thead><tbody>${S.segments.map(s => { const k = segCount(s.q); return `<tr class="lk" data-act="go" data-id="segment-${s.id}"><td><b>${esc(s.name)}</b><div class="sm mute" style="font-family:ui-monospace,monospace">${esc(s.q)}</div></td><td class="num">${k}</td><td class="num">${(k / n * 100).toFixed(0)}%</td><td style="white-space:nowrap">${fdate(s.updated || s.created)}</td></tr>`; }).join('') || '<tr><td colspan="4"><div class="empty">Group customers by what they buy and where they are. <a href="#segment-new">Create segment</a></div></td></tr>'}</tbody></table></div></div>`)];
}
function segResult(q) {
  const r = parseSeg(q); if (r.err) return `<p class="err" style="padding:16px">${esc(r.err)}</p>`;
  const cs = segMatch(r.conds);
  return `<div class="segbar"><b>${cs.length} customer${cs.length === 1 ? '' : 's'}</b><span class="mute">${(cs.length / Math.max(1, S.customers.length) * 100).toFixed(0)}% of your customer base</span></div><div class="scroll"><table><thead><tr><th>Customer name</th><th>Email</th><th>Location</th><th class="num">Orders</th><th class="num">Amount spent</th></tr></thead><tbody>${cs.map(c => { const x = custStats(c); return `<tr class="lk" data-act="go" data-id="customer-${c.id}"><td><b>${esc(c.name)}</b></td><td>${esc(c.email)}</td><td>${esc(c.city)}</td><td class="num">${x.n}</td><td class="num">${money(x.spent)}</td></tr>`; }).join('') || '<tr><td colspan="5"><div class="empty">No customers match these conditions yet.</div></td></tr>'}</tbody></table></div>`;
}
function vSegment(id) {
  const s = id ? S.segments.find(x => x.id === id) : { id: '', name: '', q: 'number_of_orders >= 1' };
  if (!s) return vMissing('Segment not found', 'admin-segments');
  ui.form = 'gform';
  return [shell('admin-segments', `<div class="ph"><a class="bk" href="#admin-segments" aria-label="Back to segments">${ic('back')}</a><h1>${id ? esc(s.name) : 'New segment'}</h1><div class="sp"></div>${id ? `<button class="btn red" data-act="delseg" data-id="${s.id}">Delete</button>` : ''}<button class="btn acc" form="gform">Save segment</button></div>
  <form id="gform" data-form="segment" data-id="${esc(s.id)}" class="card" style="display:grid;gap:12px" novalidate><div style="max-width:420px"><label for="sgn">Segment name</label><input id="sgn" name="name" maxlength="60" required value="${esc(s.name)}" placeholder="Loyal customers"></div>
  <div><label for="sq">Conditions</label><textarea id="sq" name="q" class="qed" spellcheck="false" autocomplete="off">${esc(s.q)}</textarea>
  <p class="sm mute" style="margin:6px 0 0">Fields: ${Object.keys(SEGF).map(k => `<code>${k}</code>`).join(', ')}. Operators: = != &gt; &lt; &gt;= &lt;=. Join conditions with AND.</p></div></form>
  <div class="card np" id="segres">${segResult(s.q)}</div>`)];
}

/* ---------- reports ---------- */
const sumOf = (a, f) => a.reduce((x, o) => x + f(o), 0);
function groupRows(os, key, label) { const g = {}; os.forEach(o => { const k = key(o); (g[k] = g[k] || []).push(o); }); return Object.entries(g).map(([k, v]) => [label ? label(k) : k, v]); }
const REPORTS = {
  'sales-time': ['Sales over time', 'Sales', r => { const s = stats(r); return { cols: ['Day', 'Orders', 'Gross sales', 'Discounts', 'Net sales', 'Total sales'], rows: s.byDay.map(d => { const os = s.os.filter(o => o.date >= d.ds && o.date < d.ds + DAY && o.payment !== 'refunded'); return [sdate(d.ds), os.length, money(sumOf(os, o => o.sub)), money(sumOf(os, o => o.disc)), money(sumOf(os, o => o.sub - o.disc)), money(d.sales)]; }).reverse(), chart: [s.byDay.map(d => d.sales), stats(r, r).byDay.map(d => d.sales), s.byDay.map(d => sdate(d.ds)), v => money(Math.round(v))] }; }],
  'sales-product': ['Sales by product', 'Sales', r => { const t = topProducts(stats(r).os); return { cols: ['Product', 'Net quantity', 'Total sales'], rows: t.map(x => [x.title, x.qty, money(x.sales)]) }; }],
  'sales-channel': ['Sales by channel', 'Sales', r => ({ cols: ['Channel', 'Orders', 'Total sales'], rows: groupRows(stats(r).os.filter(o => o.payment !== 'refunded'), o => o.channel).map(([k, v]) => [k, v.length, money(sumOf(v, o => o.total))]).sort((a, b) => b[1] - a[1]) })],
  'sales-customer': ['Sales by customer', 'Sales', r => ({ cols: ['Customer', 'Orders', 'Total sales'], rows: groupRows(stats(r).os.filter(o => o.payment !== 'refunded'), o => o.cid).map(([k, v]) => [cust(k)?.name || 'Guest', v.length, sumOf(v, o => o.total)]).sort((a, b) => b[2] - a[2]).map(x => [x[0], x[1], money(x[2])]) })],
  'sales-discount': ['Sales by discount', 'Sales', r => ({ cols: ['Discount code', 'Orders', 'Discount amount', 'Total sales'], rows: groupRows(stats(r).os.filter(o => o.code && o.payment !== 'refunded'), o => o.code).map(([k, v]) => [k, v.length, money(sumOf(v, o => o.disc)), money(sumOf(v, o => o.total))]) })],
  'orders-time': ['Orders over time', 'Orders', r => { const s = stats(r); return { cols: ['Day', 'Orders', 'Items ordered', 'Average order value'], rows: s.byDay.map(d => { const os = s.os.filter(o => o.date >= d.ds && o.date < d.ds + DAY); return [sdate(d.ds), os.length, sumOf(os, itemsCount), money(os.length ? sumOf(os, o => o.total) / os.length : 0)]; }).reverse(), chart: [s.byDay.map(d => d.orders), stats(r, r).byDay.map(d => d.orders), s.byDay.map(d => sdate(d.ds)), v => Math.round(v) + ''] }; }],
  'orders-status': ['Orders by fulfillment and payment status', 'Orders', r => ({ cols: ['Fulfillment', 'Payment', 'Orders', 'Total'], rows: groupRows(stats(r).os, o => o.fulfill + '|' + o.payment).map(([k, v]) => { const [f, p] = k.split('|'); return [f[0].toUpperCase() + f.slice(1), p[0].toUpperCase() + p.slice(1), v.length, money(sumOf(v, o => o.total))]; }) })],
  'cust-newret': ['New vs returning customers', 'Customers', r => { const s = stats(r), first = {}; [...S.orders].sort((a, b) => a.date - b.date).forEach(o => { if (!(o.cid in first)) first[o.cid] = o.no; }); const os = s.os.filter(o => o.payment !== 'refunded'), nw = os.filter(o => first[o.cid] === o.no), rt = os.filter(o => first[o.cid] !== o.no); return { cols: ['Customer type', 'Customers', 'Orders', 'Total sales'], rows: [['New', new Set(nw.map(o => o.cid)).size, nw.length, money(sumOf(nw, o => o.total))], ['Returning', new Set(rt.map(o => o.cid)).size, rt.length, money(sumOf(rt, o => o.total))]] }; }],
  'cust-city': ['Customers by location', 'Customers', r => ({ cols: ['City', 'Customers', 'Orders', 'Total sales'], rows: groupRows(S.customers, c => c.city).map(([k, cs]) => { const os = stats(r).os.filter(o => cs.some(c => c.id === o.cid) && o.payment !== 'refunded'); return [k, cs.length, os.length, sumOf(os, o => o.total)]; }).sort((a, b) => b[3] - a[3]).map(x => [x[0], x[1], x[2], money(x[3])]) })],
  'inv-remain': ['Inventory remaining', 'Inventory', () => ({ cols: ['Product', 'Variant', 'SKU', 'Available', 'Value at cost'], rows: S.products.flatMap(p => (p.variants.length ? p.variants : [null]).map(v => { const q = v ? +v.stock : +p.stock; return [p.title, v ? v.name : '—', p.sku || '—', q, money(q * (p.cost || 0))]; })) })],
  'fin-tax': ['Taxes', 'Finance', r => { const s = stats(r); return { cols: ['Day', 'Taxable sales', 'GST'], rows: s.byDay.map(d => { const os = s.os.filter(o => o.date >= d.ds && o.date < d.ds + DAY && o.payment !== 'refunded'); return [sdate(d.ds), money(sumOf(os, o => o.sub - o.disc)), money(sumOf(os, o => o.tax))]; }).filter(x => x[1] !== money(0)).reverse() }; }],
  'fin-pay': ['Payments by status', 'Finance', r => ({ cols: ['Status', 'Orders', 'Amount'], rows: groupRows(stats(r).os, o => o.payment, k => k[0].toUpperCase() + k.slice(1)).map(([k, v]) => [k, v.length, money(sumOf(v, o => o.total))]) })]
};
const rangeSel = () => `<select data-ch="range" aria-label="Date range" style="width:auto">${[7, 30, 90].map(d => `<option value="${d}" ${d === ui.range ? 'selected' : ''}>Last ${d} days</option>`).join('')}</select>`;
function vReports() {
  return [shell('admin-reports', subHead('bars', 'Reports') + `<div class="card np"><div class="scroll"><table><thead><tr><th>Name</th><th>Category</th><th>Created by</th></tr></thead><tbody>${Object.entries(REPORTS).map(([id, [t, c]]) => `<tr class="lk" data-act="go" data-id="report-${id}"><td><a href="#report-${id}" class="lnk">${t}</a></td><td>${c}</td><td class="mute">Haat</td></tr>`).join('')}</tbody></table></div></div>`)];
}
function vReport(id) {
  const R = REPORTS[id]; if (!R) return vMissing('Report not found', 'admin-reports');
  const d = R[2](ui.range); ui.rep = d;
  return [shell('admin-reports', `<div class="ph"><a class="bk" href="#admin-reports" aria-label="Back to reports">${ic('back')}</a><h1>${R[0]}</h1><div class="sp"></div>${rangeSel()}<button class="btn" data-act="csv-report" data-id="${id}">Export</button></div>
  ${d.chart ? `<div class="card">${figHTML('rchart', 260)}<div class="legend" style="padding:8px 0 0"><span><i></i>Last ${ui.range} days</span><span><i class="pv"></i>Previous ${ui.range} days</span></div></div>` : ''}
  <div class="card np"><div class="scroll"><table><thead><tr>${d.cols.map((c, i) => `<th class="${i ? 'num' : ''}">${c}</th>`).join('')}</tr></thead><tbody>${d.rows.map(r => `<tr>${r.map((v, i) => `<td class="${i ? 'num' : ''}">${i ? esc(v) : `<b>${esc(v)}</b>`}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${d.cols.length}"><div class="empty">No data for this period.</div></td></tr>`}</tbody></table></div></div>`),
  d.chart ? () => chart($('#rchart'), ...d.chart) : null];
}

/* ---------- live view ---------- */
const CITY_LL = { Jaipur: [26.9, 75.8], Kochi: [9.9, 76.3], Pune: [18.5, 73.9], Bengaluru: [12.97, 77.6], Chandigarh: [30.7, 76.8], Indore: [22.7, 75.9], Hyderabad: [17.4, 78.5], Kolkata: [22.6, 88.4], Ahmedabad: [23.0, 72.6], Lucknow: [26.8, 80.9], Delhi: [28.6, 77.2], Guwahati: [26.1, 91.7], Mumbai: [19.1, 72.9], Chennai: [13.1, 80.3] };
const INDIA = [[68.2, 23.7], [70, 20.9], [72.6, 21.1], [72.9, 19], [73.5, 16], [74.6, 12.9], [76.3, 9.9], [77.5, 8.1], [78.2, 8.9], [79.3, 10.3], [80.3, 13.1], [80.1, 15.9], [82.2, 16.7], [84.9, 19.3], [87, 21.5], [88.2, 21.7], [89, 22], [88.7, 24.3], [88.1, 26.4], [89.8, 26], [92, 26.9], [95.2, 27], [97, 27.7], [95.3, 28.3], [92.6, 27.8], [91.6, 27], [88.8, 27.2], [88.1, 27.9], [85.6, 27.6], [84, 27.4], [81.1, 28.8], [80.5, 29.9], [79, 31.2], [78.7, 32.5], [78, 35.3], [76, 35.6], [74.6, 34.7], [73.8, 33.5], [74.6, 32], [74.4, 30.9], [73.4, 29.9], [72, 28.2], [70.4, 27.6], [69.4, 26], [71, 24.6], [68.8, 24.3]];
const inPoly = (x, y, P) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
const proj = (lat, lon) => [(lon - 67) * 13, (37 - lat) * 13];
let indiaDots = null;
function vLive() {
  const t0 = sod(Date.now()), today = S.orders.filter(o => o.date >= t0), paid = today.filter(o => o.payment !== 'refunded');
  const minute = Math.floor(Date.now() / 6e4), h = k => { const x = Math.sin((minute + k) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const vis = 3 + Math.floor(h(1) * 9), sessions = sess(t0) + today.length * 22, carts = Math.max(S.cart.length ? 1 : 0, Math.floor(vis * .35)), checking = S.checkouts.filter(c => !c.recovered && c.date >= t0).length + (h(2) > .6 ? 1 : 0);
  const cities = Object.keys(CITY_LL), now = cities.map((c, i) => [c, h(i + 3)]).sort((a, b) => b[1] - a[1]).slice(0, Math.min(cities.length, vis)).map(x => x[0]);
  if (!indiaDots) { indiaDots = []; for (let lat = 7; lat <= 36; lat += .75) for (let lon = 68; lon <= 97.5; lon += .75) if (inPoly(lon, lat, INDIA)) indiaDots.push(proj(lat, lon)); }
  const map = `<svg viewBox="0 0 400 400" class="livemap" role="img" aria-label="Map of India showing ${vis} visitors right now">${indiaDots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#c9c9c9"/>`).join('')}${now.map((c, i) => { const [x, y] = proj(...CITY_LL[c]); return `<g><circle cx="${x}" cy="${y}" r="7" class="pulse" style="animation-delay:${(i * .37) % 2}s"/><circle cx="${x}" cy="${y}" r="5" fill="#2c9cf0" stroke="#fff" stroke-width="2"/></g>`; }).join('')}${paid.slice(-4).map(o => { const ll = CITY_LL[cust(o.cid)?.city]; if (!ll) return ''; const [x, y] = proj(...ll); return `<circle cx="${x}" cy="${y}" r="6" fill="#29845a" stroke="#fff" stroke-width="2"/>`; }).join('')}</svg>`;
  const top = topProducts(today).slice(0, 5);
  const M = [['Visitors right now', vis], ['Total sales', money(sumOf(paid, o => o.total))], ['Sessions', sessions.toLocaleString('en-IN')], ['Orders', today.length], ['Page views', Math.round(sessions * 3.4).toLocaleString('en-IN')]];
  return [shell('admin-live', `<div class="ph"><h1 class="ti">${ic('bars', 20)}Live View</h1><span class="pill ok full">Live</span><div class="sp"></div><span class="sm mute">Updates every 15 seconds · sample traffic</span></div>
  <div class="livegrid"><div class="card livecard">${map}<div class="legend" style="padding:8px 0 0;justify-content:center"><span><i style="background:#2c9cf0;height:8px;width:8px;border-radius:50%"></i>Visitor right now</span><span><i style="background:#29845a;height:8px;width:8px;border-radius:50%"></i>Order today</span></div></div>
  <div style="display:grid;gap:16px;align-content:start"><div class="card np"><div class="kpis lk2">${M.map(([l, v], i) => `<div class="kpi" style="cursor:default;${i === 0 ? 'grid-column:1/-1' : ''}"><span class="l">${l}</span><span class="v" ${i === 0 ? 'style="font-size:32px;line-height:40px"' : ''}>${v}</span></div>`).join('')}</div></div>
  <div class="card"><h2>Customer behavior</h2><div class="funnel">${[['Active carts', carts], ['Checking out', checking], ['Purchased', today.length]].map(([l, v]) => `<div><span class="mute sm">${l}</span><b>${v}</b></div>`).join('')}</div></div>
  <div class="card"><h2>Top locations right now</h2>${now.slice(0, 5).map(c => `<div class="sumrow"><span>${c}, India</span><span class="mute">1 visitor</span></div>`).join('')}</div>
  <div class="card"><h2>Top products today</h2>${top.length ? top.map(t => `<div class="sumrow"><span>${esc(t.title)}</span><b>${money(t.sales)}</b></div>`).join('') : '<p class="mute sm" style="margin:0">No sales yet today.</p>'}</div></div></div>`),
  () => { const id = setInterval(() => { if (location.hash === '#admin-live' && ov.hidden) render(); }, 15000); obs.push({ disconnect: () => clearInterval(id) }); }];
}

Object.assign(ACT, {
  delseg: id => confirmBox('Delete this segment?', 'Customers are not deleted; only the saved filter is removed.', 'Delete', () => { S.segments = S.segments.filter(x => x.id !== id); save(); go('admin-segments'); }),
  'csv-report': id => copyText(csv([ui.rep.cols, ...ui.rep.rows]), REPORTS[id][0] + ' CSV')
});
Object.assign(SUB, {
  segment: (fd, f) => { const name = String(fd.get('name')).trim(), q = String(fd.get('q')).trim(); if (!name) { toast('Give the segment a name'); $('#sgn').focus(); return; } const r = parseSeg(q); if (r.err) { toast(r.err); $('#sq').focus(); return; } let id = f.dataset.id; if (id) Object.assign(S.segments.find(x => x.id === id), { name, q, updated: Date.now() }); else { id = 'sg' + Date.now().toString(36); S.segments.push({ id, name, q, created: Date.now() }); } save(); toast('Segment saved'); go('segment-' + id); }
});

/* ---------- marketing ---------- */
Object.assign(I, { mkt: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18', flow: 'M4 4h6v5H4zM14 15h6v5h-6zM7 9v4a2 2 0 0 0 2 2h5', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2' });
function DEFAULT_CAMPAIGNS() {
  const n = Date.now();
  return [
    { id: 'm1', name: 'Diwali gifting edit', ch: 'email', seg: 'all', subject: 'Gifts made by hand, delivered before Diwali', body: 'Candles, mugs and our festive chai masala, wrapped and ready to send.\n\nOrder by the 25th for delivery before the festival.', status: 'sent', date: n - 34 * DAY, st: { sent: 12, opens: 7, clicks: 3, orders: 4, sales: 5890 } },
    { id: 'm2', name: 'New: Sandalwood soy candle', ch: 'instagram', seg: 'all', subject: '', body: 'Sandalwood and vetiver, poured by hand in Pune. About 40 hours of slow burn. Link in bio.', status: 'sent', date: n - 12 * DAY, st: { sent: 1840, opens: 0, clicks: 96, orders: 3, sales: 2397 } },
    { id: 'm3', name: 'We miss you: 10% off', ch: 'whatsapp', seg: 'sg3', subject: '', body: 'It has been a while! Use WELCOME10 for 10% off your next order this week.', status: 'scheduled', date: n + 2 * DAY, st: null },
    { id: 'm4', name: 'Winter chai launch', ch: 'email', seg: 'sg1', subject: 'Our winter chai is here', body: 'A stronger blend with extra ginger and black pepper for cold mornings.', status: 'draft', date: n - DAY, st: null }];
}
function DEFAULT_AUTOS() {
  return [
    { id: 'a1', name: 'Recover abandoned checkouts', trig: 'Customer leaves checkout without paying', wait: 4, act: 'email', subject: 'You left something in your cart', body: 'Your items are still waiting. Complete your order before they sell out.', on: true, st: { sent: 9, orders: 2, sales: 1840 } },
    { id: 'a2', name: 'Welcome new customers', trig: 'Customer subscribes to email', wait: 0, act: 'email', subject: 'Welcome to {store}', body: 'Thanks for joining us. Here is 10% off your first order with WELCOME10.', on: true, st: { sent: 12, orders: 3, sales: 2210 } },
    { id: 'a3', name: 'Thank customers after their first purchase', trig: 'Customer places their first order', wait: 24, act: 'email', subject: 'Thank you for your order', body: 'We hope you love it. Reply to this email if anything is not right.', on: false, st: { sent: 0, orders: 0, sales: 0 } },
    { id: 'a4', name: 'Win back lapsed customers', trig: 'Customer has not ordered in 30 days', wait: 0, act: 'email', subject: 'Something new for you', body: 'See what is new in the store this month.', on: false, st: { sent: 0, orders: 0, sales: 0 } },
    { id: 'a5', name: 'Back in stock alert', trig: 'Product comes back in stock', wait: 0, act: 'email', subject: 'It is back', body: 'The product you asked about is back in stock.', on: false, st: { sent: 0, orders: 0, sales: 0 } }];
}
const CHN = { email: ['Email', 'doc'], instagram: ['Instagram post', 'pal'], whatsapp: ['WhatsApp message', 'bell'] };
const chn = k => CHN[k] || CHN.email;
const segName = id => id === 'all' ? 'All customers' : (S.segments.find(s => s.id === id)?.name || 'Deleted segment');
const segSize = id => id === 'all' ? S.customers.length : segCount(S.segments.find(s => s.id === id)?.q || 'x');
const SRCW = { Direct: .42, 'Google search': .24, Instagram: .2, Email: .08, WhatsApp: .06 };
const srcOf = o => o.channel === 'Instagram' ? 'Instagram' : o.channel === 'Draft order' ? 'Direct' : ['Direct', 'Google search', 'Email', 'WhatsApp', 'Direct', 'Google search'][o.no % 6];
const campPill = c => c.status === 'sent' ? '<span class="pill ok">Sent</span>' : c.status === 'scheduled' ? '<span class="pill info">Scheduled</span>' : '<span class="pill">Draft</span>';
function vMarketing() {
  const r = ui.range, s = stats(r), os = s.os.filter(o => o.payment !== 'refunded');
  const rows = Object.keys(SRCW).map(k => { const x = os.filter(o => srcOf(o) === k), ss = Math.round(s.sessions * SRCW[k]); return [k, ss, sumOf(x, o => o.total), x.length, ss ? x.length / ss * 100 : 0]; });
  const mk = rows.filter(x => x[0] !== 'Direct'), mS = sumOf(mk, x => x[1]), mO = sumOf(mk, x => x[3]);
  const K = [['Sessions from marketing', mS.toLocaleString('en-IN')], ['Sales attributed to marketing', money(sumOf(mk, x => x[2]))], ['Orders attributed to marketing', mO], ['Conversion rate', (mS ? mO / mS * 100 : 0).toFixed(2) + '%']];
  const on = S.autos.filter(a => a.on).length;
  return [shell('admin-marketing', subHead('mkt', 'Marketing', rangeSel() + '<a class="btn acc" href="#campaign-new">Create campaign</a>') + `
  <div class="card np"><div class="kpis">${K.map(([l, v]) => `<div class="kpi" style="cursor:default"><span class="l">${l}</span><span class="v">${v}</span></div>`).join('')}</div></div>
  <div class="card np"><h2 style="padding:16px 16px 4px">Top marketing channels</h2><div class="scroll"><table><thead><tr><th>Channel</th><th class="num">Sessions</th><th class="num">Sales</th><th class="num">Orders</th><th class="num">Conversion rate</th></tr></thead><tbody>${rows.sort((a, b) => b[2] - a[2]).map(x => `<tr><td><b>${x[0]}</b></td><td class="num">${x[1].toLocaleString('en-IN')}</td><td class="num">${money(x[2])}</td><td class="num">${x[3]}</td><td class="num">${x[4].toFixed(2)}%</td></tr>`).join('')}</tbody></table></div></div>
  <div class="two" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Recent campaigns</h2><a class="lnk" href="#admin-campaigns">View all</a></div>${S.campaigns.slice(-3).reverse().map(c => `<a class="mrow" href="#campaign-${c.id}">${ic(chn(c.ch)[1], 18)}<span><b>${esc(c.name)}</b><span class="sm mute">${chn(c.ch)[0]} · ${segName(c.seg)}</span></span>${campPill(c)}</a>`).join('') || '<p class="mute">No campaigns yet.</p>'}</div>
  <div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Automations</h2><a class="lnk" href="#admin-automations">View all</a></div><p class="mute sm" style="margin:8px 0 12px">${on} of ${S.autos.length} automations are on. They send messages for you when customers do something.</p>${S.autos.slice(0, 3).map(a => `<a class="mrow" href="#automation-${a.id}">${ic('flow', 18)}<span><b>${esc(a.name)}</b><span class="sm mute">${esc(a.trig)}</span></span>${a.on ? '<span class="pill ok">On</span>' : '<span class="pill">Off</span>'}</a>`).join('')}</div></div>`)];
}
function vCampaigns() {
  return [shell('admin-campaigns', subHead('mkt', 'Campaigns', '<a class="btn acc" href="#campaign-new">Create campaign</a>') + `<div class="card np"><div class="scroll"><table><thead><tr><th>Campaign</th><th>Status</th><th>Audience</th><th>Date</th><th class="num">Clicks</th><th class="num">Orders</th><th class="num">Sales</th></tr></thead><tbody>${[...S.campaigns].reverse().map(c => `<tr class="lk" data-act="go" data-id="campaign-${c.id}"><td><span class="row" style="gap:10px;flex-wrap:nowrap">${ic(chn(c.ch)[1], 18)}<span><b>${esc(c.name)}</b><div class="sm mute">${chn(c.ch)[0]}</div></span></span></td><td>${campPill(c)}</td><td>${esc(segName(c.seg))}</td><td style="white-space:nowrap">${c.status === 'draft' ? '—' : sdate(c.date)}</td><td class="num">${c.st ? c.st.clicks : '—'}</td><td class="num">${c.st ? c.st.orders : '—'}</td><td class="num">${c.st ? money(c.st.sales) : '—'}</td></tr>`).join('') || '<tr><td colspan="7"><div class="empty">Reach customers by email, Instagram or WhatsApp. <a href="#campaign-new">Create campaign</a></div></td></tr>'}</tbody></table></div></div>`)];
}
function campPreview(c) {
  const st = S.store, body = esc(c.body || '').split(/\n\s*\n/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  if (c.ch === 'email') return `<div class="mprev em"><div class="mph"><span class="mut">From</span> ${esc(st.name)} · <span class="mut">To</span> ${esc(segName(c.seg))}</div><div class="mpsub">${esc(c.subject || 'Subject line')}</div><div class="mpb"><div class="mplogo">${esc(st.name)}</div>${body || '<p class="mut">Write your message.</p>'}<span class="mpbtn">Shop now</span></div></div>`;
  if (c.ch === 'instagram') return `<div class="mprev ig"><div class="mph"><b>${esc(st.name.toLowerCase().replace(/\W+/g, ''))}</b></div><div class="mpimg">${esc(c.name || 'Your post')}</div><div class="mpb">${body || '<p class="mut">Write a caption.</p>'}</div></div>`;
  return `<div class="mprev wa"><div class="mpbub">${body || '<p class="mut">Write your message.</p>'}<span class="mut sm">${tm(Date.now())}</span></div></div>`;
}
function vCampaign(id) {
  const c = id ? S.campaigns.find(x => x.id === id) : { id: '', name: '', ch: 'email', seg: 'all', subject: '', body: '', status: 'draft' };
  if (!c) return vMissing('Campaign not found', 'admin-campaigns');
  const ro = c.status === 'sent', dis = ro ? 'disabled' : '';
  const stCard = c.st ? `<div class="card np"><div class="kpis">${[[c.ch === 'instagram' ? 'Reach' : 'Recipients', c.st.sent], ...(c.ch === 'email' ? [['Opened', c.st.opens]] : []), ['Clicked', c.st.clicks], ['Orders', c.st.orders], ['Sales', money(c.st.sales)]].map(([l, v]) => `<div class="kpi" style="cursor:default"><span class="l">${l}</span><span class="v">${v}</span></div>`).join('')}</div></div>` : '';
  return [shell('admin-campaigns', `<div class="ph"><a class="bk" href="#admin-campaigns" aria-label="Back to campaigns">${ic('back')}</a><h1>${id ? esc(c.name) : 'New campaign'}</h1>${id ? campPill(c) : ''}<div class="sp"></div>${id && !ro ? `<button class="btn red" data-act="delcamp" data-id="${c.id}">Delete</button>` : ''}${ro ? '' : `<button class="btn" form="mform">Save draft</button><button class="btn acc" data-act="msend">${c.ch === 'instagram' ? 'Publish' : 'Send now'}</button>`}</div>${stCard}
  <div class="two" style="grid-template-columns:minmax(0,1fr) minmax(280px,380px)"><form id="mform" data-form="campaign" data-id="${esc(c.id)}" class="card" style="display:grid;gap:14px;align-content:start" novalidate>
  <div><label for="mn">Campaign name</label><input id="mn" name="name" maxlength="80" required value="${esc(c.name)}" placeholder="Holi sale" ${dis}></div>
  <div class="g2"><div><label for="mch">Channel</label><select id="mch" name="ch" ${dis}>${Object.entries(CHN).map(([k, [l]]) => `<option value="${k}" ${k === c.ch ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div><label for="mseg">Audience</label><select id="mseg" name="seg" ${dis}>${[['all'], ...S.segments.map(s => [s.id])].map(([k]) => `<option value="${k}" ${k === c.seg ? 'selected' : ''}>${esc(segName(k))} (${segSize(k)})</option>`).join('')}</select></div></div>
  <div id="msubw" ${c.ch === 'email' ? '' : 'hidden'}><label for="msub">Subject</label><input id="msub" name="subject" maxlength="120" value="${esc(c.subject)}" ${dis}></div>
  <div><label for="mbody">Message</label><textarea id="mbody" name="body" style="min-height:160px" maxlength="4000" ${dis}>${esc(c.body)}</textarea></div>
  ${ro ? `<p class="sm mute" style="margin:0">Sent ${fdate(c.date)}. Sent campaigns can't be edited.</p>` : `<p class="sm mute" style="margin:0">Goes to ${segSize(c.seg)} customer${segSize(c.seg) === 1 ? '' : 's'} in <b>${esc(segName(c.seg))}</b>. Messages in this demo are not really sent.</p>`}</form>
  <div class="card" style="align-self:start"><h2>Preview</h2><div id="mprev">${campPreview(c)}</div></div></div>`)];
}
function campFromForm() { const f = $('#mform'); if (!f) return null; const fd = new FormData(f); return { name: String(fd.get('name') || '').trim(), ch: fd.get('ch'), seg: fd.get('seg'), subject: String(fd.get('subject') || '').trim(), body: String(fd.get('body') || '').trim() }; }
function campLive() { const c = campFromForm(); if (!c) return; $('#mprev').innerHTML = campPreview(c); $('#msubw').hidden = c.ch !== 'email'; }
function campSave(status) {
  const c = campFromForm(), f = $('#mform');
  if (!c.name) { toast('Give the campaign a name'); $('#mn').focus(); return null; }
  if (status === 'sent' && !c.body) { toast('Write a message first'); $('#mbody').focus(); return null; }
  let id = f.dataset.id, x = id && S.campaigns.find(k => k.id === id);
  if (x) Object.assign(x, c); else { id = 'm' + Date.now().toString(36); x = { id, ...c, status: 'draft', date: Date.now(), st: null }; S.campaigns.push(x); }
  if (status === 'sent') { const n = c.ch === 'instagram' ? 120 + S.customers.length * 40 : segSize(c.seg); Object.assign(x, { status: 'sent', date: Date.now(), st: { sent: n, opens: 0, clicks: 0, orders: 0, sales: 0 } }); }
  save(); return x;
}
function vAutomations() {
  return [shell('admin-automations', subHead('flow', 'Automations') + `<div class="card np"><div class="scroll"><table><thead><tr><th>Automation</th><th>Status</th><th class="num">Sent</th><th class="num">Orders</th><th class="num">Sales</th></tr></thead><tbody>${S.autos.map(a => `<tr class="lk" data-act="go" data-id="automation-${a.id}"><td><b>${esc(a.name)}</b><div class="sm mute">${esc(a.trig)} → ${a.wait ? `wait ${a.wait} h → ` : ''}send email</div></td><td><button class="btn sm ghost" data-act="atoggle" data-id="${a.id}" aria-label="Turn ${a.on ? 'off' : 'on'} ${esc(a.name)}">${a.on ? '<span class="pill ok">On</span>' : '<span class="pill">Off</span>'}</button></td><td class="num">${a.st.sent}</td><td class="num">${a.st.orders}</td><td class="num">${money(a.st.sales)}</td></tr>`).join('')}</tbody></table></div></div>
  <p class="sm mute" style="text-align:center">Automations send messages for you when customers do something. Messages in this demo are not really sent.</p>`)];
}
function vAutomation(id) {
  const a = S.autos.find(x => x.id === id); if (!a) return vMissing('Automation not found', 'admin-automations');
  return [shell('admin-automations', `<div class="ph"><a class="bk" href="#admin-automations" aria-label="Back to automations">${ic('back')}</a><h1>${esc(a.name)}</h1>${a.on ? '<span class="pill ok">On</span>' : '<span class="pill">Off</span>'}<div class="sp"></div><button class="btn" data-act="atoggle" data-id="${a.id}">Turn ${a.on ? 'off' : 'on'}</button><button class="btn acc" form="aform">Save</button></div>
  <div class="two" style="grid-template-columns:minmax(0,1fr) 300px"><form id="aform" data-form="auto" data-id="${a.id}" class="flow" novalidate>
  <div class="fnode"><span class="fk">${ic('bell', 16)}Trigger</span><b>${esc(a.trig)}</b></div><div class="fline"></div>
  <div class="fnode"><span class="fk">${ic('clock', 16)}Wait</span><div class="row" style="gap:8px"><input name="wait" type="number" min="0" max="720" value="${a.wait}" style="width:90px" aria-label="Hours to wait"><span class="mute">hours</span></div></div><div class="fline"></div>
  <div class="fnode"><span class="fk">${ic('doc', 16)}Send email</span><label for="asub">Subject</label><input id="asub" name="subject" maxlength="120" value="${esc(a.subject)}"><label for="abody" style="margin-top:10px">Message</label><textarea id="abody" name="body" maxlength="4000">${esc(a.body)}</textarea></div><div class="fline"></div>
  <div class="fnode end"><span class="fk">${ic('check', 16)}End</span></div></form>
  <div class="card" style="align-self:start"><h2>Performance</h2>${[['Sent', a.st.sent], ['Orders', a.st.orders], ['Sales', money(a.st.sales)], ['Conversion', (a.st.sent ? a.st.orders / a.st.sent * 100 : 0).toFixed(1) + '%']].map(([l, v]) => `<div class="sumrow"><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>`)];
}

/* ---------- markets ---------- */
const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore', 'Germany', 'France', 'Netherlands', 'Nepal', 'Sri Lanka', 'Bangladesh', 'Malaysia', 'New Zealand', 'Saudi Arabia', 'Qatar', 'Japan'];
const RATES = { INR: [1, '₹'], USD: [.012, '$'], EUR: [.011, '€'], GBP: [.0095, '£'], AED: [.044, 'AED '], SGD: [.016, 'S$'], AUD: [.018, 'A$'], CAD: [.016, 'C$'] };
function DEFAULT_MARKETS() {
  return [{ id: 'mk1', name: 'India', primary: true, active: true, cur: 'INR', countries: ['India'], adj: 0, round: false, lang: 'English' },
    { id: 'mk2', name: 'International', primary: false, active: false, cur: 'USD', countries: ['United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore'], adj: 10, round: true, lang: 'English' }];
}
const mkDomain = (m, i) => (S.store.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'store') + '.haat.store' + (m.primary ? '' : '/' + (m.countries[0] || 'intl').slice(0, 2).toLowerCase() + '-' + i);
function mkPrice(p, m) { const [r, sym] = RATES[m.cur] || RATES.INR; let v = p * r * (1 + (+m.adj || 0) / 100); if (m.round && m.cur !== 'INR') v = Math.max(.99, Math.ceil(v) - .01); else v = Math.round(v * 100) / 100; return sym + v.toFixed(m.cur === 'INR' && v % 1 === 0 ? 0 : 2); }
function vMarkets() {
  return [shell('admin-markets', subHead('globe', 'Markets', '<a class="btn acc" href="#market-new">Add market</a>') + `<div class="card np"><div class="scroll"><table><thead><tr><th>Market</th><th>Status</th><th>Countries and regions</th><th>Currency</th><th>Domain</th></tr></thead><tbody>${S.markets.map((m, i) => `<tr class="lk" data-act="go" data-id="market-${m.id}"><td><b>${esc(m.name)}</b>${m.primary ? ' <span class="pill info">Primary</span>' : ''}</td><td>${m.active ? '<span class="pill ok">Active</span>' : '<span class="pill">Draft</span>'}</td><td>${m.countries.length > 2 ? `${esc(m.countries.slice(0, 2).join(', '))} and ${m.countries.length - 2} more` : esc(m.countries.join(', ') || '—')}</td><td>${m.cur}</td><td class="sm">${mkDomain(m, i)}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h2>How markets work</h2><p class="mute" style="margin:0">A market is a group of countries you sell to with its own currency and prices. Customers see prices in their market's currency at checkout. Your primary market sets your store currency.</p></div>`)];
}
function vMarket(id) {
  const m = id ? S.markets.find(x => x.id === id) : { id: '', name: '', primary: false, active: false, cur: 'USD', countries: [], adj: 0, round: true, lang: 'English' };
  if (!m) return vMissing('Market not found', 'admin-markets');
  const taken = new Set(S.markets.filter(x => x.id !== m.id).flatMap(x => x.countries));
  return [shell('admin-markets', `<div class="ph"><a class="bk" href="#admin-markets" aria-label="Back to markets">${ic('back')}</a><h1>${id ? esc(m.name) : 'New market'}</h1>${m.primary ? '<span class="pill info">Primary</span>' : ''}<div class="sp"></div>${id && !m.primary ? `<button class="btn red" data-act="delmk" data-id="${m.id}">Delete</button>` : ''}<button class="btn acc" form="kform">Save</button></div>
  <form id="kform" data-form="market" data-id="${esc(m.id)}" class="two" style="grid-template-columns:minmax(0,1fr) 320px" novalidate><div style="display:grid;gap:16px;align-content:start">
  <div class="card" style="display:grid;gap:14px"><div><label for="kn">Market name</label><input id="kn" name="name" maxlength="60" required value="${esc(m.name)}" placeholder="Europe"></div>
  <div><label>Countries and regions</label>${m.primary ? `<p class="mute" style="margin:4px 0 0">India is your primary market's country.</p>` : `<div class="cgrid">${COUNTRIES.filter(c => c !== 'India').map(c => `<label class="tg${taken.has(c) ? ' dis' : ''}"><input type="checkbox" name="countries" value="${esc(c)}" ${m.countries.includes(c) ? 'checked' : ''} ${taken.has(c) ? 'disabled' : ''}>${esc(c)}${taken.has(c) ? ' <span class="sm mute">(other market)</span>' : ''}</label>`).join('')}</div>`}</div></div>
  <div class="card" style="display:grid;gap:14px"><h2 style="margin:0">Currency and pricing</h2><div class="g2"><div><label for="kcur">Currency</label><select id="kcur" name="cur" ${m.primary ? 'disabled' : ''}>${Object.keys(RATES).map(k => `<option ${k === m.cur ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
  <div><label for="kadj">Price adjustment (%)</label><input id="kadj" name="adj" type="number" min="-50" max="200" step="1" value="${m.adj}" ${m.primary ? 'disabled' : ''}></div></div>
  ${m.primary ? '' : `<label class="tg"><input type="checkbox" name="round" ${m.round ? 'checked' : ''}>Round prices to end in .99</label>`}<p class="sm mute" style="margin:0">Exchange rates are fixed sample rates in this demo.</p></div></div>
  <div style="display:grid;gap:16px;align-content:start"><div class="card"><h2>Status</h2>${m.primary ? '<p class="mute" style="margin:0"><span class="pill ok">Active</span> Your primary market is always active.</p>' : `<label class="tg"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}>Active — customers in these countries can buy</label>`}</div>
  <div class="card"><h2>Price preview</h2><div id="kprev">${mkPrevHTML(m)}</div></div></div></form>`)];
}
const mkPrevHTML = m => S.products.filter(p => p.status === 'active').slice(0, 4).map(p => `<div class="sumrow"><span>${esc(p.title)}</span><b>${mkPrice(p.price, m)}</b></div>`).join('');
function mkLive() { const f = $('#kform'); if (!f) return; const fd = new FormData(f), m = S.markets.find(x => x.id === f.dataset.id); if (m?.primary) return; $('#kprev').innerHTML = mkPrevHTML({ cur: fd.get('cur'), adj: fd.get('adj'), round: fd.get('round') === 'on' }); }

Object.assign(ACT, {
  delcamp: id => confirmBox('Delete this campaign?', 'This can’t be undone.', 'Delete', () => { S.campaigns = S.campaigns.filter(x => x.id !== id); save(); go('admin-campaigns'); }),
  msend: () => { const c = campFromForm(); if (!c) return; const send = () => { const x = campSave('sent'); if (x) { toast(x.ch === 'instagram' ? 'Post published' : `Sent to ${x.st.sent} customer${x.st.sent === 1 ? '' : 's'}`); go('campaign-' + x.id); } };
    if (!c.name || !c.body) return send(); confirmBox(c.ch === 'instagram' ? 'Publish this post?' : `Send to ${segSize(c.seg)} customers?`, 'Sent campaigns can’t be edited.', c.ch === 'instagram' ? 'Publish' : 'Send', send); },
  atoggle: id => { const a = S.autos.find(x => x.id === id); a.on = !a.on; save(); render(); toast(`${a.name} turned ${a.on ? 'on' : 'off'}`); },
  delmk: id => confirmBox('Delete this market?', 'Customers in its countries will no longer be able to buy.', 'Delete', () => { S.markets = S.markets.filter(x => x.id !== id); save(); go('admin-markets'); })
});
Object.assign(SUB, {
  campaign: () => { const x = campSave('draft'); if (x) { toast('Campaign saved'); go('campaign-' + x.id); } },
  auto: (fd, f) => { const a = S.autos.find(x => x.id === f.dataset.id); a.wait = Math.max(0, Math.min(720, +fd.get('wait') || 0)); a.subject = String(fd.get('subject')).trim() || a.subject; a.body = String(fd.get('body')).trim(); save(); toast('Automation saved'); render(); },
  market: (fd, f) => {
    const name = String(fd.get('name')).trim(); if (!name) { toast('Give the market a name'); $('#kn').focus(); return; }
    let m = f.dataset.id && S.markets.find(x => x.id === f.dataset.id);
    if (m && m.primary) { m.name = name; save(); toast('Market saved'); render(); return; }
    const countries = fd.getAll('countries'); if (!countries.length) { toast('Choose at least one country'); return; }
    const v = { name, countries, cur: fd.get('cur'), adj: Math.max(-50, Math.min(200, +fd.get('adj') || 0)), round: fd.get('round') === 'on', active: fd.get('active') === 'on' };
    if (m) Object.assign(m, v); else { m = { id: 'mk' + Date.now().toString(36), primary: false, lang: 'English', ...v }; S.markets.push(m); }
    save(); toast('Market saved'); go('market-' + m.id);
  }
});

/* ---------- detail-page parity ---------- */
const CHANNELS = ['Online Store', 'Instagram'];
const prodPill = p => p.status === 'active' ? '<span class="pill ok">Active</span>' : p.status === 'archived' ? '<span class="pill">Archived</span>' : '<span class="pill info">Draft</span>';
const hashN = n => { const x = Math.sin(n * 91.345) * 43758.5453; return x - Math.floor(x); };
function tagsCard(form, id, tags = []) {
  return `<form class="card" data-form="${form}" data-id="${id}"><h2>Tags</h2><div class="row"><input name="t" maxlength="40" placeholder="Add a tag and press Enter" aria-label="Add tag" style="flex:1;min-width:140px"><button class="btn sm">Add</button></div>
  ${tags.length ? `<div class="tags">${tags.map(t => `<span class="tagc">${esc(t)}<button type="button" data-act="rmtag" data-id="${form}|${id}|${esc(t)}" aria-label="Remove tag ${esc(t)}">${ic('x', 12)}</button></span>`).join('')}</div>` : ''}</form>`;
}
function riskCard(o) {
  const med = (o.payment === 'pending' && o.total > 2500) || hashN(o.no) < .08, lvl = med ? 2 : 1;
  const checks = [[o.payment !== 'pending', o.payment === 'pending' ? 'Payment has not been captured yet' : 'Payment was captured successfully'], [true, 'Shipping address matches the customer’s city'], [!med || o.payment !== 'pending', med ? 'Order value is higher than this customer usually spends' : 'Order placed from an Indian network']];
  return `<div class="card"><h2>Order risk</h2><div class="risk" role="img" aria-label="${med ? 'Medium' : 'Low'} risk">${[1, 2, 3].map(i => `<i class="${i <= lvl ? (med ? 'm' : 'l') : ''}"></i>`).join('')}</div><div class="row" style="justify-content:space-between;margin:6px 0 10px"><span class="sm mute">Low</span><span class="sm mute">Medium</span><span class="sm mute">High</span></div>
  <p class="sm" style="margin:0 0 8px"><b>${med ? 'Medium risk.' : 'Low risk of fraud.'}</b> ${med ? 'Check the address and contact the customer before fulfilling.' : 'Fulfill the order as normal.'}</p>${checks.map(([ok, t]) => `<div class="sm rchk ${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x', 14)}${t}</div>`).join('')}</div>`;
}
function convCard(o) {
  const mine = S.orders.filter(x => x.cid === o.cid).sort((a, b) => a.date - b.date), n = mine.findIndex(x => x.no === o.no) + 1;
  const ses = 1 + (o.no % 4), days = o.no % 5, src = srcOf(o), ord = k => k + (['th', 'st', 'nd', 'rd'][k % 100 > 10 && k % 100 < 14 ? 0 : k % 10] || 'th');
  return `<div class="card"><h2>Conversion summary</h2><div class="conv">${[['orders', n === 1 ? 'This is their 1st order' : `This is their ${ord(n)} order`], ['search', `1st session was from ${src}`], ['clock', `${ses} session${ses > 1 ? 's' : ''} over ${days ? days + ' day' + (days > 1 ? 's' : '') : 'less than a day'}`]].map(([i, t]) => `<div>${ic(i, 16)}<span>${t}</span></div>`).join('')}</div></div>`;
}
function custEvents(c) {
  const ev = [{ t: c.created, m: 'Customer was created' }, ...S.orders.filter(o => o.cid === c.id).map(o => ({ t: o.date, m: `Placed order #${o.no} for ${money(o.total)}`, h: 'order-' + o.no })), ...(c.events || [])];
  return ev.sort((a, b) => b.t - a.t);
}
function restock(items) { items.forEach(i => { const p = prod(i.pid); if (!p) return; const v = p.variants.find(x => x.name === i.variant); if (v) { v.stock = +v.stock + i.qty; p.stock = stockOf(p); } else p.stock = +p.stock + i.qty; }); }
document.addEventListener('click', e => { if (!e.target.closest('.popw')) $$('.pop').forEach(p => p.hidden = true); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.pop').forEach(p => p.hidden = true); });
Object.assign(ACT, {
  pop: (_, a) => { const m = a.nextElementSibling, open = m.hidden; $$('.pop').forEach(p => p.hidden = true); m.hidden = !open; a.setAttribute('aria-expanded', open); if (open) m.querySelector('button')?.focus(); },
  odup: no => { const o = S.orders.find(x => x.no === +no); ui.dd = { key: 'new', cid: o.cid, items: o.items.map(i => ({ ...i })), code: '', ship: o.ship || 'standard', note: `Duplicated from order #${o.no}`, due: false }; go('draft-new'); toast('Order duplicated as a draft'); },
  custorder: id => { ui.dd = { key: 'new', cid: id, items: [], code: '', ship: 'standard', note: '', due: false }; go('draft-new'); },
  slip: no => {
    const o = S.orders.find(x => x.no === +no); if (!o) return; $$('.pop').forEach(p => p.hidden = true);
    modal(`${slipHtml(o)}<div class="row noprint" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close">Close</button><button class="btn acc" data-act="doprint">Print</button></div>`);
  },
  doprint: () => printPage('Packing slip'),
  ocancel: no => confirmBox(`Cancel order #${no}?`, 'Any payment is refunded or voided and the items go back into stock. You can undo this for a few seconds.', 'Cancel order', () => undoable(() => {
    const o = S.orders.find(x => x.no === +no); o.cancelled = Date.now(); if (o.payment === 'pending') o.voided = true; o.payment = 'refunded'; restock(o.items);
    o.events.push({ t: Date.now(), m: 'Order was canceled. Items were restocked.' }); save(); render(); toast('Order canceled');
  })),
  rmtag: k => { const [f, id, t] = k.split('|'), x = f === 'otags' ? S.orders.find(o => o.no === +id) : cust(id); x.tags = (x.tags || []).filter(y => y !== t); save(); render(); }
});
const addTag = (x, fd) => { const t = String(fd.get('t')).trim().replace(/\s+/g, ' '); if (!t) return; x.tags = x.tags || []; if (!x.tags.some(y => y.toLowerCase() === t.toLowerCase())) x.tags.push(t); save(); render(); setTimeout(() => $('[data-form$=tags] input[name=t]')?.focus(), 0); };
Object.assign(SUB, {
  otags: (fd, f) => addTag(S.orders.find(o => o.no === +f.dataset.id), fd),
  ctags: (fd, f) => addTag(cust(f.dataset.id), fd),
  cnote: (fd, f) => { cust(f.dataset.id).note = String(fd.get('note')).trim(); save(); toast('Note saved'); },
  ccomment: (fd, f) => { const m = String(fd.get('m')).trim(); if (!m) return; const c = cust(f.dataset.id); (c.events = c.events || []).push({ t: Date.now(), m: 'Comment: ' + m }); save(); render(); }
});

/* ---------- settings area ---------- */
const PLAN_LIST = [['starter', 'Starter', 499, ['Online store and checkout', 'Up to 100 products', 'Discount codes and gift cards'], 0],
  ['grow', 'Grow', 1499, ['Everything in Starter', 'Unlimited products', 'Analytics and finance reports', '3 staff accounts'], 3],
  ['scale', 'Scale', 4999, ['Everything in Grow', 'Wholesale catalogs', 'Priority support', '15 staff accounts'], 15]];
const PERMS = ['Orders', 'Products', 'Customers', 'Analytics', 'Marketing', 'Discounts', 'Online Store', 'Settings'];
function DEFAULT_CFG() {
  return { plan: 'grow', cycle: 'year', planStart: Date.now() - 47 * DAY, contact: 'email', accounts: 'optional', tipping: false, notes: true, optin: true, taxIncl: false, gstin: '27ABCDE1234F1Z5', notifOff: [], policies: { refund: '', privacy: '', terms: '', shipping: '' } };
}
function DEFAULT_STAFF() { return [{ id: 'u1', name: 'Nisha Rao', email: 'nisha@kesar.example', perms: ['Orders', 'Products', 'Customers'], status: 'active', added: Date.now() - 30 * DAY }]; }
function DEFAULT_LOCS() { return [{ id: 'l1', name: 'Pune studio', address: '14 Lane 5, Koregaon Park', city: 'Pune', pin: '411001', def: true }]; }
const SETS = [['general', 'store', 'General'], ['plan', 'layers', 'Plan'], ['users', 'user', 'Users and permissions'], ['payments', 'bank', 'Payments'], ['checkout', 'cart', 'Checkout'],
  ['shipping', 'truck', 'Shipping and delivery'], ['taxes', 'pct', 'Taxes and duties'], ['locations', 'box', 'Locations'], ['markets', 'globe', 'Markets'], ['domains', 'ext', 'Domains'],
  ['notifications', 'bell', 'Notifications'], ['policies', 'doc', 'Policies'], ['demo', 'gear', 'Backup and data']];
const NOTIFS = [['c', 'order', 'Order confirmation', 'Sent when a customer places an order.'], ['c', 'ship', 'Shipping confirmation', 'Sent when you mark an order as fulfilled.'], ['c', 'cancel', 'Order canceled', 'Sent when you cancel an order.'],
  ['c', 'refund', 'Refund', 'Sent when you refund an order.'], ['c', 'abandon', 'Abandoned checkout', 'Sent to customers who leave checkout without paying.'], ['c', 'gift', 'Gift card created', 'Sent when you issue a gift card.'],
  ['s', 'neworder', 'New order', 'Sent to staff when a new order comes in.'], ['s', 'lowstock', 'Low stock', 'Sent to staff when a product falls below 10 in stock.']];
const POLICY = { refund: 'Refund policy', privacy: 'Privacy policy', terms: 'Terms of service', shipping: 'Shipping policy' };
const planOf = () => PLAN_LIST.find(p => p[0] === S.cfg.plan) || PLAN_LIST[1];
const planPrice = (p, cyc) => cyc === 'year' ? Math.round(p[2] * .75) : p[2];
function setShell(sec, title, body, save = '') {
  return `<div class="setx"><header class="setx-tb"><a class="logo" href="#admin" aria-label="Back to Haat admin">${logo()}</a><span class="setx-t">Settings</span><div class="sp"></div><a class="tbic" href="#admin" aria-label="Close settings">${ic('x', 20)}</a></header>
  <div class="setx-body"><nav class="setx-nav" aria-label="Settings"><div class="setx-store"><span class="av">${esc(initials(S.store.name))}</span><div><b>${esc(S.store.name)}</b><div class="sm mute">${esc(slug())}.haat.store</div></div></div>
  ${SETS.map(([k, i, t]) => `<a href="#${k === 'markets' ? 'admin-markets' : 'settings-' + k}" class="${k === sec ? 'on' : ''}" ${k === sec ? 'aria-current="page"' : ''}>${ic(i, 18)}${t}</a>`).join('')}</nav>
  <main class="setx-main"><div class="setx-in"><div class="ph"><h1 class="ti">${ic(SETS.find(s => s[0] === sec)[1], 20)}${title}</h1><div class="sp"></div>${save}</div>${body}</div></main></div></div>`;
}
const saveBtn = f => `<button class="btn acc" form="${f}">Save</button>`;
const radio = (name, val, cur, label, hint = '') => `<label class="rad"><input type="radio" name="${name}" value="${val}" ${val === cur ? 'checked' : ''}><span><b>${label}</b>${hint ? `<span class="sm mute">${hint}</span>` : ''}</span></label>`;
const chk = (name, on, label, hint = '') => `<label class="rad"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}><span><b>${label}</b>${hint ? `<span class="sm mute">${hint}</span>` : ''}</span></label>`;
function vSet(sec) {
  const st = S.settings, C = S.cfg;
  if (!SETS.some(s => s[0] === sec) || sec === 'markets') return vSet('general');
  const P = {
    general: () => ['General', `<form id="xf" data-form="xgeneral" class="setcards" novalidate><section class="card"><h2>Store details</h2><div class="grid2"><div><label for="s1">Store name</label><input id="s1" name="name" value="${esc(S.store.name)}" maxlength="40" required></div><div><label for="s2">Store email</label><input id="s2" name="email" type="email" value="${esc(st.email)}"></div></div></section>
      <section class="card"><h2>Store defaults</h2><div class="grid2"><div><label for="s3">Store currency</label><select id="s3" name="cur">${[['₹', 'Indian rupee (INR ₹)'], ['$', 'US dollar (USD $)'], ['€', 'Euro (EUR €)'], ['£', 'British pound (GBP £)']].map(([c, l]) => `<option value="${c}" ${c === st.cur ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div><label for="s-tz">Time zone</label><input id="s-tz" value="(GMT+05:30) India Standard Time" disabled></div><div><label for="s-unit">Unit system</label><input id="s-unit" value="Metric system (kg, cm)" disabled></div><div><label for="s-ordid">Order ID format</label><input id="s-ordid" value="#1001, #1002, #1003 …" disabled></div></div></section>
      <section class="card"><h2>Store address</h2>${(() => { const l = S.locs.find(x => x.def) || S.locs[0]; return l ? `<p style="margin:0">${esc(l.name)}<br>${esc(l.address)}<br>${esc(l.city)} ${esc(l.pin)}, India</p><p class="sm mute" style="margin:8px 0 0">This is your default location. <a class="lnk" href="#settings-locations">Manage locations</a></p>` : '<p class="mute">No address yet.</p>'; })()}</section></form>`, saveBtn('xf')],
    plan: () => { const p = planOf(), next = C.planStart + Math.ceil((Date.now() - C.planStart) / (C.cycle === 'year' ? 365 : 30) / DAY) * (C.cycle === 'year' ? 365 : 30) * DAY;
      return ['Plan', `<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="sm mute">Plan details</div><h2 style="font-size:20px;margin:4px 0">${p[1]}</h2><p class="mute" style="margin:0">${money(planPrice(p, C.cycle))}/month, billed ${C.cycle === 'year' ? 'yearly' : 'monthly'}</p></div><button class="btn dk" data-act="chplan">Change plan</button></div>
      <div class="plangrid">${p[3].map(f => `<div>${ic('check', 16)}${f}</div>`).join('')}</div></div>
      <div class="card"><h2>Billing cycle</h2><p class="sm mute" style="margin:0 0 12px">Your next bill is on <b>${new Date(next).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</b>. Yearly billing saves 25%.</p><div class="row">${[['month', 'Monthly'], ['year', 'Yearly (save 25%)']].map(([k, l]) => `<button class="btn ${C.cycle === k ? 'dk' : ''}" data-act="setcycle" data-id="${k}" aria-pressed="${C.cycle === k}">${l}</button>`).join('')}</div></div>
      <div class="card"><h2>Store status</h2><p class="sm mute" style="margin:0">Your store is open and taking orders. Billing is simulated in this demo; no payment is taken.</p></div>`]; },
    users: () => { const lim = planOf()[4];
      return ['Users and permissions', `<div class="card"><h2>Store owner</h2><div class="urow"><span class="av">${esc(initials(S.store.name))}</span><div><b>Store owner</b><div class="sm mute">${esc(st.email)}</div></div><span class="pill info">Owner</span></div></div>
      <div class="card np"><div class="row" style="justify-content:space-between;padding:16px 16px 8px"><div><h2 style="margin:0">Staff</h2><p class="sm mute" style="margin:2px 0 0">${S.staff.length} of ${lim} staff accounts used on the ${planOf()[1]} plan</p></div><button class="btn" data-act="staffform" ${S.staff.length >= lim ? 'disabled' : ''}>Add staff</button></div>
      ${ui.staffForm ? `<form class="staffform" data-form="staff" novalidate><div class="grid2"><div><label for="sfn">Name</label><input id="sfn" name="name" maxlength="60" required></div><div><label for="sfe">Email</label><input id="sfe" name="email" type="email" required></div></div><fieldset style="border:0;padding:0;margin:0"><legend class="sm" style="font-weight:600;margin-bottom:6px">Permissions</legend><div class="cgrid">${PERMS.map(x => `<label class="tg"><input type="checkbox" name="perm" value="${x}" ${['Orders', 'Products'].includes(x) ? 'checked' : ''}>${x}</label>`).join('')}</div></fieldset><p class="err" id="sferr"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="staffform">Cancel</button><button class="btn acc">Send invite</button></div></form>` : ''}
      <div class="scroll"><table><thead><tr><th>Name</th><th>Permissions</th><th>Status</th><th><span class="sro">Actions</span></th></tr></thead><tbody>${S.staff.map(u => `<tr><td><b>${esc(u.name)}</b><div class="sm mute">${esc(u.email)}</div></td><td class="sm">${u.perms.length === PERMS.length ? 'Full access' : esc(u.perms.join(', ') || 'None')}</td><td>${u.status === 'active' ? '<span class="pill ok">Active</span>' : '<span class="pill info">Invited</span>'}</td><td class="num"><button class="btn sm ghost red" data-act="rmstaff" data-id="${u.id}">Remove</button></td></tr>`).join('') || '<tr><td colspan="4"><div class="empty">No staff yet.</div></td></tr>'}</tbody></table></div></div>`]; },
    payments: () => ['Payments', `<form id="xf" data-form="xpay" class="setcards" novalidate><section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Haat Payments</h2><span class="pill ${st.payments ? 'ok' : ''}">${st.payments ? 'Active · test mode' : 'Not active'}</span></div><p class="sm mute">Accept UPI, cards, net banking and wallets. Payouts reach your bank in 2 working days.</p><div class="paym">${['UPI', 'Visa', 'Mastercard', 'RuPay', 'Net banking', 'Wallets'].map(x => `<span>${x}</span>`).join('')}</div>${chk('payments', st.payments, 'Accept online payments (test mode)', 'Use card 4242 4242 4242 4242 at checkout.')}</section>
      <section class="card"><h2>Manual payment methods</h2>${chk('cod', st.cod, 'Cash on delivery', 'The customer pays the courier when the order arrives.')}</section></form>`, saveBtn('xf')],
    checkout: () => ['Checkout', `<form id="xf" data-form="xco" class="setcards" novalidate><section class="card"><h2>Customer contact method</h2><p class="sm mute">How customers identify themselves at checkout.</p>${radio('contact', 'email', C.contact, 'Email')}${radio('contact', 'phone', C.contact, 'Phone number or email', 'Customers can get order updates by SMS or WhatsApp.')}</section>
      <section class="card"><h2>Customer accounts</h2>${radio('accounts', 'optional', C.accounts, 'Optional', 'Customers can check out as guests or sign in.')}${radio('accounts', 'required', C.accounts, 'Required', 'Customers must sign in before they check out.')}${radio('accounts', 'off', C.accounts, 'Don’t use accounts', 'Customers check out as guests only.')}</section>
      <section class="card"><h2>Checkout options</h2>${chk('tipping', C.tipping, 'Show tipping options', 'Let customers add a tip to support your business.')}${chk('notes', C.notes, 'Allow order notes', 'Customers can add instructions for you.')}${chk('optin', C.optin, 'Show a sign-up option for email marketing', 'Preselected so customers can untick it.')}</section></form>`, saveBtn('xf')],
    shipping: () => ['Shipping and delivery', `<form id="xf" data-form="xship" class="setcards" novalidate><section class="card"><h2>Domestic</h2><p class="sm mute">India · rates in ${esc(st.cur)}</p><div class="grid3"><div><label for="s4">Standard (4–6 days)</label><input id="s4" name="shipping" type="number" min="0" value="${st.shipping}"></div><div><label for="s5">Express (1–2 days)</label><input id="s5" name="express" type="number" min="0" value="${st.express}"></div><div><label for="s6">Free standard over</label><input id="s6" name="freeOver" type="number" min="0" value="${st.freeOver}"></div></div></section>
      <section class="card"><h2>International</h2>${S.markets.filter(m => !m.primary).map(m => `<div class="sumrow"><span>${esc(m.name)} <span class="sm mute">· ${m.countries.length} countries</span></span><span>${m.active ? '<span class="pill ok">Active</span>' : '<span class="pill">Not shipping</span>'}</span></div>`).join('') || '<p class="mute sm">No international markets.</p>'}<p class="sm mute" style="margin:8px 0 0">Turn on a market in <a class="lnk" href="#admin-markets">Markets</a> to ship there.</p></section>
      <section class="card"><h2>Local pickup</h2><p class="sm mute" style="margin:0">Customers can pick up orders from ${esc((S.locs.find(l => l.def) || {}).name || 'your location')} for free.</p></section></form>`, saveBtn('xf')],
    taxes: () => ['Taxes and duties', `<form id="xf" data-form="xtax" class="setcards" novalidate><section class="card"><h2>India</h2><div class="grid2"><div><label for="s7">GST rate (%)</label><input id="s7" name="tax" type="number" min="0" max="40" step="0.5" value="${st.tax}"></div><div><label for="s9">GSTIN</label><input id="s9" name="gstin" maxlength="15" value="${esc(C.gstin)}" style="text-transform:uppercase"></div></div><p class="sm mute" style="margin:8px 0 0">GST is added at checkout on the discounted subtotal.</p></section>
      <section class="card"><h2>Tax calculations</h2>${chk('taxIncl', C.taxIncl, 'Show prices with tax included', 'Saved for this demo; checkout still adds GST on top.')}</section></form>`, saveBtn('xf')],
    locations: () => ['Locations', `<div class="card np"><div class="row" style="justify-content:space-between;padding:16px 16px 8px"><h2 style="margin:0">Locations</h2><button class="btn" data-act="locform">Add location</button></div>
      ${ui.locForm ? `<form class="staffform" data-form="loc" novalidate><div class="grid2"><div><label for="ln">Location name</label><input id="ln" name="name" maxlength="60" required placeholder="Mumbai warehouse"></div><div><label for="la">Address</label><input id="la" name="address" maxlength="120" required></div><div><label for="lc">City</label><input id="lc" name="city" maxlength="40" required></div><div><label for="lp">PIN code</label><input id="lp" name="pin" maxlength="6" inputmode="numeric"></div></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="locform">Cancel</button><button class="btn acc">Save location</button></div></form>` : ''}
      ${S.locs.map(l => `<div class="urow" style="padding:12px 16px;border-top:1px solid var(--line)">${ic('box', 20)}<div style="flex:1"><b>${esc(l.name)}</b>${l.def ? ' <span class="pill info">Default</span>' : ''}<div class="sm mute">${esc(l.address)}, ${esc(l.city)} ${esc(l.pin)}</div></div>${l.def ? '' : `<button class="btn sm ghost" data-act="defloc" data-id="${l.id}">Make default</button><button class="btn sm ghost red" data-act="rmloc" data-id="${l.id}">Remove</button>`}</div>`).join('')}</div>`],
    domains: () => ['Domains', `<form id="xf" data-form="xdom" class="setcards" novalidate><section class="card"><h2>Your domains</h2><div class="sumrow"><span><b>${esc(slug())}.haat.store</b></span><span class="pill ${st.domain ? '' : 'ok'}">${st.domain ? 'Redirects to primary' : 'Primary'}</span></div>${st.domain ? `<div class="sumrow"><span><b>${esc(st.domain)}</b></span><span class="pill ok">Primary</span></div>` : ''}</section>
      <section class="card"><h2>Connect a custom domain</h2><p class="sm mute">Saving a domain records it for the demo; no DNS changes are made.</p><div style="max-width:420px"><label for="s8">Domain</label><input id="s8" name="domain" value="${esc(st.domain)}" placeholder="shop.yourbrand.in"></div></section></form>`, saveBtn('xf')],
    notifications: () => ['Notifications', ['c', 's'].map(g => `<div class="card np"><h2 style="padding:16px 16px 4px">${g === 'c' ? 'Customer notifications' : 'Staff notifications'}</h2><p class="sm mute" style="padding:0 16px 8px;margin:0">${g === 'c' ? 'Emails sent to customers about their orders.' : `Sent to ${esc(st.email)}.`}</p>${NOTIFS.filter(n => n[0] === g).map(([, k, t, d]) => { const on = !C.notifOff.includes(k); return `<div class="nrow"><div style="flex:1"><b>${t}</b><div class="sm mute">${d}</div></div><button class="btn sm ghost" data-act="npreview" data-id="${k}">Preview</button><button class="btn sm ghost" data-act="ntoggle" data-id="${k}" aria-label="Turn ${on ? 'off' : 'on'} ${t}">${on ? '<span class="pill ok">On</span>' : '<span class="pill">Off</span>'}</button></div>`; }).join('')}</div>`).join('') + '<p class="sm mute" style="text-align:center">Emails are not really sent in this demo.</p>'],
    policies: () => ['Policies', `<form id="xf" data-form="xpol" class="setcards" novalidate>${Object.entries(POLICY).map(([k, t]) => `<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0"><label for="pol-${k}" style="font:inherit;margin:0">${t}</label></h2><button type="button" class="btn sm" data-act="poltpl" data-id="${k}">Create from template</button></div><textarea id="pol-${k}" name="${k}" maxlength="20000" style="min-height:120px;margin-top:10px" placeholder="Write your ${t.toLowerCase()} or create one from a template.">${esc(C.policies[k] || '')}</textarea></section>`).join('')}<p class="sm mute" style="text-align:center">Templates are a starting point, not legal advice. Review them before you publish.</p></form>`, saveBtn('xf')],
    demo: () => ['Backup and data', `<div class="card"><h2>Back up your store</h2><p class="sm mute">Your store is kept in this browser only. Save a backup file now and then, so you can bring everything back on a new device or after clearing the browser. Last backup: <b>${lastBackup() ? fdate(lastBackup()) : 'never'}</b>.</p>${storeMeter()}<div class="row"><button type="button" class="btn acc" data-act="bkup">Download backup</button><label class="btn" for="bkfile" style="cursor:pointer">Restore from a backup</label><input id="bkfile" type="file" accept="application/json,.json" hidden></div></div>
    <div class="card"><h2>Reset demo data</h2><p class="sm mute">Put back the sample store, orders, customers and content. This can’t be undone.</p><button type="button" class="btn red" data-act="reset">Reset demo data</button></div>`]
  };
  const [t, body, sv] = P[sec]();
  if (sv) ui.form = 'xf';
  return [setShell(sec, t, body, sv || '')];
}
function polTemplate(k) {
  const n = S.store.name, e = S.settings.email, st = S.settings;
  return ({
    refund: `If something arrives damaged or is not what you ordered, email ${e} within 7 days of delivery with your order number and a photo. We will send a replacement or refund you in full, including shipping.\n\nFood items, candles that have been lit and items on sale cannot be returned unless they arrived damaged.\n\nRefunds go back to the original payment method within 5–7 working days of approval. Cash on delivery orders are refunded by bank transfer or UPI.`,
    privacy: `${n} collects your name, contact details, address and order history to process orders, deliver them and send updates you ask for.\n\nWe share your address and phone number with our courier partners only to deliver your order. We never sell your data.\n\nYou can ask us to see, correct or delete your data at any time by writing to ${e}.`,
    terms: `By using this store you agree to these terms. ${n} sells products for personal use in the markets we ship to.\n\nPrices include or exclude GST as shown at checkout. We may cancel an order if a product is out of stock or a price was shown in error, and refund you in full.\n\nThese terms are governed by the laws of India.`,
    shipping: `We ship across India within 2 working days. Standard delivery takes 4–6 days and costs ${money(st.shipping)}, free on orders over ${money(st.freeOver)}. Express delivery takes 1–2 days and costs ${money(st.express)}.\n\nYou will get a tracking number by email when your order ships.`
  })[k];
}
function notifPreview(k) {
  const o = [...S.orders].sort((a, b) => b.date - a.date)[0], c = o && cust(o.cid), t = NOTIFS.find(n => n[1] === k), st = S.store;
  const body = {
    order: `<p>Hi ${esc(c?.name.split(' ')[0] || 'there')}, thanks for your order! We’re getting it ready and will let you know when it ships.</p>`,
    ship: `<p>Good news — your order is on its way. Track it with the number below.</p><p><b>Tracking: ${esc(o?.tracking || 'DL123456789')}</b></p>`,
    cancel: `<p>Your order has been canceled and any payment has been refunded.</p>`, refund: `<p>We’ve refunded ${money(o?.total || 0)} to your original payment method.</p>`,
    abandon: `<p>You left some items in your cart. Complete your order before they sell out.</p>`, gift: `<p>You’ve received a gift card for ${money(1000)}. Use the code at checkout.</p>`,
    neworder: `<p>${esc(c?.name || 'A customer')} placed order #${o?.no} for ${money(o?.total || 0)}.</p>`, lowstock: `<p>Some products are running low. Restock them so you don’t miss sales.</p>`
  }[k];
  modal(`<h2>${t[2]}</h2><div class="mprev em"><div class="mph"><span class="mut">From</span> ${esc(st.name)}</div><div class="mpsub">${t[2]}${o && ['order', 'ship', 'neworder'].includes(k) ? ` · Order #${o.no}` : ''}</div><div class="mpb"><div class="mplogo">${esc(st.name)}</div>${body}${o && ['order', 'ship', 'neworder'].includes(k) ? o.items.map(i => `<div class="sumrow"><span>${esc(i.title)} × ${i.qty}</span><b>${money(i.price * i.qty)}</b></div>`).join('') + `<div class="sumrow t"><span>Total</span><b>${money(o.total)}</b></div>` : ''}<span class="mpbtn">${k === 'abandon' ? 'Complete your purchase' : k[0] === 's' || k === 'neworder' || k === 'lowstock' ? 'Open admin' : 'View your order'}</span></div></div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Close</button></div>`);
}
Object.assign(ACT, {
  chplan: () => { ui.pcyc = S.cfg.cycle; planModal(); },
  pcyc: k => { ui.pcyc = k; planModal(); },
  pickplan: id => { S.cfg.plan = id; S.cfg.cycle = ui.pcyc; if (S.staff.length > planOf()[4]) toast(`Your plan allows ${planOf()[4]} staff accounts. Remove some staff to stay within it.`); else toast(`Switched to the ${planOf()[1]} plan`); save(); closeOv(); render(); },
  setcycle: k => { S.cfg.cycle = k; save(); render(); toast(k === 'year' ? 'Billing set to yearly' : 'Billing set to monthly'); },
  staffform: () => { ui.staffForm = !ui.staffForm; render(); if (ui.staffForm) $('#sfn')?.focus(); },
  rmstaff: id => confirmBox('Remove this staff account?', 'They will lose access to your admin straight away.', 'Delete account', () => { S.staff = S.staff.filter(u => u.id !== id); save(); render(); toast('Staff account removed'); }),
  locform: () => { ui.locForm = !ui.locForm; render(); if (ui.locForm) $('#ln')?.focus(); },
  defloc: id => { S.locs.forEach(l => l.def = l.id === id); save(); render(); toast('Default location changed'); },
  rmloc: id => confirmBox('Remove this location?', 'Its stock is not tracked separately in this demo, so nothing else changes.', 'Delete location', () => { S.locs = S.locs.filter(l => l.id !== id); save(); render(); }),
  ntoggle: k => { const o = S.cfg.notifOff, i = o.indexOf(k); i < 0 ? o.push(k) : o.splice(i, 1); save(); render(); toast(`${NOTIFS.find(n => n[1] === k)[2]} turned ${i < 0 ? 'off' : 'on'}`); },
  npreview: k => notifPreview(k),
  poltpl: k => { const t = $('#pol-' + k); if (t.value.trim() && !confirm('Replace what you have written with the template?')) return; t.value = polTemplate(k); showSave(); t.focus(); }
});
function planModal() {
  const cyc = ui.pcyc;
  modal(`<h2>Choose a plan</h2><div class="billtog" role="group" aria-label="Billing cycle">${[['month', 'Monthly'], ['year', 'Yearly · save 25%']].map(([k, l]) => `<button class="${cyc === k ? 'on' : ''}" data-act="pcyc" data-id="${k}" aria-pressed="${cyc === k}">${l}</button>`).join('')}</div>
  <div class="pmgrid">${PLAN_LIST.map(p => { const cur = p[0] === S.cfg.plan && cyc === S.cfg.cycle; return `<div class="pmc ${p[0] === S.cfg.plan ? 'on' : ''}"><b>${p[1]}</b><div><span style="font-size:22px;font-weight:650">${money(planPrice(p, cyc))}</span><span class="sm mute">/month</span></div><ul>${p[3].map(f => `<li>${f}</li>`).join('')}</ul><button class="btn ${cur ? '' : 'dk'}" data-act="pickplan" data-id="${p[0]}" ${cur ? 'disabled' : ''}>${cur ? 'Current plan' : 'Choose ' + p[1]}</button></div>`; }).join('')}</div>`, 'wide');
}
const xsave = msg => { save(); render(); toast(msg || 'Settings saved'); };
Object.assign(SUB, {
  xgeneral: fd => { const e = String(fd.get('email')).trim(); if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { toast('Enter a valid email'); $('#s2').focus(); return; } S.store.name = String(fd.get('name')).trim() || S.store.name; S.settings.email = e; S.settings.cur = fd.get('cur'); xsave(); },
  xpay: fd => { const st = S.settings; st.payments = !!fd.get('payments'); st.cod = !!fd.get('cod'); if (st.payments || st.cod) S.flags.payments = true; xsave(); },
  xco: fd => { Object.assign(S.cfg, { contact: fd.get('contact'), accounts: fd.get('accounts'), tipping: !!fd.get('tipping'), notes: !!fd.get('notes'), optin: !!fd.get('optin') }); xsave(); },
  xship: fd => { const st = S.settings, n = k => Math.max(0, +fd.get(k) || 0); [st.shipping, st.express, st.freeOver] = [n('shipping'), n('express'), n('freeOver')]; S.flags.shipping = true; xsave(); },
  xtax: fd => { const g = String(fd.get('gstin')).trim().toUpperCase(); if (g && !/^[0-9]{2}[A-Z0-9]{13}$/.test(g)) { toast('A GSTIN is 15 characters, starting with two digits'); $('#s9').focus(); return; } S.settings.tax = Math.min(40, Math.max(0, +fd.get('tax') || 0)); S.cfg.gstin = g; S.cfg.taxIncl = !!fd.get('taxIncl'); xsave(); },
  xdom: fd => { const dom = String(fd.get('domain')).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''); if (dom && !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(dom)) { toast('That domain does not look right'); $('#s8').focus(); return; } S.settings.domain = dom; if (dom) S.flags.domain = true; xsave(dom ? 'Domain connected' : 'Settings saved'); },
  xpol: fd => { Object.keys(POLICY).forEach(k => S.cfg.policies[k] = String(fd.get(k)).trim()); xsave('Policies saved'); },
  staff: (fd, f) => { const name = String(fd.get('name')).trim(), email = String(fd.get('email')).trim(), err = m => { $('#sferr').textContent = m; };
    if (!name) return err('Enter a name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err('Enter a valid email'); if (S.staff.some(u => u.email.toLowerCase() === email.toLowerCase())) return err('That person already has an account');
    if (S.staff.length >= planOf()[4]) return err('Your plan has no staff accounts left');
    S.staff.push({ id: 'u' + Date.now().toString(36), name, email, perms: fd.getAll('perm'), status: 'invited', added: Date.now() }); ui.staffForm = false; xsave(`Invite sent to ${email}`); },
  loc: fd => { const g = k => String(fd.get(k) || '').trim(); if (!g('name') || !g('address') || !g('city')) { toast('Fill in the name, address and city'); return; } if (g('pin') && !/^\d{6}$/.test(g('pin'))) { toast('A PIN code is 6 digits'); $('#lp').focus(); return; }
    S.locs.push({ id: 'l' + Date.now().toString(36), name: g('name'), address: g('address'), city: g('city'), pin: g('pin'), def: !S.locs.length }); ui.locForm = false; xsave('Location added'); }
});

/* ---------- index tables: filters, sort, pages ---------- */
Object.assign(I, { fwd: 'M5 12h14M13 6l6 6-6 6', sort: 'M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4', filter: 'M3 5h18M6 12h12M10 19h4' });
const PER = 20, uniq = a => [...new Set(a.filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y)));
const IX = { ord: { f: {}, s: 'date', d: 'desc', page: 0 }, prod: { f: {}, s: 'title', d: 'asc', page: 0 }, cust: { f: {}, s: 'spent', d: 'desc', page: 0 } };
const IDXF = {
  ord: { pay: ['Payment status', () => [['paid', 'Paid'], ['pending', 'Payment pending'], ['refunded', 'Refunded']], o => o.payment],
    ful: ['Fulfillment status', () => [['unfulfilled', 'Unfulfilled'], ['fulfilled', 'Fulfilled']], o => o.fulfill],
    ch: ['Sales channel', () => uniq(S.orders.map(o => o.channel)).map(x => [x, x]), o => o.channel],
    tag: ['Tagged with', () => uniq(S.orders.flatMap(o => o.tags || [])).map(x => [x, x]), o => o.tags || []] },
  prod: { cat: ['Category', () => uniq(S.products.map(p => p.type)).map(x => [x, x]), p => p.type],
    ven: ['Vendor', () => uniq(S.products.map(p => p.vendor)).map(x => [x, x]), p => p.vendor],
    tag: ['Tagged with', () => uniq(S.products.flatMap(p => p.tags || [])).map(x => [x, x]), p => p.tags || []] },
  cust: { city: ['Location', () => uniq(S.customers.map(c => c.city)).map(x => [x, x]), r => r.c.city],
    sub: ['Email subscription', () => [['yes', 'Subscribed'], ['no', 'Not subscribed']], r => r.c.unsub ? 'no' : 'yes'],
    tag: ['Tagged with', () => uniq(S.customers.flatMap(c => c.tags || [])).map(x => [x, x]), r => r.c.tags || []] }
};
const IDXS = {
  ord: { date: ['Date', o => o.date], no: ['Order number', o => o.no], cust: ['Customer name', o => (cust(o.cid)?.name || '').toLowerCase()], total: ['Total', o => o.total] },
  prod: { title: ['Product title', p => p.title.toLowerCase()], created: ['Created', p => p.created || 0], inv: ['Inventory', p => stockOf(p)], cat: ['Category', p => (p.type || '').toLowerCase()], ven: ['Vendor', p => (p.vendor || '').toLowerCase()] },
  cust: { name: ['Name', r => r.c.name.toLowerCase()], spent: ['Amount spent', r => r.spent], n: ['Number of orders', r => r.n], created: ['Customer since', r => r.c.created] }
};
const IXBOX = { ord: '#otbl', prod: '#ptbl', cust: '#ctbl' };
function idxApply(k, rows) {
  const st = IX[k], F = IDXF[k], [, key] = IDXS[k][st.s] || Object.values(IDXS[k])[0], dir = st.d === 'asc' ? 1 : -1;
  return rows.filter(r => Object.entries(st.f).every(([fk, sel]) => { if (!sel.length || !F[fk]) return true; const v = F[fk][2](r); return Array.isArray(v) ? v.some(x => sel.includes(x)) : sel.includes(v); }))
    .sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * dir; });
}
function idxRows(k, rows) {
  const all = idxApply(k, rows), st = IX[k], pages = Math.max(1, Math.ceil(all.length / PER));
  st.page = Math.min(st.page, pages - 1);
  const a = st.page * PER, page = all.slice(a, a + PER);
  const pager = all.length > 0 ? `<div class="pager"><button class="btn sm" data-act="pg" data-id="${k}|-1" ${st.page === 0 ? 'disabled' : ''} aria-label="Previous page">${ic('back', 16)}</button><button class="btn sm" data-act="pg" data-id="${k}|1" ${st.page >= pages - 1 ? 'disabled' : ''} aria-label="Next page">${ic('fwd', 16)}</button><span class="sm mute">${a + 1}–${a + page.length} of ${all.length}</span></div>` : '';
  return { all, page, pager };
}
function idxBar(k) {
  const st = IX[k], any = Object.values(st.f).some(v => v.length);
  const flt = Object.entries(IDXF[k]).map(([fk, [label, opts]]) => {
    const o = opts(), sel = st.f[fk] || []; if (!o.length) return '';
    const names = sel.map(v => (o.find(x => x[0] === v) || [v, v])[1]);
    return `<div class="popw"><button class="fpill ${sel.length ? 'on' : ''}" data-act="pop" aria-haspopup="true">${label}${sel.length ? ': ' + esc(names.join(', ')) : ''}${ic('down', 12)}</button><div class="pop" data-k="${k}|${fk}" hidden>${o.map(([v, l]) => `<label class="tg"><input type="checkbox" data-fchk="${k}|${fk}|${esc(v)}" ${sel.includes(v) ? 'checked' : ''}>${esc(l)}</label>`).join('')}${sel.length ? `<button data-act="fclr" data-id="${k}|${fk}">Clear</button>` : ''}</div></div>`;
  }).join('');
  const S2 = IDXS[k];
  return `<div class="ftbar">${ic('filter', 16)}${flt}${any ? `<button class="btn sm ghost" data-act="fclr" data-id="${k}">Clear all</button>` : ''}<div class="sp"></div>
  <div class="popw"><button class="btn sm" data-act="pop" aria-haspopup="true" aria-label="Sort by ${S2[st.s][0]}">${ic('sort', 16)}${S2[st.s][0]}</button><div class="pop right" data-k="${k}|sort" hidden><div class="sm mute" style="padding:4px 8px">Sort by</div>
  ${Object.entries(S2).map(([sk, [l]]) => `<label class="tg"><input type="radio" name="srt-${k}" data-srt="${k}|${sk}" ${sk === st.s ? 'checked' : ''}>${l}</label>`).join('')}<hr>
  ${[['asc', 'Ascending'], ['desc', 'Descending']].map(([d, l]) => `<label class="tg"><input type="radio" name="sdir-${k}" data-sdir="${k}|${d}" ${d === st.d ? 'checked' : ''}>${l}</label>`).join('')}</div></div></div>`;
}
function idxRefresh(k, reopen) {
  const box = $(IXBOX[k]); if (!box) return;
  box.innerHTML = k === 'ord' ? ordTable() : k === 'prod' ? prodTable() : custTable();
  if (reopen) { const p = $(`.pop[data-k="${reopen}"]`); if (p) p.hidden = false; }
}
Object.assign(ACT, {
  invpg: v => { ui.invPage += +v; $('#itbl').innerHTML = invTable(); $('#itbl').closest('.card')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  pg: v => { const [k, d] = v.split('|'); IX[k].page = Math.max(0, IX[k].page + +d); ui.sel.clear(); idxRefresh(k); $(IXBOX[k])?.closest('.card')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  fclr: v => { const [k, fk] = v.split('|'); if (fk) IX[k].f[fk] = []; else IX[k].f = {}; IX[k].page = 0; ui.sel.clear(); idxRefresh(k); }
});
function idxChange(t) {
  if (t.dataset.fchk) { const [k, fk, ...rest] = t.dataset.fchk.split('|'), v = rest.join('|'), a = IX[k].f[fk] = IX[k].f[fk] || []; t.checked ? a.includes(v) || a.push(v) : a.splice(a.indexOf(v), 1); IX[k].page = 0; ui.sel.clear(); idxRefresh(k, k + '|' + fk); return true; }
  if (t.dataset.srt) { const [k, s] = t.dataset.srt.split('|'); IX[k].s = s; IX[k].page = 0; idxRefresh(k, k + '|sort'); return true; }
  if (t.dataset.sdir) { const [k, d] = t.dataset.sdir.split('|'); IX[k].d = d; IX[k].page = 0; idxRefresh(k, k + '|sort'); return true; }
  return false;
}

/* ---------- point of sale ---------- */
Object.assign(I, { pos: 'M4 4h16v10H4zM8 20h8M12 14v6M7 8h4', minus: 'M5 12h14', cash: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 12h.01M18 12h.01', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2', card: 'M3 6h18v12H3zM3 10h18M7 15h3' });
const POSCH = ['admin-pos', 'pos', 'Point of Sale'];
const POSM = { cash: 'Cash', upi: 'UPI', card: 'Card' };
const posNew = () => ({ items: [], cid: '', code: '', cat: 'all', q: '', step: 'cart', method: 'cash', tendered: '', last: null });
const posO = () => ui.pos || (ui.pos = posNew());
const posLoc = () => (S.locs?.find(l => l.def) || S.locs?.[0] || { name: 'Store' }).name;
const posOrders = () => S.orders.filter(o => o.channel === 'Point of Sale').sort((a, b) => b.date - a.date);
function vPosAdmin() {
  const os = posOrders(), t0 = sod(Date.now()), today = os.filter(o => o.date >= t0 && o.payment !== 'refunded'), m30 = os.filter(o => o.date >= Date.now() - 30 * DAY && o.payment !== 'refunded');
  const K = [['In-person sales today', money(sumOf(today, o => o.total))], ['Orders today', today.length], ['Average sale', money(today.length ? sumOf(today, o => o.total) / today.length : 0)], ['Last 30 days', money(sumOf(m30, o => o.total))]];
  return [shell('admin-pos', subHead('pos', 'Point of Sale', '<a class="btn acc" href="#pos">Open register</a>') + `<div class="card np"><div class="kpis">${K.map(([l, v]) => `<div class="kpi" style="cursor:default"><span class="l">${l}</span><span class="v">${v}</span></div>`).join('')}</div></div>
  <div class="two"><div><div class="card np"><h2 style="padding:16px 16px 4px">Recent in-person orders</h2><div class="scroll"><table><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Paid by</th><th class="num">Total</th></tr></thead><tbody>${os.slice(0, 10).map(o => `<tr class="lk" data-act="go" data-id="order-${o.no}"><td><b>#${o.no}</b></td><td style="white-space:nowrap">${fdate(o.date)}</td><td>${esc(cust(o.cid)?.name || 'Walk-in customer')}</td><td>${POSM[o.pos?.method] || '—'}</td><td class="num">${money(o.total)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">No in-person sales yet. <a href="#pos">Open the register</a> to ring up your first sale.</div></td></tr>'}</tbody></table></div></div></div>
  <div><div class="card"><h2>Location</h2><p style="margin:0"><b>${esc(posLoc())}</b></p><p class="sm mute" style="margin:4px 0 0">Register 1 · stock is taken from your store inventory. <a class="lnk" href="#settings-locations">Manage locations</a></p></div>
  <div class="card"><h2>Staff with register access</h2><div class="sumrow"><span>Store owner</span><span class="pill info">Owner</span></div>${(S.staff || []).map(u => `<div class="sumrow"><span>${esc(u.name)}</span><span class="sm mute">${u.perms.includes('Orders') ? 'Can sell' : 'No access'}</span></div>`).join('')}</div>
  <div class="card"><h2>Payment methods</h2><p class="sm mute" style="margin:0">Cash, UPI and card. Card and UPI are simulated in this demo.</p></div></div></div>`)];
}
function posGrid() {
  const P = posO(), q = P.q.trim().toLowerCase();
  const ps = S.products.filter(p => p.status === 'active' && (P.cat === 'all' || p.type === P.cat) && (!q || (p.title + ' ' + p.sku + ' ' + p.type).toLowerCase().includes(q)));
  return ps.map(p => { const st = stockOf(p); return `<button class="pos-tile" data-act="posadd" data-id="${p.id}" ${st ? '' : 'disabled'}>${art(p, 'pt')}<b>${esc(p.title)}</b><span class="sm"><span>${money(p.price)}</span><span class="mute">${st ? st + ' in stock' : 'Sold out'}</span></span></button>`; }).join('') || '<p class="mute" style="grid-column:1/-1;text-align:center;padding:32px">No products match.</p>';
}
function posTotals() { const P = posO(); return totals(P.items, P.code, 'free'); }
function posCart() {
  const P = posO(), T = posTotals(), n = P.items.reduce((a, i) => a + i.qty, 0);
  if (P.step === 'done' && P.last) { const o = S.orders.find(x => x.no === P.last); return `<div class="pos-done"><div class="tyic">${ic('check', 28)}</div><h2>Payment complete</h2><p class="mute" style="margin:0">Order #${o.no} · ${POSM[o.pos.method]}</p>
    <div class="pos-rc">${o.items.map(i => `<div class="sumrow"><span>${esc(i.title)}${i.variant ? ' · ' + esc(i.variant) : ''} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}<div class="sumrow t"><span>Total</span><b>${money(o.total)}</b></div>${o.pos.method === 'cash' ? `<div class="sumrow"><span>Cash received</span><span>${money(o.pos.tendered)}</span></div><div class="sumrow"><span>Change</span><b>${money(o.pos.change)}</b></div>` : ''}</div>
    <div class="row" style="justify-content:center"><button class="btn" data-act="slip" data-id="${o.no}">Print receipt</button><a class="btn" href="#order-${o.no}">View order</a></div><button class="btn dk pos-big" data-act="posnew">New sale</button></div>`; }
  if (P.step === 'pay') {
    const due = T.total, ten = +P.tendered || 0, chg = Math.max(0, ten - due), quick = [...new Set([due, Math.ceil(due / 100) * 100, Math.ceil(due / 500) * 500, Math.ceil(due / 2000) * 2000])];
    const body = P.method === 'cash' ? `<div class="pos-quick">${quick.map(v => `<button class="btn" data-act="postender" data-id="${v}">${v === due ? 'Exact' : money(v)}</button>`).join('')}</div><label for="posten">Cash received</label><input id="posten" data-posten type="number" min="0" step="1" inputmode="decimal" value="${esc(P.tendered)}"><div class="sumrow t"><span>Change due</span><b id="poschg">${money(chg)}</b></div>`
      : P.method === 'upi' ? `<div class="pos-qr" aria-label="Sample UPI code">${posQR(P.items.length + Math.round(due))}</div><p class="sm mute" style="text-align:center;margin:0">Ask the customer to scan with any UPI app. This code is a sample.</p>`
      : `<div class="pos-card">${ic('card', 40)}<p style="margin:8px 0 0">Tap, insert or swipe a card on the reader</p><p class="sm mute" style="margin:4px 0 0">Card reader is simulated in this demo.</p></div>`;
    const ok = P.method !== 'cash' || ten >= due;
    return `<div class="pos-pay"><button class="btn sm ghost" data-act="posback">${ic('back', 14)}Back to cart</button><div class="pos-due"><span class="sm mute">Amount due</span><b>${money(due)}</b></div>
    <div class="pos-meth" role="tablist">${Object.entries(POSM).map(([k, l]) => `<button role="tab" aria-selected="${P.method === k}" class="${P.method === k ? 'on' : ''}" data-act="posmeth" data-id="${k}">${ic(k === 'cash' ? 'cash' : k === 'upi' ? 'qr' : 'card', 18)}${l}</button>`).join('')}</div>
    <div class="pos-pbody">${body}</div><button class="btn dk pos-big" data-act="poscomplete" ${ok ? '' : 'disabled'} id="posdone">${P.method === 'cash' ? 'Complete sale' : P.method === 'upi' ? 'Payment received' : 'Card approved'}</button></div>`;
  }
  return `${P.items.length ? `<button class="pos-mbar" data-act="posview">${ic('cart', 18)}View cart · ${n} item${n === 1 ? '' : 's'}<span>${money(T.total)}</span></button>` : ''}<div class="pos-cust"><select data-poscust aria-label="Customer"><option value="">Walk-in customer</option>${S.customers.map(c => `<option value="${c.id}" ${c.id === P.cid ? 'selected' : ''}>${esc(c.name)} · ${esc(c.phone)}</option>`).join('')}</select></div>
  <div class="pos-lines">${P.items.map((i, k) => `<div class="pos-line">${art(i, 'th')}<div style="flex:1;min-width:0"><b>${esc(i.title)}</b>${i.variant ? `<div class="sm mute">${esc(i.variant)}</div>` : ''}<div class="sm mute">${money(i.price)}</div></div><div class="pos-qty"><button data-act="posqty" data-id="${k}|-1" aria-label="Decrease ${esc(i.title)}">${ic('minus', 14)}</button><span>${i.qty}</span><button data-act="posqty" data-id="${k}|1" aria-label="Increase ${esc(i.title)}">${ic('plus', 14)}</button></div><b class="pos-lt">${money(i.price * i.qty)}</b><button class="pos-x" data-act="posrm" data-id="${k}" aria-label="Remove ${esc(i.title)}">${ic('x', 14)}</button></div>`).join('') || `<div class="pos-empty">${ic('cart', 28)}<p>Tap products to add them to the cart.</p></div>`}</div>
  <div class="pos-tot"><div class="row" style="flex-wrap:nowrap"><input id="poscode" placeholder="Discount code" value="${esc(P.code)}" aria-label="Discount code" style="text-transform:uppercase"><button class="btn" data-act="posdisc">${P.code ? 'Remove' : 'Apply'}</button></div>
  <div class="sumrow"><span>Subtotal · ${n} item${n === 1 ? '' : 's'}</span><span>${money(T.sub)}</span></div>${T.disc ? `<div class="sumrow"><span>Discount · ${esc(T.code)}</span><span>−${money(T.disc)}</span></div>` : ''}<div class="sumrow"><span>GST ${S.settings.tax}%</span><span>${money(T.tax)}</span></div><div class="sumrow t"><span>Total</span><b>${money(T.total)}</b></div>
  <button class="btn dk pos-big" data-act="poscharge" ${P.items.length ? '' : 'disabled'}>Charge ${money(T.total)}</button>${P.items.length ? '<button class="btn ghost sm" data-act="posclear" style="justify-self:center">Clear cart</button>' : ''}</div>`;
}
function posQR(seed) { let h = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); const on = f ? ((x % 20 === 0 || x % 20 === 6 || x === 14 || y === 0 || y === 6 || y === 14 || y === 20) || ((x % 14 >= 2 && x % 14 <= 4) && (y % 14 >= 2 && y % 14 <= 4))) : hashN(seed * 997 + x * 31 + y * 7) > .52; if (on) h += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } return `<svg viewBox="-1 -1 23 23" width="180" height="180" shape-rendering="crispEdges">${h}</svg>`; }
function vPos() {
  const P = posO(), cats = uniq(S.products.filter(p => p.status === 'active').map(p => p.type));
  return [`<div class="pos"><header class="pos-tb"><h1 class="sro">Point of Sale</h1><a class="btn sm" href="#admin-pos">${ic('back', 14)}Exit</a><b>${esc(S.store.name)}</b><span class="sm" style="opacity:.7">${esc(posLoc())} · Register 1</span><div class="sp"></div><span class="sm" style="opacity:.7">${new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span></header>
  <div class="pos-body" role="main"><section class="pos-l"><label class="q pos-search">${ic('search', 16)}<input data-posq value="${esc(P.q)}" placeholder="Search products or SKU" aria-label="Search products"></label>
  <div class="pos-chips">${[['all', 'All products'], ...cats.map(c => [c, c])].map(([k, l]) => `<button class="${P.cat === k ? 'on' : ''}" data-act="poscat" data-id="${esc(k)}">${esc(l)}</button>`).join('')}</div>
  <div class="pos-grid" id="posgrid">${posGrid()}</div></section><aside class="pos-r" id="poscart" aria-label="Cart">${posCart()}</aside></div></div>`];
}
const posPaint = () => { const c = $('#poscart'); if (c) c.innerHTML = posCart(); else render(); };
function posAdd(p, v) {
  const P = posO(), st = v ? +v.stock : stockOf(p), name = v ? v.name : '', line = P.items.find(i => i.pid === p.id && i.variant === name), have = line ? line.qty : 0;
  if (have + 1 > st) { toast(`Only ${st} in stock`); return; }
  if (line) line.qty++; else P.items.push({ pid: p.id, title: p.title, kind: p.kind, color: p.color, img: p.img || '', variant: name, price: +(v && v.price) || p.price, qty: 1 });
  P.step = 'cart'; posPaint();
}
Object.assign(ACT, {
  poscat: k => { posO().cat = k; $('#posgrid').innerHTML = posGrid(); $$('.pos-chips button').forEach(b => b.classList.toggle('on', b.dataset.id === k)); },
  posadd: id => { const p = prod(id); if (!p) return; if (p.variants.length) modal(`<h2>${esc(p.title)}</h2><p class="mute sm" style="margin:0">Choose ${esc((p.option || 'option').toLowerCase())}</p><div class="pos-vars">${p.variants.map(v => `<button class="btn" data-act="posvar" data-id="${p.id}|${esc(v.name)}" ${+v.stock ? '' : 'disabled'}><b>${esc(v.name)}</b><span class="sm mute">${+v.stock ? v.stock + ' left' : 'Sold out'}</span></button>`).join('')}</div>`); else posAdd(p); },
  posvar: k => { const [id, n] = k.split('|'), p = prod(id); closeOv(); posAdd(p, p.variants.find(v => v.name === n)); },
  posqty: k => { const [i, d] = k.split('|').map(Number), P = posO(), l = P.items[i]; if (!l) return; const p = prod(l.pid), v = p?.variants.find(x => x.name === l.variant), st = v ? +v.stock : stockOf(p);
    if (d > 0 && l.qty + 1 > st) return toast(`Only ${st} in stock`); l.qty += d; if (l.qty < 1) P.items.splice(i, 1); posPaint(); },
  posrm: i => { posO().items.splice(+i, 1); posPaint(); },
  posclear: () => { const P = posO(); P.items = []; P.code = ''; posPaint(); },
  posdisc: () => { const P = posO(); if (P.code) { P.code = ''; return posPaint(); } const c = ($('#poscode').value || '').trim().toUpperCase(); if (!c) return; const T = totals(P.items, c, 'free', P.cid); if (!T.code) { const w = discWhy(c, P.items, P.cid); toast(w && w !== 'There is no discount with that code' ? w : 'That code isn’t valid for this cart'); return; } P.code = T.code; posPaint(); toast(`${T.code} applied`); },
  poscharge: () => { const P = posO(); if (!P.items.length) return; P.step = 'pay'; P.tendered = ''; posPaint(); },
  posback: () => { posO().step = 'cart'; posPaint(); },
  posmeth: k => { posO().method = k; posPaint(); },
  postender: v => { posO().tendered = String(v); posPaint(); },
  poscomplete: () => {
    const P = posO(), T = posTotals(), ten = P.method === 'cash' ? (+P.tendered || 0) : T.total; if (ten < T.total) return toast('Cash received is less than the total');
    const no = nextNo(), now = Date.now(), items = P.items.map(i => ({ ...i }));
    takeStock(items);
    S.orders.push({ date: now, cid: P.cid, items, ...T, channel: 'Point of Sale', no, payment: 'paid', fulfill: 'fulfilled', ship: 'pickup', tracking: '', note: '', tags: [],
      events: [{ t: now, m: `Order placed on Point of Sale at ${posLoc()}` }, { t: now + 1, m: `Payment of ${money(T.total)} received by ${POSM[P.method]}${P.method === 'cash' ? ` (change ${money(ten - T.total)})` : ''}` }],
      pos: { method: P.method, tendered: ten, change: Math.round((ten - T.total) * 100) / 100 } });
    save(); Object.assign(P, { items: [], code: '', cid: '', step: 'done', last: no, tendered: '' }); posPaint(); $('#posgrid').innerHTML = posGrid(); toast(`Sale #${no} complete`);
  },
  posview: () => $('#poscart')?.scrollIntoView({ behavior: 'smooth' }),
  posnew: () => { const P = posO(); Object.assign(P, { step: 'cart', last: null, method: 'cash' }); posPaint(); }
});
function posInput(t) {
  if ('posq' in t.dataset) { posO().q = t.value; $('#posgrid').innerHTML = posGrid(); return true; }
  if ('posten' in t.dataset) { const P = posO(), due = posTotals().total; P.tendered = t.value; $('#poschg').textContent = money(Math.max(0, (+t.value || 0) - due)); $('#posdone').disabled = (+t.value || 0) < due; return true; }
  return false;
}

/* ---------- events ---------- */
if (!window.HAAT_DATA_ONLY) {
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
  if (t.dataset.inv) { const [pid, vn] = t.dataset.inv.split('|'), p = prod(pid); if (!p) return; const n = Math.max(0, Math.floor(+t.value || 0)); t.value = n; const v = vn ? p.variants.find(x => x.name === vn) : null; if (v) { v.stock = n; p.stock = stockOf(p); } else p.stock = n; save(); t.closest('tr').lastElementChild.textContent = n + (+t.dataset.cm || 0); toast('Inventory updated'); return; }
  if (t.dataset.csub) { const c = cust(t.dataset.csub); c.unsub = !t.checked; save(); toast(t.checked ? 'Subscribed to email' : 'Unsubscribed from email'); return; }
  if ('ddq' in t.dataset) { const it = ui.dd && ui.dd.items[+t.dataset.ddq]; if (it) it.qty = Math.max(1, Math.floor(+t.value || 1)); render(); return; }
  if ('ddship' in t.dataset) { ui.dd.ship = t.value; render(); return; }
  if ('dddue' in t.dataset) { ui.dd.due = t.checked; render(); return; }
  if ('poscust' in t.dataset) { posO().cid = t.value; return; }
  if ('ddcust' in t.dataset) { ui.dd.cid = t.value; render(); return; }
  if (t.dataset.ch === 'tepage') { ui.tePage = t.value; ui.teSel = ''; render(); return; }
  if ((t.name === 'email' || t.name === 'name') && t.closest('[data-form=checkout]')) trackCheckout();
  if (idxChange(t)) return;
  if (t.dataset.chk) {
    const isP = !!$('#ptbl'), rows = isP ? idxRows('prod', prodFiltered()).page.map(p => p.id) : idxRows('ord', ordFiltered()).page.map(o => o.no);
    if (t.dataset.chk === 'all') { t.checked ? rows.forEach(r => ui.sel.add(r)) : ui.sel.clear(); }
    else { const k = isP ? t.dataset.chk : +t.dataset.chk; t.checked ? ui.sel.add(k) : ui.sel.delete(k); }
    if (isP) $('#ptbl').innerHTML = prodTable(); else $('#otbl').innerHTML = ordTable();
    return;
  }
  if (t.dataset.ch === 'range') { ui.range = +t.value; render(); return; }
  if (t.dataset.ch === 'sort') { ui.sort = t.value; ui.catN = 24; render(); return; }
  if (t.id === 'bkfile' && t.files[0]) {
    const fl = t.files[0]; t.value = ''; if (fl.size > 40 * 1024 * 1024) return toast('That file is too big to be a Haat backup', true);
    fl.text().then(txt => { const r = readBackup(txt); if (r.err) return toast(r.err, true);
      confirmBox('Restore this backup?', `Everything in this store is replaced with the backup${r.saved ? ' from ' + fdate(r.saved) : ''}: ${r.counts[0]} products, ${r.counts[1]} orders and ${r.counts[2]} customers. Save a backup of what you have now first if you might want it back.`, 'Restore', () => {
        const before = backupText(), err = restoreData(r.data); if (err) return toast(err, true);
        try { render(); toast('Backup restored'); } catch (e) { restoreData(readBackup(before).data); render(); toast('That backup could not be opened, so nothing changed', true); }
      }); }, () => toast('Could not read that file', true)); return;
  }
  if (t.id === 'pimg' && t.files[0]) {
    shrinkImage(t.files[0]).then(d => { ui.pimg = d; pformLive(); showSave(); }, e => { toast(e.message, true); t.value = ''; }); return;
  }
  if (t.name === 'ship' && t.closest('[data-form=checkout]')) { ui.ship = t.value; $('#csum').innerHTML = sumHTML(t.value); return; }
  if (t.name === 'pay' && t.closest('[data-form=checkout]')) { if ($('#cardf')) $('#cardf').hidden = t.value !== 'card'; const b = $('.cko .pay'); if (b) b.textContent = t.value === 'card' ? 'Pay now' : 'Complete order'; return; }
  if (t.dataset.tf) { const k = t.dataset.tf; ui.draft[k] = k === 'featCount' ? +t.value : t.value; ui.tdirty = true; teRefresh(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if ('ddnote' in t.dataset) { if (ui.dd) ui.dd.note = t.value; return; }
  if (t.dataset.q === 'ord') { ui.ordQ = t.value; IX.ord.page = 0; ui.sel.clear(); $('#otbl').innerHTML = ordTable(); return; }
  if (t.dataset.q === 'prod') { ui.prodQ = t.value; IX.prod.page = 0; ui.sel.clear(); $('#ptbl').innerHTML = prodTable(); return; }
  if (posInput(t)) return;
  if (t.dataset.q === 'inv') { ui.invQ = t.value; ui.invPage = 0; $('#itbl').innerHTML = invTable(); return; }
  if (t.dataset.q === 'cust') { ui.custQ = t.value; IX.cust.page = 0; $('#ctbl').innerHTML = custTable(); return; }
  if (t.closest('#mform')) { campLive(); return; }
  if (t.closest('#kform')) { mkLive(); return; }
  if (t.id === 'sq') { const r = $('#segres'); if (r) r.innerHTML = segResult(t.value); return; }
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
  if (t.closest('#sform,#cform,#ctform')) showSave();
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPal(); return; }
  if (e.key === 'Escape' && !ov.hidden) { closeOv(); return; }
  if (e.key === 'Tab' && !ov.hidden) { trapTab(e, ov.querySelector('.mdl')); return; }
  if (e.key === 'Escape' && $('.adm2.open')) { $('.adm2').classList.remove('open'); return; }
  if ($('#palq') && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
    const its = palItems($('#palq').value);
    if (e.key === 'Enter') { e.preventDefault(); const x = its[ui.palI]; if (x) { closeOv(); go(x.h); } return; }
    e.preventDefault(); ui.palI = (ui.palI + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % Math.max(1, its.length); palList();
  }
});
window.addEventListener('hashchange', () => { if (!ov.hidden) closeOv(); render(); });

}

S = load();
/* the phone app (app.html) loads this file in data-only mode and shares the same store */
if (window.HAAT_DATA_ONLY) window.HAAT = { get S() { return S; }, reset() { S = fill(seed()); save(); }, reload() { S = load(); }, save, totals, money, freshen, nameDialog, trapTab, focusIn, focusBack, storeUse, storeMeter, FULL_MSG, shrinkImage, slipHtml, orderText, printPage, backupText, backupName, readBackup, restoreData, lastBackup, markBackup, GUIDE, guideDone, downloadText, waLink, orderMsg, custCheck, fdate, sdate, tm, sod, DAY, stats, custStats, cust, prod, stockOf, takeStock, restock, nextNo, art, esc, ic, I, initials, itemsCount, alertsList, KEY, csv, fmtd, discState, discRules, discWhy, discUses, DSTATE, seoOf, handleOf, storeHost, prodLink, receiptText, parseSeg, segMatch, ghost: hGhost, ghostPlay: hGhostPlay, hold: hHold, spin: hSpin };
else render();
}
