(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  if (!C) return;
  const raw = {
    get: (k, d = '') => { try { const v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {  } },
  };
  const json = { get: (k, d) => { try { return JSON.parse(raw.get(k, '')) || d; } catch (e) { return d; } }, set: (k, v) => raw.set(k, JSON.stringify(v)) };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);

  const RULES = {
    maxScope: raw.get('hk-proto-sk-scope', 'product') === 'variant' ? 'variant' : 'product',
    payment: raw.get('hk-proto-sk-pay') === 'on',
    kitMax: raw.get('hk-proto-sk-kitmax') === 'off' ? null : 5,
    mixedCart: raw.get('hk-proto-sk-mixed') === 'on',
  };
  const PRICING = { currency: 'AED', taxIncluded: true, taxLabel: '5% VAT', delivery: null };

  const CONTACTS = {
    personal: { name: 'Demo Customer', email: 'customer@example.com', phone: '+971 50 111 1111', company: '' },
    b2b: { name: 'Demo Buyer', email: 'buyer@example.com', phone: '+971 50 000 0000', company: 'Example Trading LLC' },
    reseller: { name: 'Demo Reseller', email: 'orders@example-resellers.com', phone: '+971 55 000 0000', company: 'Example Resellers FZE' },
  };
  const ACCOUNTS = {
    guest: window.HK_SETTINGS && window.HK_SETTINGS.can('sampleOrder', 'guest') ? { state: 'ok', type: 'guest', customerId: 'guest', contact: {} } : { state: 'signedout' },
    expired: { state: 'expired' },
    unapproved: { state: 'ok', type: 'personal', customerId: 'PROTO-C-0003', contact: CONTACTS.personal },
    b2b: { state: 'ok', type: 'corporate', customerId: 'PROTO-C-1001', companyId: 'PROTO-CO-0200', contact: CONTACTS.b2b },
    reseller: { state: 'ok', type: 'reseller', customerId: 'PROTO-C-2001', companyId: 'PROTO-CO-0300', contact: CONTACTS.reseller },
    pending: { state: 'ok', type: 'corporate', customerId: 'PROTO-C-1004', contact: CONTACTS.b2b },
    'pending-reseller': { state: 'ok', type: 'reseller', customerId: 'PROTO-C-2004', contact: CONTACTS.reseller },
  };
  const accountKey = () => (ACCOUNTS[raw.get('hk-proto-account', 'guest')] ? raw.get('hk-proto-account', 'guest') : 'guest');
  const account = () => ({ key: accountKey(), ...ACCOUNTS[accountKey()] });
  async function checkAccess() {
    await wait(250);
    if (raw.get('hk-proto-sk-verify') === 'fail') throw new Error('Eligibility check failed');
    return account();
  }

  const ELIGIBLE = {
    HK91: { max: 5, unavailable: ['red'] }, HK296: { max: 3 }, HK0449: { max: 2 }, HK538: { max: 5 }, HK540: { max: 4 },
    HK542: { max: 3 }, HK0107: { max: 5 }, HK0459: { max: 10 }, HK0356: { max: 10 }, HK466: { max: 5 }, HK0052: { max: 5 },
    HK0049: { max: 6 }, HK0426: { max: 1 }, HK530: { max: 2 }, HK317: { max: 6 }, HK536: { max: 3 },
    'HAK-TS002': { max: 4, variantMax: 2, unavailable: ['grey/3xl'] }, 'HAK-TS003': { max: 3, unavailable: ['natural'] },
  };
  const PACKS = [
    { id: 'drinkware', name: 'Drinkware sample kit', items: [['HK91', 'black'], ['HK296', 'black']] },
    { id: 'desk', name: 'Desk sample kit', items: [['HK0107', 'cork'], ['HK0459', 'black'], ['HK466', 'black']] },
    { id: 'tech', name: 'Tech sample kit', items: [['HK538', 'black'], ['HK540', 'black'], ['HK0449', 'black']] },
  ];
  const DISCOUNTS = { HK0107: 0.1, 'HAK-TS002': 0.1 };

  const productOf = (sku) => C.products.find((p) => p.sku === sku);
  const priceOf = (p) => {
    if (window.HK && HK.commerce && HK.commerce.priceFor) { const r = HK.commerce.priceFor(HK.commerce.record(p.sku)); if (r && r.value != null) return Number(r.value); }
    return p.price == null ? null : Number(p.price);
  };
  const round2 = (v) => Math.round(v * 100) / 100;

  function build(sku, cfg) {
    const p = productOf(sku); if (!p) return null;
    const price = priceOf(p); if (price == null) return null;
    const colours = arr(p.colours); const sizes = arr(p.sizes);
    const off = cfg.unavailable || [];
    const variants = [];
    (colours.length ? colours : [null]).forEach((c) => {
      (sizes.length ? sizes : [null]).forEach((s) => {
        const id = [c, s].filter(Boolean).join('/');
        variants.push({ id, colour: c, size: s, sku: [sku, c, s].filter(Boolean).join('-').toUpperCase(), available: p.stock !== 'out' && !off.includes(id) && !off.includes(c) });
      });
    });
    const d = raw.get('hk-proto-sk-discount') === 'on' && DISCOUNTS[sku];
    return {
      sku, productId: `PROTO-P-${sku}`, name: p.name, cat: p.cat, colours, sizes, img: p.img, colourImg: p.colourImg || null,
      listPrice: price, price: d ? round2(price * (1 - d)) : price, discount: d ? { rate: d, label: 'Sample discount' } : null,
      available: p.stock !== 'out' && variants.some((v) => v.available), max: cfg.max,
      variantMax: RULES.maxScope === 'variant' ? (cfg.variantMax || cfg.max) : (cfg.variantMax || null), variants, src: 'proto',
    };
  }
  async function fetchCatalogue() {
    await wait(450);
    const mode = raw.get('hk-proto-catalogue', 'normal');
    if (mode === 'error') throw new Error('Sample catalogue unavailable');
    if (mode === 'empty') return [];
    const change = raw.get('hk-proto-change', '');
    return Object.keys(ELIGIBLE).map((sku) => {
      const o = build(sku, ELIGIBLE[sku]); if (!o) return null;
      if (change === 'limit' && sku === 'HK91') o.max = 2;
      if (change === 'unavailable' && sku === 'HK296') { o.available = false; o.variants.forEach((v) => { v.available = false; }); }
      if (change === 'ineligible' && sku === 'HK538') return null;
      if (change === 'price' && sku === 'HK0107') { o.price = 20; o.listPrice = 20; o.discount = null; }
      return o;
    }).filter(Boolean);
  }

  async function submitRequest(payload) {
    await wait(1200);
    if (raw.get('hk-proto-req-fail') === '1') { raw.set('hk-proto-req-fail', null); return { ok: false, error: 'submit' }; } 
    const seen = json.get('hk-sim-sk-keys', {});
    if (seen[payload.idempotencyKey]) return seen[payload.idempotencyKey];
    const res = { ok: true, reference: raw.get('hk-proto-sk-ref', 'on') === 'on' ? `PROTO-SR-${String(10000 + Math.floor(Math.random() * 89999))}` : null, simulated: true };
    seen[payload.idempotencyKey] = res; json.set('hk-sim-sk-keys', seen);
    json.set('hk-sim-last-request', { ...payload, result: res, simulated: true, target: 'Odoo CRM lead (enquiry)' });
    return res;
  }

  async function validateForCart(lines) {
    await wait(300);
    const mode = raw.get('hk-proto-sk-cart', '');
    if (mode === 'fail') return { added: [], failed: lines.map((l) => ({ ...l, reason: 'We couldn’t add this sample. Please try again.' })) };
    if (mode === 'partial' && lines.length > 1) {
      const first = lines[0].sku;
      return { added: lines.filter((l) => l.sku !== first), failed: lines.filter((l) => l.sku === first).map((l) => ({ ...l, reason: 'This sample couldn’t be added: its stock is being checked. Please try again later.' })) };
    }
    return { added: lines, failed: [] };
  }

  const kitKey = () => { const a = account(); return a.state === 'ok' ? `hk-sample-kit-v2:${a.customerId}:${a.companyId || '-'}` : null; };
  const GUEST_KIT = 'hk-sample-kit-v2:guest';
  const openKey = () => (account().state === 'expired' && raw.get('hk-sample-kit-last', '')) || GUEST_KIT;
  const kitStore = {
    load() {
      const read = (k) => (k ? json.get(k, []).filter((l) => l && l.sku && l.qty > 0) : []);
      const own = kitKey();
      if (!own) return read(openKey());
      const guest = read(GUEST_KIT); const mine = read(own);
      if (!guest.length) return mine;
      const id = (l) => (l.pack ? `pack:${l.pack}` : `${l.sku}|${l.variant || ''}`);
      const has = new Set(guest.map(id));
      const kit = [...guest, ...mine.filter((l) => !has.has(id(l)))];
      json.set(own, kit); raw.set(GUEST_KIT, null);
      return kit;
    },
    save(kit) { const k = kitKey(); json.set(k || openKey(), kit); if (k) raw.set('hk-sample-kit-last', k); },
  };
  raw.set('hk-sample-kit-v1', null); 

  const isEligible = (sku) => Object.prototype.hasOwnProperty.call(ELIGIBLE, sku);
  window.HK_SAMPLE = { isEligible, PACKS, RULES, PRICING, ACCOUNTS, account, checkAccess, fetchCatalogue, submitRequest, validateForCart, kitStore, raw, json };
})();
