(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  const D = window.HK_PRODUCTS;

  const RULES = {
    line: 'Kit', 
    unit: ['set', 'sets'],
    direct: { pieces: false, colours: false, src: 'proto' },
    brandingPrices: null,
    sampleBrandingPrices: { laser: 3, pad: 2.5, uv: 4, screen: 2.5, deboss: 3.5, uv360: 6, src: 'proto' },
    artworkOptions: { pieces: true, colours: true },
    maxGroups: 12,
    mixedCart: true,
    library: [
      { ref: 'lib-logo-full', name: 'company-logo-full-colour.ai', kind: 'Logo, full colour' },
      { ref: 'lib-logo-mono', name: 'company-logo-one-colour.pdf', kind: 'Logo, one colour' },
      { ref: 'lib-event', name: 'year-end-event-mark.png', kind: 'Event mark' },
    ],
    src: 'proto',
  };

  const svg = (d, zone) => `<svg viewBox="0 0 48 48" width="40" height="40" focusable="false"><path class="hk-opt__zone" d="${zone}"/><path class="hk-opt__line" d="${d}"/></svg>`;
  const SHAPE = {
    notebook: 'M12 6 H36 Q38 6 38 8 V40 Q38 42 36 42 H12 Z M16 6 V42',
    pen: 'M6 20 H32 L43 24 L32 28 H6 Q4 28 4 26 V22 Q4 20 6 20 Z M9 20 V15 H27',
    bottle: 'M20 4 H28 V9 Q34 11 34 17 V42 Q34 44 32 44 H16 Q14 44 14 42 V17 Q14 11 20 9 Z',
    mug: 'M10 12 H32 V38 Q32 42 28 42 H14 Q10 42 10 38 Z M32 18 H36 Q40 18 40 23 V27 Q40 32 36 32 H32',
    box: 'M6 16 H42 V40 H6 Z M4 10 H44 V16 H4 Z M24 10 V40',
    powerbank: 'M14 6 H34 Q37 6 37 9 V39 Q37 42 34 42 H14 Q11 42 11 39 V9 Q11 6 14 6 Z',
    keychain: 'M18 6 A6 6 0 1 1 18 18 A6 6 0 1 1 18 6 Z M22 16 L34 28 H40 V34 H34 V40 H28 L22 34 Z',
    card: 'M8 12 H40 Q42 12 42 14 V34 Q42 36 40 36 H8 Q6 36 6 34 V14 Q6 12 8 12 Z',
    tumbler: 'M12 6 H36 L33 42 H15 Z',
  };
  const ZONE = {
    'notebook:front': 'M20 14 H33 V26 H20 Z', 'notebook:back': 'M14 14 H28 V26 H14 Z',
    'pen:barrel': 'M13 21 H30 V27 H13 Z', 'pen:clip': 'M10 12 H29 V18 H10 Z',
    'bottle:front': 'M18 20 H30 V32 H18 Z', 'bottle:back': 'M16 22 H24 V34 H16 Z', 'bottle:wrap': 'M14 18 H34 V36 H14 Z',
    'mug:front': 'M14 18 H28 V32 H14 Z', 'mug:back': 'M12 20 H20 V32 H12 Z',
    'box:lid': 'M8 11 H40 V15 H8 Z', 'box:front': 'M10 22 H38 V34 H10 Z',
    'powerbank:front': 'M16 14 H32 V26 H16 Z',
    'keychain:front': 'M26 22 H34 V30 H26 Z',
    'card:front': 'M12 18 H30 V30 H12 Z',
    'tumbler:front': 'M17 16 H31 V30 H17 Z',
  };
  const MAX = {
    'notebook:front': [120, 180], 'notebook:back': [120, 180], 'pen:barrel': [50, 8], 'pen:clip': [30, 5], 'mug:front': [80, 70], 'mug:back': [80, 70],
    'box:lid': [200, 150], 'powerbank:front': [55, 80], 'keychain:front': [25, 25], 'card:front': [50, 80], 'tumbler:front': [50, 90],
  };
  const pic = (shape, pos) => (SHAPE[shape] && ZONE[`${shape}:${pos}`] ? svg(SHAPE[shape], ZONE[`${shape}:${pos}`]) : '');

  const IMG = 'assets/images/products/';
  const SETS = {
    HK474: {
      sku: 'HK474',
      summary: 'A cork notebook and a metal pen in a kraft gift box, ready for your logo on each piece. A practical set for onboarding, events and client thank-yous.',
      packaging: { included: 'Kraft gift box with a fitted insert', upgrades: [{ id: 'giftWrap', label: 'Gift wrap', text: 'Each set wrapped by our packing team.', price: null }] },
      moq: { unbranded: 25, branded: 25 }, 
      tiers: [{ min: 25, x: 1 }, { min: 50, x: 0.96 }, { min: 100, x: 0.92 }], 
      components: [
        { id: 'box', sku: null, name: 'Kraft gift box', role: 'packaging', qtyPerSet: 1, stock: 400, img: `${IMG}hk474-almanac-gift-set.webp`, spec: 'Fitted insert for the notebook and pen', variant: { fixed: null }, branding: null },
        { id: 'notebook', sku: 'HK0107', name: 'A5 cork notebook', qtyPerSet: 1, stock: 180, img: `${IMG}hk0107-lidsky-cork-notebook.webp`, spec: 'A5, cork cover', shape: 'notebook', variant: { fixed: 'cork' },
          branding: { optional: true, max: 2, positions: [{ id: 'front', label: 'Front cover', methods: ['laser', 'uv'] }, { id: 'back', label: 'Back cover', methods: ['laser'] }] } },
        { id: 'pen', sku: 'HK0459', name: 'Chrome top metal ball pen', qtyPerSet: 1, stock: 5000, img: `${IMG}hk0459-biro-pen.webp`, spec: 'Metal barrel, blue ink', shape: 'pen', variant: { fixed: 'black' },
          branding: { optional: true, max: 2, positions: [{ id: 'barrel', label: 'Barrel', methods: ['laser', 'pad'] }, { id: 'clip', label: 'Clip', methods: ['laser'] }] } },
      ],
    },
    HK0511: {
      sku: 'HK0511',
      summary: 'A notebook, a card holder and a keychain in a black presentation box. Price confirmed in a quotation.',
      packaging: { included: 'Black presentation box', upgrades: [] },
      moq: { unbranded: 25, branded: 25 }, 
      components: [
        { id: 'box', sku: null, name: 'Presentation box', role: 'packaging', qtyPerSet: 1, stock: 500, img: `${IMG}hk0511-astoria-gift-set.webp`, spec: 'Black, magnetic lid', variant: { fixed: 'black' }, branding: null },
        { id: 'notebook', sku: 'HK0446', name: 'Fabric cover notebook with pen loop', qtyPerSet: 1, stock: 720, img: `${IMG}hk0446-ecoflex-notebook.webp`, spec: 'A5, fabric cover', shape: 'notebook', variant: { fixed: 'grey' },
          branding: { optional: true, max: 1, positions: [{ id: 'front', label: 'Front cover', methods: ['screen', 'deboss'] }] } },
        { id: 'card', sku: 'HK538', name: 'MagSafe card holder', qtyPerSet: 1, stock: 650, img: `${IMG}hk538-iman-card-holder.png`, spec: 'Holds three cards', shape: 'card', variant: { fixed: 'black' },
          branding: { optional: true, max: 1, positions: [{ id: 'front', label: 'Front', methods: ['deboss', 'uv'] }] } },
        { id: 'keychain', sku: 'HK0516', name: 'Keychain with bottle opener', qtyPerSet: 1, stock: 40, img: `${IMG}hk0516-grippy-keychain.webp`, spec: 'Metal, bottle opener', shape: 'keychain', variant: { fixed: 'black' },
          branding: { optional: true, max: 1, positions: [{ id: 'front', label: 'Front', methods: ['laser'] }] } },
      ],
    },
    HK533: {
      sku: 'HK533',
      summary: 'Six pieces for leadership and VIP gifting: a thermal bottle, a mug, a notebook, a pen and a power bank in a black gift box you can brand.',
      packaging: { included: 'Black gift box with a foam insert', upgrades: [{ id: 'giftWrap', label: 'Gift wrap', text: 'Each box wrapped by our packing team.', price: null }, { id: 'sleeve', label: 'Printed sleeve', text: 'A printed sleeve around each box, agreed with your salesperson.', price: null }] },
      moq: { unbranded: 25, branded: 25 }, 
      tiers: [{ min: 25, x: 1 }, { min: 50, x: 0.96 }, { min: 100, x: 0.92 }], 
      carton: { pcs: 6, l: 60, w: 45, h: 40, gross: 14, src: 'proto' }, 
      colours: ['black', 'navy'], 
      components: [
        { id: 'box', sku: null, name: 'Black gift box', role: 'packaging', qtyPerSet: 1, stock: 300, img: `${IMG}hk533-prestige-gift-box.jpg`, spec: 'Rigid box, foam insert', shape: 'box', variant: { fixed: 'black' },
          branding: { optional: true, max: 1, positions: [{ id: 'lid', label: 'Lid', methods: ['deboss', 'screen'] }] } },
        { id: 'bottle', sku: 'HK91', name: 'Matte thermal bottle 500 ml', qtyPerSet: 1, stock: { black: 820, navy: 430, red: 0 }, img: `${IMG}hk91-atsali-bottle.webp`, spec: '500 ml, matte finish', shape: 'bottle', variant: { options: ['black', 'navy', 'red'], multi: true },
          branding: { optional: true, max: 2, from: 'HK91' } },
        { id: 'mug', sku: 'HK295', name: 'Ceramic mug with cork base', qtyPerSet: 1, stock: { navy: 560, white: 400, black: 220 }, img: `${IMG}hk295-fysis-mugs.webp`, spec: 'Ceramic, cork base', shape: 'mug', variant: { options: ['navy', 'white', 'black'] },
          branding: { optional: true, max: 2, positions: [{ id: 'front', label: 'Front', methods: ['pad', 'screen'] }, { id: 'back', label: 'Back', methods: ['pad', 'screen'] }] } },
        { id: 'notebook', sku: 'HK494', name: 'MagSafe wireless charging notebook', qtyPerSet: 1, stock: { navy: 240, black: 160 }, img: `${IMG}hk494-arduous-notebook.webp`, spec: 'A5, wireless charging pad', shape: 'notebook', variant: { options: ['navy', 'black'] },
          branding: { optional: true, max: 1, positions: [{ id: 'front', label: 'Front cover', methods: ['deboss', 'uv'] }] } },
        { id: 'pen', sku: 'HK394', name: 'Soft-touch metal pen', qtyPerSet: 1, stock: 2750, img: `${IMG}hk394-bonnie-pens.webp`, spec: 'Soft-touch barrel', shape: 'pen', variant: { fixed: 'black' },
          branding: { optional: true, max: 1, positions: [{ id: 'barrel', label: 'Barrel', methods: ['laser'] }] } },
        { id: 'powerbank', sku: 'HK0449', name: 'MagSafe power bank', qtyPerSet: 1, stock: 180, img: `${IMG}hk0449-cogent-power-bank.webp`, spec: '5,000 mAh, magnetic', shape: 'powerbank', variant: { fixed: 'black' },
          branding: { optional: true, max: 1, positions: [{ id: 'front', label: 'Front', methods: ['laser', 'uv'] }] } },
      ],
    },
    HK534: {
      sku: 'HK534',
      summary: 'Two stainless steel tumblers in a black gift box. Out of stock: ask for a quotation and we confirm when it is back.',
      packaging: { included: 'Black gift box', upgrades: [] },
      moq: { unbranded: 25, branded: 25 }, 
      components: [
        { id: 'box', sku: null, name: 'Black gift box', role: 'packaging', qtyPerSet: 1, stock: 0, img: `${IMG}hk534-barakah-gift-set.webp`, spec: 'Window lid', variant: { fixed: 'black' }, branding: null },
        { id: 'tumbler', sku: 'HK296', name: 'Tumbler with cork bottom', qtyPerSet: 2, stock: 2400, img: `${IMG}hk296-dentro-tumblers.webp`, spec: 'Stainless steel, cork base', shape: 'tumbler', variant: { fixed: 'black' },
          branding: { optional: true, max: 1, positions: [{ id: 'front', label: 'Front', methods: ['laser'] }] } },
      ],
    },
  };

  const num = (v) => Number(v).toLocaleString('en-US');
  const units = (n) => `${num(n)} ${n === 1 ? RULES.unit[0] : RULES.unit[1]}`;
  const seesQty = () => !!(window.HK && window.HK.commerce && window.HK.commerce.seesQty());
  const colourLabel = (c) => (C && C.colours && C.colours[c] ? C.colours[c].label : c ? c[0].toUpperCase() + c.slice(1) : '');
  const methodLabel = (k) => (D && D.methods && D.methods[k] ? D.methods[k].label : k);
  const product = (sku) => (C ? C.products.find((p) => p.sku === sku) : null);
  const acct = () => (window.HK && HK.commerce ? HK.commerce.account() : { key: 'guest', signedIn: false });
  const raw = (k, d = '') => { try { const v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const proto = { branding: () => raw('hk-proto-gs-branding', 'pending'), cart: () => raw('hk-proto-gs-cart', 'success') };

  function set(sku) {
    const s = SETS[sku]; const p = product(sku);
    if (!s || !p) return null;
    const comps = s.components.map((c) => {
      let b = c.branding;
      if (b && b.from && D && D.details[b.from] && D.details[b.from].branding && D.details[b.from].branding.areas) {
        b = { ...b, positions: D.details[b.from].branding.areas.map((a) => ({ id: a.id, label: a.label, methods: a.methods.slice(), exclusive: !!a.exclusive, max: a.max, pic: a.pic || '' })) };
      }
      if (b && !b.positions) b = { ...b, positions: [] };
      if (b) b = { ...b, positions: b.positions.map((x) => ({ ...x, max: x.max || MAX[`${c.shape}:${x.id}`] })) };
      const variants = c.variant && c.variant.options ? c.variant.options : null;
      return { ...c, branding: b, variants, multi: !!(c.variant && c.variant.multi), fixed: c.variant && !c.variant.options ? c.variant.fixed : null,
        pics: b ? Object.fromEntries(b.positions.map((x) => [x.id, pic(c.shape, x.id)])) : {} };
    });
    return { ...s, name: p.name, img: (C.imagePath || '') + p.img, price: p.price != null ? p.price : null, cat: p.cat, components: comps, src: 'proto' };
  }
  const stockOf = (c, colour) => (typeof c.stock === 'number' ? c.stock : colour ? (c.stock[colour] || 0) : Object.values(c.stock).reduce((a, b) => a + b, 0));

  const blankArt = () => ({ mode: 'standard', file: null, groups: [], colours: {} });
  function normalize(cfg) {
    if (!cfg || !cfg.comps) return cfg;
    Object.values(cfg.comps).forEach((st) => {
      if (!st.artwork) {
        const old = Object.values(st.art || {});
        const pick = old.find((a) => a && (a.file || (a.groups || []).length || Object.keys(a.colours || {}).length)) || old[0];
        st.artwork = pick ? { mode: pick.mode || 'standard', file: pick.file || null, groups: pick.groups || [], colours: pick.colours || {} } : blankArt();
      }
      delete st.art;
      if (typeof st.notes !== 'string') st.notes = '';
      st.pos = st.pos || {};
    });
    cfg.v = 2;
    return cfg;
  }
  function blank(sku, qty) {
    const s = set(sku); if (!s) return null;
    const comps = {};
    s.components.forEach((c) => {
      const firstIn = c.variants ? (c.variants.find((v) => stockOf(c, v) > 0) || c.variants[0]) : c.fixed;
      comps[c.id] = { colour: firstIn || null, split: null, brand: c.branding ? null : 'none', pos: {}, artwork: blankArt(), notes: '' };
    });
    return { v: 2, sku, qty: Math.max(Number(qty) || 0, 1), lineId: null, list: 'lines', setConfirmed: false, stage: '', active: '', comps, packaging: {} };
  }

  const pieces = (cfg, c) => cfg.qty * (c.qtyPerSet || 1);
  const coloursOf = (cfg, c) => {
    const st = cfg.comps[c.id];
    if (st.split) return Object.entries(st.split).filter(([, q]) => Number(q) > 0).map(([k, q]) => ({ colour: k, qty: Number(q) }));
    const col = st.colour || c.fixed;
    return col ? [{ colour: col, qty: pieces(cfg, c) }] : [];
  };
  const activePositions = (c, st) => (c.branding ? c.branding.positions.filter((p) => st.pos[p.id] && st.pos[p.id].on) : []);
  const fileOk = (f) => !!(f && f.name && f.from !== 'design');

  function evaluate(cfg, opts = {}) {
    normalize(cfg);
    const s = set(cfg.sku);
    const perm = window.HK && HK.commerce ? HK.commerce.permissions({ ptype: 'set', allow: { cart: true, quote: true } }) : { cart: true, quote: true };
    const issues = []; 
    const comp = {};
    let maxSets = Infinity; let limiting = null;
    s.components.forEach((c) => {
      const st = cfg.comps[c.id];
      const cols = coloursOf(cfg, c);
      let canMake;
      if (c.variants) {
        if (st.split) canMake = Math.floor(cols.reduce((a, x) => a + stockOf(c, x.colour), 0) / (c.qtyPerSet || 1));
        else canMake = Math.floor(stockOf(c, st.colour) / (c.qtyPerSet || 1));
      } else canMake = Math.floor(stockOf(c) / (c.qtyPerSet || 1));
      if (canMake < maxSets) { maxSets = canMake; limiting = c; }
      const vIssues = [];
      if (c.variants) {
        if (st.split) {
          const total = cols.reduce((a, x) => a + x.qty, 0);
          if (cols.length < 1) vIssues.push('Choose at least one colour.');
          else if (total !== pieces(cfg, c)) vIssues.push(`${num(total)} of ${num(pieces(cfg, c))} pieces assigned to colours.`);
          cols.forEach((x) => { if (x.qty > stockOf(c, x.colour)) vIssues.push(seesQty() ? `Only ${num(stockOf(c, x.colour))} available in ${colourLabel(x.colour).toLowerCase()}.` : `Not enough stock in ${colourLabel(x.colour).toLowerCase()} for this quantity.`); });
        } else if (stockOf(c, st.colour) === 0) vIssues.push(`${colourLabel(st.colour)} is out of stock. Choose another colour.`);
      }
      vIssues.forEach((m) => issues.push({ comp: c.id, stage: 'set', level: 'error', msg: m }));
      let brand; const bIssues = [];
      if (!c.branding) brand = { key: 'none', label: 'Not printable', done: true };
      else if (st.brand === 'none') brand = { key: 'unbranded', label: 'Not printed', done: true };
      else if (st.brand !== 'brand') brand = { key: 'todo', label: 'Not configured', done: false };
      else {
        const on = activePositions(c, st);
        if (!on.length) bIssues.push('Choose at least one print position, or keep this item without printing.');
        on.forEach((p) => {
          const m = st.pos[p.id].method;
          if (!m) bIssues.push(`Choose a printing technique for the ${p.label.toLowerCase()}.`);
          else if (!p.methods.includes(m)) bIssues.push(`${methodLabel(m)} is not available for the ${p.label.toLowerCase()}. Choose another technique.`);
        });
        if (on.length > (c.branding.max || 1)) bIssues.push(`Choose up to ${c.branding.max} print ${c.branding.max === 1 ? 'position' : 'positions'}.`);
        if (on.some((p) => p.exclusive) && on.length > 1) bIssues.push(`${on.find((p) => p.exclusive).label} covers the whole item, so it can’t be combined with other positions.`);
        const invalid = on.some((p) => st.pos[p.id].method && !p.methods.includes(st.pos[p.id].method));
        brand = bIssues.length ? { key: invalid ? 'attention' : 'progress', label: invalid ? 'Requires attention' : 'In progress', done: false } : { key: 'done', label: 'Configured', done: true };
      }
      bIssues.forEach((m) => issues.push({ comp: c.id, stage: 'branding', level: 'error', msg: m }));
      let art; const aIssues = []; const artPending = [];
      if (brand.key === 'none' || brand.key === 'unbranded') art = { key: brand.key, label: brand.label, done: true };
      else if (!brand.done) art = { key: 'blocked', label: 'Printing first', done: false };
      else {
        const a = st.artwork || blankArt();
        if (a.mode === 'pieces') {
          const groups = a.groups || [];
          const total = groups.reduce((x, g) => x + (Number.isInteger(Number(g.qty)) && Number(g.qty) > 0 ? Number(g.qty) : 0), 0);
          const need = pieces(cfg, c);
          if (groups.some((g) => !(Number.isInteger(Number(g.qty)) && Number(g.qty) > 0))) aIssues.push('Enter a whole number of pieces for every artwork group.');
          if (total > need) aIssues.push(`${num(total)} pieces allocated, but the order has ${num(need)}. Remove ${num(total - need)}.`);
          else if (total < need) aIssues.push(`${num(need - total)} of ${num(need)} pieces have no artwork group yet.`);
          groups.forEach((g, i) => { if (!fileOk(g.file)) (g.file && g.file.from === 'design' ? artPending : aIssues).push(`Artwork group ${i + 1} has no artwork yet.`); });
        } else if (a.mode === 'colours') {
          const cols = coloursOf(cfg, c);
          if (cols.length < 2) aIssues.push('Different artwork for each colour needs two or more colours of this item. Choose the colours above, or use another artwork option.');
          cols.forEach((x) => { const f = (a.colours || {})[x.colour]; if (!fileOk(f)) (f && f.from === 'design' ? artPending : aIssues).push(`${colourLabel(x.colour)} has no artwork yet.`); });
          Object.keys(a.colours || {}).forEach((k) => { if (!cols.some((x) => x.colour === k) && a.colours[k]) issues.push({ comp: c.id, stage: 'artwork', level: 'warning', msg: `${colourLabel(k)} is no longer in the set, so its artwork isn’t used.` }); });
        } else if (!fileOk(a.file)) (a.file && a.file.from === 'design' ? artPending : aIssues).push('Add your artwork.');
        const anyAttention = aIssues.some((m) => /allocated|no artwork group|whole number|needs two/.test(m));
        art = aIssues.length ? { key: anyAttention ? 'attention' : 'required', label: anyAttention ? 'Requires attention' : 'Artwork required', done: false }
          : artPending.length ? { key: 'design', label: 'Design in progress', done: false } : { key: 'done', label: 'Configured', done: true };
      }
      aIssues.forEach((m) => issues.push({ comp: c.id, stage: 'artwork', level: 'error', msg: m }));
      artPending.forEach((m) => issues.push({ comp: c.id, stage: 'artwork', level: 'error', msg: m === 'Add your artwork.' ? 'The design started in the design tool isn’t saved yet. Save it there, or upload a file.' : `${m.replace(' has no artwork yet.', '')}: the design started in the design tool isn’t saved yet. Save it there, or upload a file.` }));
      comp[c.id] = { set: { done: !vIssues.length, label: vIssues.length ? 'Requires attention' : 'Configured' }, branding: brand, artwork: art, pieces: pieces(cfg, c), colours: cols,
        modes: st.brand === 'brand' && activePositions(c, st).length ? [(st.artwork || {}).mode || 'standard'] : [] };
    });
    if (!Number.isFinite(maxSets)) maxSets = 0;
    const branded = s.components.filter((c) => cfg.comps[c.id].brand === 'brand');
    const moq = branded.length ? s.moq.branded : s.moq.unbranded;
    if (!Number.isInteger(cfg.qty) || cfg.qty < 1) issues.push({ comp: null, stage: 'set', level: 'error', msg: 'Enter the number of gift sets.' });
    else if (cfg.qty < moq) issues.push({ comp: null, stage: 'set', level: 'error', msg: `Gift sets start at ${units(moq)}.` });
    const out = maxSets <= 0;
    const over = !out && cfg.qty > maxSets;
    const priceList = window.HK && HK.commerce ? HK.commerce.priceFor({ prices: s.price != null ? { public: s.price } : null, price: s.price }) : { value: s.price };
    const band = (s.tiers || []).filter((t) => cfg.qty >= t.min).pop(); 
    const unit = priceList.value != null ? Math.round(priceList.value * (band ? band.x : 1) * 1e6) / 1e6 : null; 
    const figures = RULES.brandingPrices || (proto.branding() === 'confirmed' ? RULES.sampleBrandingPrices : null);
    const positions = [];
    branded.forEach((c) => activePositions(c, cfg.comps[c.id]).forEach((p) => { const m = cfg.comps[c.id].pos[p.id].method; if (m) positions.push({ comp: c, pos: p, method: m, pieces: pieces(cfg, c) }); }));
    let brandingConfirmed = 0; let brandingPending = false;
    positions.forEach((x) => { const f = figures && figures[x.method]; if (f != null) brandingConfirmed += f * x.pieces; else brandingPending = true; });
    const packagingPending = Object.keys(cfg.packaging || {}).some((k) => cfg.packaging[k]);
    const modes = Object.values(comp).flatMap((x) => x.modes);
    const advanced = { pieces: modes.includes('pieces'), colours: modes.includes('colours') };
    const subtotal = unit != null ? unit * cfg.qty : null;
    const pricing = {
      unit, subtotal, list: priceList.label || '',
      branding: positions.length ? (brandingPending ? null : brandingConfirmed) : 0,
      brandingSample: !RULES.brandingPrices && !!figures,
      brandingPending: positions.length > 0 && brandingPending,
      packagingPending,
      positions: positions.length,
      confirmedTotal: subtotal != null ? subtotal + (positions.length && !brandingPending ? brandingConfirmed : 0) : null,
      complete: subtotal != null && !(positions.length && brandingPending) && !packagingPending,
    };
    const incomplete = issues.filter((i) => i.level === 'error');
    const quoteReasons = []; const say = (q, c) => (window.HK_SETTINGS && !window.HK_SETTINGS.can('quote') ? c : q); 
    if (unit == null) quoteReasons.push(say('The price of this gift set is confirmed in a quotation.', 'Contact us for the price of this gift set.'));
    if (advanced.pieces && !RULES.direct.pieces) quoteReasons.push(say('Different artwork on each piece is arranged by our sales team, so this set is ordered by quotation.', 'Different artwork on each piece is arranged by our sales team. Contact us to order it, or use one artwork.'));
    if (advanced.colours && !RULES.direct.colours) quoteReasons.push(say('Different artwork for each colour is arranged by our sales team, so this set is ordered by quotation.', 'Different artwork for each colour is arranged by our sales team. Contact us to order it, or use one artwork.'));
    if (out) quoteReasons.push(say('This gift set is out of stock. Request a quote and we confirm when it is available.', 'This gift set is out of stock. Contact us and we confirm when it is available.'));
    else if (over) quoteReasons.push(seesQty() ? `Only ${units(maxSets)} can be assembled now. ${say(`Request a quote for ${units(cfg.qty)}`, `Contact us about ${units(cfg.qty)}`)} and we confirm a date.` : `There is not enough stock for ${units(cfg.qty)}. ${say('Request a quote', 'Contact us')} and we confirm a date.`);
    if (!perm.cart) quoteReasons.push(say('This gift set is ordered by quotation only.', 'Contact us to order this gift set.'));
    const canCart = perm.cart && !quoteReasons.length && !incomplete.length;
    const canQuote = perm.quote && !incomplete.some((i) => i.stage === 'branding' || i.stage === 'artwork' || (i.stage === 'set' && (i.comp || /Enter the number/.test(i.msg))));
    return { set: s, comp, issues, incomplete, maxSets, limiting, out, over, moq, pricing, advanced, quoteReasons, canCart, canQuote, perm, brandedCount: branded.length };
  }

  function line(cfg) {
    normalize(cfg);
    const ev = evaluate(cfg); const s = ev.set;
    const items = s.components.map((c) => {
      const st = cfg.comps[c.id];
      return { id: c.id, sku: c.sku, name: c.name, qtyPerSet: c.qtyPerSet, pieces: pieces(cfg, c), role: c.role || 'product',
        colours: coloursOf(cfg, c).map((x) => ({ colour: x.colour, label: colourLabel(x.colour), qty: x.qty })),
        branded: st.brand === 'brand',
        positions: activePositions(c, st).map((p) => ({ id: p.id, label: p.label, method: st.pos[p.id].method, methodLabel: methodLabel(st.pos[p.id].method), size: st.pos[p.id].size || '' })),
        artwork: (() => { const a = st.artwork || blankArt(); return { mode: a.mode || 'standard',
          art: a.mode === 'pieces' ? (a.groups || []).map((g, i) => ({ group: i + 1, qty: Number(g.qty), file: g.file ? g.file.name : '' }))
            : a.mode === 'colours' ? Object.entries(a.colours || {}).map(([k, f]) => ({ colour: colourLabel(k), file: f ? f.name : '' })) : [{ file: a.file ? a.file.name : '', from: a.file ? a.file.from : '' }] }; })(),
        notes: st.brand === 'brand' ? (st.notes || '').trim() : '' };
    });
    const b = items.filter((x) => x.branded);
    return {
      sku: cfg.sku, qty: cfg.qty, colour: null,
      branding: b.length ? { method: 'Printed per item', position: `${b.length} of ${items.filter((x) => s.components.find((c) => c.id === x.id).branding).length} items` } : null,
      packaging: Object.keys(cfg.packaging || {}).some((k) => cfg.packaging[k]) ? 'special' : 'standard',
      kit: { unit: RULES.unit.slice(), items: items.map((x) => ({ name: x.name, branded: x.branded, position: x.positions.map((p) => p.label).join(', '), method: x.positions.map((p) => p.methodLabel).join(', ') })), addons: s.packaging.upgrades.filter((u) => cfg.packaging[u.id]).map((u) => u.label) },
      gs: {
        v: 2, line: RULES.line, cfg: JSON.parse(JSON.stringify({ ...cfg, lineId: null })), items,
        unit: ev.pricing.unit, priceList: ev.pricing.list, brandingConfirmed: ev.pricing.branding, brandingPending: ev.pricing.brandingPending, packagingPending: ev.pricing.packagingPending,
        brandingSample: ev.pricing.brandingSample, advanced: ev.advanced, quoteOnly: !ev.canCart, quoteReasons: ev.quoteReasons.slice(),
        packaging: { included: s.packaging.included, upgrades: s.packaging.upgrades.filter((u) => cfg.packaging[u.id]).map((u) => u.label) },
        config: `GS-${cfg.sku}-${Date.now().toString(36).toUpperCase()}`, 
      },
    };
  }

  const esc = (t) => (window.HK ? HK.escapeHTML(String(t == null ? '' : t)) : String(t));
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;
  function cartMeta(l) {
    const g = l.gs; const n = g.items.length;
    return [
      `<div class="hk-attrs__item"><dt>Included</dt><dd>${n} ${n === 1 ? 'product' : 'products'} per set</dd></div>`,
      g.packaging.upgrades.length ? `<div class="hk-attrs__item"><dt>Packaging</dt><dd>${esc(g.packaging.upgrades.join(', '))} (on request)</dd></div>` : '',
    ].join('');
  }
  function cartDetails(l) {
    const g = l.gs;
    const artText = (p) => {
      if (!p) return 'Artwork pending';
      if (p.mode === 'pieces') return `Different artwork on each piece: ${p.art.map((a) => `group ${a.group}, ${num(a.qty)} pieces${a.file ? `, ${a.file}` : ''}`).join('; ')}`;
      if (p.mode === 'colours') return `Different artwork for each colour: ${p.art.map((a) => `${a.colour}${a.file ? `, ${a.file}` : ''}`).join('; ')}`;
      const a = p.art[0] || {};
      return a.file ? `${a.file}${a.from === 'library' ? ' (artwork library)' : ', uploaded, not reviewed yet'}` : 'Artwork pending';
    };
    return g.items.map((x) => HK.attrsHTML([
      { label: 'Quantity', value: `${num(x.pieces)} ${x.pieces === 1 ? 'piece' : 'pieces'}${x.qtyPerSet > 1 ? ` (${x.qtyPerSet} per set)` : ''}` },
      x.colours.length ? { label: 'Colour', colours: x.colours.map((c) => ({ id: c.colour, label: c.label, note: x.colours.length > 1 ? num(c.qty) : '' })) } : null,
      ...(x.branded && x.areas ? x.areas.map((p) => ({ label: p.label, value: [p.methodLabel, p.sizeLabel, p.modeLabel].filter(Boolean).join(' · '), note: p.art.complete ? p.art.text : x.help ? 'Design help requested' : p.art.text }))
        : x.branded ? x.positions.map((p) => ({ label: p.label, value: [p.methodLabel, p.size, x.artwork ? '' : artText(p)].filter(Boolean).join(' · ') }))
          : [{ label: 'Printing', value: x.role === 'packaging' && !x.positions.length ? 'Included packaging' : 'No printing' }]),
      x.branded && x.artwork && !x.areas ? { label: 'Artwork', value: artText(x.artwork) } : null,
      x.notes ? { label: 'Instructions', value: x.notes } : null,
    ], { title: x.name, code: x.sku })).join('') + HK.attrsHTML([
      g.notes ? { label: 'Instructions', value: g.notes } : null,
      { label: 'Packaging', value: `${g.packaging.included} (included)` },
    ]);
  }
  function cartIssues(l) {
    const g = l.gs; if (!g || !g.cfg || !SETS[l.sku]) return [];
    const cfg = { ...JSON.parse(JSON.stringify(g.cfg)), qty: Number(l.qty) };
    const ev = evaluate(cfg); const out = [];
    const edit = editHref(l);
    if (ev.out) out.push({ kind: 'stock', block: true, quote: ev.perm.quote, msg: 'This gift set is now out of stock.' });
    else if (ev.over) out.push({ kind: 'stock', block: true, quote: ev.perm.quote, ...(seesQty() ? { fix: ev.maxSets } : {}), msg: seesQty() ? `Only ${units(ev.maxSets)} can be assembled now. ${ev.limiting ? `The ${ev.limiting.name} sets the limit.` : ''}` : 'There is not enough stock for this quantity.' });
    if (Number(l.qty) !== Number(g.cfg.qty) && ev.issues.some((i) => i.stage === 'artwork' && /allocated|no artwork group|pieces assigned/.test(i.msg))) out.push({ kind: 'config', block: true, edit, msg: `The quantity changed from ${units(g.cfg.qty)} to ${units(Number(l.qty))}, so the artwork allocation no longer adds up. Review the configuration.` });
    else if (ev.issues.some((i) => i.stage === 'set' && /colours/.test(i.msg))) out.push({ kind: 'config', block: true, edit, msg: 'The colour split no longer matches the number of sets. Review the configuration.' });
    if (ev.incomplete.some((i) => /start at/.test(i.msg))) out.push({ kind: 'config', block: true, msg: `Gift sets start at ${units(ev.moq)}.`, fix: ev.moq });
    if (!ev.canCart && ev.quoteReasons.length && !out.length) out.push({ kind: 'eligibility', block: true, quote: ev.perm.quote, msg: ev.quoteReasons[0] });
    return out;
  }
  const editHref = (l, quote) => `product.html?sku=${encodeURIComponent(l.sku)}&gsedit=${quote ? 'q' : 'l'}-${encodeURIComponent(l.id)}`;
  function workspaceOf(l) {
    const g = l.gs || {}; if (g.ws) return JSON.parse(JSON.stringify(g.ws)); const areas = {};
    Object.entries(g.bw || {}).forEach(([k, w]) => Object.entries((w && w.areas) || {}).forEach(([p, x]) => { areas[`${k}__${p}`] = JSON.parse(JSON.stringify(x)); }));
    if (!Object.keys(areas).length && g.cfg) Object.entries(g.cfg.comps || {}).forEach(([k, st]) => { if (st.brand === 'brand') Object.entries(st.pos || {}).forEach(([p, x]) => { if (x && x.on) areas[`${k}__${p}`] = { on: true, method: x.method }; }); });
    return { notes: '', help: false, proof: l.proof || null, areas };
  }
  const unitAt = (sku, qty) => evaluate(blank(sku, qty)).pricing.unit;

  const store = {
    key: (sku) => `hk-gs-cfg-${acct().key || 'guest'}-${sku}`,
    get(sku) { try { const v = JSON.parse(sessionStorage.getItem(store.key(sku)) || 'null'); return v && (v.v === 1 || v.v === 2) && v.sku === sku ? normalize(v) : null; } catch (e) { return null; } },
    set(cfg) { try { sessionStorage.setItem(store.key(cfg.sku), JSON.stringify(cfg)); } catch (e) {  } },
    clear(sku) { try { sessionStorage.removeItem(store.key(sku)); } catch (e) {  } },
  };

  if (C && C.products) {
    Object.keys(SETS).forEach((sku) => {
      const p = product(sku); if (!p) return;
      const cfg = blank(sku, 1); const ev = evaluate(cfg);
      p.line = 'giftsuite'; p.brand = RULES.line;
      p.specs = `${SETS[sku].components.length} products included`;
      p.stock = ev.maxSets > 0 ? 'in' : 'out';
      p.qty = ev.maxSets;
      p.type = 'custom';
      if (SETS[sku].carton) p.carton = SETS[sku].carton;
    });
  }

  window.HK_GIFTSUITE = { seesQty, RULES, SETS, set, blank, normalize, blankArt, evaluate, line, pieces, coloursOf, stockOf, activePositions, colourLabel, methodLabel, units, cartMeta, cartDetails, cartIssues, editHref, workspaceOf, unitAt, store, proto, fileOk };
})();
