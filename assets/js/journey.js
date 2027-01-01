(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const C = window.HK_CATALOGUE || null;
  const CM = HK.commerce || null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const session = {
    get(k, f) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } },
  };
  const product = (sku) => (C ? C.products.find((p) => p.sku === sku) : null);
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const first = (v) => (Array.isArray(v) ? v[0] : v) || null;

  function syncCounts() {
    const c = session.get('hk-cart-v1', null); if (!c) return;
    const put = (sel, name, n) => $$(sel).forEach((a) => {
      a.dataset.count = n; a.setAttribute('aria-label', `${name}, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = $('.hk-tool__badge', a); if (b) b.textContent = n;
    });
    put('[data-hk-cart-link]', 'Cart', (c.lines || []).length);
    put('[data-hk-quote-link]', 'Quote basket', (c.quotes || []).length);
  }
  HK.syncCounts = syncCounts;

  function dialog(id, cls, labelId) {
    let d = document.getElementById(id);
    if (!d) {
      d = document.createElement('dialog'); d.id = id; d.className = `hk-dialog ${cls}`;
      d.setAttribute('aria-labelledby', labelId);
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-hj-close]')) d.close(); });
    }
    return d;
  }

  const PAIRS = {
    drinkware: ['HK0107', 'HK0459', 'HK539', 'HK0052'], 
    gadgets: ['HK530', 'HK538', 'HK0107', 'HK0459'], 
    stationery: ['HK0459', 'HK0107', 'HK466', 'HK0432'], 
    bags: ['HK0432', 'HK0449', 'HK0107', 'HK0459'], 
    apparel: ['HK0052', 'HK0432', 'HK0449'], 
    lanyards: ['HK538', 'HK0459', 'HK0107'], 
    promotional: ['HK0459', 'HK0052', 'HK538'], 
    kids: ['HK0356', 'HK0052', 'HK295'], 
  };
  function pickAddOns(sku, skip) {
    if (!C) return [];
    const me = product(sku) || {};
    const ok = (p) => p && p.stock === 'in' && p.price != null && !['custom', 'quote', 'variant'].includes(p.type) && p.sku !== sku && !skip.has(p.sku) && p.cat !== 'gift-sets';
    const out = (PAIRS[me.cat] || []).map((x) => product(x)).filter(ok);
    C.products.filter((p) => ok(p) && p.cat !== me.cat && !out.some((x) => x.sku === p.sku || x.cat === p.cat))
      .filter((p, i, all) => all.findIndex((x) => x.cat === p.cat) === i).forEach((p) => out.push(p));
    return out.slice(0, 3);
  }
  function addOns(line) {
    const inCart = new Set(((CM ? CM.cart.load() : { lines: [] }).lines || []).map((l) => l.sku));
    return pickAddOns(line.sku, inCart);
  }
  HK.addOnsFor = (sku) => (C ? (() => pickAddOns(sku, new Set()).map((p) => ({ sku: p.sku, name: p.name, img: imgOf(p), price: CM ? CM.net(p.price) : p.price, colour: first(p.colours), methods: Array.isArray(p.method) ? p.method : p.method ? [p.method] : [] })))() : []);
  HK.addOnQty = (sku, qty) => { if (!CM) return qty; const r = CM.record(sku); const pk = CM.pack(r); const n = Math.max(Number(qty) || 0, CM.minQty(r)); return pk ? Math.ceil(n / pk.size) * pk.size : n; };
  const pcs = (n, one = 'piece', many = 'pieces') => `${num(n)} ${Number(n) === 1 ? one : many}`;
  function lineItems(l) {
    const by = {}; 
    const put = (c, z, n) => { if (!(Number(n) > 0)) return; const x = by[c || ''] || (by[c || ''] = { qty: 0, sizes: [] }); x.qty += Number(n); if (z) x.sizes.push(`${/^W-/.test(z) && CM ? CM.sizeText(z) : String(z).toUpperCase()} ${num(n)}`); };
    const cf = l.config || {};
    if (l.rs && Array.isArray(l.rs.variants)) l.rs.variants.forEach((v) => put(v.colour, v.size, v.qty));
    else if (cf.split && Object.keys(cf.split).length) Object.entries(cf.split).forEach(([k, n]) => { const [c, z] = k.split('|'); put(c, z, n); });
    else if (!l.gs) put(l.colour, l.size, l.qty);
    const cs = Object.keys(by).filter(Boolean);
    const areas = l.gs && Array.isArray(l.gs.items) ? l.gs.items.filter((x) => x.branded).flatMap((x) => (x.areas || x.positions || []).map((a) => ({ ...a, label: `${x.name}, ${String(a.label).toLowerCase()}`, sizeLabel: a.sizeLabel || a.size }))) : l.rs && Array.isArray(l.rs.areas) ? l.rs.areas : l.branding && Array.isArray(cf.areas) ? cf.areas : [];
    const print = areas.map((a) => ({ label: a.label || a.name, value: [a.methodLabel || a.method, a.sizeLabel].filter(Boolean).join(', ') })).filter((x) => x.label && x.value);
    return [
      l.gs && Array.isArray(l.gs.items) ? { label: 'Products', value: l.gs.items.map((x) => x.name).filter(Boolean).join(', ') } : null,
      cs.length ? { label: cs.length > 1 ? 'Colours' : 'Colour', colours: cs.map((c) => ({ id: c, label: (HK.colourOf(c) || {}).label || c, note: by[c].sizes.length ? `(${by[c].sizes.join(', ')})` : cs.length > 1 ? num(by[c].qty) : '' })) } : by[''] && by[''].sizes.length ? { label: 'Sizes', value: by[''].sizes.join(', ') } : null,
      Array.isArray(cf.facts) && cf.facts.length ? { label: 'Options', value: cf.facts.join(', ') } : null,
      ...(print.length ? print : l.branding ? [{ label: 'Printing', value: [l.branding.method, l.branding.position].filter(Boolean).join(', ') }] : [{ label: 'Printing', value: 'No printing' }]),
      l.packaging && l.packaging !== 'standard' ? { label: 'Packaging', value: (CM && CM.PACKAGING && CM.PACKAGING[l.packaging]) || l.packaging } : null,
    ];
  }
  function lineAmount(l, lines) {
    const p = product(l.sku); if (!p) return null;
    const q = Number(l.qty); const inB = (v) => (v == null ? null : CM ? CM.inBasis(v, l.vatIncl) : v);
    if (l.gs) { const pt = l.gs.print; return l.gs.unit == null ? null : (inB(l.gs.unit) + (pt ? inB(pt.each) : 0)) * q + (pt ? inB(pt.setup || 0) : 0); }
    if (l.config) return l.unit == null ? null : inB(l.unit) * q;
    if (l.sample) return (l.unitPrice != null ? inB(l.unitPrice) : CM ? CM.net(p.price) : p.price) * q;
    const r = CM ? CM.record(l.sku) : null; const n = lines.filter((x) => x.sku === l.sku && !x.sample && !x.gs && !x.config).reduce((t, x) => t + Number(x.qty), 0) || q;
    const band = CM ? CM.tierAt(r, n) : null;
    const unit = band ? band.unit : l.rs && l.rs.unit != null ? inB(l.rs.unit) : p.price == null ? null : CM ? CM.net(p.price) : p.price;
    if (unit == null) return null;
    const areas = l.rs && Array.isArray(l.rs.areas) ? l.rs.areas.length : 0;
    const pt = CM && (areas || l.branding) ? (CM.printTiers(r) || []).filter((x) => n >= x.min).pop() : null;
    const rates = (CM && CM.rates && CM.rates()) || {}; const own = l.rs && l.rs.print; 
    return (own ? inB(own.setup || 0) : 0) + (unit + (own ? inB(own.each) : pt ? pt.unit * (areas || 1) : 0) + ((l.packaging && l.packaging !== 'standard' && (rates.packaging || {})[l.packaging]) || 0) + ((l.card && l.card.on && rates.card) || 0)) * q;
  }
  function linePic(l, p) {
    const cs = l.rs && Array.isArray(l.rs.variants) ? [...new Set(l.rs.variants.filter((v) => Number(v.qty) > 0).map((v) => v.colour))] : [l.colour];
    const g = (((window.HK_PRODUCTS || {}).details || {})[l.sku] || {}).gallery || []; const hit = cs.length === 1 && cs[0] ? g.find((x) => x.colour === cs[0] && !x.proto && !x.video) : null;
    return hit ? hit.src : imgOf(p);
  }
  function showAdded(o) {
    const p = product(o.line.sku); if (!p) return;
    const quote = o.list === 'quotes';
    const extra = quote || o.line.sample || o.line.config || o.line.rs || o.line.gs ? [] : addOns(o.line); 
    const all = CM ? CM.cart.load()[quote ? 'quotes' : 'lines'] || [] : []; const has = (id) => id && all.some((x) => x.id === id);
    const now = all.find((x) => x.id === o.line.id) || o.line; const top = has(now.addonOf) ? all.find((x) => x.id === now.addonOf) : now;
    const samePack = (a, b) => a.sample && b.sample && a.pack && b.pack && a.pack.id === b.pack.id;
    const rest = all.filter((l, i) => product(l.sku) && l.id !== top.id && !has(l.addonOf) && !samePack(l, top) && all.findIndex((x) => x === l || samePack(x, l)) === i);
    const hidden = quote || (HK.pricesHidden && HK.pricesHidden());
    const price = (list) => { if (hidden || list.some((l) => HK.pricesHidden({ sku: l.sku }))) return ''; const v = list.map((l) => lineAmount(l, all)); const sum = v.some((x) => x == null) ? null : Math.round(v.reduce((t, x) => t + x, 0) * 100) / 100; return `<p class="hk-added__price"${sum != null && C.demoPrices ? ' data-demo' : ''}>${sum != null ? HK.aed(sum) : 'On request'}</p>`; };
    const block = (l, open) => {
      const x = product(l.sku); const kit = l.sample && l.pack ? all.filter((y) => samePack(y, l)) : null; const name = kit ? l.pack.name : x.name; const id = `added-d-${l.id}`;
      const adds = all.filter((y) => y.addonOf === l.id && product(y.sku));
      const edit = l.gs && window.HK_GIFTSUITE ? HK_GIFTSUITE.editHref(l, quote) : !l.config && !l.sample && !quote && l.rs ? `product.html?sku=${encodeURIComponent(x.sku)}&line=${encodeURIComponent(l.id)}` : '';
      const facts = kit ? [{ label: 'Products', value: kit.map((y) => (product(y.sku) || {}).name).filter(Boolean).join(', ') }] : lineItems(l); const table = HK.attrsHTML(facts);
      return `<li class="hk-added__product">
          <div class="hk-added__item"><img src="${kit ? imgOf(x) : linePic(l, x)}" alt="" width="413" height="488"><div class="hk-added__main"><p class="hk-added__name">${esc(name)}</p><p class="hk-added__fact">${kit ? '1 kit' : l.gs || l.kit ? pcs(l.qty, 'set', 'sets') : pcs(l.qty)}</p><div class="hk-added__tools">${table ? `<button type="button" class="hk-added__toggle" data-hk-line-more aria-expanded="${open}" aria-controls="${esc(id)}">Details<span class="sr-only">: ${esc(name)}</span>${icon('expand_more')}</button>` : ''}${edit ? `<a class="hk-link hk-added__edit" href="${edit}">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> ${esc(name)}</span></a>` : ''}</div></div>${price(kit || [l])}</div>
          ${table ? `<div id="${esc(id)}"${open ? '' : ' hidden'}>${table}</div>` : ''}
          ${adds.length ? `<div class="hk-added__along"><p class="hk-added__sub">Add-ons</p><ul class="hk-added__list" role="list">${adds.map((y) => `<li><img src="${imgOf(product(y.sku))}" alt="" width="413" height="488"><div><p class="hk-added__more-name">${esc(product(y.sku).name)}</p><p class="hk-added__fact">${esc([pcs(y.qty), y.branding ? y.branding.method : ''].filter(Boolean).join(', '))}</p></div>${price([y])}</li>`).join('')}</ul></div>` : ''}
        </li>`;
    };
    const title = quote ? 'Added to your quote basket' : o.updated ? 'Cart item updated' : 'Added to your cart';
    const d = dialog('added-drawer', 'hk-dialog--drawer hk-added', 'added-title');
    d.innerHTML = `<div class="hk-dialog__header"><h2 class="hk-dialog__title" id="added-title">${icon('check_circle')}<span>${title}</span></h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hj-close aria-label="Close">${icon('close')}</button></div>
      <div class="hk-dialog__body">
        <ul class="hk-added__products" role="list">${block(top, true)}</ul>
        ${rest.length ? `<section class="hk-added__rest" aria-labelledby="added-rest"><h3 class="hk-added__more-title" id="added-rest">Also in your ${quote ? 'quote basket' : 'cart'}</h3><ul class="hk-added__products" role="list">${rest.map((l) => block(l, false)).join('')}</ul></section>` : ''}
        ${extra.length ? `<section class="hk-added__more" aria-labelledby="added-more" data-demo><h3 class="hk-added__more-title" id="added-more">Complete your gift</h3><ul class="hk-added__list" role="list">${extra.map((x) => `<li><img src="${imgOf(x)}" alt="" width="413" height="488" loading="lazy"><div><a class="hk-added__more-name" href="product.html?sku=${encodeURIComponent(x.sku)}">${esc(x.name)}</a><p class="hk-added__fact">${HK.aed(x.price)}</p></div><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-added-add="${esc(x.sku)}" data-added-for="${esc(o.line.id)}">Add<span class="sr-only"> ${esc(x.name)} to your cart</span></button></li>`).join('')}</ul></section>` : ''}
        <p class="sr-only" role="status" data-added-live></p>
      </div>
      <div class="hk-dialog__footer hk-added__footer">${quote ? '<a class="hk-btn" href="quote.html">View quote basket</a>' : '<a class="hk-btn hk-btn--secondary" href="cart.html">View cart</a><a class="hk-btn hk-btn--accent" href="checkout.html">Checkout</a>'}<button type="button" class="hk-btn hk-btn--ghost" data-hj-close>Continue shopping</button></div>`;
    if (!d.open) d.showModal();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-added-add]'); if (!b || !CM || b.getAttribute('aria-disabled') === 'true') return;
    const p = product(b.dataset.addedAdd); if (!p) return;
    const c = CM.cart.load();
    const main = c.lines.find((l) => l.id === b.dataset.addedFor); const pk = CM.pack(CM.record(p.sku)); const min = Math.max(main ? Number(main.qty) : 1, CM.minQty(CM.record(p.sku))); const n = pk ? Math.ceil(min / pk.size) * pk.size : min;
    c.lines.push({ id: `a${Date.now().toString(36)}`, sku: p.sku, colour: first(p.colours), qty: n, branding: null, packaging: 'standard', ...(main ? { addonOf: main.id } : {}) });
    CM.cart.save(c); syncCounts();
    b.setAttribute('aria-disabled', 'true'); b.innerHTML = `${icon('check')}Added`;
    $('[data-added-live]').textContent = `${p.name} added to your cart, ${num(n)} ${n === 1 ? 'piece' : 'pieces'}.`;
  });
  document.addEventListener('hk:added', (e) => { syncCounts(); if (C) showAdded(e.detail); });

  HK.loader = (text = 'Your Giftmate is getting things ready…') => {
    const el = document.createElement('div');
    el.className = 'hk-loader'; el.setAttribute('role', 'status'); el.hidden = true;
    el.innerHTML = `<div class="hk-loader__card">${HK.giftmateMotion('gifts')}<span class="hk-spinner" aria-hidden="true"></span><p class="hk-loader__text"></p></div>`;
    document.body.appendChild(el);
    const t = setTimeout(() => { el.hidden = false; $('.hk-loader__text', el).textContent = text; }, 500);
    return () => { clearTimeout(t); el.remove(); };
  };

  const SAMPLE_CONCEPTS = [{ id: 'C-0124', name: 'Quotation for DHH' }, { id: 'C-0112', name: 'Onboarding pack for a tech start-up' }];
  HK.saveToConcept = (line) => {
    const d = dialog('concept-dialog', 'hk-added', 'concept-add-title');
    const head = `<div class="hk-dialog__header"><h2 class="hk-dialog__title" id="concept-add-title">Save as draft</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hj-close aria-label="Close">${icon('close')}</button></div>`;
    const here = `${location.pathname.split('/').pop()}${location.search}`;
    const signedIn = CM && CM.account().signedIn;
    if (!signedIn) {
      d.innerHTML = `${head}<div class="hk-dialog__body"><p>Sign in to save products in a draft. A draft groups products for one customer or event, and you can come back to it at any time.</p></div>
        <div class="hk-dialog__footer"><a class="hk-btn hk-btn--secondary" href="register.html">Create an account</a><a class="hk-btn" href="login.html?next=${encodeURIComponent(here)}">Sign in</a></div>`;
      d.showModal(); return;
    }
    const acc = session.get('hk-account-v1', null);
    const queued = session.get('hk-account-add-concepts', []);
    const list = (acc ? acc.concepts.filter((c) => c.status === 'open') : SAMPLE_CONCEPTS).concat(queued.filter((q) => q.isNew).map((q) => ({ id: q.id, name: q.name })));
    d.innerHTML = `${head}<form method="dialog" novalidate data-concept-add><div class="hk-dialog__body hk-concept-add">
        <p class="hk-concept-add__what"><strong>${esc(line.name)}</strong><br>${esc(line.summary)}</p>
        <fieldset data-demo><legend class="hk-label">Choose a draft</legend>${list.map((c, i) => `<label class="hk-check"><input type="radio" name="concept" value="${esc(c.id)}"${i === 0 ? ' checked' : ''}><span>${esc(c.name)}</span></label>`).join('')}<label class="hk-check"><input type="radio" name="concept" value="new"${list.length ? '' : ' checked'}><span>New draft</span></label></fieldset>
        <div class="hk-field" data-concept-new${list.length ? ' hidden' : ''}><label class="hk-label" for="concept-add-name">Draft name</label><input class="hk-input" id="concept-add-name" maxlength="60" autocomplete="off" aria-describedby="concept-add-err"><p class="hk-field-msg hk-field-msg--error" id="concept-add-err" hidden>${icon('error')}<span>Enter a name for the draft.</span></p></div>
      </div><div class="hk-dialog__footer"><button type="button" class="hk-btn hk-btn--secondary" data-hj-close>Cancel</button><button type="submit" class="hk-btn">Save product</button></div></form>`;
    const form = $('[data-concept-add]', d); const box = $('[data-concept-new]', form); const name = $('#concept-add-name', form);
    const chosen = () => form.elements.concept.value;
    form.addEventListener('change', () => { box.hidden = chosen() !== 'new'; if (!box.hidden) name.focus(); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isNew = chosen() === 'new'; const label = isNew ? name.value.trim() : (list.find((c) => c.id === chosen()) || {}).name;
      if (isNew && !label) { $('#concept-add-err').hidden = false; name.setAttribute('aria-invalid', 'true'); name.focus(); return; }
      const id = isNew ? `C-${Date.now().toString().slice(-5)}` : chosen();
      const q = session.get('hk-account-add-concepts', []);
      q.push({ id, name: label, isNew, line: { id: `p${Date.now().toString(36)}`, sku: line.sku, colour: line.colour, qty: line.qty, branding: line.branding || 'To be confirmed', design: line.design || 'Artwork to follow', sell: null } });
      session.set('hk-account-add-concepts', q);
      d.innerHTML = `${head}<div class="hk-dialog__body"><div class="hk-alert hk-alert--success" role="status" tabindex="-1">${icon('check_circle')}<div class="hk-alert__body"><p>${esc(line.name)} saved to “${esc(label)}”.</p></div></div></div><div class="hk-dialog__footer"><button type="button" class="hk-btn hk-btn--secondary" data-hj-close>Continue shopping</button><a class="hk-btn" href="saved-concepts.html?id=${encodeURIComponent(id)}">View concept</a></div>`;
      $('[tabindex="-1"]', d).focus();
    });
    d.showModal();
  };

  const KEY = 'hk-cookie-choice';
  function cookieBar(force) {
    if (HK.store.get(KEY, null) && !force) return;
    if ($('[data-cookie-bar]')) return;
    const saved = HK.store.get(KEY, {}) || {};
    const sw = (k, title, text) => `<div class="hk-cookie__opt"><div><p class="hk-cookie__opt-title" id="ck-${k}">${title}</p><p class="hk-cookie__opt-text">${text}</p></div><button type="button" class="hk-switch" role="switch" data-hk-bound="1" aria-checked="${!!saved[k]}" aria-labelledby="ck-${k}" data-cookie="${k}"><span class="hk-switch__track"></span></button></div>`;
    const el = document.createElement('section');
    el.className = 'hk-cookie'; el.setAttribute('data-cookie-bar', ''); el.setAttribute('aria-label', 'Cookie choices');
    el.innerHTML = `<div class="hk-container hk-cookie__inner">
        <p class="hk-cookie__text">We use essential cookies to run this website. With your permission we also use analytics and marketing cookies. <a class="hk-link" href="#" data-route="cookie-policy">Cookie policy</a></p>
        <div class="hk-cookie__settings" id="cookie-settings" hidden>${sw('analytics', 'Analytics cookies', 'Help us see which pages and products are useful.')}${sw('marketing', 'Marketing cookies', 'Show you relevant HAK Plus offers on other websites.')}</div>
        <div class="hk-cookie__actions"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" aria-expanded="false" aria-controls="cookie-settings" data-cookie-more>Settings</button><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-cookie-do="reject">Reject non-essential</button><button type="button" class="hk-btn hk-btn--sm" data-cookie-do="accept">Accept all</button></div>
      </div>`;
    document.body.appendChild(el);
    document.body.classList.add('has-cookie-bar');
    const size = () => document.documentElement.style.setProperty('--hk-cookie-h', `${el.offsetHeight}px`);
    size(); window.addEventListener('resize', size);
    const done = (v) => { HK.store.set(KEY, { ...v, at: new Date().toISOString() }); el.remove(); document.body.classList.remove('has-cookie-bar'); window.removeEventListener('resize', size); };
    el.addEventListener('click', (e) => {
      const s = e.target.closest('[data-cookie]');
      if (s) { s.setAttribute('aria-checked', String(s.getAttribute('aria-checked') !== 'true')); return; }
      if (e.target.closest('[data-cookie-more]')) {
        const b = e.target.closest('[data-cookie-more]'); const open = b.getAttribute('aria-expanded') !== 'true';
        $('#cookie-settings').hidden = !open; b.setAttribute('aria-expanded', String(open));
        if (open) { b.textContent = 'Save my choices'; b.dataset.cookieDo = 'save'; b.removeAttribute('data-cookie-more'); size(); }
        return;
      }
      const a = e.target.closest('[data-cookie-do]'); if (!a) return;
      const on = (k) => $(`[data-cookie="${k}"]`, el).getAttribute('aria-checked') === 'true';
      done(a.dataset.cookieDo === 'accept' ? { analytics: true, marketing: true } : a.dataset.cookieDo === 'reject' ? { analytics: false, marketing: false } : { analytics: on('analytics'), marketing: on('marketing') });
    });
  }
  HK.cookieBar = cookieBar;

  const OFFER = { title: 'Your offer headline goes here', text: 'A short line about the offer goes here.', code: 'SAMPLE-CODE' };
  function offerPopup() {
    const S = window.HK_SETTINGS;
    if (!S || !S.on('offerPopup') || !S.on('promoCode') || S.type() === 'guest' || session.get('hk-offer-seen', false)) return;
    if (/(login|register|checkout|confirmation|quote)/.test(location.pathname.split('/').pop())) return;
    if ($('[data-cookie-bar]') || $('dialog[open]')) return;
    const acc = CM ? CM.account() : null; const email = (acc && acc.contact && acc.contact.email) || '';
    session.set('hk-offer-seen', true);
    const d = dialog('offer-dialog', 'hk-dialog--lg hk-offer', 'offer-title');
    const close = `<button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close hk-offer__close" data-hj-close aria-label="Close">${icon('close')}</button>`;
    d.innerHTML = `<div class="hk-offer__pic"><img src="assets/images/banners/offer-special.webp" alt="" width="1400" height="490" decoding="async"></div>
      <div class="hk-offer__body" data-demo>
        <h2 class="hk-offer__title" id="offer-title" tabindex="-1">${OFFER.title}</h2>
        <p class="hk-offer__text">${OFFER.text}</p>
        <form class="hk-offer__form" novalidate>
          <div class="hk-field"><label class="hk-label" for="offer-email">Email address</label><input class="hk-input" id="offer-email" name="email" type="email" autocomplete="email" required value="${esc(email)}"></div>
          <button type="submit" class="hk-btn hk-btn--accent">Unlock code</button>
          <button type="button" class="hk-btn hk-btn--ghost" data-hj-close>No thanks</button>
        </form>
      </div>${close}`;
    $('form', d).addEventListener('submit', (e) => {
      e.preventDefault();
      if (HK.checkFields(e.target).length) { $('#offer-email').focus(); return; }
      try { sessionStorage.setItem('hk-offer-code', OFFER.code); } catch (err) {  }
      $('.hk-offer__body', d).innerHTML = `<h2 class="hk-offer__title" id="offer-title" tabindex="-1">Here is your code</h2>
        <p class="hk-offer__code">${OFFER.code}</p>
        <p class="hk-offer__text">Enter it in the promo code box in your cart.</p>
        <div class="hk-offer__form"><a class="hk-btn hk-btn--accent" href="cart.html">Go to cart</a><button type="button" class="hk-btn hk-btn--ghost" data-hj-close>Continue browsing</button></div>`;
      $('#offer-title').focus();
    });
    d.showModal(); $('#offer-title').focus();
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-cookie-do]')) setTimeout(offerPopup, 400); });

  syncCounts();
  cookieBar();
  offerPopup();
})();
