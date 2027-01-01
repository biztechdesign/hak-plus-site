(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  const root = document.querySelector('[data-hk-plp]');
  if (!C || !root) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (m, o) => window.HK && window.HK.toast && window.HK.toast(m, o);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const session = {
    get(k, f) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } },
  };
  C.enrich(); 
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo'); 

  const catBySlug = Object.fromEntries(C.categories.map((c) => [c.slug, c]));
  const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]).map(String);
  const stockOf = (p) => (window.HK.sourcedOut({ sku: p.sku, stock: p.stock }) ? 'out' : p.stock);
  const FACETS = [
    { key: 'sub', title: 'Category', open: true, get: (p, s) => arr(s.cat ? p.sub : p.cat) },
    { key: 'group', title: 'Type', open: true, get: (p) => arr(p.group) }, 
    { key: 'stock', title: 'Availability', open: true, get: (p) => arr(stockOf(p) === 'out' ? 'out' : p.ptype === 'set' ? 'set' : p.stock === 'low' ? 'in' : p.stock) }, 
    { key: 'need', title: 'Quantity needed', need: true }, 
    { key: 'price', title: 'Price (AED)', open: true, range: true },
    { key: 'theme', title: 'Gift set theme', get: (p) => arr(p.theme) },
    { key: 'items', title: 'Number of items', get: (p) => arr(p.items) },
    { key: 'colour', title: 'Colour', open: true, colour: true, get: (p) => arr(p.colours) },
    { key: 'style', title: 'Style', cats: ['apparel'], get: (p) => arr(p.style) },
    { key: 'sizes', title: 'Size', cats: ['apparel'], get: (p) => arr(p.sizes) },
    { key: 'fit', title: 'Fit', cats: ['apparel'], get: (p) => arr(p.fit) },
    { key: 'level', title: 'Gift level', get: (p) => arr(p.level) },
    { key: 'recipient', title: 'Gift recipient', get: (p) => arr(p.recipient) },
    { key: 'festival', title: 'Festival or occasion', get: (p) => arr(p.festival) },
    { key: 'event', title: 'Exhibition / event', get: (p) => arr(p.event) },
    { key: 'campaign', title: 'Campaigns', closed: true, get: (p) => arr(p.campaign) },
    { key: 'purpose', title: 'Application', get: (p) => arr(p.purpose) }, 
    { key: 'method', title: 'Printing technique', get: (p) => arr(p.method) },
    { key: 'printing', title: 'With or without printing', closed: true, get: (p) => arr(p.printing) },
    { key: 'coverage', title: 'Printing coverage', closed: true, get: (p) => arr(p.coverage) },
    { key: 'material', title: 'Main material', get: (p) => arr(p.material) },
    { key: 'size', title: 'Item size', get: (p) => arr(p.size) },
    { key: 'gsm', title: 'Grammage', get: (p) => arr(p.gsm) },
    { key: 'moq', title: 'Minimum order quantity', closed: true, get: (p) => arr(p.moq) },
    { key: 'lead', title: 'Lead time', closed: true, get: (p) => arr(p.lead) },
    { key: 'origin', title: 'Product origin', closed: true, get: (p) => arr(p.origin) },
    { key: 'supplier', title: 'Supplier availability', closed: true, get: (p) => arr(p.supplier) },
    { key: 'badge', title: 'Product label', get: (p) => arr(p.badge).filter((k) => C.labels.badge[k]) }, 
    { key: 'eco', title: 'Sustainability', get: (p) => arr(p.eco) },
    { key: 'brand', title: 'Brand', get: (p) => arr(p.brand) },
  ];
  const LIST_KEYS = FACETS.filter((f) => !f.range && !f.need).map((f) => f.key);
  function subPageOf(s) {
    const cat = s.cat && !s.q ? catBySlug[s.cat] : null;
    if (!cat || s.f.sub.size !== 1) return null;
    const key = [...s.f.sub][0]; const si = cat.subInfo && cat.subInfo[key];
    return cat.subs[key] ? { key, ...(si || {}) } : null;
  }
  function pageCfg(s) { const sp = subPageOf(s); if (sp) return sp; const cat = s.cat && !s.q ? catBySlug[s.cat] : null; return cat && cat.facets ? cat : null; }
  const lockedSub = (s) => { const sp = subPageOf(s); return sp ? sp.key : ''; };
  const scopeKey = (s) => `${s.cat}|${s.q}|${lockedSub(s)}`;
  function facetsFor(s) {
    const cfg = pageCfg(s);
    if (cfg && cfg.facets) return cfg.facets.map((k) => FACETS.find((f) => f.key === k)).filter(Boolean);
    if (cfg) return FACETS.filter((f) => f.key !== 'sub' && (!f.cats || f.cats.includes(s.cat)));
    return FACETS.filter((f) => f.key !== 'group' && (!f.cats || f.cats.includes(s.cat)));
  }
  const facetTitle = (f, s) => { const cfg = pageCfg(s); return (cfg && cfg.titles && cfg.titles[f.key]) || f.title; };
  const facetOpen = (f, s) => { const cfg = pageCfg(s); return cfg && cfg.open ? cfg.open.includes(f.key) : !f.closed; };
  const RANGE_KEYS = FACETS.filter((f) => f.range).map((f) => f.key);
  const canSupply = (p, n) => (stockOf(p) === 'out' || p.supplier === 'unavailable' ? false : p.stock === 'in' ? p.qty != null && p.qty >= n : n >= (p.minQty || 1));
  const NEED_MAX = 1000000;
  const readNeed = (v) => { const n = Math.round(Number(v)); return v != null && v !== '' && n > 0 ? Math.min(NEED_MAX, n) : null; };
  const needText = (n) => `${fmt(n)} ${n === 1 ? 'piece' : 'pieces'}`;
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const RANGES = {
    price: { q: ['min', 'max'], noun: 'price', pre: 'AED', unitText: ' in AED', value: (p) => priceOf(p), text: (v) => `AED ${fmt(v)}`,
      chip: (a, b) => (a != null && b != null ? `AED ${fmt(a)}–${fmt(b)}` : a != null ? `From AED ${fmt(a)}` : `Up to AED ${fmt(b)}`),
      help: 'Products with a price on request are hidden while a price range is set.' },
  };
  const rangeOn = (s, k) => s.r[k].min != null || s.r[k].max != null;
  const SORTS = [
    ['recommended', 'Recommended'], ['best', 'Best sellers first'], ['newest', 'Newest'],
    ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name: A to Z'],
  ];
  const valueLabel = (key, v, s) => {
    if (key === 'sub') return s.cat ? (catBySlug[s.cat].subs[v] || v) : (catBySlug[v] ? catBySlug[v].label : v);
    if (key === 'colour') return C.colours[v] ? C.colours[v].label : v;
    return (C.labels[key] && C.labels[key][v]) || v;
  };
  const valueOrder = (key, s) => {
    if (key === 'sub') return s.cat ? Object.keys(catBySlug[s.cat].subs) : C.categories.map((c) => c.slug);
    if (key === 'colour') return Object.keys(C.colours);
    return Object.keys(C.labels[key] || {});
  };

  const blank = () => ({ cat: '', q: '', type: '', kind: '', f: Object.fromEntries(LIST_KEYS.map((k) => [k, new Set()])), r: Object.fromEntries(RANGE_KEYS.map((k) => [k, { min: null, max: null }])), need: null, sort: 'recommended', page: 1, view: 'grid' });
  const clone = (s) => ({ ...s, f: Object.fromEntries(LIST_KEYS.map((k) => [k, new Set(s.f[k])])), r: Object.fromEntries(RANGE_KEYS.map((k) => [k, { ...s.r[k] }])) });
  const num = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Math.max(0, Number(v)));
  function fromURL() {
    const p = new URLSearchParams(location.search);
    const s = blank();
    const cat = p.get('category') || '';
    s.cat = catBySlug[cat] ? cat : '';
    s.q = (p.get('q') || '').trim().slice(0, 80);
    s.type = p.get('type') || ''; s.kind = p.get('kind') || '';
    LIST_KEYS.forEach((k) => (p.get(k) || '').split(',').filter(Boolean).forEach((v) => s.f[k].add(v)));
    RANGE_KEYS.forEach((k) => { const [a, b] = RANGES[k].q; s.r[k] = { min: num(p.get(a)), max: num(p.get(b)) }; });
    s.need = readNeed(p.get('qty') || p.get('units_min')); 
    if ((p.get('purpose') || '').split(',').includes('exhibitions')) { s.f.purpose.delete('exhibitions'); s.f.event.add('exhibitions'); } 
    s.sort = SORTS.some(([v]) => v === p.get('sort')) ? p.get('sort') : 'recommended';
    s.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
    s.view = p.get('view') === 'list' ? 'list' : 'grid';
    return s;
  }
  function toQuery(s, page = s.page) {
    const p = new URLSearchParams();
    if (s.cat) p.set('category', s.cat);
    if (s.q) p.set('q', s.q);
    const lv = levelsOf(s); 
    if (lv && lv.type && !lv.type.q) p.set('type', lv.type.slug);
    if (lv && lv.kind && !lv.kind.q) p.set('kind', lv.kind.slug);
    LIST_KEYS.forEach((k) => { if (s.f[k].size) p.set(k, [...s.f[k]].join(',')); });
    RANGE_KEYS.forEach((k) => { const [a, b] = RANGES[k].q; if (s.r[k].min != null) p.set(a, s.r[k].min); if (s.r[k].max != null) p.set(b, s.r[k].max); });
    if (s.need) p.set('qty', s.need);
    if (s.sort !== 'recommended') p.set('sort', s.sort);
    if (s.view === 'list') p.set('view', 'list');
    if (page > 1) p.set('page', page);
    if (demo) p.set('demo', demo);
    const q = p.toString();
    return q ? `?${q.replace(/%2C/g, ',')}` : location.pathname.split('/').pop() || 'products.html';
  }

  const priceOf = (p) => {
    if (!(C.demoPrices && p.price != null && p.type !== 'quote' && p.stock !== 'quote')) return null;
    const n = state && live().need;
    const band = n && p.priceTiers ? p.priceTiers.filter((t) => n >= t.min).pop() : null;
    return band ? band.unit : p.price;
  };
  const typeNames = (p) => { const c = catBySlug[p.cat]; return ((c && c.types && c.types[p.sub]) || []).filter((t) => arr(p[t.facet]).includes(t.value)).map((t) => t.label); };
  const haystack = (p) => [p.name, p.sku, ...typeNames(p), catBySlug[p.cat] && catBySlug[p.cat].label, p.sub && catBySlug[p.cat].subs[p.sub],
    ...arr(p.material).map((m) => C.labels.material[m]), ...arr(p.colours).map((c) => C.colours[c] && C.colours[c].label)].join(' ').toLowerCase();
  const inScope = (p, s) => (!s.cat || p.cat === s.cat) && (!lockedSub(s) || p.sub === lockedSub(s)) && (!s.q || s.q.toLowerCase().split(/\s+/).every((t) => haystack(p).includes(t)));
  const matches = (p, s, skip) => {
    for (const f of FACETS) {
      if (f.key === skip) continue;
      if (f.need) { if (s.need && !canSupply(p, s.need)) return false; continue; }
      if (f.range) {
        const { min, max } = s.r[f.key];
        if (min == null && max == null) continue;
        const v = RANGES[f.key].value(p);
        if (v == null || (min != null && v < min) || (max != null && v > max)) return false;
        continue;
      }
      const sel = s.f[f.key];
      if (sel.size && !f.get(p, s).some((v) => sel.has(v))) return false;
    }
    return true;
  };
  const scope = (s) => C.products.filter((p) => inScope(p, s));
  const results = (s) => scope(s).filter((p) => matches(p, s));
  const TAG_DEMO = ['HK530', 'HK296', 'HK466'];
  const pinRank = (p) => { const i = TAG_DEMO.indexOf(p.sku); return i < 0 ? TAG_DEMO.length : i; };
  const sorters = {
    recommended: (a, b) => pinRank(a) - pinRank(b) || a.order - b.order,
    best: (a, b) => (b.badge === 'best-seller') - (a.badge === 'best-seller') || a.order - b.order,
    newest: (a, b) => a.newRank - b.newRank || a.order - b.order,
    'price-asc': (a, b) => (priceOf(a) ?? Infinity) - (priceOf(b) ?? Infinity) || a.order - b.order,
    'price-desc': (a, b) => (priceOf(b) ?? -Infinity) - (priceOf(a) ?? -Infinity) || a.order - b.order,
    name: (a, b) => a.name.localeCompare(b.name, 'en'),
  };
  const selectedCount = (s) => LIST_KEYS.reduce((n, k) => n + s.f[k].size, 0) + RANGE_KEYS.filter((k) => rangeOn(s, k)).length + (s.need ? 1 : 0) - (lockedSub(s) ? 1 : 0);

  const el = {
    types: $('[data-plp-types]'), crumbs: $('[data-plp-crumbs]'), title: $('[data-plp-title]'), lead: $('[data-plp-lead]'), media: $('[data-plp-media]'),
    about: $('[data-plp-about]'), aboutText: $('[data-plp-about-text]'), aboutToggle: $('[data-plp-about-toggle]'),
    
    sidebar: $('[data-plp-sidebar]'), form: $('[data-plp-form]'), groups: $('[data-plp-groups]'), clears: $$('[data-plp-clear]'),
    count: $('[data-plp-count]'), status: $('[data-plp-status]'), chips: $('[data-plp-chips]'), grid: $('[data-plp-grid]'),
    empty: $('[data-plp-empty]'), error: $('[data-plp-error]'), pages: $('[data-plp-pages]'), pagination: $('[data-plp-pagination]'), range: $('[data-plp-range]'),
    sorts: $$('[data-plp-sort]'), views: $$('[data-plp-view]'), resultsTitle: $('[data-plp-results-title]'),
    drawer: $('[data-plp-drawer]'), drawerBody: $('[data-plp-drawer-body]'), drawerCount: $('[data-plp-drawer-count]'), drawerSel: $('[data-plp-drawer-selected]'),
    filterBtn: $('[data-plp-open-drawer]'), filterBadge: $('[data-plp-filter-count]'),
    tray: $('[data-plp-compare]'), trayItems: $('[data-plp-compare-items]'), trayCount: $('[data-plp-compare-count]'), trayNote: $('[data-plp-compare-note]'),
  };

  let state = fromURL();
  let draft = null;           
  let builtScope = null;      
  const chosen = {};          
  const live = () => draft || state;

  const subOf = (s) => (s.cat && !s.q && s.f.sub.size === 1 ? [...s.f.sub][0] : '');
  const typeOf = (s) => { const sub = subOf(s); const t = sub && catBySlug[s.cat].types && catBySlug[s.cat].types[sub]; return (t && t.find((x) => s.f[x.facet].size === 1 && s.f[x.facet].has(x.value))) || null; };
  const asLevel = ([label, slug, q, items]) => ({ label, slug, q, items: items && items.map(asLevel) });
  function levelsOf(s) {
    const tree = window.HK_MENU_TYPES && s.cat && !s.q && window.HK_MENU_TYPES[s.cat];
    if (!tree) return null;
    const sub = subOf(s); const noSubs = !Object.keys(catBySlug[s.cat].subs || {}).length; 
    if (!tree[sub] && !noSubs) return null;
    const types = (noSubs ? Object.values(tree).flat() : tree[sub]).map(asLevel);
    const on = (x) => x.q && s.f[x.q[0]].size === 1 && s.f[x.q[0]].has(x.q[1]);
    const pick = (list, name) => list.find((x) => x.slug === name && (!x.q || on(x))) || list.find(on) || null;
    const type = pick(types, s.type); const kind = type && pick(type.items, s.kind);
    return !type && noSubs ? null : { type, kind, list: type ? type.items : types, now: type ? kind : null };
  }
  function renderTypes() {
    const lv = levelsOf(state); el.types.hidden = !lv;
    if (!lv) { el.types.innerHTML = ''; return; }
    el.types.setAttribute('aria-label', `Types of ${el.title.textContent.toLowerCase()}`);
    el.types.innerHTML = [{ label: 'All', slug: '', q: ['all'] }, ...lv.list].map((x) => `<button type="button" class="hk-filter-chip" data-plp-type="${esc(x.slug)}" aria-pressed="${lv.now ? lv.now.slug === x.slug : !x.slug}"${x.q ? '' : ' data-demo="link"'}>${esc(x.label)}</button>`).join('');
  }
  function chooseType(slug) {
    const lv = levelsOf(state); const next = clone(state); next.page = 1;
    const x = lv.list.find((y) => y.slug === slug);
    if (lv.now && lv.now.q) next.f[lv.now.q[0]].clear();
    if (x && x.q) next.f[x.q[0]] = new Set([x.q[1]]);
    if (lv.type) { next.type = lv.type.slug; next.kind = slug; } else { next.type = slug; next.kind = ''; }
    commit(next, { push: true });
    const to = $(`[data-plp-type="${slug}"]`, el.types) || $('[data-plp-type]', el.types); if (to) to.focus({ preventScroll: true });
  }
  let introKey = null;
  function renderIntro() {
    const cat = state.cat ? catBySlug[state.cat] : null;
    const sub = cat ? subOf(state) : '';
    const subLabel = sub && cat.subs[sub];
    const lv = levelsOf(state); const type = lv && lv.type ? { ...lv.type, value: lv.type.slug, proto: !lv.type.q || lv.type.q[0] === 'group' } : subLabel ? typeOf(state) : null;
    const key = `${state.cat}|${sub}|${type ? type.value : ''}|${state.q}`;
    if (key === introKey) return;
    introKey = key;
    const crumb = (href, label) => `<li><a href="${href}">${esc(label)}</a></li>`;
    let trail = crumb('index.html', 'Home');
    let seo = null;
    if (state.q) {
      trail += `${crumb('products.html', 'Products')}<li><span aria-current="page">Search results</span></li>`;
      el.title.textContent = `Search results for “${state.q}”`;
      el.media.hidden = true;
    } else {
      const info = cat || C.all;
      const subInfo = (subLabel && cat.subInfo && cat.subInfo[sub]) || null;
      if (subLabel) trail += `${crumb('products.html', 'Products')}${crumb(`products.html?category=${cat.slug}`, cat.label)}${type ? crumb(`products.html?category=${cat.slug}&amp;sub=${sub}`, subLabel) : ''}<li><span aria-current="page"${type && type.proto ? ' data-demo' : ''}>${esc(type ? type.label : subLabel)}</span></li>`;
      else if (type) trail += `${crumb('products.html', 'Products')}${crumb(`products.html?category=${cat.slug}`, cat.label)}<li><span aria-current="page" data-demo>${esc(type.label)}</span></li>`;
      else trail += cat ? `${crumb('products.html', 'Products')}<li><span aria-current="page">${esc(cat.label)}</span></li>` : '<li><span aria-current="page">Products</span></li>';
      el.title.textContent = type ? type.label : subLabel || info.label;
      el.lead.textContent = type ? `${type.label}, ready for your logo.` : (subInfo && subInfo.text) || info.text;
      el.media.hidden = false;
      const img = $('img', el.media);
      const src = (subInfo && subInfo.banner) || info.banner || info.img;
      if (img.getAttribute('src') !== src) img.src = src;
      seo = fiveLines([...(subLabel ? arr(subInfo && subInfo.seo) : []), ...arr(info.seo), ...arr(C.moreText)]);
      el.media.toggleAttribute('data-demo', !!(subInfo && subInfo.bannerProto));
    }
    renderStory(state.q ? null : pageCfg(state));
    el.crumbs.innerHTML = trail;
    document.title = `${state.q ? `Search: ${state.q}` : (subLabel || type ? `${type ? type.label : subLabel} – ${cat.label}` : (cat ? cat.label : 'Products'))} | HAK Plus`;
    renderAbout(seo);
  }
  function renderStory(cfg) {
    const box = $('[data-plp-story]');
    if (!box) return;
    const m = cfg && cfg.marketing;
    box.hidden = !m;
    if (!m) return;
    $('[data-plp-story-title]', box).textContent = m.title;
    $('[data-plp-story-text]', box).innerHTML = arr(m.paras).map((t) => `<p>${esc(t)}</p>`).join('');
    const a = $('[data-plp-story-link]', box);
    a.hidden = !m.link;
    if (m.link) { a.href = m.link.href; $('.hk-link__text', a).textContent = m.link.label; }
  }
  const TEXT_MAX = 800;
  function fiveLines(parts) {
    let out = '';
    parts.join(' ').match(/[^.]+\.(?=\s|$)/g).map((x) => x.trim()).forEach((x) => { if (out.length + x.length + 1 <= TEXT_MAX) out += `${out ? ' ' : ''}${x}`; });
    return [out];
  }
  let aboutParas = [];
  function clampAbout() {
    if (!el.about || el.about.hidden || !aboutParas.length) return;
    const t = el.aboutText; const btn = el.aboutToggle;
    const hadFocus = document.activeElement === btn;
    if (el.about.classList.contains('is-open')) {
      t.innerHTML = aboutParas.map((x) => `<p>${esc(x)}</p>`).join('');
      t.lastElementChild.append(' ', btn); btn.hidden = false;
    } else {
      const full = aboutParas.join(' ');
      const para = document.createElement('p'); const span = document.createElement('span');
      para.append(span, ' ', btn); t.replaceChildren(para);
      const max = parseFloat(getComputedStyle(t).lineHeight) * 3 + 2;
      span.textContent = full; btn.hidden = true;
      if (para.offsetHeight > max) {
        btn.hidden = false;
        const cut = (n) => `${full.slice(0, n).replace(/[\s,.;:]+\S*$/, '')}…`;
        let lo = 0; let hi = full.length;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; span.textContent = cut(mid); if (para.offsetHeight <= max) lo = mid; else hi = mid - 1; }
        span.textContent = cut(lo);
      }
    }
    if (hadFocus) btn.focus({ preventScroll: true });
  }
  function renderAbout(paras) {
    if (!el.about) return;
    aboutParas = arr(paras).filter(Boolean);
    el.about.hidden = !aboutParas.length;
    if (!aboutParas.length) return;
    el.about.classList.toggle('is-open', false);
    el.aboutToggle.setAttribute('aria-expanded', 'false');
    el.aboutToggle.textContent = 'Read more';
    clampAbout();
  }
  if (el.aboutToggle) el.aboutToggle.addEventListener('click', () => {
    const open = !el.about.classList.contains('is-open');
    el.about.classList.toggle('is-open', open);
    el.aboutToggle.setAttribute('aria-expanded', String(open));
    el.aboutToggle.textContent = open ? 'Read less' : 'Read more';
    clampAbout();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(clampAbout); 
  if (el.about && 'ResizeObserver' in window) { let w = 0; new ResizeObserver(([e]) => { const nw = Math.round(e.contentRect.width); if (nw !== w) { w = nw; clampAbout(); } }).observe(el.about); }

  const MORE_AFTER = 6;
  function buildFilters() {
    const s = state;
    builtScope = scopeKey(s);
    const pool = scope(s);
    const html = facetsFor(s).map((f) => {
      const title = facetTitle(f, s);
      const id = `pf-${f.key}`;
      let body = '';
      if (f.need) {
        body = `<div class="hk-plp-need"><label class="sr-only" for="${id}-n">Quantity needed, in pieces</label><input class="hk-input hk-input--sm hk-num" id="${id}-n" name="qty" type="number" inputmode="numeric" min="1" max="${NEED_MAX}" step="1" placeholder="For example, 250" aria-describedby="${id}-h" data-plp-need>
            <p class="hk-help" id="${id}-h">Type how many pieces you need. The list keeps products we can supply in that quantity, with prices for it.</p></div>`;
      } else if (f.range) {
        const R = RANGES[f.key];
        const vals = pool.map(R.value).filter((v) => v != null);
        if (!vals.length) return '';
        const lo = Math.floor(Math.min(...vals)); const hi = Math.max(lo + 1, Math.ceil(Math.max(...vals)));
        const pre = R.pre ? `<span class="hk-plp-range__cur" aria-hidden="true">${R.pre}</span>` : '';
        const box = (end, ph) => `${pre}<label class="sr-only" for="${id}-${end}">${end === 'min' ? 'Minimum' : 'Maximum'} ${R.noun}${R.unitText}</label><input class="hk-input hk-input--sm hk-num" id="${id}-${end}" name="${R.q[end === 'min' ? 0 : 1]}" type="number" inputmode="numeric" min="0" step="1" placeholder="${ph}" data-plp-range-box="${end}">`;
        body = `<div class="hk-plp-range" data-plp-range="${f.key}">
            <div class="hk-plp-slider" data-plp-slider-wrap>
              <span class="hk-plp-slider__track" aria-hidden="true"><span class="hk-plp-slider__fill"></span></span>
              <input class="hk-plp-slider__input" type="range" min="${lo}" max="${hi}" step="1" value="${lo}" aria-label="Minimum ${R.noun}" data-plp-slider="min">
              <input class="hk-plp-slider__input" type="range" min="${lo}" max="${hi}" step="1" value="${hi}" aria-label="Maximum ${R.noun}" data-plp-slider="max">
            </div>
            <div class="hk-filter__range hk-plp-range__inputs">${box('min', lo)}<span aria-hidden="true">–</span>${box('max', hi)}</div>
            <p class="hk-plp-range__msg" data-plp-range-msg aria-live="polite"></p>
            <p class="hk-help">${R.help}</p></div>`;
      } else {
        const present = new Set(pool.flatMap((p) => f.get(p, s)));
        const values = valueOrder(f.key, s).filter((v) => present.has(v));
        [...present].forEach((v) => { if (!values.includes(v)) values.push(v); });
        if (!values.length) return '';
        if (f.key !== 'sub' && f.key !== 'stock' && values.length === 1 && pool.length > 1 && pool.every((p) => f.get(p, s).length)) return '';
        const opts = values.map((v, i) => {
          const lbl = esc(valueLabel(f.key, v, s));
          const more = i >= MORE_AFTER ? ' data-plp-more' : '';
          if (f.colour) {
            const c = C.colours[v] || { hex: '#ccc' };
            return `<button type="button" class="hk-filter__colour hk-plp-colour"${more} data-facet="colour" data-value="${esc(v)}" aria-pressed="false"><span class="hk-swatch__dot" style="--swatch:${c.hex}" aria-hidden="true"></span><span>${lbl}</span><span class="hk-plp-option__count" data-plp-count-for><span class="sr-only">, </span><span data-n></span><span class="sr-only"> products</span></span></button>`;
          }
          return `<label class="hk-check${f.key === 'sub' ? ' hk-check--hex' : ''} hk-plp-option"${more}><input type="checkbox" name="${f.key}" value="${esc(v)}" data-facet="${f.key}"><span class="hk-plp-option__label">${lbl}</span><span class="hk-plp-option__count" data-plp-count-for><span class="sr-only">, </span><span data-n></span><span class="sr-only"> products</span></span></label>`;
        }).join('');
        const moreBtn = values.length > MORE_AFTER ? `<button type="button" class="hk-btn--link hk-plp-more" data-plp-more-toggle aria-expanded="false" aria-controls="${id}-list"><span data-label>Show ${values.length - MORE_AFTER} more</span><span class="material-symbols-rounded icon-20" aria-hidden="true">expand_more</span></button>` : '';
        body = f.colour
          ? `<div class="hk-filter__colours" id="${id}-list" role="group" aria-label="${title}">${opts}</div>${moreBtn}`
          : `<fieldset class="hk-plp-fieldset"><legend class="sr-only">${title}</legend><div class="hk-filter__options" id="${id}-list">${opts}</div></fieldset>${moreBtn}`;
      }
      const open = facetOpen(f, s);
      return `<div class="hk-accordion__item hk-filter hk-plp-group" data-plp-group="${f.key}"${f.key === 'group' ? ' data-demo' : ''}>
        <h3 class="hk-accordion__heading"><button type="button" class="hk-accordion__trigger" aria-expanded="${open}" aria-controls="${id}" id="${id}-t"><span class="hk-plp-group__name">${title}<span class="hk-plp-group__count" data-plp-group-count hidden></span></span><span class="material-symbols-rounded" aria-hidden="true">expand_more</span></button></h3>
        <div class="hk-accordion__panel" id="${id}" role="region" aria-labelledby="${id}-t"><div><div class="hk-plp-group__body">
          <button type="button" class="hk-btn--link hk-plp-reset" data-plp-reset="${f.key}" hidden>Reset <span class="sr-only">${title}</span></button>${body}</div></div></div>
      </div>`;
    }).join('');
    el.groups.innerHTML = html;
    if (window.HK && window.HK.init) window.HK.init(el.groups);
  }
  function updateFilters() {
    const s = live();
    const pool = scope(s);
    FACETS.forEach((f) => {
      const group = $(`[data-plp-group="${f.key}"]`, el.groups);
      if (!group) return;
      let active = 0;
      if (f.need) {
        const box = $('[data-plp-need]', group);
        if (document.activeElement !== box || readNeed(box.value) !== s.need) box.value = s.need ?? '';
        active = s.need ? 1 : 0;
      } else if (f.range) {
        const { min, max } = s.r[f.key];
        $('[data-plp-range-box="min"]', group).value = min ?? '';
        $('[data-plp-range-box="max"]', group).value = max ?? '';
        setSlider(group, min, max);
        active = rangeOn(s, f.key) ? 1 : 0;
      } else {
        const base = pool.filter((p) => matches(p, s, f.key));
        const counts = {};
        base.forEach((p) => f.get(p, s).forEach((v) => { counts[v] = (counts[v] || 0) + 1; }));
        $$('[data-facet]', group).forEach((opt) => {
          const v = opt.dataset.value || opt.value;
          const on = s.f[f.key].has(v);
          const n = counts[v] || 0;
          if (opt.tagName === 'INPUT') { opt.checked = on; opt.disabled = !n && !on; } else { opt.setAttribute('aria-pressed', String(on)); opt.disabled = !n && !on; }
          const wrap = opt.closest('.hk-plp-option') || opt;
          wrap.classList.toggle('is-empty', !n && !on);
          $('[data-n]', wrap).textContent = n;
          if (on) wrap.removeAttribute('data-plp-hidden');
        });
        active = s.f[f.key].size;
        const toggle = $('[data-plp-more-toggle]', group);
        const open = toggle && toggle.getAttribute('aria-expanded') === 'true';
        $$('[data-plp-more]', group).forEach((o) => { const sel = o.querySelector('input:checked') || o.getAttribute('aria-pressed') === 'true'; o.hidden = !open && !sel; });
      }
      const badge = $('[data-plp-group-count]', group);
      badge.hidden = !active;
      badge.textContent = active ? `${active}` : '';
      badge.setAttribute('aria-label', `${active} selected`);
      $('[data-plp-reset]', group).hidden = !active;
    });
  }

  const IMG = C.imagePath;
  const SW_MAX = 6;
  const priceSpec = (p) => {
    const v = priceOf(p); const n = state.need;
    if (v == null) return { type: 'request' };
    if (n) {
      const basis = p.priceFrom ? Number(String(p.priceBasis || '').replace(/[^0-9]/g, '')) || Infinity : 0;
      if (p.priceTiers || n >= basis) return { type: 'fixed', value: v, unit: 'each', note: `${HK.aed(v * n)} for ${needText(n)}` };
    }
    return priceSpecBase(p, v);
  };
  const priceSpecBase = (p, v) => { return v == null ? { type: 'request' } : p.priceFrom && p.priceBasis ? { type: 'tiered', value: v, note: p.priceBasis, printed: !!p.printIncl } : { type: p.priceFrom ? 'from' : 'fixed', value: v }; };
  const STOCK_KEY = { in: 'in', low: 'in', mto: 'mto', quote: 'sourced', out: 'out' };
  const stockSpec = (p) => {
    const key = STOCK_KEY[p.stock] || 'in';
    const want = [...state.f.colour].filter((c) => arr(p.colours).includes(c));
    if (want.length === 1 && p.colourStock && p.colourStock[want[0]]) return { key: STOCK_KEY[p.colourStock[want[0]]] || p.colourStock[want[0]], detail: C.colours[want[0]].label };
    return { key };
  };
  const cardSpecKeys = (p) => { const c = catBySlug[p.cat]; const si = c && c.subInfo && p.sub && c.subInfo[p.sub]; return si && si.cardSpecs; };
  const attrLine = (p) => {
    if (p.specs) return p.specs;
    const keys = cardSpecKeys(p);
    if (keys) return keys.map((k) => arr(p[k]).map((v) => valueLabel(k, v, state)).join(' or ')).filter(Boolean).join(' · ');
    const parts = [];
    if (p.size) parts.push(C.labels.size[p.size]);
    const mats = arr(p.material).slice(0, 2).map((m) => C.labels.material[m]);
    if (mats.length) { const m = mats.map((x, i) => (i || parts.length ? x.toLowerCase() : x)).join(' and '); parts.push(m); }
    if (!parts.length && p.sub && catBySlug[p.cat]) parts.push(catBySlug[p.cat].subs[p.sub]);
    return parts.join(' · ');
  };
  const pdpHref = (p, pick) => `product.html?sku=${encodeURIComponent(p.sku)}${pick ? `&colour=${pick}` : ''}${state.need ? `&qty=${state.need}` : ''}`; 
  const altHref = (p) => { const q = new URLSearchParams({ category: p.cat }); if (p.sub) q.set('sub', p.sub); const use = arr(p.purpose)[0]; if (use) q.set('purpose', use); q.set('stock', p.cat === 'gift-sets' ? 'set' : 'in,mto'); return `products.html?${q.toString().replace(/%2C/g, ',')}`; };
  const CARD_DETAILS = true;
  function actionSpec(p) {
    const pick = chosen[p.sku];
    if (CARD_DETAILS) return { kind: 'details', href: pdpHref(p, pick) };
    if (p.stock === 'out' && p.alternatives) return { kind: 'alternatives', href: altHref(p) };
    if (p.stock === 'out' || p.type === 'quote' || p.stock === 'quote') return { kind: 'quote' };
    if (p.type === 'custom') return { kind: 'customise', href: pdpHref(p) };
    if (priceOf(p) == null) return { kind: 'quote' };
    if (arr(p.sizes).length > 1) return { kind: 'select', href: pdpHref(p, pick) };
    if (p.type === 'variant' && !pick) return { kind: 'select', attrs: `data-plp-select="${p.sku}"` };
    return { kind: 'cart' };
  }
  const actionName = (p) => (chosen[p.sku] ? `${p.name}, ${C.colours[chosen[p.sku]].label}` : p.name);
  const action = (p) => HK.actionHTML(actionSpec(p), actionName(p));
  const wish = () => new Set(HK.wishlist.all());
  const compareList = () => session.get('hk-plp-compare', []);
  function card(p) {
    const pick = chosen[p.sku];
    const inCompare = compareList().includes(p.sku);
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href: pdpHref(p, pick),
      img: IMG + ((pick && p.colourImg && p.colourImg[pick]) || p.img), alt: p.alt ? IMG + p.alt : '',
      badges: p.badges || (p.badge ? [p.badge] : []), attrs: arr(p.eco), specs: attrLine(p),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })), selected: pick,
      price: priceSpec(p), stock: stockSpec(p), action: actionSpec(p), actionName: actionName(p),
    }, {
      variant: 'expanded', id: `plp-${p.sku.toLowerCase()}`, cls: `hk-plp-card${inCompare ? ' is-compared' : ''}`,
      swatchMax: SW_MAX, swatchAttrs: `data-plp-swatches="${p.sku}"`, nameAttrs: 'data-plp-product', ctaAttrs: 'data-plp-cta',
      wishlist: { pressed: wish().has(p.sku), attrs: `data-plp-wish="${p.sku}"` },
      compare: { pressed: inCompare, attrs: `data-plp-compare-toggle="${p.sku}"` },
    });
  }
  const skeleton = (n) => Array.from({ length: n }, () => '<li class="hk-plp-skel" aria-hidden="true"><div class="hk-skeleton hk-skeleton--media"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:85%"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:55%"></div><div class="hk-skeleton hk-skeleton--text" style="inline-size:40%;block-size:1.25rem"></div><div class="hk-skeleton hk-plp-skel__btn"></div></li>').join('');

  function renderChips() {
    const s = state;
    const chips = [];
    const locked = lockedSub(s);
    const lv = levelsOf(s); const shown = (k, v) => lv && [lv.type, lv.kind].some((x) => x && x.q && x.q[0] === k && x.q[1] === v); 
    LIST_KEYS.forEach((k) => s.f[k].forEach((v) => { if (!(k === 'sub' && v === locked) && !shown(k, v)) chips.push({ k, v, label: `${k === 'colour' ? 'Colour: ' : ''}${valueLabel(k, v, s)}` }); }));
    RANGE_KEYS.forEach((k) => { if (rangeOn(s, k)) chips.push({ k, v: '', label: RANGES[k].chip(s.r[k].min, s.r[k].max) }); });
    if (s.need) chips.unshift({ k: 'need', v: '', label: `Quantity: ${needText(s.need)}` });
    el.chips.hidden = !chips.length;
    el.chips.innerHTML = chips.map((c) => `<span class="hk-chip">${c.k === 'colour' ? HK.swatchDot(c.v) : ''}${esc(c.label)}<button type="button" class="hk-chip__remove" data-plp-chip="${c.k}" data-value="${esc(c.v)}" aria-label="Remove filter: ${esc(c.label)}"><span class="material-symbols-rounded" aria-hidden="true">close</span></button></span>`).join('')
      + (chips.length > 1 ? '<button type="button" class="hk-btn--link hk-plp-chips__clear" data-plp-clear>Clear all</button>' : '');
    el.clears.forEach((b) => { if (b.closest('[data-plp-sidebar], .hk-plp-bar')) b.hidden = !chips.length; });
    const n = selectedCount(s);
    el.filterBadge.hidden = !n;
    el.filterBadge.textContent = n;
    el.filterBtn.setAttribute('aria-label', `Filter and sort${n ? `, ${n} filter${n === 1 ? '' : 's'} selected` : ''}`);
  }
  function pageList(cur, total) {
    const want = new Set([1, total, cur - 1, cur, cur + 1].filter((n) => n >= 1 && n <= total));
    const out = []; let last = 0;
    [...want].sort((a, b) => a - b).forEach((n) => { if (n - last > 1) out.push('…'); out.push(n); last = n; });
    return out;
  }
  function renderPagination(total, pages) {
    const s = state;
    el.pages.hidden = !total;
    const from = (s.page - 1) * C.pageSize + 1;
    const to = Math.min(total, s.page * C.pageSize);
    if (pages <= 1) { el.pagination.innerHTML = ''; el.pagination.hidden = true; return; }
    el.pagination.hidden = false;
    const link = (n, label, cls = '', extra = '') => `<a class="hk-pagination__link${cls}" href="${esc(toQuery(s, n))}" data-plp-page="${n}"${extra}>${label}</a>`;
    const prev = s.page > 1 ? link(s.page - 1, '<span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_left</span><span>Previous</span>', ' hk-pagination__link--dir', ' aria-label="Previous page"') : '<span class="hk-pagination__link hk-pagination__link--dir" aria-disabled="true"><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_left</span><span>Previous</span></span>';
    const next = s.page < pages ? link(s.page + 1, '<span>Next</span><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_right</span>', ' hk-pagination__link--dir', ' aria-label="Next page"') : '<span class="hk-pagination__link hk-pagination__link--dir" aria-disabled="true"><span>Next</span><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">chevron_right</span></span>';
    el.pagination.innerHTML = `<li>${prev}</li>${pageList(s.page, pages).map((n) => (n === '…' ? '<li><span class="hk-pagination__ellipsis" aria-hidden="true">…</span></li>' : `<li${Math.abs(n - s.page) > 1 && n !== 1 && n !== pages ? ' class="hk-pagination__page--far"' : ''}>${link(n, n, '', `${n === s.page ? ' aria-current="page"' : ''} aria-label="Page ${n}"`)}</li>`)).join('')}<li>${next}</li>`;
  }

  let firstRender = true;
  function render({ announce = true } = {}) {
    const s = state;
    if (builtScope !== scopeKey(s)) buildFilters();
    renderIntro(); renderTypes();
    const list = results(s).sort(sorters[s.sort]);
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / C.pageSize));
    if (s.page > pages) s.page = pages;
    const slice = list.slice((s.page - 1) * C.pageSize, s.page * C.pageSize);
    el.error.hidden = true;
    el.grid.hidden = !total;
    el.grid.classList.toggle('hk-plp-grid--list', s.view === 'list');
    el.grid.innerHTML = slice.map(card).join('');
    el.grid.setAttribute('aria-busy', 'false');
    if (window.HK && window.HK.init) window.HK.init(el.grid);
    el.empty.hidden = !!total;
    if (!total) renderEmpty();
    const noun = `product${total === 1 ? '' : 's'}`;
    const from = total ? (s.page - 1) * C.pageSize + 1 : 0; const to = Math.min(total, s.page * C.pageSize);
    const span = total > C.pageSize ? `<span class="hk-plp-count__range">Showing ${from}–${to} of </span>` : '';
    el.count.innerHTML = `${span}<strong>${total}</strong> ${noun}${s.q ? ` for “${esc(s.q)}”` : ''}`;
    if (s.q) el.lead.textContent = total ? `${total} ${noun} match your search.` : 'No products match your search yet.';
    el.sorts.forEach((sel) => { sel.value = s.sort; });
    el.views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plpView === s.view)));
    renderChips();
    if (!draft) updateFilters();
    renderPagination(total, pages);
    if (announce && !firstRender) el.status.textContent = total ? `${total} ${noun} found${pages > 1 ? `, page ${s.page} of ${pages}` : ''}.` : 'No products match these filters.';
    firstRender = false;
  }
  function renderEmpty() {
    const s = state;
    const hasFilters = selectedCount(s) > 0;
    $('[data-plp-empty-title]').textContent = s.q && !hasFilters ? `No results for “${s.q}”` : 'Couldn’t find the right gift?';
    $('[data-plp-empty-text]').textContent = s.q && !hasFilters
      ? 'Check the spelling, try a shorter word or browse a category, or let our team help you find what you need.'
      : 'Try adjusting your filters, or let our team help you find what you need.';
    $$('[data-plp-clear]', el.empty).forEach((b) => { b.hidden = !hasFilters; });
    const tips = [];
    LIST_KEYS.forEach((k) => s.f[k].forEach((v) => {
      if (k === 'sub' && v === lockedSub(s)) return;
      const t = clone(s); t.f[k].delete(v);
      const n = results(t).length;
      if (n) tips.push(`<button type="button" class="hk-filter-chip" data-plp-chip="${k}" data-value="${esc(v)}">Remove “${esc(valueLabel(k, v, s))}” (${n})</button>`);
    }));
    RANGE_KEYS.forEach((k) => { if (!rangeOn(s, k)) return; const t = clone(s); t.r[k] = { min: null, max: null }; const n = results(t).length; if (n) tips.push(`<button type="button" class="hk-filter-chip" data-plp-chip="${k}" data-value="">Remove ${RANGES[k].noun} range (${n})</button>`); });
    if (s.need) { const t = clone(s); t.need = null; const n = results(t).length; if (n) tips.unshift(`<button type="button" class="hk-filter-chip" data-plp-chip="need" data-value="">Remove the quantity (${n})</button>`); }
    if (!hasFilters && s.q) tips.push(...C.categories.slice(0, 4).map((c) => `<a class="hk-filter-chip" href="products.html?category=${c.slug}">${esc(c.label)}</a>`));
    $('[data-plp-empty-suggest]').innerHTML = tips.length ? `<div class="hk-filter-chips">${tips.slice(0, 5).join('')}</div>` : '';
  }

  function commit(next, { push = false, toTop = false } = {}) {
    state = next;
    history[push ? 'pushState' : 'replaceState']({ plp: true }, '', toQuery(state));
    render();
    if (toTop) {
      const top = ($('.hk-plp-bar') || el.resultsTitle.closest('.hk-plp-results')).getBoundingClientRect().top;
      const header = ($('.hk-header') || { offsetHeight: 0 }).offsetHeight;
      if (top < header) window.scrollBy({ top: top - header - 16, behavior: reduced() ? 'auto' : 'smooth' });
      el.resultsTitle.focus({ preventScroll: true });
    }
  }
  const withFilter = (fn) => {
    const next = clone(live());
    fn(next);
    next.page = 1;
    if (draft) { draft = next; updateFilters(); updateDrawer(); } else commit(next);
  };

  function setSlider(scopeEl, min, max) {
    const wrap = $('[data-plp-slider-wrap]', scopeEl);
    if (!wrap) return;
    const a = $('[data-plp-slider="min"]', wrap); const b = $('[data-plp-slider="max"]', wrap);
    const lo = Number(a.min); const hi = Number(a.max);
    const clamp = (v, d) => Math.min(hi, Math.max(lo, v == null ? d : v));
    if (min !== undefined) a.value = clamp(min, lo);
    if (max !== undefined) b.value = clamp(max, hi);
    const pct = (v) => `${((Number(v) - lo) / (hi - lo)) * 100}%`;
    wrap.style.setProperty('--_a', pct(a.value)); wrap.style.setProperty('--_b', pct(b.value));
    const R = RANGES[wrap.closest('[data-plp-range]').dataset.plpRange];
    a.setAttribute('aria-valuetext', R.text(a.value)); b.setAttribute('aria-valuetext', R.text(b.value));
    a.classList.toggle('is-top', Number(a.value) > (lo + hi) / 2);
  }
  el.form.addEventListener('input', (e) => {
    const t = e.target;
    if (!t.matches('[data-plp-slider]')) return;
    const wrap = t.closest('[data-plp-slider-wrap]');
    const a = $('[data-plp-slider="min"]', wrap); const b = $('[data-plp-slider="max"]', wrap);
    if (Number(a.value) > Number(b.value)) { if (t === a) a.value = b.value; else b.value = a.value; }
    setSlider(wrap.parentElement);
    const range = wrap.closest('[data-plp-range]');
    $('[data-plp-range-box="min"]', range).value = a.value === a.min ? '' : a.value;
    $('[data-plp-range-box="max"]', range).value = b.value === b.max ? '' : b.value;
  });

  el.form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('input[type="checkbox"][data-facet]')) withFilter((s) => { if (t.checked) s.f[t.dataset.facet].add(t.value); else s.f[t.dataset.facet].delete(t.value); });
    if (t.matches('[data-plp-slider]')) {
      const wrap = t.closest('[data-plp-slider-wrap]');
      const a = $('[data-plp-slider="min"]', wrap); const b = $('[data-plp-slider="max"]', wrap);
      const k = wrap.closest('[data-plp-range]').dataset.plpRange;
      withFilter((s) => { s.r[k] = { min: a.value === a.min ? null : Number(a.value), max: b.value === b.max ? null : Number(b.value) }; });
      return;
    }
    if (t.matches('[data-plp-need]')) { clearTimeout(needTimer); applyNeed(t); return; }
    if (t.matches('[data-plp-range-box]')) {
      const range = t.closest('[data-plp-range]'); const k = range.dataset.plpRange;
      const min = num($('[data-plp-range-box="min"]', range).value);
      const max = num($('[data-plp-range-box="max"]', range).value);
      const msg = $('[data-plp-range-msg]', range);
      if (min != null && max != null && min > max) { msg.textContent = 'The minimum is higher than the maximum.'; t.setAttribute('aria-invalid', 'true'); return; }
      msg.textContent = ''; $$('[data-plp-range-box]', range).forEach((i) => i.removeAttribute('aria-invalid'));
      withFilter((s) => { s.r[k] = { min, max }; });
    }
  });
  let needTimer = 0;
  function applyNeed(box) { const n = readNeed(box.value); if (n !== live().need) withFilter((s) => { s.need = n; }); }
  el.form.addEventListener('input', (e) => { if (e.target.matches('[data-plp-need]')) { clearTimeout(needTimer); needTimer = setTimeout(() => applyNeed(e.target), 500); } });
  el.form.addEventListener('submit', (e) => e.preventDefault());
  el.form.addEventListener('click', (e) => {
    const col = e.target.closest('[data-facet="colour"]');
    if (col) { const v = col.dataset.value; withFilter((s) => { if (s.f.colour.has(v)) s.f.colour.delete(v); else s.f.colour.add(v); }); return; }
    const reset = e.target.closest('[data-plp-reset]');
    if (reset) {
      const k = reset.dataset.plpReset;
      withFilter((s) => { if (k === 'need') s.need = null; else if (RANGES[k]) s.r[k] = { min: null, max: null }; else s.f[k].clear(); });
      const trigger = $(`#pf-${k}-t`); if (trigger) trigger.focus();
      return;
    }
    const more = e.target.closest('[data-plp-more-toggle]');
    if (more) {
      const open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(open));
      const hidden = $$('[data-plp-more]', more.closest('.hk-plp-group')).length;
      $('[data-label]', more).textContent = open ? 'Show fewer' : `Show ${hidden} more`;
      $('.material-symbols-rounded', more).textContent = open ? 'expand_less' : 'expand_more';
      updateFilters();
    }
  });
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-plp-chip]');
    if (chip && root.contains(chip)) {
      const k = chip.dataset.plpChip; const v = chip.dataset.value;
      const next = clone(state);
      if (k === 'need') next.need = null; else if (RANGES[k]) next.r[k] = { min: null, max: null }; else next.f[k].delete(v);
      next.page = 1;
      const wasInChips = el.chips.contains(chip);
      commit(next);
      if (wasInChips) (el.chips.querySelector('.hk-chip__remove') || el.resultsTitle).focus({ preventScroll: true });
      return;
    }
    const ty = e.target.closest('[data-plp-type]'); if (ty) { chooseType(ty.dataset.plpType); return; }
    if (e.target.closest('[data-plp-clear]')) { const next = blank(); next.cat = state.cat; next.q = state.q; next.sort = state.sort; next.view = state.view; if (lockedSub(state)) next.f.sub.add(lockedSub(state)); commit(next); el.resultsTitle.focus({ preventScroll: true }); return; }
    const pg = e.target.closest('[data-plp-page]');
    if (pg && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); const next = clone(state); next.page = Number(pg.dataset.plpPage); commit(next, { push: true, toTop: true }); }
  });
  el.sorts.forEach((sel) => {
    sel.innerHTML = SORTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
    sel.addEventListener('change', () => {
      if (draft && el.drawer.contains(sel)) { draft.sort = sel.value; draft.page = 1; updateDrawer(); return; }
      const next = clone(state); next.sort = sel.value; next.page = 1; commit(next);
    });
  });
  el.views.forEach((b) => b.addEventListener('click', () => { const next = clone(state); next.view = b.dataset.plpView; commit(next); }));
  window.addEventListener('popstate', () => { state = fromURL(); render({ announce: false }); });

  const updateCard = (li, p) => {
    const pick = chosen[p.sku];
    $('[data-plp-cta]', li).innerHTML = action(p);
    const img = $('.hk-shop-card__img:not(.hk-shop-card__img--alt)', li);
    const src = IMG + ((pick && p.colourImg && p.colourImg[pick]) || p.img);
    if (img.getAttribute('src') !== src) img.src = src;
    const a = $('[data-plp-product]', li);
    a.href = pdpHref(p, pick);
  };
  const bySku = (sku) => C.products.find((p) => p.sku === sku);
  const onSwatch = (e) => {
    const group = e.target.closest('[data-plp-swatches]');
    if (!group) return;
    const sel = $('[aria-checked="true"]', group);
    if (!sel) return;
    const p = bySku(group.dataset.plpSwatches);
    if (chosen[p.sku] === sel.dataset.colour) return;
    chosen[p.sku] = sel.dataset.colour;
    updateCard(group.closest('.hk-plp-card'), p);
  };
  el.grid.addEventListener('click', (e) => {
    onSwatch(e);
    const selBtn = e.target.closest('[data-plp-select]');
    if (selBtn) {
      const li = selBtn.closest('.hk-plp-card');
      const first = $('[role="radio"]', li);
      if (first) { first.focus(); toast('Choose a colour first, then add the product to your cart.', { type: 'info' }); } else toast('Options are chosen on the product page, planned for a later phase of the prototype.');
      return;
    }
    const w = e.target.closest('[data-plp-wish]');
    if (w) { HK.wishlist.set(w.dataset.plpWish, w.getAttribute('aria-pressed') === 'true'); return; }
    const c = e.target.closest('[data-plp-compare-toggle]');
    if (c) toggleCompare(c.dataset.plpCompareToggle);
    const prod = e.target.closest('[data-plp-product]');
    if (prod) session.set('hk-plp-return', { url: location.search, y: window.scrollY });
  });
  el.grid.addEventListener('keydown', (e) => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)) onSwatch(e); });
  el.grid.addEventListener('focusin', (e) => { const li = e.target.closest('.hk-plp-card'); if (li) li.classList.add('is-focused'); });
  el.grid.addEventListener('focusout', (e) => { const li = e.target.closest('.hk-plp-card'); if (li && !li.contains(e.relatedTarget)) li.classList.remove('is-focused'); });

  const COMPARE_MAX = 4;
  function toggleCompare(sku) {
    const list = compareList();
    const p = bySku(sku);
    const i = list.indexOf(sku);
    if (i >= 0) { list.splice(i, 1); toast(`${p.name} removed from compare.`); } else {
      if (list.length >= COMPARE_MAX) { toast(`You can compare up to ${COMPARE_MAX} products. Remove one to add another.`, { type: 'warning' }); return; }
      list.push(sku); toast(`${p.name} added to compare.`, { type: 'success' });
    }
    session.set('hk-plp-compare', list);
    syncCompare();
  }
  function syncCompare() {
    const list = compareList().filter(bySku);
    $$('[data-plp-compare-toggle]', el.grid).forEach((b) => {
      const on = list.includes(b.dataset.plpCompareToggle);
      const name = bySku(b.dataset.plpCompareToggle).name;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${name} ${on ? 'from' : 'to'} compare`);
      b.closest('.hk-plp-card').classList.toggle('is-compared', on);
    });
    el.tray.hidden = !list.length;
    document.body.classList.toggle('has-compare-tray', list.length > 0);
    el.trayCount.textContent = `${list.length} of ${COMPARE_MAX}`;
    el.trayItems.innerHTML = list.map((sku) => { const p = bySku(sku); return `<li class="hk-compare-tray__item"><span class="hk-compare-tray__thumb"><img src="${IMG}${p.img}" alt="" width="413" height="488"></span><span class="hk-compare-tray__name">${esc(p.name)}</span><button type="button" class="hk-compare-tray__remove" data-plp-compare-remove="${sku}" aria-label="Remove ${esc(p.name)} from compare"><span class="material-symbols-rounded" aria-hidden="true">close</span></button></li>`; }).join('');
    const cats = new Set(list.map((sku) => bySku(sku).cat));
    el.trayNote.textContent = list.length < 2 ? 'Add one more product to compare.' : cats.size > 1 ? 'Different categories: only shared details are compared.' : '';
    const go = $('[data-plp-compare-go]');
    go.setAttribute('aria-disabled', String(list.length < 2));
  }
  el.tray.addEventListener('click', (e) => {
    const r = e.target.closest('[data-plp-compare-remove]');
    if (r) { toggleCompare(r.dataset.plpCompareRemove); const f = $('[data-plp-compare-remove]', el.tray) || el.resultsTitle; f.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-plp-compare-clear]')) { session.set('hk-plp-compare', []); syncCompare(); toast('Compare list cleared.'); el.resultsTitle.focus({ preventScroll: true }); return; }
    const go = e.target.closest('[data-plp-compare-go]');
    if (go) {
      if (go.getAttribute('aria-disabled') === 'true') { toast('Add at least two products to compare.', { type: 'info' }); return; }
      location.href = 'compare.html';
    }
  });

  const desktop = window.matchMedia('(min-width: 1024px)');
  const assistSlot = $('[data-plp-assist]');
  if (assistSlot && window.HK && window.HK.assistHTML) assistSlot.innerHTML = window.HK.assistHTML({ variant: 'sidebar', pose: 'mrs-waist', title: 'Need help finding the right gift?', text: 'Our team can suggest products that suit your requirements.', cta: 'Get gifting assistance', message: 'Hello HAK Plus, I\'d like help finding corporate gifts.' });
  const placeForm = () => {
    if (desktop.matches) { if (el.drawer.open) el.drawer.close(); if (el.form.parentElement !== el.sidebar) el.sidebar.insertBefore(el.form, assistSlot && assistSlot.parentElement === el.sidebar ? assistSlot : null); } else if (el.form.parentElement !== el.drawerBody) el.drawerBody.appendChild(el.form);
  };
  function updateDrawer() {
    const s = live();
    const n = results(s).length;
    el.drawerCount.textContent = n;
    const k = selectedCount(s);
    el.drawerSel.textContent = k ? `(${k})` : '';
    $$('[data-plp-sort]', el.drawer).forEach((sel) => { sel.value = s.sort; });
    $('[data-plp-drawer-apply]').disabled = false;
  }
  let applied = false;
  el.filterBtn.addEventListener('click', () => {
    draft = clone(state); applied = false;
    updateFilters(); updateDrawer();
    window.HK.openDialog(el.drawer, el.filterBtn);
  });
  $('[data-plp-drawer-close]').addEventListener('click', () => el.drawer.close());
  $('[data-plp-drawer-clear]').addEventListener('click', () => { const next = blank(); next.cat = state.cat; next.q = state.q; next.sort = draft.sort; next.view = state.view; draft = next; updateFilters(); updateDrawer(); });
  $('[data-plp-drawer-apply]').addEventListener('click', () => { const next = draft; applied = true; draft = null; el.drawer.close(); commit(next); });
  el.drawer.addEventListener('close', () => { if (!applied) { draft = null; updateFilters(); } applied = false; });
  desktop.addEventListener('change', placeForm);

  const SUB_ALIAS = { 'a5-notebooks': ['notebooks', 'a5'], 'a6-notebooks': ['notebooks'], pens: ['metal-pens,plastic-pens,eco-pens'], cooler: ['cooler-bags'], 'electronic-accessories': ['computer-accessories,personal-gadgets'] }; 
  $$('a[data-route^="category"], a[data-route="categories"], a[data-route="products"]').forEach((a) => {
    const [, cat, sub] = a.dataset.route.split('/');
    const p = new URLSearchParams();
    if (cat && catBySlug[cat]) p.set('category', cat);
    if (sub) { const al = SUB_ALIAS[sub]; p.set('sub', al ? al[0] : sub); if (al && al[1]) p.set('size', al[1]); }
    a.href = `products.html${p.toString() ? `?${p}` : ''}`;
    a.removeAttribute('data-route');
  });
  const goSearch = (v) => { if (v && v.trim()) location.href = `products.html?q=${encodeURIComponent(v.trim())}`; };
  $$('[data-hk-search]').forEach((wrap) => {
    const input = $('input[type="search"]', wrap);
    if (!input) return;
    if (state.q && wrap.closest('header')) input.value = state.q;
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const active = input.getAttribute('aria-activedescendant');
      const opt = active && document.getElementById(active);
      e.preventDefault(); e.stopImmediatePropagation();
      if (opt && opt.dataset.href) { location.href = opt.dataset.href; return; }
      goSearch(opt && opt.dataset.value ? opt.dataset.value : input.value);
    }, true);
    const panel = $('[role="listbox"]', wrap);
    if (panel) panel.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o && o.dataset.value) { e.stopImmediatePropagation(); if (o.dataset.href) location.href = o.dataset.href; else goSearch(o.dataset.value); } }, true);
  });

  function load() {
    el.grid.hidden = false;
    el.grid.setAttribute('aria-busy', 'true');
    el.grid.classList.toggle('hk-plp-grid--list', state.view === 'list');
    try { if (new URLSearchParams(location.search).get('cards') === '3') sessionStorage.setItem('hk-proto-cards', '3'); el.grid.classList.toggle('hk-plp-grid--3', sessionStorage.getItem('hk-proto-cards') === '3'); } catch (e) {  }
    if (window.HK && HK.commerce && HK.commerce.protoPanel) HK.commerce.protoPanel(); 
    el.grid.innerHTML = skeleton(8);
    el.empty.hidden = true; el.error.hidden = true; el.pages.hidden = true;
    el.count.textContent = 'Loading products…';
    if (demo === 'loading') return;
    setTimeout(() => {
      if (demo === 'error') { el.grid.hidden = true; el.grid.setAttribute('aria-busy', 'false'); el.error.hidden = false; el.count.textContent = ''; return; }
      render({ announce: false });
      syncCompare();
      const back = session.get('hk-plp-return', null);
      if (back && back.url === location.search && history.state && history.state.plp) window.scrollTo(0, back.y);
    }, 350);
  }
  $('[data-plp-retry]').addEventListener('click', () => {
    const p = new URLSearchParams(location.search); p.delete('demo');
    location.href = `products.html${p.toString() ? `?${p}` : ''}`;
  });
  renderIntro(); renderTypes();
  buildFilters();
  updateFilters();
  renderChips();
  placeForm();
  history.replaceState({ plp: true }, '', location.href);
  load();
})();
