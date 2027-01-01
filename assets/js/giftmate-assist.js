(function () {
  'use strict';
  if (window.HK && window.HK.assist) return;

  const CONFIG = {
    enabled: true,
    maxPerSession: 3,          
    quietMs: 4000,             
    configQuietMs: 15000,      
    returnGraceMs: 5000,       
    scrollIdleMs: 1200,        
    deferRetryMs: 4000,        
    campaigns: [
      {
        id: 'cart', priority: 1, pages: ['cart'], mascot: 'mr-phone', delay: 25,
        heading: 'Have questions about your order?',
        text: 'We’re here to help with pricing, branding and delivery before you place your order.',
        textSamplesOnly: 'We’re here to help with your sample selection, pricing and delivery.',
        primary: { label: 'Talk to our team', action: 'whatsapp', message: 'Hello HAK Plus, I have a question about the order in my cart.' },
        inlineHelp: '[data-cart-assist]',
      },
      {
        id: 'quote', priority: 2, pages: ['quote'], mascot: 'mr-phone', delay: 25,
        heading: 'Let’s plan your next bulk order',
        text: 'Share your selected products with our team for a tailored quotation.',
        primary: { label: 'Review your quote request', action: 'scroll', target: '#qr-details-title' },
        inlineHelp: '[data-qr-assist]',
      },
      {
        id: 'branding', priority: 3, pages: ['pdp'], mascot: 'mr-phone', delay: 25,
        heading: 'Need help with customisation?',
        text: 'Our team can help with printing techniques, artwork and bulk order requirements.',
        primary: { label: 'Book an online meeting', action: 'dialog', dialog: 'meeting-dialog' },
        inlineHelp: '.hk-pdp-assist',
      },
      {
        id: 'listing', priority: 5, pages: ['listing'], mascot: 'mrs-waist', delay: 20, signalDelay: 12,
        heading: 'Need help narrowing your choices?',
        text: 'Find products that suit your budget, occasion and gifting requirements.',
        primary: { label: 'Get product assistance', action: 'dialog', dialog: 'meeting-dialog' },
        inlineHelp: '[data-plp-empty]:not([hidden])',
      },
      {
        id: 'home', priority: 6, pages: ['home'], mascot: 'mrs-waist', delay: 15,
        heading: 'Looking for the right gift?',
        text: 'Explore corporate gifts for your team, clients and upcoming events.',
        primary: { label: 'Explore gift ideas', action: 'link', href: '#gifting' },
      },
    ],
  };
  const over = window.HK_ASSIST_CONFIG || {};
  Object.keys(over).forEach((k) => { if (k !== 'campaigns') CONFIG[k] = over[k]; });
  if (Array.isArray(over.campaigns)) over.campaigns.forEach((o) => { const c = CONFIG.campaigns.find((x) => x.id === o.id); if (c) Object.assign(c, o); });

  const SET = window.HK_SETTINGS;
  if (!SET.can('meeting')) CONFIG.campaigns.forEach((c) => { if (c.primary.dialog === 'meeting-dialog') c.primary = { label: 'Talk to our team', action: 'whatsapp', message: 'Hello HAK Plus, I need help choosing products.' }; });
  if (!SET.can('quote')) CONFIG.campaigns = CONFIG.campaigns.filter((c) => c.id !== 'quote');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const now = () => Date.now();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (n, c = '') => `<span class="material-symbols-rounded${c ? ` ${c}` : ''}" aria-hidden="true">${n}</span>`;
  const params = new URLSearchParams(location.search);

  const KEY = 'hk-assist-v1';
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (s) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {  } };
  const proto = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(`hk-proto-assist-${k}`); if (v === null) sessionStorage.removeItem(`hk-proto-assist-${k}`); else sessionStorage.setItem(`hk-proto-assist-${k}`, v); } catch (e) { return null; } return null; };

  const q = params.get('assist') || '';
  try { const nav = performance.getEntriesByType('navigation')[0]; if (nav && nav.type === 'reload') save({}); } catch (e) {  }
  if (q === 'reset') { save({}); proto('fast', null); proto('off', null); }
  if (q === 'fast') proto('fast', '1');
  if (q === 'off') proto('off', '1');
  const fast = () => proto('fast') === '1';
  const previewId = q.startsWith('preview:') ? q.slice(8) : '';

  function pageType() {
    const f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (f === '' || f === 'index.html') return 'home';
    if (f === 'products.html') return 'listing';
    if (f === 'cart.html') return 'cart';
    if (f === 'quote.html') return 'quote';
    if (/^product(-[a-z]+)?(\.html)$/i.test(f) || /^product-configurable[ab]\.html$/i.test(f) || f === 'gift-set.html') return 'pdp';
    return '';
  }
  const PAGE = pageType();
  const sku = () => document.body.dataset.pdpSku || params.get('sku') || (location.pathname.endsWith('gift-set.html') ? 'HK474' : '');
  const cartStore = () => { try { const c = JSON.parse(sessionStorage.getItem('hk-cart-v1')); return { lines: (c && c.lines) || [], quotes: (c && c.quotes) || [] }; } catch (e) { return { lines: [], quotes: [] }; } };
  const counts = () => { const c = cartStore(); return c.lines.length + c.quotes.length; };
  const shown = (sel) => $$(sel).filter((el) => el.getClientRects().length);
  const cartLines = () => { const d = shown('[data-cart-filled] [data-line]'); return d.length ? d.length : cartStore().lines.length; };
  const quoteLines = () => { const d = shown('[data-qr-lines] > li'); return d.length ? d.length : cartStore().quotes.length; };
  const samplesOnly = () => { const c = cartStore().lines; return c.length > 0 && c.every((l) => l.sample); };
  const productLine = () => {
    if (PAGE !== 'pdp') return '';
    if (location.pathname.endsWith('gift-set.html')) return 'giftsuite';
    if ($('[data-cfg]')) return 'craftline';
    return 'ready-stock';
  };

  const ZONE_CONFIG = '[data-buy], [data-cl], [data-enq], [data-cfg], .hk-kit-list, [data-gs], .hk-qty, .hk-pa, .hk-areas';
  const ZONE_BRANDING = '[data-buy-brand], [data-cl-brand], [data-enq-brand], [data-gs-customise], .hk-pa, .hk-areas, [data-buy-areas], [data-buy-upload], [data-cfg-upload], [data-cfg]';
  const st = {
    lastInput: 0, lastConfig: 0, lastScroll: 0, visibleSince: now(), engagedMs: 0, lastTick: now(),
    brandingInterest: false, filterChanges: 0, startCount: 0, progressed: false, quoteStarted: false,
    card: null, campaign: null, suspended: false, deferredUntil: 0, timer: 0,
  };
  const isField = (el) => !!el && (el.isContentEditable || el.matches('textarea, select, input:not([type=button]):not([type=submit]):not([type=reset]):not([type=checkbox]):not([type=radio])'));
  const inCard = (el) => !!(st.card && el && st.card.contains(el));
  function noteInput(e) {
    const t = e.target instanceof Element ? e.target : null;
    if (!t || inCard(t)) return;
    st.lastInput = now();
    if (t.closest(ZONE_CONFIG)) st.lastConfig = now();
    if (t.closest(ZONE_BRANDING)) st.brandingInterest = true;
    if (PAGE === 'listing' && e.type === 'change' && t.closest('form, [data-plp-drawer]')) st.filterChanges += 1;
    if (PAGE === 'quote' && e.type === 'input' && t.closest('#qr-form') && isField(t)) st.quoteStarted = true;
  }
  ['pointerdown', 'keydown', 'input', 'change'].forEach((t) => document.addEventListener(t, noteInput, true));
  window.addEventListener('scroll', () => { st.lastScroll = now(); if (st.card) place(); }, { passive: true });
  window.addEventListener('resize', () => { if (st.card) place(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { st.visibleSince = now(); st.lastTick = now(); } });

  const keyboardOpen = () => !!(window.visualViewport && window.innerWidth < 1024 && window.visualViewport.height < window.innerHeight * 0.75);
  const dialogOpen = () => $$('dialog[open], [aria-modal="true"], .hk-sheet.is-open, .hk-drawer.is-open').some((d) => !inCard(d) && d.getClientRects().length > 0);
  const busy = () => {
    const a = document.activeElement;
    const quiet = fast() ? 3000 : CONFIG.quietMs; const cfgQuiet = fast() ? 6000 : CONFIG.configQuietMs;
    if (isField(a) && !inCard(a)) return 'typing or in a form field';
    if (dialogOpen()) return 'a dialog or drawer is open';
    if ($('[aria-busy="true"]')) return 'something is loading or uploading';
    if (keyboardOpen()) return 'mobile keyboard open';
    if (now() - st.lastInput < quiet) return 'customer is interacting';
    if (now() - st.lastConfig < cfgQuiet) return 'customer is configuring';
    if (now() - st.lastScroll < CONFIG.scrollIdleMs) return 'customer is scrolling';
    return '';
  };
  const onScreen = (sel) => $$(sel).some((el) => { if (el.hidden || !el.getClientRects().length) return false; const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.height > 0; });

  function reason(c, { preview = false } = {}) {
    const h = load();
    if (!CONFIG.enabled || c.enabled === false) return 'campaign switched off';
    if (!preview && proto('off') === '1') return 'switched off for this tab (prototype)';
    if (!c.pages.includes(PAGE)) return 'not for this page';
    if (!preview && h.dismissed) return 'a card was dismissed this session';
    if (!preview && (h.shown || []).includes(c.id)) return 'this card was already shown this session';
    if (!preview && (h.shown || []).length >= CONFIG.maxPerSession) return 'session limit reached';
    if (st.card) return 'a card is already showing';
    if (c.id === 'listing') {
      if (onScreen('[data-plp-empty]:not([hidden])')) return 'the no-results state already offers help';
      if (document.body.classList.contains('has-compare-tray')) return 'product comparison is open';
    }
    if (c.id === 'branding') {
      if (!$(ZONE_BRANDING)) return 'product has no branding options';
      if (st.progressed) return 'customer has added to cart or quote';
    }
    if (c.id === 'cart') {
      if (!cartLines()) return 'cart is empty';
      if ($('[data-cart-empty]:not([hidden])')) return 'cart is empty';
    }
    if (c.id === 'quote') {
      if (!quoteLines() || $('[data-qr-empty]:not([hidden])')) return 'quote basket is empty';
      const done = $('[data-qr-done]');
      if (done && done.textContent.trim()) return 'quotation already submitted';
      if (st.quoteStarted) return 'customer has started the quotation details';
    }
    if (c.inlineHelp && onScreen(c.inlineHelp)) return 'the same help is already on screen';
    return '';
  }
  const delayOf = (c) => {
    if (fast()) return 5;
    if (c.id === 'listing' && c.signalDelay && (st.filterChanges >= 3 || ((load().visited || {}).listing || 0) >= 2)) return c.signalDelay;
    return c.delay;
  };

  let seq = 0;
  function cardHTML(c) {
    const id = `hk-gm-assist-${++seq}`;
    const gm = window.HK && HK.giftmateHTML ? HK.giftmateHTML(c.mascot, 'assist', { eager: true }) : '';
    const onlySamples = c.id === 'cart' && c.textSamplesOnly && samplesOnly();
    const p = c.primary; const s = c.secondary;
    const newTab = p.action === 'whatsapp';
    return `<aside class="hk-gm-assist" id="${id}" aria-labelledby="${id}-title" data-campaign="${esc(c.id)}">
      <span class="hk-gm-assist__figure">${gm}</span>
      <div class="hk-gm-assist__body">
        <p class="hk-gm-assist__title" id="${id}-title">${esc(c.heading)}</p>
        <p class="hk-gm-assist__text">${esc(onlySamples ? c.textSamplesOnly : c.text)}</p>
        
        <div class="hk-gm-assist__actions">
          <a class="hk-btn hk-btn--sm hk-gm-assist__cta" href="${esc(hrefOf(p))}" data-assist-act="primary"${newTab ? ' target="_blank" rel="noopener"' : ''}>${esc(p.label)}${newTab ? '<span class="sr-only"> on WhatsApp (opens in a new tab)</span>' : ''}</a>
          ${s ? `<button type="button" class="hk-link hk-gm-assist__alt" data-assist-act="secondary">${esc(s.label)}</button>` : ''}
        </div>
      </div>
      <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-gm-assist__close" data-assist-close aria-label="Close">${icon('close')}</button>
    </aside>`;
  }
  function hrefOf(a) {
    if (a.action === 'link') return a.href;
    if (a.action === 'whatsapp') return window.HK && HK.waHref ? HK.waHref(a.message) : '#';
    if (a.action === 'scroll') return a.target;
    return '#';
  }
  function run(a, opener) {
    if (a.action === 'dialog') {
      const d = document.getElementById(a.dialog);
      if (!d) return false;
      if (window.HK && HK.openDialog) HK.openDialog(d, opener); else d.showModal();
      return true;
    }
    if (a.action === 'scroll') {
      const t = $(a.target); if (!t) return false;
      const sec = t.closest('section, .hk-ck-step') || t;
      sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
      return true;
    }
    return false; 
  }

  function emit(type, c, extra = {}) {
    document.dispatchEvent(new CustomEvent('hk:assist', { detail: { type, campaign: c.id, pageType: PAGE, productLine: productLine() || null, ...extra } }));
  }

  const GAP = 12;
  function place() {
    const el = st.card; if (!el) return true;
    const rtl = document.documentElement.dir === 'rtl';
    const wa = $('.hk-whatsapp'); const top = $('.hk-backtop.is-visible');
    const w = innerWidth;
    const waR = wa ? wa.getBoundingClientRect() : { top: innerHeight - 80, bottom: innerHeight - 24, left: w - 80, right: w - 24, width: 56 };
    el.classList.toggle('hk-gm-assist--stack', w < 640);
    if (w < 640) {
      const stackTop = Math.min(waR.top, top ? top.getBoundingClientRect().top : waR.top);
      el.style.insetBlockEnd = `${Math.round(innerHeight - stackTop + GAP)}px`;
      el.style.insetInlineEnd = '';
    } else {
      el.style.insetBlockEnd = `${Math.round(innerHeight - waR.bottom)}px`;
      el.style.insetInlineEnd = `${Math.round((rtl ? waR.right : w - waR.left) + GAP)}px`;
    }
    return roomOK();
  }
  const overlap = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const PROTECT = [
    'dialog[open]', '.hk-btn--accent', 'button[type="submit"]', '[data-buy-actions]', '.hk-order-sum__actions', '.hk-cfg .hk-btn',
    '[data-buy-upload]', '[data-cfg-upload]', '.hk-file',
    '.hk-flow__sticky', '[data-cfg-bar]', '.hk-cfg-bar', '.hk-sk-bar', '.hk-phonebar', '.hk-compare-tray', '.hk-cookie', '[data-cookie]', '.hk-proto', '.hk-toast',
  ].join(', ');
  function roomOK() {
    const el = st.card; const r = el.getBoundingClientRect();
    const hd = $('.hk-header');
    if (hd && r.top < hd.getBoundingClientRect().bottom + GAP) return false;
    if (r.left < 0 || r.right > innerWidth) return false;
    const a = document.activeElement;
    if (a && a !== document.body && !inCard(a) && a.getClientRects().length && overlap(r, a.getBoundingClientRect())) return false;
    return !$$(PROTECT).some((p) => {
      if (inCard(p) || !p.getClientRects().length) return false;
      const cs = getComputedStyle(p);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return false;
      return overlap(r, p.getBoundingClientRect());
    });
  }

  function show(c, { preview = false } = {}) {
    const wrap = document.createElement('div');
    wrap.innerHTML = cardHTML(c);
    const el = wrap.firstElementChild;
    el.classList.add('is-measuring');
    document.body.appendChild(el);
    st.card = el; st.campaign = c;
    if (!place()) {
      el.remove(); st.card = null; st.campaign = null;
      st.deferredUntil = now() + CONFIG.deferRetryMs;
      return 'no room on screen';
    }
    el.classList.remove('is-measuring');
    requestAnimationFrame(() => el.classList.add('is-in'));
    if (!preview) { const h = load(); h.shown = (h.shown || []).concat(c.id); save(h); }
    emit('displayed', c, { preview });
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-assist-close]')) { dismiss(); return; }
      const act = e.target.closest('[data-assist-act]'); if (!act) return;
      const which = act.dataset.assistAct; const a = which === 'primary' ? c.primary : c.secondary;
      emit(`${which}-cta`, c, { destination: a.action === 'dialog' ? a.dialog : hrefOf(a) });
      if (run(a, act)) e.preventDefault();
      hide();
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); dismiss(); } });
    return '';
  }
  function hide() {
    const el = st.card; if (!el) return;
    st.card = null; st.campaign = null;
    const a = document.activeElement; const hadFocus = el.contains(a);
    el.classList.remove('is-in'); el.classList.add('is-out');
    const done = () => el.remove();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done(); else setTimeout(done, 220);
    if (hadFocus) { const m = $('main') || document.body; if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
  }
  function dismiss() {
    const c = st.campaign; if (!c) return;
    const h = load(); h.dismissed = true; save(h);
    emit('dismissed', c);
    hide();
  }
  function guard() {
    const el = st.card; if (!el) return;
    const out = keyboardOpen() || dialogOpen() || !place();
    if (out !== st.suspended) { st.suspended = out; el.classList.toggle('is-suspended', out); el.toggleAttribute('inert', out); }
  }

  function pick() {
    const list = CONFIG.campaigns.filter((c) => c.pages.includes(PAGE)).sort((a, b) => a.priority - b.priority);
    for (const c of list) {
      if (reason(c)) continue;
      if (st.engagedMs / 1000 < delayOf(c)) continue;
      return c;
    }
    return null;
  }
  function tick() {
    const t = now();
    if (document.visibilityState === 'visible') st.engagedMs += Math.min(t - st.lastTick, 2000);
    st.lastTick = t;
    if (counts() > st.startCount) st.progressed = true;
    if (st.card) { guard(); return; }
    if (document.visibilityState !== 'visible') return;
    if (t - st.visibleSince < CONFIG.returnGraceMs && st.engagedMs > CONFIG.returnGraceMs) return;
    if (t < st.deferredUntil) return;
    if (busy()) return;
    const c = pick(); if (c) show(c);
  }

  function preview(id) {
    const c = CONFIG.campaigns.find((x) => x.id === id);
    if (!c) return 'unknown campaign';
    if (st.card) hide();
    const r = reason(c, { preview: true }) || show(c, { preview: true });
    if (r && window.HK && HK.toast) HK.toast(`Giftmate Assist preview: not shown, ${r}.`);
    return r || 'shown';
  }
  function state() {
    return CONFIG.campaigns.filter((c) => c.pages.includes(PAGE)).map((c) => ({ id: c.id, priority: c.priority, delay: delayOf(c), engaged: Math.round(st.engagedMs / 1000), busy: busy() || null, blockedBy: reason(c) || null }));
  }

  function protoPanel() {
    const body = $('.hk-proto .hk-proto__body'); if (!body || $('[data-demo-assist]', body)) return;
    const mine = CONFIG.campaigns.filter((c) => c.pages.includes(PAGE));
    if (!mine.length) return;
    body.insertAdjacentHTML('beforeend', `<fieldset class="hk-proto__group" data-demo-assist><legend>Giftmate Assist</legend>
      ${mine.map((c) => `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-demo-assist-preview="${c.id}">Preview: ${esc(c.heading)}</button>`).join('')}
      <label class="hk-check"><input type="checkbox" data-demo-assist-fast${fast() ? ' checked' : ''}><span>Short delays (5 s)</span></label>
      <button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-demo-assist-reset>Reset this tab's history</button></fieldset>`);
    body.addEventListener('click', (e) => {
      const p = e.target.closest('[data-demo-assist-preview]'); if (p) preview(p.dataset.demoAssistPreview);
      if (e.target.closest('[data-demo-assist-reset]')) { save({}); if (window.HK && HK.toast) HK.toast('Giftmate Assist history cleared for this tab.'); }
    });
    body.addEventListener('change', (e) => { if (e.target.matches('[data-demo-assist-fast]')) proto('fast', e.target.checked ? '1' : null); });
  }

  function start() {
    if (!PAGE) return;
    const h = load(); h.visited = h.visited || {}; h.visited[PAGE] = (h.visited[PAGE] || 0) + 1; save(h);
    st.startCount = counts();
    st.timer = setInterval(tick, 1000);
    window.addEventListener('pagehide', () => { clearInterval(st.timer); hide(); });
    protoPanel(); setTimeout(protoPanel, 1500);
    if (previewId) setTimeout(() => preview(previewId), 1200);
  }

  window.HK = Object.assign(window.HK || {}, { assist: { config: CONFIG, preview, state, reset: () => save({}), dismiss } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
