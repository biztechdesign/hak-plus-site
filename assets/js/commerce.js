(function () {
  'use strict';
  if (!window.HK) return;
  const C = window.HK_CATALOGUE || { products: [] };
  const raw = {
    get: (k, d = '') => { try { const v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {  } },
  };
  const json = { get: (k, d) => { try { return JSON.parse(raw.get(k, '')) || d; } catch (e) { return d; } }, set: (k, v) => raw.set(k, JSON.stringify(v)) };
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));

  const ACCOUNTS = {
    guest: { key: 'guest', type: 'guest', label: 'Guest', signedIn: false, priceList: 'public', credit: false },
    expired: { key: 'expired', type: 'guest', label: 'Signed out (session expired)', signedIn: false, priceList: 'public', credit: false },
    unapproved: { key: 'unapproved', type: 'personal', label: 'Personal customer', signedIn: true, priceList: 'public', credit: false,
      contact: { name: 'Demo Customer', email: 'customer@example.com', phone: '+971 50 111 1111', company: '' } },
    b2b: { key: 'b2b', type: 'corporate', label: 'Corporate customer', signedIn: true, priceList: 'corporate', credit: false,
      contact: { name: 'Demo Buyer', email: 'buyer@example.com', phone: '+971 50 000 0000', company: 'Example Trading LLC' } },
    reseller: { key: 'reseller', type: 'reseller', label: 'Reseller', signedIn: true, priceList: 'reseller', credit: true, creditTerms: { limit: 50000, used: 12500, overdue: 0 }, 
      contact: { name: 'Demo Reseller', email: 'orders@example-resellers.com', phone: '+971 55 000 0000', company: 'Example Resellers FZE' } },
    pending: { key: 'pending', type: 'corporate', label: 'Business account, approval pending', signedIn: true, priceList: 'public', credit: false, pendingApproval: true,
      contact: { name: 'Demo Buyer', email: 'buyer@example.com', phone: '+971 50 000 0000', company: 'Example Trading LLC' } },
  };
  const ADDRESSES = {
    business: [
      { id: 'a1', label: 'Head office', text: 'Office 12, Al Noor Building, Al Qusais Industrial Area 2', city: 'Dubai', phone: '+971 50 000 0000', invoice: true, ship: false },
      { id: 'a2', label: 'Warehouse', text: 'Warehouse 4, Street 9, Al Qusais Industrial Area 2', city: 'Dubai', phone: '+971 50 000 0001', invoice: false, ship: true },
    ],
    personal: [{ id: 'p1', label: 'Home', text: 'Apartment 304, Example Residence, Al Nahda 2', city: 'Dubai', phone: '+971 50 111 1111', invoice: true, ship: true }],
  };
  const SAMPLE_LOGOS = [['Al Noor Trading', 'SVG', 'assets/images/account/sample-logo.svg', true], ['Al Noor Trading, one colour', 'SVG', 'assets/images/account/sample-logo-mono.svg', false]];
  const logos = () => { const v = json.get(pagesKey(), {}).logos; return (Array.isArray(v) ? v : ['corporate', 'reseller'].includes(account().type) ? SAMPLE_LOGOS : []).map(([name, type, src, main]) => ({ name, type, src: src || '', main: !!main })); };
  const pagesKey = () => (account().type === 'personal' ? 'hk-account-pages-personal-v1' : 'hk-account-pages-v1');
  const addresses = () => { const d = json.get(pagesKey(), {}); return Array.isArray(d.addresses) ? d.addresses : JSON.parse(JSON.stringify(ADDRESSES[account().type === 'personal' ? 'personal' : 'business'])); };
  const addAddress = (a) => json.set(pagesKey(), { ...json.get(pagesKey(), {}), addresses: [...addresses(), { id: `a${Date.now()}`, ...a }] });
  const PRICE_LISTS = { public: 'List price', corporate: 'Corporate price list', reseller: 'Reseller price list' };
  const account = () => ACCOUNTS[raw.get('hk-proto-account', 'guest')] || ACCOUNTS.guest;

  const record = (sku) => {
    const base = C.products.find((p) => p.sku === sku) || {};
    const det = (window.HK_PRODUCTS && window.HK_PRODUCTS.details && window.HK_PRODUCTS.details[sku]) || {};
    return { ...base, ...det };
  };

  const VAT_RATE = 0.05;
  const vatIncl = () => !['corporate', 'reseller'].includes(account().type);
  const r2 = (v) => Math.round(v * 100) / 100;
  const r4 = (v) => Math.round(v * 1e6) / 1e6;
  const net = (v) => (v == null ? v : vatIncl() ? v : r4(v / (1 + VAT_RATE)));
  const inBasis = (v, savedIncl) => (v == null ? v : (savedIncl !== false) === vatIncl() ? v : vatIncl() ? r2(v * (1 + VAT_RATE)) : r4(v / (1 + VAT_RATE)));
  const vatOf = (v) => (vatIncl() ? { incl: true, amount: r2(v - v / (1 + VAT_RATE)), total: v } : { incl: false, amount: r2(v * VAT_RATE), total: r2(v * (1 + VAT_RATE)) });
  const vatText = () => (vatIncl() ? '5% VAT included' : 'Excluding 5% VAT');
  function priceFor(m) {
    const acc = account();
    const own = m.prices && m.prices[acc.priceList] != null;
    const value = own ? m.prices[acc.priceList] : (m.prices && m.prices.public != null ? m.prices.public : (m.price == null ? null : m.price));
    const list = own ? acc.priceList : 'public';
    return { value: net(value), list, label: PRICE_LISTS[list] };
  }

  function lineOf(m) {
    if (!m) return 'ready';
    if (m.ptype) return m.ptype;
    const cat = window.HK_CATALOGUE && m.sku && (HK_CATALOGUE.products || []).find((p) => p.sku === m.sku);
    if (cat && cat.ptype) return cat.ptype;
    return m.kind === 'giftset' ? 'set' : m.kind === 'configurable' ? 'made' : m.stock === 'quote' ? 'sourced' : 'ready';
  }
  function permissions(m) {
    const p = productPermissions(m);
    const quote = S.canQuote ? S.canQuote(lineOf(m), { stockKnown: !!(m && m.supplierStockKnown) }) : S.can('quote');
    return { ...p, quote: p.quote && quote };
  }
  function productPermissions(m) {
    const base = { cart: true, quote: true, ...(m.allow || {}) };
    if (HK.pricesHidden && HK.pricesHidden(m)) return { cart: false, quote: base.quote }; 
    const o = raw.get('hk-proto-actions', '');
    if (o === 'both') return { cart: true, quote: true, override: o };
    if (o === 'cart') return { cart: true, quote: false, override: o };
    if (o === 'quote') return { cart: false, quote: true, override: o };
    if (o === 'none') return { cart: false, quote: false, override: o };
    return base;
  }

  function stock(m, colour, size) {
    let v = m.variantStock && colour ? m.variantStock[colour] : null;
    if (v && v.available == null && v.status == null) {
      if (size && v[size]) v = v[size];
      else { 
        const cells = Object.values(v).filter((x) => x && x.available != null);
        v = cells.length ? { available: cells.reduce((s, x) => s + x.available, 0), reserved: cells.reduce((s, x) => s + (x.reserved || 0), 0) } : null;
      }
    }
    if (v && v.available != null) return { status: v.available > 0 ? 'in' : 'out', available: v.available, reserved: v.reserved != null ? v.reserved : null, src: v.src || 'proto' };
    return v ? { ...v } : { status: m.stock || 'in' };
  }

  const figParam = new URLSearchParams(location.search).get('figures');
  if (figParam) raw.set('hk-proto-figures', figParam === 'example' ? 'example' : null);
  const examplesOn = () => raw.get('hk-proto-figures', '') === 'example';
  const EXAMPLES = {
    minOrder: 10000,
    HK91: {
      sampleCharge: 150, pack: { size: 6 }, moqByType: { guest: 25, personal: 25, corporate: 50, reseller: 100 },
      stages: { black: { transit: 300, production: 200 }, red: { transit: 500, production: 0 } },
    },
    HK0107: { pack: { size: 10 }, carton: { pcs: 40, l: 45, w: 35, h: 25, gross: 14 } },
    HK317: { carton: { pcs: 100, l: 60, w: 40, h: 40, gross: 11 } },
    rates: { label: { A6: 0.5, A5: 0.8, A4: 1.2 }, repack: { unit: 8, ratio: 2 }, courier: { Dubai: 20, Sharjah: 20, Ajman: 20, default: 30 }, dhl: 150, card: 3, packaging: { 'gift-wrap': 4, special: 9, 'mug-box': 3 } },
  };
  const example = (m) => (examplesOn() && m && EXAMPLES[m.sku]) || {};
  EXAMPLES.production = { method: { laser: 3, pad: 4, screen: 5, uv: 3, uv360: 4, embroidery: 7, heat: 3, dtf: 3, digital: 3, screentransfer: 5, reflective: 4, deboss: 5, sublimation: 4, patchprint: 4 }, proof: { mockup: 0, photo: 1, sample: 5, match: 0 }, addOnPrint: 1 };
  const production = () => (examplesOn() ? EXAMPLES.production : null);
  const prodDays = ({ methods = [], proof = 'mockup', addPrint = false } = {}) => {
    const P = production(); if (!P || !methods.length) return null;
    const d = methods.map((id) => P.method[id]).filter((x) => x != null); if (d.length !== methods.length) return null;
    return Math.max(...d) + (P.proof[proof] || 0) + (addPrint ? P.addOnPrint : 0);
  };
  const tiers = (m) => { const t = m.priceTiers || example(m).priceTiers; return !(HK.pricesHidden && HK.pricesHidden(m)) && Array.isArray(t) && t.length && priceFor(m).value != null ? t.map((x) => ({ ...x, unit: net(x.unit) })) : null; };
  const tierAt = (m, n) => { const t = tiers(m); return t ? t.filter((x) => n >= x.min).pop() || null : null; };
  const unitAt = (m, n) => { const t = tierAt(m, n); return t ? t.unit : priceFor(m).value; };
  const bandText = (m, t) => {
    const l = tiers(m) || []; const nx = l[l.findIndex((x) => x.min === t.min) + 1]; const f = (v) => v.toLocaleString('en-US');
    return nx ? `${f(t.min)}–${f(nx.min - 1)}` : `${f(t.min)}+`;
  };
  const pack = (m) => { const p = m.pack || example(m).pack; return p && p.size > 1 ? { size: p.size } : null; };
  const packMsg = (size) => `Available in packs of ${size.toLocaleString('en-US')} – please choose ${[size, size * 2, size * 3].map((v) => v.toLocaleString('en-US')).join(', ')} …`;
  const minQty = (m) => {
    if (!m || !m.moq || typeof m.moq !== 'object') return 1;
    const by = m.moq.byType || example(m).moqByType; const t = account().type;
    return (by && by[t]) || m.moq.unbranded || 1;
  };
  const minMsg = (n, together) => `Minimum ${n.toLocaleString('en-US')} pcs${together ? ' (all colours together)' : ''}`;
  const printTiers = (m) => { const t = m.printTiers || example(m).printTiers; return tiers(m) && Array.isArray(t) && t.length ? t.map((x) => ({ ...x, unit: net(x.unit) })) : null; };
  const lowest = (m) => { const t = tiers(m); return t ? Math.min(...t.map((x) => x.unit)) : null; };
  const seesQty = () => account().signedIn;
  const stages = (m, colour) => {
    const v = (m.variantStock && m.variantStock[colour]) || {}; const e = (example(m).stages || {})[colour] || {};
    const transit = v.transit != null ? v.transit : e.transit; const production = v.production != null ? v.production : e.production;
    return transit || production ? { transit: transit || 0, production: production || 0 } : null;
  };
  const cartonOf = (m) => (m && (m.carton || (EXAMPLES[m.sku] || {}).carton)) || null; 
  const cartons = (m, n) => {
    const k = cartonOf(m); if (!k || !n) return null;
    const c = Math.ceil(n / k.pcs); const vol = k.l * k.w * k.h;
    return { cartons: c, cbm: +(c * vol / 1e6).toFixed(2), weight: +(c * Math.max(k.gross, vol / 5000)).toFixed(1) };
  };
  const print = (() => {
    const has = (list, id) => (list || []).includes(id); const r2p = (v) => Math.round(v * 100) / 100; const r4p = (v) => Math.round(v * 1e6) / 1e6; 
    const rules = () => ((window.HK_PRODUCTS || {}).rules || {}).printing || {};
    const book = (m) => { const b = { ...rules(), ...((m && m.printPricing) || {}) }; const n = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, net(v)])); return { ...b, perPiece: n(b.perPiece), setup: n(b.setup) }; };
    const maxOf = (a) => (a && a.max) || rules().max || [100, 100];
    const factor = (b, w, h) => { const cm = (w * h) / 100; const z = cm ? (b.sizes || []).find((x) => !x.upTo || cm <= x.upTo) : null; return z ? z.x : 1; };
    const cols = (x) => Math.max(1, Number((x.opt || {}).colours) || 1);
    const rate = (b, x) => (b.perPiece[x.method] == null ? null : r4p(b.perPiece[x.method] * factor(b, x.w, x.h) * (has(b.perColour, x.method) ? cols(x) : 1)));
    const setup = (b, x) => (b.setup[x.method] || 0) * (has(b.setupPerColour, x.method) ? cols(x) : 1) * (has(b.setupPerArtwork, x.method) ? Math.max(1, x.arts || 1) : 1);
    const setupText = (b, list) => list.filter((x) => setup(b, x)).map((x) => `${x.label}: ${[has(b.setupPerArtwork, x.method) && x.arts > 1 ? `${x.arts} artworks` : '', has(b.setupPerColour, x.method) && cols(x) > 1 ? `${cols(x)} colours` : '', HK.aed(b.setup[x.method])].filter(Boolean).join(' × ')}`).join(' · ');
    const calc = (b, list, q) => { if (!list.length || list.some((x) => rate(b, x) == null)) return null; const lines = list.map((a) => ({ a, rate: r4p(rate(b, a) * (a.per || 1)), setup: setup(b, a) })); const perPiece = r4p(lines.reduce((t, l) => t + l.rate, 0)); return { lines, perPiece, print: r2p(perPiece * q), setup: lines.reduce((t, l) => t + l.setup, 0) }; };
    const size = (x) => (x && x.w && x.h ? `${x.w}\u00a0×\u00a0${x.h}\u00a0mm` : '');
    const arts = (ws, colours, total) => { const p = (ws && ws.pers) || {}; return p.mode === 'multiple' ? Math.max(2, (p.sets || []).length) : p.mode === 'colour' ? Math.max(1, colours) : p.mode === 'piece' ? Math.max(1, total) : 1; };
    const split = (total, n) => Array.from({ length: n }, (_, i) => ({ qty: Math.floor(total / n) + (i < total % n ? 1 : 0) }));
    const withArts = (ws, n, colours, total) => { if (ws.pers && arts(ws, colours, total) === n) return ws.pers; return n > 1 ? { mode: 'multiple', sets: split(total, n), auto: true } : { mode: 'same', sets: [] }; };
    return { book, maxOf, rate, setup, setupText, calc, size, arts, split, withArts, perArtwork: (b, id) => has(b.setupPerArtwork, id) };
  })();
  const rates = () => {
    const ex = examplesOn() ? EXAMPLES.rates : { courier: EXAMPLES.rates.courier, dhl: EXAMPLES.rates.dhl };
    const r = { ...ex, ...(((window.HK_PRODUCTS || {}).rules || {}).rates || {}) };
    if (!r || (HK.pricesHidden && HK.pricesHidden(r))) return null;
    const all = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, net(v)]));
    return { label: all(r.label), repack: r.repack ? { ...r.repack, unit: net(r.repack.unit) } : null, courier: all(r.courier), dhl: r.dhl != null ? net(r.dhl) : null, card: r.card != null ? net(r.card) : null, packaging: all(r.packaging) };
  };
  const minOrder = () => {
    const r = window.HK_PRODUCTS && window.HK_PRODUCTS.rules && window.HK_PRODUCTS.rules.minOrder; const v = r ? r[account().type] : null;
    if (HK.pricesHidden && HK.pricesHidden()) return null; return v != null ? v : examplesOn() ? EXAMPLES.minOrder : null;
  };

  const PROOF = {
    mockup: { label: 'Proceed as per the mockup', text: 'You approve the mockup, then production starts.' },
    photo: { label: 'Photo or video of the first piece', text: 'We share the first printed piece before the full run.' },
    sample: { label: 'Physical sample', text: 'We make one printed sample for you to approve first. Our team confirms the time and any charge.' },
    match: { label: 'Match a previous order', text: 'We print it the same way as an earlier order.' },
  };
  const sizeText = (z) => String(z).replace(/^W-/, 'Ladies '); 
  const splitText = (cfg) => {
    const by = {}; Object.entries((cfg && cfg.split) || {}).forEach(([k, n]) => { const [c, z] = k.split('|'); if (z && Number(n) > 0) (by[c] = by[c] || []).push(`${sizeText(z)} ${Number(n).toLocaleString('en-US')}`); });
    const all = Object.entries(by); const name = (c) => { const x = HK.colourOf && HK.colourOf(c); return x ? x.label : c; };
    return all.length === 1 ? all[0][1].join(', ') : all.map(([c, z]) => `${name(c)}: ${z.join(', ')}`).join('; ');
  };
  const proofText = (p) => (p && PROOF[p.type] ? `${PROOF[p.type].label}${p.type === 'match' && p.ref ? ` (${p.ref})` : ''}` : '');
  const proofTypes = (methods) => {
    const by = (window.HK_PRODUCTS && window.HK_PRODUCTS.rules && window.HK_PRODUCTS.rules.proofByMethod) || {};
    return Object.keys(PROOF).filter((k) => k === 'mockup' || (methods || []).every((id) => !by[id] || by[id].includes(k)));
  };
  const sampleChargeText = (m) => { const v = (m && m.sampleCharge) || example(m || {}).sampleCharge; return v != null && !(HK.pricesHidden && HK.pricesHidden(m)) ? `Sample charge: AED ${net(v).toFixed(2)}, not in this total` : 'Sample charge: confirmed by our team'; };

  const TYPE_KNOWN = (t) => window.HK_SETTINGS.TYPES.includes(t);
  const S = window.HK_SETTINGS;
  const whiteLabelFor = (type) => TYPE_KNOWN(type) && S.can('whiteLabel', type);
  const mayQuote = (m) => S.can('quote') && permissions(m).quote;

  const PACKAGING = { standard: 'Standard packaging', 'gift-wrap': 'Gift wrap', special: 'Special packaging', 'mug-box': 'Mug box' };

  const ART = {
    upload: { label: 'Upload artwork', icon: 'upload_file' },
    design: { label: 'Design it', icon: 'draw' },
    designer: { label: 'Hire a designer', icon: 'design_services' },
    skip: { label: 'Skip for now', icon: 'schedule' },
  };
  const artStatus = (a) => {
    if (!a || !a.route) return { text: 'Not chosen', pending: true };
    if (a.route === 'upload') return a.file ? { text: `Uploaded, not reviewed yet: ${a.file}`, pending: false } : { text: 'Upload missing', pending: true };
    if (a.route === 'design') return { text: a.started ? 'Design started online, not saved yet' : 'To design online', pending: true };
    if (a.route === 'designer') return { text: 'Designer requested, fee confirmed by our team', pending: true };
    return { text: 'Artwork pending', pending: true };
  };

  const KEY = 'hk-cart-v1';
  const store = () => {
    const c = json.get(KEY, null);
    return c && Array.isArray(c.lines) ? { lines: c.lines, quotes: c.quotes || [], saved: c.saved || [] } : { lines: [], quotes: [], saved: [] };
  };
  const nextId = (p) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}`;
  const tell = (line, list, updated = false) => setTimeout(() => document.dispatchEvent(new CustomEvent('hk:added', { detail: { line, list, updated } })), 0);
  const cart = {
    tell,
    load: store,
    save: (c) => json.set(KEY, c),
    find: (id) => store().lines.find((l) => l.id === id) || null,
    add(line) { const c = store(); const l = { vatIncl: vatIncl(), ...line, id: nextId('l') }; c.lines.push(l); json.set(KEY, c); tell(l, 'lines'); return l; },
    update(id, line) { const c = store(); const i = c.lines.findIndex((l) => l.id === id); if (i < 0) return cart.add(line); c.lines[i] = { vatIncl: vatIncl(), ...line, id }; json.set(KEY, c); tell(c.lines[i], 'lines', true); return c.lines[i]; },
    addQuote(line) { const c = store(); const l = { vatIncl: vatIncl(), ...line, id: nextId('q') }; c.quotes.push(l); json.set(KEY, c); tell(l, 'quotes'); return l; },
    count: () => store().lines.length,
  };

  function outcome({ kind, pendingCharges, payment }) {
    if (kind === 'quote') return 'quote';
    if (pendingCharges) return 'request';
    if (payment === 'card') { const r = raw.get('hk-proto-pay', 'success'); return r === 'failed' ? 'failed' : r === 'pending' ? 'pending' : 'confirmed'; }
    if (['link', 'bank', 'cheque'].includes(payment)) return 'pending';
    return 'confirmed';
  }
  function submit(tx) {
    const state = outcome(tx);
    const n = String(10000 + Math.floor(Math.random() * 89999));
    const rec = { ...tx, state, ref: tx.kind === 'quote' ? `QR-${n}` : `WEB-${n}`, account: account().key, accountType: account().type, at: new Date().toISOString(), simulated: true };
    json.set('hk-sim-last-tx', rec);
    if (tx.kind === 'order' && state !== 'failed' && account().signedIn) json.set('hk-sim-orders', [rec, ...json.get('hk-sim-orders', [])].slice(0, 10));
    const c = store();
    if (tx.kind === 'quote') { c.quotes = []; json.set(KEY, c); } else if (state !== 'failed') { c.lines = []; json.set(KEY, c); }
    return rec;
  }
  const lastTx = () => json.get('hk-sim-last-tx', null);
  const sentOrders = () => json.get('hk-sim-orders', []);

  const PANEL = ['quote', 'meeting', 'draft', 'sampleOrder', 'matchOrder', 'craftPrice', 'whiteLabel', 'cartonLabels', 'repacking', 'api', 'loyalty', 'pay-card', 'pay-link', 'pay-bank', 'pay-cheque', 'pay-no-cheque', 'pay-cod', 'pay-no-cash', 'pay-on-collection', 'pay-credit'];
  function settingsHTML() {
    const t = S.type(); const name = { guest: 'guests', personal: 'personal customers', corporate: 'corporate customers', reseller: 'resellers' }[t];
    const box = (key, label, on, off) => `<label class="hk-check"><input type="checkbox" name="hkc-setting" value="${key}"${on ? ' checked' : ''}${off ? ' disabled' : ''}><span>${esc(label)}${off ? ' (not built yet)' : ''}</span></label>`;
    return `<fieldset class="hk-proto__group"><legend>Allowed for ${name}</legend>${PANEL.map((k) => box(`${k}.${t}`, S.CUSTOMER[k].label, S.can(k), false)).join('')}</fieldset>
        <fieldset class="hk-proto__group"><legend>Request a quote per product type</legend>${Object.keys(S.QUOTE_LINES).map((k) => box(`quoteLine.${k}`, S.LINES[k] || k, S.lineQuotes ? S.lineQuotes(k) : S.QUOTE_LINES[k], false)).join('')}</fieldset>
        <fieldset class="hk-proto__group"><legend>Website features</legend>${Object.keys(S.SITE).map((k) => box(k, S.SITE[k].label, S.on(k), !S.SITE[k].live)).join('')}</fieldset>${S.VALUES ? `
        <fieldset class="hk-proto__group"><legend>Values</legend>${Object.keys(S.VALUES).map((k) => { const v = S.VALUES[k]; return `<label class="hk-field" style="display:grid;gap:4px"><span>${esc(v.label)}</span><input class="hk-input" type="number" name="hkc-value" data-key="${k}" min="${v.min}" max="${v.max}" value="${S.value(k)}" style="max-inline-size:6rem"></label>`; }).join('')}</fieldset>` : ''}`; 
  }

  function protoPanel(opts = {}) {
    if (document.querySelector('[data-hk-proto-commerce]')) return;
    const acc = account().key; const act = raw.get('hk-proto-actions', ''); const pay = raw.get('hk-proto-pay', 'success'); const sim = raw.get('hk-proto-cart-sim', '');
    const radio = (name, value, label, on) => `<label class="hk-check"><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}><span>${esc(label)}</span></label>`;
    const el = document.createElement('details');
    el.className = 'hk-proto'; el.setAttribute('data-hk-proto-commerce', '');
    el.innerHTML = `<summary class="hk-proto__toggle"><span class="material-symbols-rounded" aria-hidden="true">science</span>Prototype controls</summary>
      <div class="hk-proto__body">
        <p class="hk-proto__note">Prototype only, not part of the website. Data and transactions are simulated.</p>
        <fieldset class="hk-proto__group"><legend>Account</legend>
          ${radio('hkc-account', 'guest', 'Guest (signed out)', acc === 'guest' || acc === 'expired')}
          ${radio('hkc-account', 'unapproved', 'Personal customer', acc === 'unapproved')}
          ${radio('hkc-account', 'b2b', 'Corporate customer', acc === 'b2b')}
          ${radio('hkc-account', 'reseller', 'Reseller (credit terms approved)', acc === 'reseller')}
          ${radio('hkc-account', 'pending', 'Business account, approval pending', acc === 'pending')}
        </fieldset>
        ${settingsHTML()}
        <fieldset class="hk-proto__group"><legend>Figures HAK has not supplied</legend>
          ${radio('hkc-figures', '', 'Hidden', !examplesOn())}
          ${radio('hkc-figures', 'example', 'Example figures (quantity prices, packs, incoming stock, cartons, delivery and add-on charges, minimum order value)', examplesOn())}
        </fieldset>
        ${opts.actions ? `<fieldset class="hk-proto__group"><legend>Product actions</legend>
          ${radio('hkc-actions', '', 'As set on the product', !act)}
          ${radio('hkc-actions', 'both', 'Add to cart and Request a quote', act === 'both')}
          ${radio('hkc-actions', 'cart', 'Add to cart only', act === 'cart')}
          ${radio('hkc-actions', 'quote', 'Request a quote only', act === 'quote')}
          ${radio('hkc-actions', 'none', 'Neither', act === 'none')}
        </fieldset>` : ''}
        <fieldset class="hk-proto__group"><legend>Prices for guests</legend>
          ${radio('hkc-prices', '', 'Shown', raw.get('hk-proto-prices', '') !== 'login')}
          ${radio('hkc-prices', 'login', 'Log in for price', raw.get('hk-proto-prices', '') === 'login')}
        </fieldset>
        ${document.querySelector('[data-plp-grid]') ? `<fieldset class="hk-proto__group"><legend>Listing cards (option for review)</legend>
          ${radio('hkc-cards', '', '4 per row (current)', raw.get('hk-proto-cards', '') !== '3')}
          ${radio('hkc-cards', '3', '3 per row, larger photos', raw.get('hk-proto-cards', '') === '3')}
        </fieldset>` : ''}
        ${opts.cartSim ? `<fieldset class="hk-proto__group"><legend>Simulate in the cart</legend>
          ${radio('hkc-sim', '', 'Nothing', !sim)}
          ${radio('hkc-sim', 'stock', 'Stock changed (first ready-stock item)', sim === 'stock')}
          ${radio('hkc-sim', 'price', 'Price changed (first ready-stock item)', sim === 'price')}
          ${radio('hkc-sim', 'loading', 'Slow loading', sim === 'loading')}
          ${radio('hkc-sim', 'error', 'Load error', sim === 'error')}
        </fieldset>` : ''}
        ${opts.payment ? `<fieldset class="hk-proto__group"><legend>Card payment result</legend>
          ${radio('hkc-pay', 'success', 'Paid', pay === 'success')}
          ${radio('hkc-pay', 'pending', 'Pending confirmation', pay === 'pending')}
          ${radio('hkc-pay', 'failed', 'Failed', pay === 'failed')}
        </fieldset>` : ''}
      </div>`;
    document.body.appendChild(el);
    el.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'hkc-setting') { S.set(t.value, t.checked); location.reload(); }
      if (t.name === 'hkc-value') { const v = S.VALUES[t.dataset.key]; const n = Math.min(v.max, Math.max(v.min, Math.round(Number(t.value) || v.value))); S.set(t.dataset.key, n); location.reload(); } 
      if (t.name === 'hkc-account') { raw.set('hk-proto-account', t.value); if (t.value === 'b2b' || t.value === 'reseller') raw.set('hk-proto-signin-as', t.value); location.reload(); }
      if (t.name === 'hkc-figures') {
        raw.set('hk-proto-figures', t.value || null);
        const u = new URL(location.href); u.searchParams.delete('figures');
        if (u.href === location.href) location.reload(); else location.replace(u.href);
      }
      if (t.name === 'hkc-actions') { raw.set('hk-proto-actions', t.value || null); location.reload(); }
      if (t.name === 'hkc-pay') raw.set('hk-proto-pay', t.value);
      if (t.name === 'hkc-prices') { raw.set('hk-proto-prices', t.value || null); location.reload(); }
      if (t.name === 'hkc-sim') { raw.set('hk-proto-cart-sim', t.value || null); location.reload(); }
      if (t.name === 'hkc-cards') { raw.set('hk-proto-cards', t.value || null); { const u = new URL(location.href); if (u.searchParams.has('cards')) { u.searchParams.delete('cards'); history.replaceState(history.state, '', u.href); } } const g = document.querySelector('[data-plp-grid]'); if (g) g.classList.toggle('hk-plp-grid--3', t.value === '3'); }
    });
  }

  function syncBadge() {
    const c = json.get(KEY, null); if (!c) return;
    const n = (c.lines || []).length; 
    if (HK.syncCounts) HK.syncCounts();
    document.querySelectorAll('[data-hk-cart-link], .hk-tool[data-route="cart"]').forEach((a) => {
      a.dataset.count = n; a.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = a.querySelector('.hk-tool__badge'); if (b) b.textContent = n;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncBadge); else syncBadge();

  const TSHIRT = { unit: null, config: { v: 2, moq: 10, rows: [['Colours', 'Navy'], ['Sizes', 'L'], ['Print area: Front', 'Screen printing'], ['Artwork', 'Single common file']], printQuoted: true, price: null, quoted: ['Print area: Front', 'Screen setup'], sizes: ['L'], colours: ['navy'], split: { 'navy|l': 150 }, areas: [{ id: 'front', label: 'Front', method: 'Screen printing' }], artwork: { file: 'your-logo.pdf', help: false }, notes: '' } };
  const ORDERS_SAMPLE = [
    ['55000031', '2026-12-10', 'Omar Khalid', 'online', 'PO-7731', 'approval', [['HK91', 'navy', 300], ['HK0459', 'black', 300]]],
    ['55000030', '2026-12-09', 'Lina Haddad', 'online', '', 'approval', [['HK0426', 'black', 40]]],
    ['55000029', '2026-12-06', 'Sara Ahmed', 'quote', 'PO-7702', 'confirmed', [['HK474', 'cork', 100, { printing: ['Laser engraving', 'Notebook front cover'], proof: { type: 'mockup' }, extra: { gsAgain: { notebook: { front: 'laser' } } } }], ['HK0107', 'cork', 100]]],
    ['55000024', '2026-12-03', 'Sara Ahmed', 'online', 'PO-7688', 'production', [['HK91', 'black', 250], ['HK0107', 'cork', 200, { packaging: 'Gift wrap', card: 'Thank you for your trust this year.' }], ['HK317', 'navy', 300, { printing: ['Embroidery', 'Front panel'], proof: { type: 'photo' } }]]],
    ['55000023', '2026-11-27', 'Omar Khalid', 'online', '', 'shipped', [['HAK-TS001', 'navy', 150, { printing: ['Screen printing', 'Front'], extra: TSHIRT }]]],
    ['55000022', '2026-11-14', 'Sara Ahmed', 'quote', 'PO-7620', 'delivered', [['HK317', 'white', 1000, { printing: ['Embroidery', 'Front panel'], proof: { type: 'photo' } }], ['HAK-TS001', 'navy', 150, { printing: ['Screen printing', 'Front'], unit: 8.5, extra: TSHIRT }]]],
    ['55000021', '2026-11-06', 'Omar Khalid', 'sample', '', 'delivered', [['HK91', 'black', 1], ['HK0449', 'black', 1], ['HK0107', 'cork', 1]]],
    ['55000020', '2026-10-28', 'Sara Ahmed', 'online', 'PO-7544', 'delivered', [['HK296', 'black', 200]]],
    ['55000019', '2026-10-19', 'Lina Haddad', 'online', '', 'delivered', [['HK0052', 'natural', 500]]],
    ['55000018', '2026-10-09', 'Sara Ahmed', 'quote', 'PO-7490', 'delivered', [['HK533', 'black', 25, { extra: { gsAgain: {} } }]]],
    ['55000017', '2026-09-30', 'Omar Khalid', 'online', '', 'delivered', [['HK540', 'black', 60], ['HK538', 'black', 60]]],
    ['55000016', '2026-09-18', 'Lina Haddad', 'online', '', 'declined', [['HK182', 'navy', 1000]]],
    ['55000015', '2026-09-05', 'Sara Ahmed', 'online', 'PO-7391', 'delivered', [['HK0459', 'black', 2000]]],
    ['55000014', '2026-08-24', 'Lina Haddad', 'quote', '', 'delivered', [['HK530', 'black', 80]]],
    ['55000013', '2026-08-11', 'Sara Ahmed', 'online', 'PO-7302', 'delivered', [['HAK-TS002', 'white', 300]]],
    ['55000012', '2026-07-29', 'Omar Khalid', 'online', '', 'delivered', [['HK539', 'black', 120]]],
    ['55000011', '2026-07-15', 'Sara Ahmed', 'online', 'PO-7215', 'delivered', [['HK0047', 'natural', 400]]],
  ].map(([no, date, by, type, po, status, lines]) => ({ no, date, by, type, po, status, lines: lines.map(([sku, colour, qty, add]) => ({ sku, colour, qty, ...add })) })); 
  const ORDERS_PERSONAL = [
    ['55000034', '2026-12-12', '', 'online', '', 'production', [['HK91', 'black', 25, { printing: ['Laser engraving', 'Front, 1 position'] }]]],
    ['55000027', '2026-12-01', '', 'online', '', 'shipped', [['HK0107', 'cork', 30, { packaging: 'Gift wrap', card: 'Happy holidays from our family.' }]]],
    ['55000025', '2026-11-20', '', 'sample', '', 'delivered', [['HK91', 'black', 1], ['HK0107', 'cork', 1], ['HK0459', 'black', 1]]],
    ['55000019', '2026-10-15', '', 'online', '', 'delivered', [['HK0459', 'black', 50]]],
    ['55000016', '2026-09-02', '', 'online', '', 'delivered', [['HK296', 'black', 12]]],
  ].map(([no, date, by, type, po, status, lines]) => ({ no, date, by, type, po, status, lines: lines.map(([sku, colour, qty, add]) => ({ sku, colour, qty, ...add })) }));
  const personalOrders = () => account().type === 'personal';
  const ordersSample = () => (personalOrders() ? ORDERS_PERSONAL : ORDERS_SAMPLE);
  const ordersKey = () => (personalOrders() ? 'hk-orders-personal-v1' : 'hk-orders-v1'); 
  const matchMonths = () => Number((window.HK_SETTINGS && HK_SETTINGS.value && HK_SETTINGS.value('matchOrderMonths')) || 12);
  const previousOrders = () => {
    if (!account().signedIn) return [];
    const from = new Date(); from.setMonth(from.getMonth() - matchMonths()); const list = json.get(ordersKey(), ordersSample()).slice();
    sentOrders().forEach((t) => { if (t.account === account().key && !list.some((o) => o.no === t.ref)) list.push({ no: t.ref, date: t.at.slice(0, 10), type: t.sample ? 'sample' : 'online', status: 'received', lines: t.lines.map((l) => ({ sku: l.sku, qty: Number(l.qty), printing: l.branding ? [l.branding.method, l.branding.position] : null })) }); });
    return list.filter((o) => o.type !== 'sample' && !['approval', 'declined'].includes(o.status) && new Date(o.date) >= from).sort((x, y) => (x.date < y.date ? 1 : -1))
      .map((o) => ({ ...o, invoice: ['shipped', 'delivered'].includes(o.status) ? `INV-${o.no}` : '' }));
  };

  HK.commerce = { ORDERS_SAMPLE, ordersSample, ordersKey, previousOrders, matchMonths, ACCOUNTS, PRICE_LISTS, PACKAGING, ART, account, record, priceFor, permissions, stock, artStatus, cart, outcome, submit, lastTx, sentOrders, protoPanel, syncBadge,
    examplesOn, production, prodDays, tiers, tierAt, unitAt, bandText, pack, vatIncl, net, inBasis, vatOf, vatText, VAT_RATE, whiteLabelFor, mayQuote, packMsg, minQty, minMsg, printTiers, lowest, seesQty, stages, cartonOf, cartons, print, rates, addresses, addAddress, logos, pagesKey, minOrder, PROOF, proofText, splitText, sizeText, proofTypes, sampleChargeText };
})();
