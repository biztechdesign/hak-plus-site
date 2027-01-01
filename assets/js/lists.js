(function () {
  'use strict';
  const HK = window.HK; const C = window.HK_CATALOGUE; if (!HK || !C) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => HK.escapeHTML(String(s == null ? '' : s));
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const bySku = (sku) => C.products.find((p) => p.sku === sku);
  const href = (p) => `product.html?sku=${encodeURIComponent(p.sku)}`;
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const price = (p) => (p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price });
  const STOCK = { in: 'in', mto: 'mto', quote: 'sourced', out: 'out' };
  const empty = (title, text, action, help = '') => `<section class="hk-empty hk-empty--page" aria-labelledby="list-empty">${HK.giftmateHTML('couple-hands', 'feature', { cls: 'hk-empty__giftmate', eager: true })}<h1 class="hk-empty__title" id="list-empty" tabindex="-1">${title}</h1><p class="hk-empty__text">${text}</p><div class="hk-empty__actions"><a class="hk-btn" href="products.html">${action}</a></div>${help ? `<p class="hk-help hk-empty__help">${help}</p>` : ''}</section>`;
  const showHead = (on) => { $('[data-list-head]').hidden = !on; };
  const focusTitle = () => ($('#list-empty') || $('[data-list-head] h1')).focus();
  const COMPARE_MAX = 4;
  const both = (p) => [...arr(p.size), ...arr(p.sizes)];
  const COMPARE_ATTRS = [
    ['Ordering information', [
      { label: 'Availability', core: true, proto: true, get: (p) => arr(p.stock), html: (p) => HK.stockHTML(HK.sourcedOut(p) ? 'out' : STOCK[p.stock] || 'in') },
      { label: 'Pieces per carton', proto: true, get: (p) => { const k = HK.commerce && HK.commerce.cartonOf(p); return k ? [String(k.pcs)] : []; } },
    ]],
    ['Product specifications', [
      { label: 'Colours', core: true, get: (p) => arr(p.colours), html: (p) => `<ul class="hk-compare__colours" role="list">${arr(p.colours).map((c) => `<li>${HK.swatchDot(c)}${esc((HK.colourOf(c) || {}).label || c)}</li>`).join('')}</ul>` },
      { label: 'Material', core: true, names: 'material', get: (p) => arr(p.material) },
      { label: 'Size', core: true, get: both, text: (v) => (C.labels.size[v] || C.labels.sizes[v] || v) },
      { label: 'Grammage', names: 'gsm', get: (p) => arr(p.gsm) },
      { label: 'Style', names: 'style', get: (p) => arr(p.style) },
      { label: 'Fit', names: 'fit', get: (p) => arr(p.fit) },
      { label: 'Sustainability', names: 'eco', get: (p) => arr(p.eco) },
      { label: 'Category', core: true, get: (p) => arr(p.cat), text: (v) => (C.categories.find((c) => c.slug === v) || {}).label || v },
      { label: 'Product type', get: (p) => arr(p.sub).map((s) => `${p.cat}/${s}`), text: (v) => { const [c, s] = v.split('/'); return ((C.categories.find((x) => x.slug === c) || {}).subs || {})[s] || s; } },
    ]],
    ['Branding and customisation', [
      { label: 'Branding methods', core: true, names: 'method', get: (p) => arr(p.method) },
    ]],
  ];
  const comparePrice = (p) => (!C.demoPrices || p.price == null || p.type === 'quote' || p.stock === 'quote' ? { type: 'request' }
    : p.priceFrom && p.priceBasis ? { type: 'tiered', value: p.price, note: p.priceBasis, printed: !!p.printIncl } : { type: p.priceFrom ? 'from' : 'fixed', value: p.price });
  function initCompare() {
    const root = $('[data-compare]'); if (!root) return;
    let diff = false; let bar = null;
    const usedIn = (a, p) => a.core || C.products.some((x) => x.cat === p.cat && a.get(x).length);
    const cell = (a, p) => {
      const v = a.get(p);
      if (!v.length) return usedIn(a, p) ? '<span class="hk-compare__none">Not specified</span>' : '<span class="hk-compare__none" aria-hidden="true">–</span><span class="sr-only">Not applicable</span>';
      return a.html ? a.html(p) : esc(v.map((x) => (a.text ? a.text(x) : (C.labels[a.names] || {})[x] || x)).join(', '));
    };
    const same = (a, ps) => { const k = ps.map((p) => a.get(p).map(String).sort().join('|')); return k.every((x) => x && x === k[0]); };
    const add = (cls) => `<a class="${cls}" href="products.html">${icon('add')}<span class="hk-link__text">Add product</span></a>`;
    const render = () => {
      const ps = HK.compare.all().map(bySku).filter(Boolean).slice(0, COMPARE_MAX); const n = ps.length;
      if (n < 2) diff = false;
      showHead(n > 0);
      if (!n) {
        root.innerHTML = empty('Find your perfect match', 'Your comparison list is empty. Add products to compare their features, pricing and printing options side by side.', 'Explore products');
        return;
      }
      const groups = COMPARE_ATTRS.map(([title, attrs]) => [title, attrs.filter((a) => (a.core || ps.some((p) => a.get(p).length)) && !(diff && same(a, ps)))]).filter(([, attrs]) => attrs.length);
      const tool = (attr, ic, text) => `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" ${attr}>${icon(ic)}${text}</button>`;
      root.innerHTML = `<div class="hk-compare-tools">
          <p class="hk-compare-tools__count" role="status">${n} of ${COMPARE_MAX} products selected</p>
          <div class="hk-compare-tools__set">${n > 1 ? `<button type="button" class="hk-switch" role="switch" aria-checked="${diff}" data-compare-diff><span class="hk-switch__track" aria-hidden="true"></span>Show differences only</button>` : ''}
          ${tool('data-compare-print', 'print', '<span>Print<span class="hk-compare-tools__more"> comparison</span></span>')}${tool('data-compare-clear', 'delete', 'Clear all')}
          <span class="hk-compare-tools__nav" data-compare-nav hidden><button type="button" class="hk-btn hk-btn--icon hk-btn--neutral hk-btn--sm" data-compare-go="-1" aria-label="Previous product">${icon('chevron_left')}</button><button type="button" class="hk-btn hk-btn--icon hk-btn--neutral hk-btn--sm" data-compare-go="1" aria-label="Next product">${icon('chevron_right')}</button></span></div>
        </div>
        <div class="hk-compare-box${n === 1 ? ' hk-compare-box--one' : ''}">
        <div class="hk-compare-box__table"><div class="hk-compare-bar" aria-hidden="true" data-compare-bar><div class="hk-compare-bar__view"><div class="hk-compare-bar__row" style="--n:${n}"><span>Your comparison</span>${ps.map((p) => `<span><img src="${imgOf(p)}" alt="" width="413" height="488"><b>${esc(p.name)}</b></span>`).join('')}</div></div></div>
        <div class="hk-compare-wrap" tabindex="0" role="region" aria-label="Product comparison" data-compare-wrap><table class="hk-compare" style="--n:${n}"><caption class="sr-only">Products side by side</caption>
        <colgroup><col class="hk-compare__c0">${ps.map(() => '<col>').join('')}</colgroup>
        <thead><tr><td class="hk-compare__label hk-compare__intro" rowspan="3"><p class="hk-compare__intro-title">Your comparison</p><p>Compare up to ${COMPARE_MAX} products.</p>${n > 1 && n < COMPARE_MAX ? add('hk-link hk-compare__add') : ''}</td>${ps.map((p) => `<th scope="col"><div class="hk-compare__product"><span class="hk-tooltip-wrap hk-compare__remove"><button type="button" class="hk-btn hk-btn--icon hk-btn--neutral hk-btn--sm" data-compare-remove="${esc(p.sku)}" aria-label="Remove ${esc(p.name)} from comparison">${icon('close')}</button><span class="hk-tooltip" aria-hidden="true">Remove</span></span><img src="${imgOf(p)}" alt="" width="413" height="488"><span class="hk-compare__code" dir="ltr">${esc(p.sku)}${HK.lineTagHTML(p)}</span><span class="hk-compare__name">${esc(p.name)}</span></div></th>`).join('')}</tr>
        <tr class="hk-compare__price">${ps.map((p) => `<td data-demo>${HK.sourcedOut(p) ? '<span class="hk-compare__none">Not available</span>' : HK.pricesHidden(p) ? HK.loginPriceHTML(`product.html?sku=${encodeURIComponent(p.sku)}`) : HK.priceHTML(comparePrice(p))}</td>`).join('')}</tr>
        <tr class="hk-compare__cta">${ps.map((p) => `<td>${HK.sourcedOut(p) ? `<a class="hk-btn hk-btn--secondary" href="${esc(HK.similarHref(p.sku))}">See similar products<span class="sr-only"> to ${esc(p.name)}</span></a>` : `<a class="hk-btn hk-btn--secondary" href="${href(p)}">View product<span class="sr-only">: ${esc(p.name)}</span></a>`}</td>`).join('')}</tr></thead>
        ${groups.map(([title, attrs], i) => `<tbody><tr class="hk-compare__group"><th scope="rowgroup" colspan="${n + 1}" id="cmp-g${i}"><span>${title}</span></th></tr>${attrs.map((a) => `<tr><th scope="row" class="hk-compare__label">${a.label}</th>${ps.map((p) => `<td${a.proto ? ' data-demo' : ''}>${cell(a, p)}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}
        ${groups.length ? '' : `<tbody><tr><td class="hk-compare__same" colspan="${n + 1}"><div><p class="hk-compare__intro-title">No differences found</p><p>These products have the same values for every attribute we compare.</p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-compare-diff>Show all attributes</button></div></td></tr></tbody>`}</table></div></div>
        ${n === 1 ? `<div class="hk-compare-next"><h2 class="hk-compare-next__title">Add another product to start comparing</h2><p>Use the compare button on any product. You can compare up to ${COMPARE_MAX} side by side.</p>${add('hk-btn')}</div>` : ''}</div>`;
      HK.init(root); bar = $('[data-compare-bar]', root);
      $('[data-compare-wrap]', root).addEventListener('scroll', place, { passive: true }); place();
    };
    function place() {
      const wrap = $('[data-compare-wrap]', root); if (!wrap || !bar) return;
      const head = $('.hk-header'); const top = head ? Math.max(0, Math.round(head.getBoundingClientRect().bottom)) : 0;
      const t = $('table', wrap); const r = t.getBoundingClientRect(); const h = $('thead', t).getBoundingClientRect();
      bar.style.insetBlockStart = `${top}px`; bar.classList.toggle('is-on', h.bottom < top + 8 && r.bottom > top + 120);
      const view = bar.firstElementChild; view.style.inlineSize = `${wrap.clientWidth}px`; view.firstElementChild.style.inlineSize = `${t.offsetWidth}px`; view.scrollLeft = wrap.scrollLeft;
      const over = wrap.scrollWidth - wrap.clientWidth > 2; const at = Math.abs(wrap.scrollLeft);
      $('[data-compare-nav]', root).hidden = !over;
      $('[data-compare-go="-1"]', root).disabled = at < 2; $('[data-compare-go="1"]', root).disabled = at > wrap.scrollWidth - wrap.clientWidth - 2;
      wrap.classList.toggle('is-scrolled', at > 2);
    }
    addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); addEventListener('load', place);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.compareRemove) {
        const p = bySku(d.compareRemove); HK.compare.set(p.sku, false); render();
        HK.toast(`${p.name} removed from compare.`); focusTitle();
      } else if ('compareDiff' in d) {
        diff = !diff; render(); $('[data-compare-diff]', root).focus({ preventScroll: true });
      } else if ('comparePrint' in d) window.print();
      else if ('compareClear' in d) {
        HK.compare.all().forEach((s) => HK.compare.set(s, false)); render(); HK.toast('Comparison cleared.'); focusTitle();
      } else if (d.compareGo) {
        const wrap = $('[data-compare-wrap]', root); const w = $('thead th', wrap).offsetWidth; const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
        wrap.scrollBy({ left: Number(d.compareGo) * w * rtl, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    });
    render();
  }

  function initWishlist() {
    const root = $('[data-wishlist]'); if (!root) return;
    const guest = $('[data-wishlist-guest]'); if (window.HK_SETTINGS) guest.hidden = window.HK_SETTINGS.type() !== 'guest';
    const render = () => {
      const ps = HK.wishlist.all().map(bySku).filter(Boolean);
      $('[data-wishlist-count]').textContent = ps.length ? `${ps.length} ${ps.length === 1 ? 'product' : 'products'}` : '';
      showHead(ps.length > 0);
      if (!ps.length) { root.innerHTML = empty('Your wishlist is empty', 'Use the heart on a product to keep it here while you decide.', 'Explore products', guest.hidden ? '' : guest.innerHTML); return; }
      root.innerHTML = `<ul class="hk-auto-grid hk-auto-grid--products" role="list">${ps.map((p) => HK.productCard({
        sku: p.sku, brand: p.brand, name: p.name, href: href(p), img: imgOf(p), badges: p.badges || (p.badge ? [p.badge] : []), attrs: arr(p.eco),
        price: price(p), stock: STOCK[p.stock] || 'in', action: { kind: 'details', href: href(p) },
      }, { variant: 'standard', id: `wl-${p.sku.toLowerCase()}`, wishlist: { pressed: true } })).join('')}</ul>`;
      HK.init(root);
    };
    root.addEventListener('click', (e) => {
      const heart = e.target.closest('[data-hk-wishlist]');
      if (!heart) return;
      e.stopPropagation();
      const p = bySku(e.target.closest('[data-sku]').dataset.sku);
      HK.wishlist.set(p.sku, false);
      HK.toast(`${p.name} removed from your wishlist.`);
      render(); focusTitle();
    }, true);
    render();
  }

  function initTrack() {
    const form = $('[data-track-form]'); if (!form || !HK.account) return;
    const no = new URLSearchParams(location.search).get('no'); if (no) form.elements.orderNo.value = no;
    const out = $('[data-track-result]'); const btn = $('[data-track-submit]'); const status = $('[data-track-status]');
    let fail = new URLSearchParams(location.search).get('simulate') === 'error'; let busy = false;
    const lookUp = (n) => new Promise((ok, no2) => setTimeout(() => {
      if (fail) { fail = false; no2(new Error('service')); return; }
      ok(HK.account.orders.find((x) => x.no === n && !['approval', 'declined'].includes(x.status)));
    }, 700));
    const load = (on) => { busy = on; btn.classList.toggle('is-loading', on); btn.setAttribute('aria-busy', String(on)); status.textContent = on ? 'Looking for your order' : ''; };
    const show = (html) => { out.innerHTML = html; out.hidden = false; out.firstElementChild.focus(); };
    const alertHTML = (title, text) => `<div class="hk-alert hk-alert--error" role="alert" tabindex="-1">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">${title}</p>${text}</div></div>`;
    form.addEventListener('hk:valid', () => {
      if (busy) return;
      const n = form.elements.orderNo.value.trim().replace(/^#/, '');
      out.hidden = true; load(true);
      lookUp(n).then((o) => {
        load(false);
        show(o ? `<section class="hk-acct-card" aria-labelledby="track-res" tabindex="-1" data-demo><div class="hk-acct-sec__head"><div class="hk-acct-sec__heading"><h2 class="hk-acct-sec__title" id="track-res">Order <span dir="ltr">${esc(o.no)}</span></h2></div></div>${HK.account.timelineHTML(o)}${HK.account.shipmentHTML(o)}<p class="hk-acct-sec__text">Sign in to see the products, invoices and artwork proofs of this order.</p><a class="hk-btn hk-btn--secondary" style="justify-self:start" href="login.html?next=${encodeURIComponent(`order-details.html?no=${o.no}`)}">Sign in</a></section>`
          : alertHTML('We could not find this order', '<p>Check the order number and the email address in your confirmation email, or <a class="hk-link" href="contact.html">contact us</a>.</p>'));
      }, () => { load(false); show(alertHTML('We can\u2019t check your order right now', '<p>Your details are still here. <button type="button" class="hk-link" data-track-retry>Try again</button></p>')); });
    });
    out.addEventListener('click', (e) => { if (e.target.closest('[data-track-retry]')) form.requestSubmit(); });
  }

  const start = () => { initCompare(); initWishlist(); initTrack(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
