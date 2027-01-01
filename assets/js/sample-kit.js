(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  const S = window.HK_SAMPLE;
  const root = document.querySelector('[data-sample-kit]');
  if (!C || !S || !window.HK || !root) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const exVat = () => ['corporate', 'reseller'].includes(S.account().type);
  const net = (v) => (exVat() ? Math.round((v / 1.05) * 100) / 100 : v);
  const hiddenPrices = () => HK.pricesHidden();
  const aed = (v) => (hiddenPrices() ? '' : HK.aed(v));
  const each = (o) => (hiddenPrices() ? '' : `${o.discount ? `<s>${aed(net(o.listPrice))}</s> ` : ''}${aed(net(o.price))} each`);
  const { RULES, PRICING, raw, json } = S;

  const BOOKING_URL = null;
  const PAGE_SIZE = 12;

  let odoo = []; 
  let kit = S.kitStore.load(); 
  const pick = {}; 
  let cat = ''; let query = ''; let availOnly = false; let shown = PAGE_SIZE;
  let issues = []; let notice = null; 
  let focusSku = ''; 
  const params = new URLSearchParams(location.search);

  const optOf = (sku) => odoo.find((o) => o.sku === sku);
  const varOf = (o, id) => (o ? o.variants.find((v) => v.id === (id || '')) : null);
  const colourLabel = (c) => (c && C.colours[c] ? C.colours[c].label : '');
  const sizeLabel = (s) => (s && C.labels && C.labels.sizes && C.labels.sizes[s]) || (s ? String(s).toUpperCase() : '');
  const variantLabel = (o, id) => { const v = varOf(o, id); if (!v) return ''; return [o.colours.length > 1 ? colourLabel(v.colour) : '', v.size ? `size ${sizeLabel(v.size)}` : ''].filter(Boolean).join(', '); };
  const keyOf = (k) => `${k.sku}|${k.variant || ''}`;
  const single = (k) => !k.pack; 
  const lineOf = (sku, variant) => kit.find((k) => single(k) && k.sku === sku && (k.variant || '') === (variant || ''));
  const packUnits = (sku) => kit.reduce((s, k) => s + (k.pack && k.sku === sku ? k.qty : 0), 0);
  const packDef = (id) => S.PACKS.find((p) => p.id === id);
  const packInKit = (id) => kit.some((k) => k.pack === id);
  const units = (sku) => kit.reduce((s, k) => s + (k.sku === sku ? k.qty : 0), 0);
  const totalUnits = () => kit.reduce((s, k) => s + k.qty, 0);
  const productCount = () => new Set(kit.map((k) => k.sku)).size;
  const subtotal = () => kit.reduce((s, k) => { const o = optOf(k.sku); return s + (o ? net(o.price) * k.qty : 0); }, 0);
  const listSubtotal = () => kit.reduce((s, k) => { const o = optOf(k.sku); return s + (o ? net(o.listPrice) * k.qty : 0); }, 0);
  const needsOptions = (o) => o.sizes.length > 0; 
  const singleVariant = (o) => (o.variants.length === 1 ? o.variants[0].id : null);
  const imgOf = (o, variant) => { const v = varOf(o, variant); const f = (v && v.colour && o.colourImg && o.colourImg[v.colour]) || o.img; return f.startsWith('../') ? `assets/images/${f.slice(3)}` : C.imagePath + f; };
  const catLabel = (slug) => (C.categories.find((c) => c.slug === slug) || {}).label || slug;
  const saveKit = () => S.kitStore.save(kit);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const countText = (products, samples) => `${plural(products, 'product', 'products')} · ${plural(samples, 'sample', 'samples')}`;
  const ofMax = (n) => (RULES.kitMax ? `${n} of ${RULES.kitMax} samples` : plural(n, 'sample', 'samples')); 
  const cartStore = () => json.get('hk-cart-v1', { lines: [] });
  const cartSamples = () => { const ed = new Set(kit.map((k) => k.fromCart).filter(Boolean)); return (cartStore().lines || []).filter((l) => l.sample && !ed.has(l.id)); };
  const cartRegular = () => (cartStore().lines || []).filter((l) => !l.sample);
  const cartSampleUnits = (sku) => cartSamples().reduce((s, l) => s + (l.sku === sku ? Number(l.qty) : 0), 0);

  function room(o, variant, draft) {
    const qtyOf = (v) => (draft ? (draft[v || ''] || 0) : ((lineOf(o.sku, v) || {}).qty || 0));
    const productUnits = draft ? Object.values(draft).reduce((a, b) => a + b, 0) + packUnits(o.sku) : units(o.sku);
    const kitUnits = totalUnits() - units(o.sku) + productUnits;
    const limits = [];
    if (RULES.maxScope === 'product') limits.push(o.max - productUnits);
    if (o.variantMax) limits.push(o.variantMax - qtyOf(variant));
    if (RULES.kitMax) limits.push(RULES.kitMax - kitUnits);
    return Math.max(0, Math.min(...limits));
  }
  const per = (o) => (o.sizes.length ? 'option' : 'colour');
  function limitText(o) {
    if (RULES.maxScope === 'variant') return `Maximum ${o.variantMax} per ${per(o)}`;
    return `Maximum ${o.max} per product${o.variantMax && o.variantMax < o.max ? `, ${o.variantMax} per ${per(o)}` : ''}`;
  }
  const maxReached = (o) => (RULES.kitMax && totalUnits() >= RULES.kitMax ? `Your sample kit is full (maximum ${RULES.kitMax} samples).` : 'Maximum sample quantity reached.');

  function setQty(sku, variant, qty) {
    const o = optOf(sku); if (!o) return;
    const line = lineOf(sku, variant);
    const cur = line ? line.qty : 0;
    let q = Math.max(0, Math.round(Number(qty)) || 0);
    let capped = false;
    if (q > cur + room(o, variant)) { q = cur + room(o, variant); capped = true; }
    if (line) { if (q === 0) kit = kit.filter((k) => k !== line); else line.qty = q; }
    else if (q > 0) kit.push({ sku, variant: variant || '', qty: q });
    notice = null; saveKit(); refresh(sku);
    if (capped) announce(maxReached(o), true);
  }

  const live = $('[data-sk-live]');
  let liveT;
  function announce(msg, now) {
    clearTimeout(liveT);
    const say = () => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = msg; }); };
    if (now) say(); else liveT = setTimeout(say, 700); 
  }

  const signDlg = $('#sk-signin-dialog');
  const ctx = () => { const p = new URLSearchParams(); ['sku', 'colour'].forEach((k) => { if (params.get(k)) p.set(k, params.get(k)); }); const q = p.toString(); return `sample-kit.html${q ? `?${q}` : ''}`; };
  const SIGNIN = {
    signedout: { pose: 'couple-hands', title: 'Sign in to order your samples', text: 'Your sample kit is kept. Sign in or register to continue.', label: 'Sign in' },
    expired: { pose: 'mrs-waist', title: 'Your session has expired', text: 'Sign in again to continue. The samples you chose are kept.', label: 'Sign in again' },
  };
  function guard(opener) {
    const a = S.account();
    if (a.state === 'ok') return true;
    const g = SIGNIN[a.state] || SIGNIN.signedout;
    HK.closeDialog('sk-sheet'); HK.closeDialog('sk-request-dialog'); HK.closeDialog('sk-opt-dialog');
    $('[data-sk-signin]').innerHTML = `<div class="hk-empty hk-sk-signin__body">${HK.giftmateHTML(g.pose, 'feature', { cls: 'hk-empty__giftmate', eager: true })}<h2 class="hk-empty__title" id="sk-signin-title">${g.title}</h2><p class="hk-empty__text">${g.text}</p><div class="hk-empty__actions"><a class="hk-btn" href="login.html?next=${encodeURIComponent(ctx())}">${g.label}</a>${a.state === 'expired' ? '' : '<a class="hk-btn hk-btn--secondary" href="register.html">Register</a>'}</div></div>`;
    const visible = opener && opener.isConnected && opener.offsetParent ? opener : $('[data-sk-open-sheet]');
    HK.openDialog(signDlg, visible);
    return false;
  }

  const grid = $('[data-sk-grid]');
  const stateBox = $('[data-sk-state]');
  const countEl = $('[data-sk-count]');
  const chips = $('[data-sk-filter]');
  const qInput = $('#sk-q');
  const clearBtn = $('[data-sk-clear]');
  const more = $('[data-sk-more]');
  const availBox = $('[data-sk-avail]');

  function skeleton() {
    stateBox.innerHTML = `<ul class="hk-sk-grid hk-sk-grid--loading" role="list" aria-hidden="true">${'<li class="hk-sk-skel"><span class="hk-skeleton hk-skeleton--media"></span><span class="hk-skeleton hk-skeleton--text"></span><span class="hk-skeleton hk-skeleton--text"></span></li>'.repeat(6)}</ul><p class="sr-only" role="status">Loading samples…</p>`;
  }
  function stateHTML(ic, title, text, actions = '') {
    return `<div class="hk-empty hk-sk-empty"><span class="hk-empty__icon" aria-hidden="true">${icon(ic, 'icon-32')}</span><p class="hk-empty__title">${title}</p><p class="hk-empty__text">${text}</p>${actions ? `<div class="hk-empty__actions">${actions}</div>` : ''}</div>`;
  }
  const matches = (o) => {
    if (cat && o.cat !== cat) return false;
    if (availOnly && !o.available) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return o.name.toLowerCase().includes(q) || o.sku.toLowerCase().includes(q);
  };

  function renderChips() {
    const cats = [...new Set(odoo.map((o) => o.cat))];
    if (cat && !cats.includes(cat)) cat = '';
    const count = (c) => (c ? odoo.filter((o) => o.cat === c).length : odoo.length);
    chips.innerHTML = [['', 'All samples'], ...cats.map((c) => [c, catLabel(c)])]
      .map(([v, l]) => `<button type="button" class="hk-tab" role="tab" id="sk-tab-${esc(v || 'all')}" aria-selected="${v === cat}" aria-controls="sk-panel" tabindex="${v === cat ? 0 : -1}" data-sk-cat="${esc(v)}">${esc(l)} <span class="hk-tab__count"><span class="sr-only">(</span>${count(v)}<span class="sr-only"> ${count(v) === 1 ? 'product' : 'products'})</span></span></button>`).join('');
    chips.closest('.hk-sk-tabs').hidden = cats.length < 2;
    $('#sk-panel').setAttribute('aria-labelledby', `sk-tab-${cat || 'all'}`);
    availBox.hidden = !odoo.some((o) => !o.available);
  }

  function actionSpec(o) {
    const noteId = `sk-n-${o.sku.toLowerCase()}`;
    const n = kit.reduce((s, k) => s + (single(k) && k.sku === o.sku ? k.qty : 0), 0);
    if (!o.available) return { kind: 'sample', disabled: true, label: 'Unavailable', note: 'Not available as a sample at the moment.', noteId };
    if (needsOptions(o)) {
      if (n) {
        const lines = kit.filter((k) => single(k) && k.sku === o.sku).map((k) => `${variantLabel(o, k.variant)} × ${k.qty}`).join('; ');
        return { kind: 'sample', label: 'Edit selection', note: `In your kit: ${lines}${room(o) ? '' : `. ${maxReached(o)}`}`, noteAlert: !room(o), noteId };
      }
      return { kind: 'sample', label: 'Choose options', note: `Choose colour and size. ${limitText(o)}`, noteId };
    }
    const pk = pick[o.sku] || singleVariant(o) || null;
    const cl = o.colours.length > 1 ? colourLabel(pk) : '';
    const who = `${o.name}${cl ? `, ${cl}` : ''}`;
    const others = kit.filter((k) => k.sku === o.sku && (k.pack || k.variant !== pk)).map((k) => (k.pack ? `${packDef(k.pack).name} ${k.qty}` : `${colourLabel(k.variant)} ${k.qty}`));
    const also = others.length ? ` · Also in your kit: ${others.join(', ')}` : '';
    const line = pk != null ? lineOf(o.sku, pk) : null;
    if (line) {
      const r = room(o, pk);
      return { kind: 'sample', qty: line.qty, max: line.qty + r, atMax: !r, noteId, noteAlert: !r,
        note: `${cl ? `${cl} · ` : ''}${r ? limitText(o) : maxReached(o)}${also}`,
        qtyLabel: `Sample quantity, ${who}`, incLabel: `Add one ${who}`, decLabel: line.qty === 1 ? `Remove ${who} from your sample kit` : `Remove one ${who}` };
    }
    if (pk == null) return { kind: 'sample', disabled: true, label: 'Choose colour', note: `Select a colour above. ${limitText(o)}${also}`, noteId };
    if (!(varOf(o, pk) || {}).available) return { kind: 'sample', disabled: true, label: 'Unavailable', note: `${cl} is not available as a sample.${also}`, noteId };
    if (!room(o, pk)) return { kind: 'sample', disabled: true, note: `${maxReached(o)}${also}`, noteAlert: true, noteId };
    return { kind: 'sample', note: `${cl ? `${cl} · ` : ''}${limitText(o)}${also}`, noteId };
  }
  function cardHTML(o) {
    const pk = pick[o.sku] || null;
    const colourAvail = (c) => o.variants.some((v) => v.colour === c && v.available);
    return HK.productCard({
      sku: o.sku, name: o.name, href: `product.html?sku=${encodeURIComponent(o.sku)}`, img: imgOf(o, pk || singleVariant(o)), badges: [],
      colours: o.colours.length > 1 ? o.colours.map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex, stock: colourAvail(c) ? undefined : 'out' })) : [],
      selected: pk,
      price: o.discount ? { type: 'promo', value: o.price, was: o.listPrice } : { type: 'fixed', value: o.price },
      stock: o.available ? 'in' : 'out', action: actionSpec(o), actionName: o.name,
    }, { variant: 'compact', id: `sk-${o.sku.toLowerCase()}`, wishlist: false, swatchMax: 12, swatchAttrs: `data-sk-sw="${esc(o.sku)}"`, cls: `${units(o.sku) ? 'is-in-kit' : ''}${o.sku === focusSku ? ' is-focus' : ''}` });
  }
  function keepFocus(box, fn) {
    const a = document.activeElement;
    let sel = null;
    if (a && box.contains(a)) {
      const k = a.closest('[data-key]'); const scope = k ? `[data-key="${CSS.escape(k.dataset.key)}"] ` : '';
      if (a.matches('[data-sk-step], [data-sk-line-step]')) sel = `${scope}[${a.matches('[data-sk-step]') ? 'data-sk-step' : 'data-sk-line-step'}="${a.dataset.skStep || a.dataset.skLineStep}"]`;
      else if (a.matches('[data-sk-qty], [data-sk-line-qty]')) sel = `${scope}${a.matches('[data-sk-qty]') ? '[data-sk-qty]' : '[data-sk-line-qty]'}`;
      else if (a.matches('[data-sk-add]')) sel = '[data-sk-add]';
      else if (a.matches('[data-sk-line-edit]')) sel = `${scope}[data-sk-line-edit]`;
      else if (a.matches('[data-sk-cart], [data-sk-request]')) sel = a.matches('[data-sk-cart]') ? '[data-sk-cart]' : '[data-sk-request]';
    }
    fn();
    if (!sel) return;
    const t = $(sel, box) || $('[data-sk-qty], [data-sk-add]', box) || $('[data-sk-line-step="down"]', box) || $('[data-sk-sum-title]', box); 
    if (t) { if (t === box && !box.hasAttribute('tabindex')) box.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }
  function updateCard(sku) {
    const li = $(`.hk-shop-card[data-sku="${CSS.escape(sku)}"]`, grid); const o = optOf(sku);
    if (!li || !o) return;
    const wrap = $('.hk-shop-card__cta-wrap', li);
    keepFocus(wrap, () => { wrap.innerHTML = HK.actionHTML(actionSpec(o), o.name); });
    li.classList.toggle('is-in-kit', units(sku) > 0);
    const img = $('.hk-shop-card__img:not(.hk-shop-card__img--alt)', li);
    if (img && !needsOptions(o)) { const src = imgOf(o, pick[sku] || singleVariant(o)); if (!img.src.endsWith(src)) img.src = src; }
  }
  function renderGrid() {
    const list = odoo.filter(matches);
    const page = list.slice(0, shown);
    grid.innerHTML = page.map(cardHTML).join('');
    HK.init(grid);
    stateBox.innerHTML = '';
    if (!odoo.length) {
      stateBox.innerHTML = stateHTML('inventory_2', 'No samples available right now', 'Please check again later, or ask our sales team which products can be sampled.', '<button type="button" class="hk-btn hk-btn--secondary" data-sk-meeting>Book a meeting</button><a class="hk-btn hk-btn--secondary" href="contact.html" data-unless="meeting">Contact us</a>');
    } else if (!list.length) {
      const where = cat ? ` in ${catLabel(cat)}` : '';
      const filtered = availOnly && !query;
      stateBox.innerHTML = stateHTML('search_off', query ? `No samples match “${esc(query)}”${where}` : filtered ? `No available samples${where}` : `No samples${where}`, query ? 'Check the spelling or search by SKU, for example HK91.' : 'Try another category or show unavailable samples too.', `${query ? '<button type="button" class="hk-btn hk-btn--secondary" data-sk-clear-search>Clear search</button>' : ''}${availOnly ? '<button type="button" class="hk-btn hk-btn--secondary" data-sk-avail-off>Show all availability</button>' : ''}${cat ? '<button type="button" class="hk-btn hk-btn--secondary" data-sk-all>Show all samples</button>' : ''}`);
    }
    const n = list.length;
    countEl.textContent = odoo.length ? `${plural(n, 'product', 'products')}${query ? ` for “${query}”` : ''}${cat ? ` in ${catLabel(cat)}` : ''}` : '';
    more.hidden = n <= shown;
    $('[data-sk-more-btn]').textContent = `Show more samples (${n - page.length} more)`;
  }

  function selectCat(b, focus) {
    cat = b.dataset.skCat; shown = PAGE_SIZE;
    $$('[data-sk-cat]', chips).forEach((x) => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    $('#sk-panel').setAttribute('aria-labelledby', b.id);
    if (focus) b.focus();
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    renderGrid();
  }
  chips.addEventListener('click', (e) => { const b = e.target.closest('[data-sk-cat]'); if (b) selectCat(b, false); });
  chips.addEventListener('keydown', (e) => {
    const all = $$('[data-sk-cat]', chips); const i = all.indexOf(document.activeElement); if (i < 0) return;
    const rtl = getComputedStyle(chips).direction === 'rtl';
    const map = { [rtl ? 'ArrowLeft' : 'ArrowRight']: i + 1, [rtl ? 'ArrowRight' : 'ArrowLeft']: i - 1, Home: 0, End: all.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault(); selectCat(all[(map[e.key] + all.length) % all.length], true);
  });
  $('input', availBox).addEventListener('change', (e) => { availOnly = e.target.checked; shown = PAGE_SIZE; renderGrid(); });
  let qT;
  const runSearch = () => { query = qInput.value.trim(); clearBtn.hidden = !qInput.value; shown = PAGE_SIZE; renderGrid(); };
  qInput.addEventListener('input', () => { clearBtn.hidden = !qInput.value; clearTimeout(qT); qT = setTimeout(runSearch, 250); });
  $('[data-sk-search]').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(qT); runSearch(); });
  const clearSearch = () => { qInput.value = ''; runSearch(); qInput.focus(); };
  clearBtn.addEventListener('click', clearSearch);
  $('[data-sk-more-btn]').addEventListener('click', () => {
    const before = $$('.hk-shop-card', grid).length; shown += PAGE_SIZE; renderGrid();
    const first = $$('.hk-shop-card', grid)[before]; if (first) $('.hk-shop-card__name a', first).focus();
  });
  stateBox.addEventListener('click', (e) => {
    if (e.target.closest('[data-sk-clear-search]')) clearSearch();
    if (e.target.closest('[data-sk-all]')) { cat = ''; renderChips(); renderGrid(); }
    if (e.target.closest('[data-sk-avail-off]')) { availOnly = false; $('input', availBox).checked = false; renderGrid(); }
    if (e.target.closest('[data-sk-retry]')) load();
  });

  grid.addEventListener('click', (e) => {
    const li = e.target.closest('.hk-shop-card'); if (!li) return;
    const sku = li.dataset.sku; const o = optOf(sku); if (!o) return;
    if (e.target.closest('.hk-swatch')) { setTimeout(() => syncPick(li), 0); return; }
    const add = e.target.closest('[data-sk-add]');
    if (add) {
      if (needsOptions(o) && o.available) { openOptions(sku, add); return; }
      const pk = pick[sku] || singleVariant(o);
      if (add.getAttribute('aria-disabled') === 'true') {
        if (pk == null && o.available) { const sw = $('.hk-swatch[tabindex="0"]', li); if (sw) sw.focus(); announce('Choose a colour first.', true); }
        return;
      }
      setQty(sku, pk, 1);
      HK.toast(`${o.name}${o.colours.length > 1 ? `, ${colourLabel(pk)}` : ''} added to your sample kit.`, { type: 'success' });
      return;
    }
    const st = e.target.closest('[data-sk-step]');
    const pk = pick[sku] || singleVariant(o);
    if (st && st.getAttribute('aria-disabled') !== 'true' && pk != null) {
      const line = lineOf(sku, pk);
      setQty(sku, pk, (line ? line.qty : 0) + (st.dataset.skStep === 'up' ? 1 : -1));
    } else if (st) announce(maxReached(o), true);
  });
  grid.addEventListener('keyup', (e) => { const sw = e.target.closest('.hk-swatch'); if (sw && /Arrow|Enter| /.test(e.key)) syncPick(sw.closest('.hk-shop-card')); });
  grid.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-sk-qty]'); if (!inp) return;
    const sku = inp.closest('.hk-shop-card').dataset.sku; const o = optOf(sku);
    setQty(sku, pick[sku] || singleVariant(o), inp.value);
  });
  function syncPick(li) {
    if (!li) return;
    const s = $('.hk-swatch[aria-checked="true"]', li); if (!s) return;
    const o = optOf(li.dataset.sku);
    if (o && needsOptions(o)) { openOptions(o.sku, $('[data-sk-add]', li), s.dataset.colour); return; } 
    pick[li.dataset.sku] = s.dataset.colour;
    updateCard(li.dataset.sku);
  }

  const packsBox = $('[data-sk-packs]');
  const packParts = (p) => p.items.map(([sku, variant]) => ({ sku, variant, o: optOf(sku) }));
  function packState(p) {
    const parts = packParts(p);
    if (packInKit(p.id)) return { in: true, note: 'In your sample kit' };
    if (parts.some((x) => !x.o || !x.o.available || !(varOf(x.o, x.variant) || {}).available)) return { off: true, label: 'Unavailable', note: 'Not all products are available at the moment.' };
    const left = RULES.kitMax ? Math.max(0, RULES.kitMax - totalUnits()) : Infinity;
    if (left < parts.length) return { off: true, note: `This kit needs ${parts.length} places. You have ${left || 'none'} left.` };
    if (parts.some((x) => !room(x.o, x.variant))) return { off: true, note: 'A product in this kit is at its sample maximum.' };
    return { note: packCount(parts.length) };
  }
  function renderPacks() {
    const list = S.PACKS.filter((p) => packParts(p).every((x) => x.o)); 
    packsBox.closest('section').hidden = !list.length;
    keepPackFocus(() => {
      packsBox.innerHTML = list.map((p) => {
        const parts = packParts(p); const st = packState(p); const id = `sk-pack-${p.id}`;
        const total = parts.reduce((s, x) => s + net(x.o.price), 0);
        return `<li class="hk-sk-pack${st.in ? ' is-in-kit' : ''}" aria-labelledby="${id}" data-demo>
          <div class="hk-sk-pack__media">${parts.map((x) => `<img src="${imgOf(x.o, x.variant)}" alt="" width="160" height="160" loading="lazy" decoding="async">`).join('')}</div>
          <div class="hk-sk-pack__body">
            <h3 class="hk-sk-pack__name" id="${id}">${esc(p.name)}</h3>
            <ul class="hk-sk-pack__items">${parts.map((x) => `<li>${esc(x.o.name)}${colourLabel(x.variant) ? `, ${esc(colourLabel(x.variant))}` : ''}</li>`).join('')}</ul>
            ${hiddenPrices() ? HK.loginPriceHTML() : `<p class="hk-sk-pack__price">${aed(total)} <span class="hk-vat">${HK.vatLabel()}</span></p>`}
            <button type="button" class="hk-btn hk-btn--secondary hk-btn--block" data-pack-btn="${esc(p.id)}" aria-describedby="${id}-note"${st.off ? ' aria-disabled="true"' : ''}>${st.in ? 'Remove kit' : st.label || 'Add kit'}<span class="sr-only">: ${esc(p.name)}</span></button>
            <p class="hk-help hk-sk-pack__note" id="${id}-note">${st.note}</p>
          </div>
        </li>`;
      }).join('');
    });
  }
  function keepPackFocus(fn) {
    const a = document.activeElement; const id = a && packsBox.contains(a) ? a.dataset.packBtn : null; fn();
    const t = id && $(`[data-pack-btn="${CSS.escape(id)}"]`, packsBox); if (t) t.focus({ preventScroll: true });
  }
  function removePack(id) { kit = kit.filter((k) => k.pack !== id); notice = null; saveKit(); refresh(); HK.toast(`${packDef(id).name} removed from your sample kit.`); }
  packsBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pack-btn]'); if (!b) return;
    const p = packDef(b.dataset.packBtn); const st = packState(p);
    if (st.in) { removePack(p.id); return; }
    if (st.off) { announce(st.note, true); return; }
    p.items.forEach(([sku, variant]) => kit.push({ sku, variant, qty: 1, pack: p.id }));
    notice = null; saveKit(); refresh();
    HK.toast(`${p.name} added to your sample kit.`, { type: 'success' });
  });

  const optDlg = $('#sk-opt-dialog');
  const optBody = $('[data-sk-opt-body]');
  let opt = null; 
  function openOptions(sku, opener, colour) {
    const o = optOf(sku); if (!o) return;
    const draft = {}; kit.filter((k) => single(k) && k.sku === sku).forEach((k) => { draft[k.variant] = k.qty; });
    const firstAvail = (o.variants.find((v) => v.available) || o.variants[0]).colour;
    opt = { sku, colour: colour && o.colours.includes(colour) ? colour : (kit.find((k) => k.sku === sku) ? varOf(o, kit.find((k) => k.sku === sku).variant).colour : firstAvail), draft };
    renderOptions();
    optDlg.classList.toggle('hk-dialog--sheet', matchMedia('(max-width: 639px)').matches);
    HK.openDialog(optDlg, opener);
  }
  function renderOptions(focusSel) {
    const o = optOf(opt.sku); const d = opt.draft;
    const sum = Object.values(d).reduce((a, b) => a + b, 0);
    const colourAvail = (c) => o.variants.some((v) => v.colour === c && v.available);
    const rows = o.variants.filter((v) => (v.colour || null) === (opt.colour || null)).map((v) => {
      const q = d[v.id] || 0; const r = room(o, v.id, d); const id = `sk-opt-${v.id.replace(/[^a-z0-9]/gi, '-')}`;
      const who = `${o.name}, ${variantLabel(o, v.id)}`;
      return `<li class="hk-sk-opt__row${v.available ? '' : ' is-unavailable'}" data-opt="${esc(v.id)}">
        <span class="hk-sk-opt__size" id="${id}-l">${esc(sizeLabel(v.size) || colourLabel(v.colour))}</span>
        ${v.available ? `<div class="hk-stepper hk-sk-opt__stepper"><button type="button" class="hk-stepper__btn" data-opt-step="down" aria-label="Remove one ${esc(who)}"${q ? '' : ' aria-disabled="true"'}>${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" type="number" inputmode="numeric" min="0" max="${q + r}" value="${q}" aria-label="Sample quantity, ${esc(who)}" data-opt-qty><button type="button" class="hk-stepper__btn" data-opt-step="up" aria-label="Add one ${esc(who)}"${r ? '' : ' aria-disabled="true"'}>${icon('add', 'icon-20')}</button></div>` : `<span class="hk-sk-opt__na">${icon('block', 'icon-20')}Unavailable</span>`}
      </li>`;
    }).join('');
    const chosen = Object.entries(d).filter(([, q]) => q > 0).map(([v, q]) => `${esc(variantLabel(o, v))} × ${q}`).join(' · ');
    const left = room(o, null, d);
    optBody.innerHTML = `<div class="hk-sk-opt__product"><img src="${imgOf(o, opt.colour)}" alt="" width="72" height="72"><div><p class="hk-sk-opt__name">${esc(o.name)}</p><p class="hk-sk-opt__meta"><span class="sr-only">Product code </span>${esc(o.sku)} · Unbranded sample</p><p class="hk-sk-opt__meta">${each(o)}</p></div></div>
      ${o.colours.length > 1 ? `<div class="hk-sk-opt__group"><p class="hk-sk-opt__legend" id="sk-opt-colour-l">Colour: <strong>${esc(colourLabel(opt.colour))}</strong></p>${HK.swatchesHTML(o.colours.map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex, stock: colourAvail(c) ? undefined : 'out' })), { label: `Colour for ${o.name}`, selected: opt.colour, attrs: 'data-opt-swatches' })}</div>` : ''}
      <div class="hk-sk-opt__group"><p class="hk-sk-opt__legend" id="sk-opt-size-l">${o.sizes.length ? 'Sizes and quantities' : 'Quantity'}</p><ul class="hk-sk-opt__rows" role="list" aria-labelledby="sk-opt-size-l">${rows}</ul></div>
      <p class="hk-help hk-sk-opt__room${left ? '' : ' is-alert'}" aria-live="polite">${left ? `${limitText(o)}. You can add ${plural(left, 'more sample', 'more samples')} of this product.` : maxReached(o)}</p>
      ${chosen ? `<p class="hk-sk-opt__chosen"><span class="hk-text-secondary">Your selection:</span> ${chosen}</p>` : ''}`;
    $('[data-sk-opt-total]').innerHTML = `<span>${plural(sum, 'sample', 'samples')}</span><strong>${aed(net(o.price) * sum)}</strong>`;
    HK.init(optBody);
    if (focusSel) { const t = $(focusSel, optBody); if (t) t.focus(); }
  }
  optBody.addEventListener('click', (e) => {
    if (!opt) return;
    const sw = e.target.closest('.hk-swatch');
    if (sw) { setTimeout(() => { const s = $('.hk-swatch[aria-checked="true"]', optBody); if (s && s.dataset.colour !== opt.colour) { opt.colour = s.dataset.colour; renderOptions(`.hk-swatch[data-colour="${CSS.escape(opt.colour)}"]`); } }, 0); return; }
    const st = e.target.closest('[data-opt-step]'); if (!st) return;
    const v = st.closest('[data-opt]').dataset.opt;
    if (st.getAttribute('aria-disabled') === 'true') { if (st.dataset.optStep === 'up') announce(maxReached(optOf(opt.sku)), true); return; }
    opt.draft[v] = Math.max(0, (opt.draft[v] || 0) + (st.dataset.optStep === 'up' ? 1 : -1));
    renderOptions(`[data-opt="${CSS.escape(v)}"] [data-opt-step="${st.dataset.optStep}"]`);
  });
  optBody.addEventListener('keyup', (e) => { if (e.target.closest('.hk-swatch') && /Arrow/.test(e.key)) { const s = $('.hk-swatch[aria-checked="true"]', optBody); if (s && opt && s.dataset.colour !== opt.colour) { opt.colour = s.dataset.colour; renderOptions(`.hk-swatch[data-colour="${CSS.escape(opt.colour)}"]`); } } });
  optBody.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-opt-qty]'); if (!inp || !opt) return;
    const v = inp.closest('[data-opt]').dataset.opt; const o = optOf(opt.sku);
    const want = Math.max(0, Math.round(Number(inp.value)) || 0); const cur = opt.draft[v] || 0;
    opt.draft[v] = Math.min(want, cur + room(o, v, opt.draft));
    if (opt.draft[v] < want) announce(maxReached(o), true);
    renderOptions(`[data-opt="${CSS.escape(v)}"] [data-opt-qty]`);
  });
  $('[data-sk-opt-confirm]').addEventListener('click', () => {
    if (!opt) return;
    const o = optOf(opt.sku);
    const before = kit.filter((k) => single(k) && k.sku === opt.sku).length;
    const fromCart = kit.filter((k) => single(k) && k.sku === opt.sku && k.fromCart).map((k) => k.fromCart); 
    kit = kit.filter((k) => k.pack || k.sku !== opt.sku);
    o.variants.forEach((v) => { const q = opt.draft[v.id] || 0; if (q > 0) kit.push({ sku: o.sku, variant: v.id, qty: q, ...(fromCart.length ? { fromCart: fromCart.shift() } : {}) }); });
    const n = units(o.sku);
    notice = null; saveKit(); refresh(o.sku);
    HK.closeDialog(optDlg);
    HK.toast(n ? `${o.name}: ${plural(n, 'sample', 'samples')} in your kit.` : `${o.name} removed from your sample kit.`, { type: n || !before ? 'success' : 'info' });
    opt = null;
  });
  optDlg.addEventListener('close', () => { opt = null; }); 

  const sums = $$('[data-sk-sum]');
  function noticeHTML() {
    if (!notice) return '';
    return `<div class="hk-alert${notice.type === 'info' ? '' : ` hk-alert--${notice.type}`} hk-sk-notice" role="${notice.type === 'warning' ? 'alert' : 'status'}" tabindex="-1" data-sk-notice>${icon(notice.type === 'success' ? 'check_circle' : notice.type === 'info' ? 'edit' : 'error')}<div class="hk-alert__body"><p class="hk-alert__title">${esc(notice.title)}</p>${notice.lines.length ? `<ul>${notice.lines.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${notice.actions ? `<div class="hk-sk-notice__actions">${notice.actions}</div>` : ''}</div></div>`;
  }
  const packItems = (id) => kit.filter((k) => k.pack === id).map((k) => ({ k, o: optOf(k.sku) })).filter((x) => x.o);
  const packPrice = (list) => list.reduce((s, { k, o }) => s + net(o.price) * k.qty, 0);
  const packCount = (n) => (RULES.kitMax ? `Counts as ${n} of ${RULES.kitMax} samples` : plural(n, 'sample', 'samples'));
  function packLineHTML(id, where) {
    const def = packDef(id); const list = packItems(id); const lid = `${where}-pack-${id}`;
    return `<li class="hk-sk-line hk-sk-line--pack" data-pack-line="${esc(id)}" aria-labelledby="${lid}-n">
        <img class="hk-sk-line__img" src="${imgOf(list[0].o, list[0].k.variant)}" alt="" width="56" height="56" loading="lazy" decoding="async">
        <div class="hk-sk-line__info">
          <p class="hk-sk-line__name" id="${lid}-n" data-demo>${esc(def.name)}</p>
          ${list[0].k.fromCart ? '<p class="hk-sk-line__meta"><span class="hk-badge hk-badge--brand">From your cart</span></p>' : ''}
          <ul class="hk-sk-line__contents" role="list" aria-label="Contents">${list.map(({ k, o }) => `<li>${esc(o.name)}${colourLabel(k.variant) ? `, ${esc(colourLabel(k.variant))}` : ''}</li>`).join('')}</ul>
          <p class="hk-help hk-sk-line__help">${packCount(list.length)}</p>
        </div>
        <div class="hk-sk-line__side">
          <span class="hk-sk-line__price">${aed(packPrice(list))}</span>
          <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost" data-pack-remove="${esc(id)}" aria-label="Remove ${esc(def.name)} from your sample kit">${icon('delete', 'icon-20')}</button>
        </div>
      </li>`;
  }
  function summaryHTML(where) {
    const n = totalUnits(); const products = productCount();
    const head = where === 'aside' ? `<div class="hk-sk-sum__head"><div class="hk-sk-sum__heading"><h2 class="hk-order-sum__title" id="sk-sum-title" tabindex="-1" data-sk-sum-title>Your sample kit<span class="sr-only">, ${plural(n, 'sample', 'samples')}</span></h2>${n ? `<p class="hk-sk-sum__meta">${plural(products, 'product', 'products')} · ${ofMax(n)}</p>` : ''}</div><span class="hk-badge hk-sk-sum__count" aria-hidden="true">${n}</span></div>` : `<p class="${n ? 'hk-sk-sum__meta hk-sk-sum__meta--sheet' : 'sr-only'}" tabindex="-1" data-sk-sum-title>${plural(products, 'product', 'products')} · ${ofMax(n)}</p>`;
    const issueBox = issues.length ? `<div class="hk-alert hk-alert--warning hk-sk-issues" role="alert">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">Check your sample kit</p><ul>${issues.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div>` : '';
    if (n && !odoo.length) return `${head}<p class="hk-sk-sum__empty">${plural(n, 'sample is', 'samples are')} kept. They appear here once the sample catalogue loads.</p>${actionsHTML(true)}`;
    if (!n) return `${head}${noticeHTML()}${issueBox}<div class="hk-sk-start">${HK.giftmateHTML('mrs-waist', 'support')}<div class="hk-sk-start__body"><p class="hk-sk-start__title">Let’s build your sample kit</p><p class="hk-sk-start__text">Select products to try before placing a bulk order.</p></div></div>${actionsHTML(true)}`;
    const lines = kit.map((k, i) => {
      if (k.pack) return kit.findIndex((x) => x.pack === k.pack) === i ? packLineHTML(k.pack, where) : ''; 
      const o = optOf(k.sku); if (!o) return '';
      const vl = variantLabel(o, k.variant); const v = varOf(o, k.variant) || {};
      const who = `${o.name}${vl ? `, ${vl}` : ''}`;
      const id = `${where}-${k.sku}-${k.variant || 'x'}`.toLowerCase().replace(/[^a-z0-9-]/g, '-'); const r = room(o, k.variant);
      return `<li class="hk-sk-line" data-key="${esc(keyOf(k))}" aria-labelledby="${id}-n">
        <img class="hk-sk-line__img" src="${imgOf(o, k.variant)}" alt="" width="56" height="56" loading="lazy" decoding="async">
        <div class="hk-sk-line__info">
          <p class="hk-sk-line__name" id="${id}-n">${esc(o.name)}</p>
          <p class="hk-sk-line__meta"><span class="sr-only">Product code </span>${esc(o.sku)}${o.colours.length > 1 && v.colour ? ` · ${HK.swatchDot(v.colour)}${esc(colourLabel(v.colour))}` : ''}${v.size ? ` · Size ${esc(sizeLabel(v.size))}` : ''}${k.fromCart ? ' · <span class="hk-badge hk-badge--brand">From your cart</span>' : ''}</p>
          <p class="hk-help hk-sk-line__help${r ? '' : ' is-alert'}" id="${id}-h">${r ? limitText(o) : maxReached(o)}${hiddenPrices() ? '' : ` · ${each(o)}`}</p>
          ${needsOptions(o) ? `<button type="button" class="hk-link hk-link--btn hk-sk-line__edit" data-sk-line-edit aria-haspopup="dialog">Edit<span class="sr-only"> ${esc(who)}</span></button>` : ''}
        </div>
        <div class="hk-sk-line__side">
          <span class="hk-sk-line__price">${aed(net(o.price) * k.qty)}</span>
          <div class="hk-stepper hk-sk-line__stepper">
            <button type="button" class="hk-stepper__btn" data-sk-line-step="down" aria-label="${k.qty === 1 ? `Remove ${esc(who)} from your sample kit` : `Remove one ${esc(who)}`}">${icon(k.qty === 1 ? 'delete' : 'remove', 'icon-20')}</button>
            <input class="hk-stepper__input" type="number" inputmode="numeric" min="0" max="${k.qty + r}" value="${k.qty}" aria-label="Sample quantity, ${esc(who)}" aria-describedby="${id}-h" data-sk-line-qty>
            <button type="button" class="hk-stepper__btn" data-sk-line-step="up" aria-label="Add one ${esc(who)}"${r ? '' : ' aria-disabled="true"'}>${icon('add', 'icon-20')}</button>
          </div>
        </div>
      </li>`;
    }).join('');
    const disc = listSubtotal() - subtotal();
    const tax = `, ${HK.vatLabel()}`;
    return `${head}${noticeHTML()}${issueBox}<ul class="hk-sk-lines" role="list">${lines}</ul>
      <div class="hk-sk-sum__foot">
        ${hiddenPrices() ? HK.loginPriceHTML() : `<dl class="hk-sk-sum__total">
          ${disc > 0.004 ? `<div class="hk-sk-sum__row"><dt>Samples at list price</dt><dd>${aed(listSubtotal())}</dd></div><div class="hk-sk-sum__row"><dt>Sample discount</dt><dd>−${aed(disc)}</dd></div>` : ''}
          <div class="hk-cost__total"><dt>Samples subtotal<small>${plural(n, 'sample', 'samples')}${tax}</small></dt><dd>${aed(subtotal())}</dd></div>
          <div class="hk-sk-sum__row"><dt>Delivery</dt><dd>${PRICING.delivery != null ? aed(PRICING.delivery) : RULES.payment ? 'Calculated at checkout' : 'Confirmed by our team'}</dd></div>
        </dl>`}
        <p class="hk-order-sum__note">${RULES.payment ? 'You pay for your samples at checkout.' : 'Our sales team confirms the final pricing and delivery after your request.'}</p>
        ${actionsHTML(false)}
      </div>`;
  }
  function actionsHTML(empty) {
    const dis = empty ? ' aria-disabled="true"' : '';
    return `<div class="hk-sk-actions">
      ${RULES.payment 
        ? `<button type="button" class="hk-btn hk-btn--accent hk-btn--lg hk-btn--block" data-sk-cart${dis}>${icon('add_shopping_cart')}<span>Add samples to cart</span></button>`
        : `<button type="button" class="hk-btn hk-btn--accent hk-btn--lg hk-btn--block" data-sk-request aria-haspopup="dialog"${dis}>${icon('send')}<span>Request samples</span></button>`}
      <p class="hk-field-msg hk-field-msg--error" data-sk-act-err role="alert" hidden></p>
      ${empty ? '' : `<p class="hk-sk-assist"><a class="hk-link--editorial" href="${esc(HK.waHref('Hello HAK Plus, I need help choosing product samples.'))}" target="_blank" rel="noopener">Need help choosing samples?<span class="sr-only"> Chat with our sales team on WhatsApp (opens in a new tab)</span>${icon('arrow_forward', 'icon-dir')}</a></p>`}
    </div>`;
  }
  function renderSummaries() {
    sums.forEach((box) => keepFocus(box, () => { box.innerHTML = summaryHTML(box.dataset.skSum); }));
    const n = totalUnits();
    $('#sk-sheet-title').innerHTML = `Your sample kit<span class="sr-only">, ${plural(n, 'sample', 'samples')}</span> <span class="hk-badge hk-sk-sum__count" aria-hidden="true">${n}</span>`;
    $('[data-sk-bar-count]').textContent = n ? plural(n, 'sample', 'samples') : 'Your sample kit is empty';
    $('[data-sk-bar-total]').textContent = n ? aed(subtotal()) : '';
  }
  function refresh(changedSku) {
    renderSummaries(); renderPacks();
    if (changedSku && !RULES.kitMax) updateCard(changedSku); else $$('.hk-shop-card', grid).forEach((li) => updateCard(li.dataset.sku));
    const n = totalUnits();
    announce(n ? `Sample kit: ${plural(productCount(), 'product', 'products')}, ${ofMax(n)}${hiddenPrices() ? '' : `, ${aed(subtotal())}`}.` : 'Your sample kit is empty.');
  }
  sums.forEach((box) => {
    box.addEventListener('click', (e) => {
      const pr = e.target.closest('[data-pack-remove]');
      if (pr) { removePack(pr.dataset.packRemove); const t = $('[data-sk-line-step="down"], [data-pack-remove]', box) || $('[data-sk-sum-title]', box); if (t) t.focus(); return; }
      const li = e.target.closest('[data-key]');
      if (li) {
        const i = li.dataset.key.indexOf('|'); const sku = li.dataset.key.slice(0, i); const variant = li.dataset.key.slice(i + 1); const line = lineOf(sku, variant);
        const st = e.target.closest('[data-sk-line-step]');
        if (st) {
          if (st.getAttribute('aria-disabled') === 'true') { announce(maxReached(optOf(sku)), true); return; }
          setQty(sku, variant, line.qty + (st.dataset.skLineStep === 'up' ? 1 : -1)); return;
        }
        if (e.target.closest('[data-sk-line-edit]')) { HK.closeDialog('sk-sheet'); openOptions(sku, $(`[data-key="${CSS.escape(li.dataset.key)}"] [data-sk-line-edit]`, $('[data-sk-sum="aside"]')) || $('[data-sk-open-sheet]'), (varOf(optOf(sku), variant) || {}).colour); return; }
      }
      if (e.target.closest('[data-sk-notice-close]')) { notice = null; renderSummaries(); const t = $('[data-sk-sum-title]', box); if (t) t.focus(); return; }
      if (e.target.closest('[data-sk-cart]')) addToCart(e.target.closest('[data-sk-cart]'));
      if (e.target.closest('[data-sk-request]')) openRequest(e.target.closest('[data-sk-request]'));
    });
    box.addEventListener('change', (e) => {
      const inp = e.target.closest('[data-sk-line-qty]'); if (!inp) return;
      const key = inp.closest('[data-key]').dataset.key; const i = key.indexOf('|');
      setQty(key.slice(0, i), key.slice(i + 1), inp.value);
    });
  });
  $('[data-sk-open-sheet]').addEventListener('click', (e) => HK.openDialog('sk-sheet', e.currentTarget));

  function dropBrokenPacks() {
    const broken = S.PACKS.filter((p) => packInKit(p.id) && kit.filter((k) => k.pack === p.id).length < p.items.length);
    kit = kit.filter((k) => !k.pack || (packDef(k.pack) && !broken.some((p) => p.id === k.pack)));
    return broken.map((p) => p.name);
  }
  async function revalidate() {
    let a;
    try { a = await S.checkAccess(); } catch (err) { return { ok: false, reason: 'network' }; }
    if (a.state !== 'ok') return { ok: false, reason: 'account' };
    let fresh;
    try { fresh = await S.fetchCatalogue(); } catch (err) { return { ok: false, reason: 'network' }; }
    const found = [];
    const oldOdoo = odoo;
    kit = kit.filter((k) => {
      const o = fresh.find((x) => x.sku === k.sku); const was = oldOdoo.find((x) => x.sku === k.sku) || {}; const name = was.name || k.sku;
      if (!o) { found.push(`${name} is no longer available as a sample and was removed.`); return false; }
      const v = varOf(o, k.variant);
      if (!o.available || !v || !v.available) { const vl = variantLabel(o, k.variant); found.push(`${name}${vl ? `, ${vl},` : ''} is no longer available and was removed.`); return false; }
      return true;
    });
    odoo = fresh;
    dropBrokenPacks().forEach((name) => found.push(`${name} is no longer complete and was removed.`));
    [...new Set(kit.map((k) => k.sku))].forEach((sku) => {
      const o = optOf(sku);
      let cut = false;
      for (let i = kit.length - 1; i >= 0; i -= 1) {
        const k = kit[i]; if (k.sku !== sku || k.pack) continue; 
        const others = kit.reduce((s, x) => s + (x !== k ? x.qty : 0), 0);
        const prod = units(sku) - k.qty;
        let cap = k.qty;
        if (RULES.maxScope === 'product') cap = Math.min(cap, o.max - prod);
        if (o.variantMax) cap = Math.min(cap, o.variantMax);
        if (RULES.kitMax) cap = Math.min(cap, RULES.kitMax - others);
        if (cap < k.qty) { k.qty = Math.max(0, cap); cut = true; }
      }
      kit = kit.filter((k) => k.qty > 0);
      if (cut) found.push(`${o.name}: the sample maximum changed (${limitText(o).toLowerCase()}), so the quantity was reduced.`);
      const was = oldOdoo.find((x) => x.sku === sku);
      if (was && was.price !== o.price) found.push(`${o.name}: the price is now ${aed(net(o.price))} each (was ${aed(net(was.price))}).`);
    });
    saveKit();
    if (found.length) { issues = found; renderChips(); renderGrid(); refresh(); return { ok: false, reason: 'changed' }; }
    issues = []; return { ok: true };
  }
  const actErr = (msg) => $$('[data-sk-act-err]').forEach((m) => { m.hidden = !msg; m.innerHTML = msg ? `${icon('error')}<span>${esc(msg)}</span>` : ''; });

  let busy = false;
  const linesOut = (list) => list.map((k) => { const o = optOf(k.sku); const v = varOf(o, k.variant) || {}; return { sku: k.sku, variant: k.variant || null, colour: v.colour || null, size: v.size || null, variantSku: v.sku || k.sku, qty: k.qty, max: o.max, variantMax: o.variantMax || null, maxScope: RULES.maxScope, replaces: k.fromCart || null, unitPrice: o.price, listPrice: o.listPrice, discount: o.discount, sampleKit: true, branding: null, pack: k.pack ? { id: k.pack, name: packDef(k.pack).name, count: packDef(k.pack).items.length } : null }; });
  async function addToCart(btn) {
    if (busy || !kit.length || btn.getAttribute('aria-disabled') === 'true') return;
    if (!guard(btn)) return;
    busy = true; actErr(''); notice = null; HK.setLoading(btn, true);
    const stop = (msg) => { busy = false; HK.setLoading(btn, false); if (msg) actErr(msg); };
    const res = await revalidate();
    if (!res.ok) {
      if (res.reason === 'account') { stop(); guard(btn); return; }
      stop(res.reason === 'network' ? 'We couldn’t check your samples. Please try again.' : 'Review the changes to your sample kit, then try again.');
      return;
    }
    if (!RULES.mixedCart && cartRegular().length) {
      stop();
      notice = { type: 'warning', title: 'Samples can’t be ordered with other products', lines: [`Samples have their own quantity limits and no printing or add-ons, so they go in an order of their own. Your cart has ${plural(cartRegular().length, 'other product', 'other products')}. Order them first or save them for later, then add your samples.`], actions: '<a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html">Go to cart</a>' };
      renderSummaries(); focusNotice(); return;
    }
    const over = [...new Set(kit.map((k) => k.sku))].filter((sku) => RULES.maxScope === 'product' && units(sku) + cartSampleUnits(sku) > optOf(sku).max);
    if (over.length) {
      stop('Some quantities are more than you can add. Adjust them and try again.');
      issues = over.map((sku) => { const inCart = cartSampleUnits(sku); const r = Math.max(0, optOf(sku).max - inCart); return `${optOf(sku).name}: you already have ${inCart} in your cart. ${r ? `You can add ${r} more.` : 'The maximum is reached.'}`; });
      renderSummaries(); return;
    }
    const twice = S.PACKS.filter((p) => packInKit(p.id) && cartSamples().some((l) => l.pack && l.pack.id === p.id));
    if (twice.length) { stop('A ready-made kit is already in your cart.'); issues = twice.map((p) => `${p.name} is already in your cart. Remove it here to continue.`); renderSummaries(); return; }
    const lines = linesOut(kit);
    const checked = await S.validateForCart(lines);
    const out = checked.added.length && window.HKCart ? window.HKCart.addSamples(checked.added) : { ok: !checked.added.length };
    if (!out.ok || (!checked.added.length && checked.failed.length)) { stop('We couldn’t add your samples to the cart. Your selection is kept. Please try again.'); return; }
    const done = (l) => checked.added.some((a) => a.sku === l.sku && (a.variant || '') === (l.variant || '') && ((a.pack || {}).id || '') === (l.pack || ''));
    const added = kit.filter(done); kit = kit.filter((l) => !done(l));
    const addedUnits = added.reduce((s, l) => s + l.qty, 0); const addedValue = added.reduce((s, l) => s + net(optOf(l.sku).price) * l.qty, 0);
    const summary = `${countText(new Set(added.map((l) => l.sku)).size, addedUnits)} · ${aed(addedValue)}`;
    notice = checked.failed.length
      ? { type: 'warning', title: 'Some samples were added to your cart', lines: [`Added: ${summary}.`, ...checked.failed.map((f) => `${optOf(f.sku).name}${variantLabel(optOf(f.sku), f.variant) ? `, ${variantLabel(optOf(f.sku), f.variant)}` : ''}: ${f.reason}`)], actions: '<a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html">View cart</a>' }
      : { type: 'success', title: 'Samples added to your cart', lines: [summary], actions: '<a class="hk-btn hk-btn--sm" href="cart.html">View cart</a><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-sk-notice-close>Continue browsing</button>' };
    issues = []; saveKit(); busy = false; HK.setLoading(btn, false);
    refresh(); focusNotice();
    HK.toast(checked.failed.length ? 'Some samples were added to your cart.' : `Samples added to your cart: ${summary}.`, { type: checked.failed.length ? 'warning' : 'success' });
    if (window.HK.commerce && HK.commerce.syncBadge) HK.commerce.syncBadge();
  }
  function focusNotice() {
    const box = $('[data-sk-sum="aside"]').offsetParent ? $('[data-sk-sum="aside"]') : null;
    if (!box) { HK.openDialog('sk-sheet', $('[data-sk-open-sheet]')); }
    const n = $('[data-sk-notice]', box || $('[data-sk-sum="sheet"]')); if (n) n.focus();
  }

  const dlg = $('#sk-request-dialog');
  const form = $('#sk-form');
  const reqErr = $('[data-sk-req-error]');
  const submitBtn = $('[data-sk-req-submit]');
  $('[data-sk-req-figure]').innerHTML = HK.giftmateHTML('mr-phone-portrait', 'mini'); 
  $('[data-sk-done-figure]').innerHTML = HK.giftmateHTML('mr-computer', 'feature');
  const view = (v) => { $$('[data-sk-req-view]', dlg).forEach((el) => { el.hidden = el.dataset.skReqView !== v; }); dlg.setAttribute('aria-labelledby', v === 'done' ? 'sk-req-done-title' : 'sk-req-title'); };
  const toggle = $('[data-sk-req-toggle]');
  const setSummary = (open) => { HK.setDisclosure(toggle, open); $('[data-sk-req-toggle-label]').textContent = open ? 'Hide' : 'Show'; };
  toggle.addEventListener('click', () => setSummary(toggle.getAttribute('aria-expanded') !== 'true'));
  function fillRequest() {
    $('[data-sk-req-meta]').textContent = `${plural(productCount(), 'product', 'products')} · ${ofMax(totalUnits())}`;
    const list = $('[data-sk-req-items]');
    list.innerHTML = kit.map((k, i) => {
      if (k.pack) { 
        if (kit.findIndex((x) => x.pack === k.pack) !== i) return '';
        const all = packItems(k.pack);
        return `<li><img src="${imgOf(all[0].o, all[0].k.variant)}" alt="" width="48" height="48" loading="lazy"><div><strong data-demo>${esc(packDef(k.pack).name)}</strong><span>${all.map((x) => esc(x.o.name)).join(', ')}</span><span>${packCount(all.length)}</span></div><span class="hk-sum-items__amt">${aed(packPrice(all))}</span></li>`;
      }
      const o = optOf(k.sku); const vl = variantLabel(o, k.variant);
      return `<li><img src="${imgOf(o, k.variant)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(o.name)}</strong><span>${esc(o.sku)}${vl ? ` · ${esc(vl)}` : ''}</span><span>${plural(k.qty, 'piece', 'pieces')} × ${aed(net(o.price))}</span></div><span class="hk-sum-items__amt">${aed(net(o.price) * k.qty)}</span></li>`;
    }).join('');
    list.classList.toggle('is-long', kit.length > 6);
    if (kit.length > 6) { list.setAttribute('tabindex', '0'); list.setAttribute('aria-label', `Selected samples, ${kit.length} lines`); } else { list.removeAttribute('tabindex'); list.removeAttribute('aria-label'); }
    $('[data-sk-req-total]').textContent = aed(subtotal()); 
    $('[data-sk-req-tax]').textContent = `${HK.vatLabel()}. Final pricing and delivery will be confirmed by our sales team.`;
  }

  const personal = () => ['personal', 'guest'].includes(S.account().type); 
  const ALL_FIELDS = [['sk-name', 'name', 'Full name'], ['sk-company', 'company', 'Company name'], ['sk-email', 'email', 'Email address'], ['sk-phone', 'phone', 'Phone number']];
  const FIELDS = () => ALL_FIELDS.filter(([id]) => !(id === 'sk-company' && personal()));
  const fieldsBox = $('[data-sk-contact-fields]');
  const review = $('[data-sk-contact-review]');
  const editBtn = $('[data-sk-contact-edit]');
  const contactValid = () => FIELDS().every(([id]) => $(`#${id}`).checkValidity());
  function renderReview() {
    review.innerHTML = FIELDS().map(([id, , label]) => `<div><dt>${label}</dt><dd>${esc($(`#${id}`).value.trim()) || '<span class="hk-text-secondary">Not provided</span>'}</dd></div>`).join('');
  }
  function setEditing(on, focus) {
    fieldsBox.hidden = !on; review.hidden = on; editBtn.hidden = on; editBtn.setAttribute('aria-expanded', String(on));
    if (!on) renderReview();
    if (on && focus) { const f = FIELDS().map(([id]) => $(`#${id}`)).find((x) => !x.checkValidity()) || $('#sk-name'); f.focus(); }
  }
  editBtn.addEventListener('click', () => setEditing(true, true));
  form.addEventListener('submit', () => { if (fieldsBox.hidden && !contactValid()) setEditing(true); }, true);

  function openRequest(btn) {
    if (!kit.length || btn.getAttribute('aria-disabled') === 'true') return;
    if (!guard(btn)) return;
    actErr('');
    const opener = $('[data-sk-request]', $('[data-sk-sum="aside"]'));
    HK.closeDialog('sk-sheet');
    view('form'); reqErr.hidden = true; $('[data-hk-form-summary]', form).hidden = true; fillRequest();
    const c = S.account().contact || {};
    const contact = raw.get('hk-proto-missing') === '1' ? { ...c, phone: '' } : c;
    const co = $('#sk-company'); co.required = !personal(); co.closest('.hk-field').hidden = personal(); if (personal()) co.value = '';
    FIELDS().forEach(([id, key]) => { const f = $(`#${id}`); if (!f.value && contact[key]) f.value = contact[key]; });
    const ok = contactValid();
    setEditing(!ok);
    $('[data-sk-prefill-note]').textContent = ok ? 'Changes apply to this request only. Your account details stay the same.' : (S.account().type === 'guest' ? 'Tell us who the samples are for, so our team can contact you.' : 'Some details are missing from your account. Add them to send your request. Your account details stay the same.');
    const roomy = matchMedia('(min-width: 640px) and (min-height: 700px)').matches;
    setSummary(kit.length <= 3 && roomy);
    dlg.classList.toggle('hk-dialog--sheet', matchMedia('(max-width: 639px)').matches);
    HK.openDialog(dlg, opener && opener.offsetParent ? opener : $('[data-sk-open-sheet]'));
    $('.hk-dialog__body', dlg).scrollTop = 0;
  }
  const idemKey = (p) => { const s = JSON.stringify([p.customerId, p.lines.map((l) => [l.sku, l.variant, l.qty]), p.contact]); let h = 0; for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0; return `sk-${(h >>> 0).toString(36)}`; };
  let sending = false;
  form.addEventListener('hk:valid', async () => {
    if (sending) return; 
    sending = true; reqErr.hidden = true;
    HK.setLoading(submitBtn, true); submitBtn.disabled = true;
    announce('Sending your sample request…', true);
    const done = () => { sending = false; HK.setLoading(submitBtn, false); submitBtn.disabled = false; };
    const res = await revalidate();
    if (!res.ok || !kit.length) {
      done();
      if (res.reason === 'account') { guard(); return; }
      fillRequest(); if (res.reason === 'changed') setSummary(true); 
      showReqError(res.reason === 'network' ? 'We couldn’t check your samples. Please try again.' : (kit.length ? 'Your sample kit changed. Check the samples and prices below, then send the request again.' : 'Your sample kit is now empty. Close this window and choose your samples again.'));
      return;
    }
    const a = S.account(); const fd = new FormData(form);
    const payload = {
      source: 'website / sample kit', kind: 'enquiry', sampleKit: true, customerId: a.customerId, companyId: a.companyId || null, accountType: a.type,
      contact: { name: fd.get('name'), company: fd.get('company'), email: fd.get('email'), phone: fd.get('phone') },
      consent: { newsletter: !!fd.get('consentNewsletter'), email: !!fd.get('consentEmail'), whatsapp: !!fd.get('consentWhatsapp') }, 
      lines: linesOut(kit).map((l) => ({ ...l, unitPrice: net(l.unitPrice), listPrice: net(l.listPrice) })), subtotal: subtotal(), currency: PRICING.currency, taxIncluded: !exVat(),
    };
    payload.idempotencyKey = idemKey(payload);
    let out;
    try { out = await S.submitRequest(payload); } catch (err) { out = { ok: false }; }
    done();
    if (!out.ok) { showReqError('We couldn’t send your sample request. Your samples and details are kept. Please try again.'); return; }
    const products = productCount(); const n = totalUnits();
    $('[data-sk-done-ref]').innerHTML = `${out.reference ? `<div${out.simulated ? ' data-demo' : ''}><dt>Request reference</dt><dd>${esc(out.reference)}</dd></div>` : ''}<div><dt>Samples</dt><dd>${countText(products, n)}</dd></div><div><dt>We’ll contact</dt><dd>${esc(payload.contact.email)}</dd></div>`;
    kit = []; issues = []; notice = null; saveKit(); refresh();
    view('done'); $('#sk-req-done-title').focus();
    renderPayloads();
  });
  function showReqError(msg) {
    reqErr.innerHTML = `${icon('error')}<div class="hk-alert__body"><p>${esc(msg)}</p></div>`;
    reqErr.hidden = false; reqErr.focus();
  }
  dlg.addEventListener('close', () => { if (!$('[data-sk-req-view="done"]', dlg).hidden) { view('form'); const t = $('[data-sk-sum-title]', $('[data-sk-sum="aside"]')); if (t && t.offsetParent) t.focus(); } });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sk-meeting]'); if (!b) return;
    if (BOOKING_URL) window.open(BOOKING_URL, '_blank', 'noopener');
    else HK.openDialog('meeting-dialog', b);
  });

  function applyContext() {
    const editId = params.get('edit');
    if (editId && window.HKCart && HKCart.sampleLine) {
      const l = HKCart.sampleLine(editId); const o = l ? optOf(l.sku) : null;
      const variant = l ? [l.colour, l.size].filter(Boolean).join('/') : '';
      const packLines = l && l.pack && packDef(l.pack.id) ? HKCart.packLines(l.pack.id) : null; 
      if (packLines) {
        kit = kit.filter((k) => k.pack !== l.pack.id);
        kit = [...packLines.map((x) => ({ sku: x.sku, variant: [x.colour, x.size].filter(Boolean).join('/'), qty: 1, pack: l.pack.id, fromCart: x.id })), ...kit];
        capKit(); saveKit(); renderPacks();
      } else if (l && o && varOf(o, variant) && !kit.some((k) => k.fromCart === editId)) {
        kit = kit.filter((k) => k.pack || !(k.sku === l.sku && k.variant === variant)); 
        kit.push({ sku: l.sku, variant, qty: Number(l.qty), fromCart: editId }); saveKit();
      }
      if (l && o) {
        notice = { type: 'info', title: packLines ? 'Editing a sample kit from your cart' : 'Editing a sample from your cart', lines: ['Change it here, then select Add samples to cart to update your cart. Your cart stays as it is until then.'], actions: '<a class="hk-btn hk-btn--secondary hk-btn--sm" href="cart.html">Back to cart</a>' };
        if (!packLines) { params.set('sku', l.sku); if (l.colour) params.set('colour', l.colour); }
        renderSummaries();
      } else if (editId) { issues = [...issues, 'That sample is no longer in your cart or can’t be edited here.']; renderSummaries(); }
    }
    const sku = params.get('sku'); if (!sku) return;
    const o = optOf(sku);
    if (!o) { issues = [...issues, 'The product you came from isn’t available as a sample. Choose from the samples below.']; renderSummaries(); return; }
    focusSku = sku; cat = ''; query = ''; availOnly = false;
    const colour = params.get('colour');
    if (colour && o.colours.includes(colour) && !needsOptions(o) && (varOf(o, colour) || {}).available) pick[sku] = colour;
    const i = odoo.filter(matches).findIndex((x) => x.sku === sku);
    if (i >= shown) shown = Math.ceil((i + 1) / PAGE_SIZE) * PAGE_SIZE;
    renderChips(); renderGrid();
    const li = $(`.hk-shop-card[data-sku="${CSS.escape(sku)}"]`, grid);
    if (li) {
      li.scrollIntoView({ block: 'center' });
      const a = $('.hk-shop-card__name a', li); if (a) a.focus({ preventScroll: true });
      announce(`${o.name} is shown below. ${needsOptions(o) ? 'Choose options to add samples.' : pick[sku] || singleVariant(o) != null ? 'Select Add sample to add it to your kit.' : 'Choose a colour, then add a sample.'}`, true);
    }
  }

  function capKit() {
    let cut = false;
    const over = () => (RULES.kitMax && totalUnits() > RULES.kitMax) || kit.some((k) => { const o = optOf(k.sku); return (RULES.maxScope === 'product' && units(k.sku) > o.max) || (o.variantMax && k.qty > o.variantMax); });
    while (kit.length && over()) {
      const full = RULES.kitMax && totalUnits() > RULES.kitMax;
      const l = [...kit].reverse().find((k) => { const o = optOf(k.sku); return full || (RULES.maxScope === 'product' && units(k.sku) > o.max) || (o.variantMax && k.qty > o.variantMax); });
      if (l.pack) kit = kit.filter((k) => k.pack !== l.pack); else { l.qty -= 1; if (!l.qty) kit = kit.filter((k) => k !== l); }
      cut = true;
    }
    return cut;
  }
  async function load() {
    kit = S.kitStore.load(); 
    $('[data-sk-bar]').hidden = false; document.body.classList.add('has-sk-bar');
    grid.innerHTML = ''; more.hidden = true; packsBox.closest('section').hidden = true; countEl.textContent = '';
    skeleton(); renderSummaries();
    try { odoo = await S.fetchCatalogue(); } catch (err) {
      odoo = [];
      stateBox.innerHTML = stateHTML('cloud_off', 'We couldn’t load the samples', 'Please try again. Your selected samples are kept.', '<button type="button" class="hk-btn" data-sk-retry>Try again</button>');
      chips.innerHTML = ''; renderSummaries(); return;
    }
    const before = kit.length;
    kit = kit.filter((k) => { const o = optOf(k.sku); const v = varOf(o, k.variant); return o && o.available && v && v.available; });
    dropBrokenPacks();
    issues = kit.length !== before ? ['Some samples you chose earlier are no longer available and were removed.'] : [];
    if (capKit()) issues.push(`Your kit was reduced to stay within the sample limits${RULES.kitMax ? ` (maximum ${RULES.kitMax} samples)` : ''}.`);
    saveKit(); renderChips(); renderGrid(); renderPacks(); renderSummaries();
    applyContext();
  }

  const proto = $('[data-sk-proto]');
  function renderPayloads() {
    const pre = $('[data-demo-payload]'); if (!pre) return;
    const r = json.get('hk-sim-last-request', null); const o = json.get('hk-sim-last-order', null) || json.get('hk-sim-last-tx', null);
    pre.textContent = `Sample request (lead):\n${r ? JSON.stringify(r, null, 2) : 'none yet'}\n\nOrder from checkout:\n${o ? JSON.stringify(o, null, 2) : 'none yet'}`;
  }
  if (proto) {
    const setRadios = (name, v) => $$(`input[name="${name}"]`, proto).forEach((r) => { r.checked = r.value === v; });
    setRadios('proto-account', S.account().key);
    setRadios('proto-catalogue', raw.get('hk-proto-catalogue', 'normal'));
    setRadios('proto-scope', RULES.maxScope);
    setRadios('proto-cart', raw.get('hk-proto-sk-cart', ''));
    $('#proto-change').value = raw.get('hk-proto-change', '');
    const checks = { 'proto-fail': ['hk-proto-req-fail', '1'], 'proto-missing': ['hk-proto-missing', '1'], 'proto-verify': ['hk-proto-sk-verify', 'fail'], 'proto-discount': ['hk-proto-sk-discount', 'on'], 'proto-mixed': ['hk-proto-sk-mixed', 'on'], 'proto-kitmax': ['hk-proto-sk-kitmax', 'off'], 'proto-pay': ['hk-proto-sk-pay', 'on'], 'proto-noref': ['hk-proto-sk-ref', 'off'] };
    Object.entries(checks).forEach(([id, [k, v]]) => { const cb = $(`#${id}`); if (cb) cb.checked = raw.get(k) === v; });
    proto.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'proto-account') {
        if (t.value === 'b2b' || t.value === 'reseller') raw.set('hk-proto-signin-as', t.value);
        raw.set('hk-proto-account', t.value); location.reload();
      }
      if (t.name === 'proto-catalogue') { raw.set('hk-proto-catalogue', t.value); load(); }
      if (t.name === 'proto-scope') { raw.set('hk-proto-sk-scope', t.value === 'variant' ? 'variant' : null); location.reload(); }
      if (t.name === 'proto-cart') raw.set('hk-proto-sk-cart', t.value || null);
      if (t.id === 'proto-change') raw.set('hk-proto-change', t.value || null);
      if (checks[t.id]) {
        const [k, v] = checks[t.id]; raw.set(k, t.checked ? v : null);
        if (t.id === 'proto-missing') $('#sk-phone').value = '';
        if (['proto-discount', 'proto-mixed', 'proto-kitmax', 'proto-pay'].includes(t.id)) location.reload(); 
      }
    });
    $('[data-demo-reset]').addEventListener('click', () => { kit = []; issues = []; notice = null; saveKit(); refresh(); });
    renderPayloads();
  }

  const head = document.querySelector('.hk-header');
  if (head) { const setHead = () => document.documentElement.style.setProperty('--hk-sk-head', `${Math.ceil(head.getBoundingClientRect().height)}px`); setHead(); if ('ResizeObserver' in window) new ResizeObserver(setHead).observe(head); }
  load();
})();
