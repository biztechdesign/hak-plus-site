(function () {
  'use strict';

  const C = window.HK_CATALOGUE;
  const D = window.HK_PRODUCTS;
  const HK = window.HK;
  const root = document.querySelector('[data-pdp-root]');
  if (!C || !D || !HK || !root) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const params = new URLSearchParams(location.search);
  const prodLink = () => (HK.commerce && HK.commerce.production && HK.commerce.production() ? ' <button type="button" class="hk-est__link" data-prod-table aria-haspopup="dialog"><span>View production table</span></button>' : '');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-prod-table]'); if (!b) return; const P = HK.commerce.production(); if (!P) return;
    let dg = document.getElementById('hk-prod-table');
    if (!dg) {
      const M = (window.HK_PRODUCTS && HK_PRODUCTS.methods) || {}; const R = (window.HK_PRODUCTS && HK_PRODUCTS.rules) || {}; const base = (R.fulfilment || {}).processingDays || 0;
      const rows = Object.entries(P.method).filter(([id]) => M[id]).map(([id, d]) => `<tr><td>${M[id].label}</td><td>${base + d} working days</td></tr>`).join('');
      const pr = Object.entries(P.proof).filter(([k]) => HK.commerce.PROOF[k]).map(([k, d]) => `<tr><td>${HK.commerce.PROOF[k].label}</td><td>${d ? `+ ${d} working ${d === 1 ? 'day' : 'days'}` : 'No extra time'}</td></tr>`).join('');
      document.body.insertAdjacentHTML('beforeend', `<dialog class="hk-dialog hk-cl-tiersdlg" id="hk-prod-table" aria-labelledby="prod-table-title"><div class="hk-dialog__header"><h2 class="hk-dialog__title" id="prod-table-title">Production table</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
        <div class="hk-dialog__body" data-demo><p class="hk-opt-group__note">Working days from artwork approval to dispatch. Example times until HAK confirms them.</p>
        <div class="hk-tiers-wrap"><table class="hk-tiers"><thead><tr><th scope="col">Printing method</th><th scope="col">Production</th></tr></thead><tbody>${rows}</tbody></table></div>
        <div class="hk-tiers-wrap"><table class="hk-tiers"><thead><tr><th scope="col">Approval</th><th scope="col">Extra time</th></tr></thead><tbody>${pr}<tr><td>Printed add-on</td><td>+ ${P.addOnPrint} working day</td></tr></tbody></table></div></div></dialog>`);
      dg = document.getElementById('hk-prod-table'); HK.init(dg);
    }
    HK.openDialog(dg, b);
  });
  const packRate = (k) => { if (!k || k === 'standard') return null; const r = window.HK && HK.commerce && HK.commerce.rates ? HK.commerce.rates() : null; const v = r && r.packaging ? r.packaging[k] : null; return v == null ? null : v; };
  const demo = params.get('demo') || '';
  const R = D.rules;
  const session = {
    get(k, f) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } },
  };
  const money = (v) => `AED ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.8h-.01a9.8 9.8 0 0 1-4.99-1.37l-.36-.21-3.71.97.99-3.62-.23-.37a9.78 9.78 0 0 1-1.5-5.22c0-5.41 4.4-9.81 9.82-9.81 2.62 0 5.08 1.02 6.93 2.88a9.75 9.75 0 0 1 2.87 6.94c0 5.41-4.4 9.81-9.81 9.81Zm8.35-18.16A11.73 11.73 0 0 0 12.04.18C5.54.18.24 5.47.24 11.98c0 2.08.54 4.11 1.58 5.9L.14 24l6.26-1.64a11.77 11.77 0 0 0 5.64 1.43h.01c6.5 0 11.8-5.29 11.8-11.8 0-3.15-1.23-6.11-3.46-8.35Z"/></svg>';
  const waInquireHTML = (m) => {
    if (!window.HK || !HK.waHref) return '';
    const url = new URL(`product.html?sku=${encodeURIComponent(m.sku)}`, location.href).href;
    const msg = `Hello HAK Plus, please get back to me about this product: ${m.name} (SKU ${m.sku}). ${url}`;
    return `<li class="hk-pdp-utils__end"><a class="hk-pdp-util hk-pdp-util--wa" href="${esc(HK.waHref(msg))}" target="_blank" rel="noopener" data-pdp-wa>${WA_SVG.replace('<svg ', '<svg class="hk-pdp-util__icon" ')}<span class="hk-pdp-util__label">Inquire on WhatsApp</span><span class="sr-only"> (opens in a new tab)</span></a></li>`;
  };
  const proto = (src) => (src === 'proto' ? ' data-demo' : '');
  const sample = (src) => (src === 'proto' ? ' data-demo data-sample' : '');
  const OPT_ICON = (() => {
    const tee = (neck) => `M17 8 L8 12 L4 20 L10 24 L13 21 V42 H35 V21 L38 24 L44 20 L40 12 L31 8 ${neck} Z`;
    const round = 'Q24 14 17 8'; const vneck = 'L24 17 L17 8'; const back = 'Q24 10.5 17 8';
    const svg = (d, zone = '') => `<svg viewBox="0 0 48 48" width="40" height="40" focusable="false">${zone ? `<path class="hk-opt__zone" d="${zone}"/>` : ''}<path class="hk-opt__line" d="${d}"/></svg>`;
    return {
      'style:round': svg(tee(round)),
      'style:vneck': svg(tee(vneck)),
      'position:front': svg(tee(round), 'M18 19 H30 V30 H18 Z'),
      'position:back': svg(tee(back), 'M17 14 H31 V25 H17 Z'),
      'position:chest': svg(tee(round), 'M27 15.5 H32 V20.5 H27 Z'),
      'position:sleeve': svg(tee(round), 'M35 14.5 L40 12 L44 20 L38 24 L35 21 Z'),
      ...Object.fromEntries(Object.entries(D.methods).filter(([, x]) => x.icon).map(([k, x]) => [`method:${k}`, icon(x.icon)])),
    };
  })();
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
  const STOCK = { in: ['in', 'In stock'], low: ['low', 'Limited stock'], mto: ['mto', 'Made to order'], quote: ['sourced', 'Sourced to order'], out: ['out', 'Out of stock'] };
  const BADGE = { 'best-seller': ['bestseller', 'Best seller'], 'new-arrival': ['new', 'New arrival'], sale: ['sale', 'Sale'] };
  const vatOf = (gross) => gross - gross / (1 + R.vat.rate);
  const vIncl = () => !(window.HK && HK.commerce) || HK.commerce.vatIncl();
  const VATP = () => R.vat.rate * 100;
  const vatTag = (txt) => `<span class="hk-vat">${txt || HK.vatLabel()}</span>`;
  const vatShort = () => HK.vatLabel();
  const canQ = () => HK_SETTINGS.can('quote');
  const inQuote = () => (canQ() ? 'Confirmed in your quotation' : 'Confirmed by our team');
  const contactBtn = (m, cls = '', text = '') => `<a class="hk-btn hk-btn--lg${cls}" href="${esc(HK.waHref(text || `Hello HAK Plus, I'd like to order ${m.name} (${m.sku}).`))}" target="_blank" rel="noopener" data-buy-contact>${icon('chat')}<span data-label>Contact us</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a>`;
  const guestActs = (attr) => [`<button type="button" class="hk-btn hk-btn--lg" ${attr}>${icon('request_quote')}<span data-label>Request a quote</span></button>`, `<a class="hk-btn hk-btn--lg hk-btn--secondary" href="${HK.loginHref()}">${icon('login')}<span data-label>Log in for price</span></a>`];
  const vatTotal = (sub) => (vIncl() ? { val: sub, note: `Incl. VAT (${VATP()}%: ${money(vatOf(sub))})` }
    : { val: Math.round(sub * (1 + R.vat.rate) * 100) / 100, note: `Incl. VAT (${VATP()}%: ${money(Math.round(sub * R.vat.rate * 100) / 100)})` });
  const today = () => { const p = params.get('date'); const d = p && /^\d{4}-\d{2}-\d{2}$/.test(p) ? new Date(`${p}T09:00:00`) : new Date(); d.setHours(9, 0, 0, 0); return d; };
  function addWorkingDays(from, n) { const d = new Date(from); let left = n; while (left > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) left -= 1; } return d; }
  const longDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const maxDays = (s) => Math.max(...String(s).match(/\d+/g).map(Number));
  const workDays = (s) => { const t = String(s); return /\d/.test(t) && !/day/.test(t) ? `${t} working ${maxDays(t) === 1 ? 'day' : 'days'}` : t.replace(/ days?$/, (x) => ` working${x}`); };
  if (params.get('review') === '1') document.documentElement.classList.add('hk-review');

  function resolve(sku) {
    const base = C.products.find((p) => p.sku.toUpperCase() === sku) || D.extra.find((p) => p.sku.toUpperCase() === sku);
    const det = D.details[sku];
    if (!base && !det) return null;
    const m = { ...(base || {}), ...(det || {}) };
    m.kind = (det && det.kind) || 'standard';
    m.catObj = C.categories.find((c) => c.slug === m.cat) || null;
    m.subLabel = m.catObj && m.sub ? m.catObj.subs[m.sub] : '';
    m.colours = arr(m.colours);
    m.method = arr(m.method);
    if (!m.gallery) {
      m.gallery = m.proto
        ? [{ src: C.imagePath + m.img, alt: `${m.name} in ${C.colours[m.colours[0]].label.toLowerCase()}, prototype illustration`, w: 800, h: 800, colour: m.colours[0] || null, proto: true }]
        : [{ src: C.imagePath + m.img, alt: m.name, w: 413, h: 488, colour: m.colours.length === 1 ? m.colours[0] : null }];
      if (m.alt) m.gallery.push({ src: C.imagePath + m.alt, alt: `${m.name}, second view`, w: 413, h: 488, colour: null });
      Object.entries(m.colourImg || {}).forEach(([c, f]) => m.gallery.push({ src: C.imagePath + f, alt: `${m.name}, ${C.colours[c].label}`, w: 413, h: 488, colour: c }));
    }
    if (!m.specs) {
      m.specs = [['SKU', m.sku]];
      if (m.subLabel) m.specs.push(['Type', m.subLabel]);
      if (m.size) m.specs.push(['Size', C.labels.size[m.size]]);
      const garment = !!(m.sizes && m.sizes.length);
      if (m.style) m.specs.push(['Style', arr(m.style).map((x) => C.labels.style[x]).join(', '), 'proto']);
      if (m.gsm) m.specs.push([garment ? 'Fabric weight' : 'Paper weight', arr(m.gsm).map((x) => C.labels.gsm[x]).join(' or '), garment ? 'proto' : undefined]);
      if (m.material && m.material.length) m.specs.push([garment ? 'Fabric' : 'Material', arr(m.material).map((x) => C.labels.material[x]).join(', '), 'proto']);
      if (m.fit) m.specs.push(['Fit', C.labels.fit[m.fit], 'proto']);
      if (garment) m.specs.push(['Sizes', arr(m.sizes).map((x) => C.labels.sizes[x]).join(', '), 'proto']);
      if (m.colours.length) m.specs.push(['Colours', m.colours.map((c) => C.colours[c].label).join(', ')]);
      if (m.method.length) m.specs.push(['Printing methods', m.method.map((x) => C.labels.method[x]).join(', '), 'proto']);
    }
    if (!m.summary) {
      const bits = [];
      if (m.colours.length > 1) bits.push(`Available in ${m.colours.length} colours`);
      if (m.method.length) {
        const ls = m.method.map((x) => { const l = C.labels.method[x]; return /^[A-Z]{2}/.test(l) ? l : l.toLowerCase(); });
        bits.push(`ready for your logo with ${ls.length > 1 ? `${ls.slice(0, -1).join(', ')} or ${ls[ls.length - 1]}` : ls[0]}`);
      }
      m.summary = bits.length ? `${bits.join(', ')}.` : '';
      m.summary = m.summary.charAt(0).toUpperCase() + m.summary.slice(1);
    }
    if (!m.description) m.description = m.summary ? [m.summary] : [];
    if (!m.moq) m.moq = { unbranded: 1, branded: 1 };
    if (!m.branding && m.method.length) m.branding = { optional: true, positions: null, methodPositions: null, pricing: null };
    if (demo === 'price-request') m.price = null;
    if (demo === 'out-of-stock') { m.stock = 'out'; m.variantStock = null; }
    if (m.price === undefined) m.price = null;
    return m;
  }

  function Gallery(el, images, { name, badge, eco }) {
    let shown = images.slice();
    let idx = 0;
    let note = '';
    const lb = $('#pdp-lightbox');
    el.innerHTML = `
      <div class="hk-gallery__stage">
        ${HK.badgesHTML(badge ? [].concat(badge) : [], 'hk-gallery__badge')}
        ${HK.attrTagsHTML(eco)}
        <div class="hk-gallery__track" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${esc(name)} images. Use the arrow keys to change image." data-g-track></div>
        <div class="hk-gallery__tools"><button type="button" class="hk-gallery__btn" data-g-full aria-label="View images full screen">${icon('open_in_full')}</button></div>
        <button type="button" class="hk-gallery__btn hk-gallery__nav hk-gallery__nav--prev" data-g-prev aria-label="Previous image">${icon('chevron_left', 'icon-dir')}</button>
        <button type="button" class="hk-gallery__btn hk-gallery__nav hk-gallery__nav--next" data-g-next aria-label="Next image">${icon('chevron_right', 'icon-dir')}</button>
        <span class="hk-gallery__count" aria-hidden="true" data-g-count></span>
      </div>
      <p class="hk-gallery__note" data-g-note hidden></p>
      <ul class="hk-gallery__thumbs" role="list" aria-label="Choose an image" data-g-thumbs></ul>
      <p class="sr-only" role="status" aria-live="polite" data-g-live></p>`;
    const media = el.closest('.hk-pdp__media');
    if (media) {
      const pin = () => {
        media.classList.remove('is-unpinned');
        const top = parseFloat(getComputedStyle(media).top) || 0;
        media.classList.toggle('is-unpinned', media.offsetHeight + top > window.innerHeight);
      };
      if ('ResizeObserver' in window) new ResizeObserver(pin).observe(media);
      window.addEventListener('resize', pin, { passive: true });
      pin();
    }
    const track = $('[data-g-track]', el);
    const thumbs = $('[data-g-thumbs]', el);
    const live = $('[data-g-live]', el);
    const isVid = (im) => im && im.type === 'video';
    const label = (im, i, list) => `${isVid(im) ? 'Video' : 'Image'} ${i + 1} of ${list.length}${im.label ? `: ${im.label}` : im.colour ? `: ${C.colours[im.colour] ? C.colours[im.colour].label : im.colour}` : ''}`;
    const thumbHTML = (list, cur, attr) => list.map((im, i) => `<li><button type="button" class="hk-gallery__thumb${isVid(im) ? ' hk-gallery__thumb--video' : ''}" ${attr}="${i}" aria-label="${esc(label(im, i, list))}" aria-current="${i === cur}"><img src="${esc(isVid(im) ? im.poster : im.src)}" alt="" width="72" height="72" loading="lazy" decoding="async">${isVid(im) ? `<span class="hk-gallery__play hk-gallery__play--sm" aria-hidden="true">${icon('play_arrow')}</span>` : ''}</button></li>`).join('');
    const slideHTML = (im, i) => isVid(im)
      ? `<div class="hk-gallery__slide hk-gallery__slide--video" role="group" aria-roledescription="slide" aria-label="${esc(label(im, i, shown))}"${im.demo ? ' data-demo' : ''}><video src="${esc(im.src)}" poster="${esc(im.poster)}" preload="none" playsinline muted loop aria-label="${esc(im.alt)}" width="${im.w || 640}" height="${im.h || 640}"></video><button type="button" class="hk-gallery__play" data-g-play aria-label="Play video: ${esc(im.alt)}">${icon('play_arrow')}</button></div>`
      : `<div class="hk-gallery__slide" role="group" aria-roledescription="slide" aria-label="${esc(label(im, i, shown))}"${im.fit ? ` data-fit="${im.fit}"` : ''}><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.w}" height="${im.h}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`;
    const stopVideos = (except) => { $$('video', track).forEach((v) => { if (v !== except && !v.paused) v.pause(); }); if (!except || except.paused) el.classList.remove('is-video-on'); };

    function render() {
      el.dataset.count = String(shown.length);
      track.innerHTML = shown.map(slideHTML).join('');
      thumbs.innerHTML = thumbHTML(shown, idx, 'data-g-thumb');
      $$('img', track).forEach((img) => img.addEventListener('error', () => { img.closest('.hk-gallery__slide').innerHTML = `<div class="hk-plp-card__fallback" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:var(--hk-space-2);color:var(--hk-color-text-muted)">${icon('image_not_supported')}Image unavailable</div>`; }, { once: true }));
      go(Math.min(idx, shown.length - 1), false);
    }
    function sync() {
      $('[data-g-count]', el).textContent = `${idx + 1} / ${shown.length}`;
      $('[data-g-prev]', el).disabled = idx === 0;
      $('[data-g-next]', el).disabled = idx === shown.length - 1;
      $$('[data-g-thumb]', el).forEach((t, i) => t.setAttribute('aria-current', String(i === idx)));
      stopVideos($('video', track.children[idx] || track));
      const n = $('[data-g-note]', el);
      n.hidden = !note; n.innerHTML = note;
    }
    function go(i, smooth = true, announce = false) {
      idx = Math.max(0, Math.min(shown.length - 1, i));
      const slide = track.children[idx];
      if (slide) {
        const dx = slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (Math.abs(dx) > 1) track.scrollBy({ left: dx, behavior: smooth && !reduce ? 'smooth' : 'auto' });
      }
      sync();
      if (announce) live.textContent = label(shown[idx], idx, shown);
    }
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth));
        if (i !== idx && i < shown.length) { idx = i; sync(); }
      });
    }, { passive: true });
    track.addEventListener('keydown', (e) => {
      const rtl = document.dir === 'rtl';
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + (rtl ? -1 : 1), true, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx + (rtl ? 1 : -1), true, true); }
      if (e.key === 'Home') { e.preventDefault(); go(0, true, true); }
      if (e.key === 'End') { e.preventDefault(); go(shown.length - 1, true, true); }
      if (e.key === 'Enter') { e.preventDefault(); const p = $('[data-g-play]', track.children[idx] || track); if (p && !p.hidden) p.click(); else if (!isVid(shown[idx])) openLightbox(); }
    });
    $('[data-g-prev]', el).addEventListener('click', () => go(idx - 1, true, true));
    $('[data-g-next]', el).addEventListener('click', () => go(idx + 1, true, true));
    thumbs.addEventListener('click', (e) => { const t = e.target.closest('[data-g-thumb]'); if (t) go(Number(t.dataset.gThumb), true, true); });
    $('[data-g-full]', el).addEventListener('click', (e) => openLightbox(e.currentTarget));

    track.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const slide = e.target.closest('.hk-gallery__slide'); if (!slide) return;
      const img = $('img', slide); if (!img) return;
      const r = slide.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      slide.classList.add('is-zooming');
    });
    track.addEventListener('pointerleave', () => $$('.is-zooming', track).forEach((s) => s.classList.remove('is-zooming')));
    track.addEventListener('click', (e) => {
      const play = e.target.closest('[data-g-play]');
      if (play) {
        const v = $('video', play.parentElement);
        v.controls = true; play.hidden = true; el.classList.add('is-video-on');
        v.play().catch(() => { play.hidden = false; });
        v.focus();
        return;
      }
      if (e.target.closest('.hk-gallery__slide--video')) return;
      if (e.target.closest('.hk-gallery__slide')) openLightbox();
    });

    let lbIdx = 0;
    function lbShow(i) {
      lbIdx = Math.max(0, Math.min(shown.length - 1, i));
      const im = shown[lbIdx];
      const img = $('[data-lb-img]', lb);
      let vid = $('[data-lb-video]', lb);
      if (!vid) { img.insertAdjacentHTML('afterend', '<video data-lb-video controls playsinline muted loop preload="none" hidden></video>'); vid = $('[data-lb-video]', lb); }
      if (isVid(im)) { img.hidden = true; vid.hidden = false; if (vid.getAttribute('src') !== im.src) { vid.src = im.src; vid.poster = im.poster; } vid.setAttribute('aria-label', im.alt); }
      else { vid.pause(); vid.hidden = true; img.hidden = false; img.src = im.src; img.alt = im.alt; }
      $('[data-lb-count]', lb).textContent = `${lbIdx + 1} / ${shown.length}`;
      $('[data-lb-prev]', lb).disabled = lbIdx === 0;
      $('[data-lb-next]', lb).disabled = lbIdx === shown.length - 1;
      $$('[data-lb-thumb]', lb).forEach((t, n) => t.setAttribute('aria-current', String(n === lbIdx)));
    }
    function openLightbox(opener) {
      if (!lb) return;
      $('#pdp-lightbox-title').textContent = name;
      $('[data-lb-thumbs]', lb).innerHTML = shown.length > 1 ? thumbHTML(shown, idx, 'data-lb-thumb') : '';
      $$('[data-lb-prev],[data-lb-next]', lb).forEach((b) => (b.hidden = shown.length < 2));
      lbShow(idx);
      lb.__gallery = { show: lbShow, get: () => lbIdx, done: () => go(lbIdx, false) };
      stopVideos();
      HK.openDialog(lb, opener || track);
    }
    if (lb && !lb.dataset.bound) {
      lb.dataset.bound = '1';
      const g = () => lb.__gallery;
      $('[data-lb-prev]', lb).addEventListener('click', () => g().show(g().get() - 1));
      $('[data-lb-next]', lb).addEventListener('click', () => g().show(g().get() + 1));
      $('[data-lb-thumbs]', lb).addEventListener('click', (e) => { const t = e.target.closest('[data-lb-thumb]'); if (t) g().show(Number(t.dataset.lbThumb)); });
      lb.addEventListener('keydown', (e) => {
        const rtl = document.dir === 'rtl';
        if (e.key === 'ArrowRight') g().show(g().get() + (rtl ? -1 : 1));
        if (e.key === 'ArrowLeft') g().show(g().get() + (rtl ? 1 : -1));
      });
      let x0 = null;
      const stage = $('.hk-lightbox__stage', lb);
      stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
      stage.addEventListener('pointerup', (e) => {
        if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) g().show(g().get() + ((dx < 0) !== (document.dir === 'rtl') ? 1 : -1));
      });
      lb.addEventListener('close', () => { const v = $('[data-lb-video]', lb); if (v) v.pause(); if (g()) g().done(); });
    }

    render();
    return {
      setColour(colour, all) {
        const own = images.filter((im) => im.colour === colour);
        const shared = images.filter((im) => !im.colour);
        if (colour && own.length) { shown = own.concat(shared); note = ''; }
        else {
          shown = images.slice();
          const look = (k) => k && ((window.__cfgColours || {})[k] || C.colours[k]);
          const c = look(colour);
          const withColour = images.find((im) => im.colour);
          const pc = withColour && look(withColour.colour);
          note = colour && c && pc ? `${HK.swatchDot(c)}Photo shows ${esc(pc.label.toLowerCase())}. ${all && all.length > 1 ? `Your colours: ${esc(all.map((k) => (look(k) || { label: k }).label).join(', '))}.` : `Your colour: ${esc(c.label)}.`}` : '';
        }
        idx = 0;
        render();
      },
    };
  }

  function Upload(el, { id, compact = false, onChange }) {
    const A = R.artwork;
    let file = null; 
    let timer = 0;
    let failed = null; 
    el.className = `hk-upload${compact ? ' hk-upload--compact' : ''}`;
    el.innerHTML = `
      <div class="hk-upload__zone" data-u-zone>
        <span class="hk-upload__icon">${icon('upload')}</span>
        <p class="hk-upload__title">Drag and drop your artwork, or <span class="hk-upload__browse">browse files</span></p>
        <p class="hk-upload__meta" id="${id}-meta"${proto(A.src === 'proto' ? 'proto' : '')}>${esc(A.label)}, up to ${A.maxMB} MB</p>
        <input type="file" id="${id}" accept="${A.formats.map((f) => `.${f}`).join(',')}" aria-describedby="${id}-meta ${id}-status" aria-label="Upload artwork">
      </div>
      <div class="hk-upload__file" data-u-file hidden>
        <span class="hk-upload__thumb" data-u-thumb></span>
        <div style="min-inline-size:0"><p class="hk-upload__name" data-u-name></p><p class="hk-upload__status" data-u-state></p></div>
        <div class="hk-upload__actions" data-u-actions></div>
        <div class="hk-upload__progress" data-u-progress hidden><div class="hk-upload__bar" data-u-bar></div></div>
      </div>
      <div class="hk-alert hk-alert--error" role="alert" data-u-error hidden>${icon('error')}<div><p data-u-error-text style="margin:0"></p><p class="hk-upload__retry" data-u-retry-wrap hidden><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-u-retry>${icon('refresh')}Try again</button></p></div></div>
      <p class="sr-only" role="status" aria-live="polite" id="${id}-status" data-u-live></p>`;
    const zone = $('[data-u-zone]', el);
    const input = $('input[type=file]', el);
    const card = $('[data-u-file]', el);
    const errBox = $('[data-u-error]', el);
    const live = $('[data-u-live]', el);
    const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
    const showError = (msg, retry = false) => { errBox.hidden = !msg; $('[data-u-error-text]', el).textContent = msg || ''; $('[data-u-retry-wrap]', el).hidden = !retry; if (!retry) failed = null; };
    const status = () => (file ? file.status : 'empty');

    function paint() {
      const st = status();
      zone.hidden = st === 'done' || st === 'uploading' || st === 'restored';
      card.hidden = st === 'empty';
      if (st === 'empty') return;
      $('[data-u-name]', el).textContent = file.name;
      $('[data-u-thumb]', el).innerHTML = file.url ? `<img src="${file.url}" alt="">` : icon(file.name.toLowerCase().endsWith('.pdf') ? 'picture_as_pdf' : 'draft');
      $('[data-u-progress]', el).hidden = st !== 'uploading';
      const s = $('[data-u-state]', el);
      s.className = `hk-upload__status${st === 'done' ? ' is-done' : ''}`;
      s.innerHTML = st === 'uploading' ? `Uploading… <span data-u-pct>0%</span>` : st === 'done' ? `${icon('check_circle')}Uploaded · ${esc((file.name.split('.').pop() || '').toUpperCase())} · ${size(file.size)} · not reviewed yet` : file.restored ? `${icon('info')}Attach this file again: files are not kept after the page reloads.` : '';
      $('[data-u-actions]', el).innerHTML = st === 'uploading'
        ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-cancel>Cancel</button>`
        : `${file.url && st === 'done' ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-preview aria-label="Preview ${esc(file.name)}">${icon('visibility')}<span class="hk-upload__act-label">Preview</span></button>` : ''}<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-replace aria-label="Replace ${esc(file.name)}">${icon('published_with_changes')}<span class="hk-upload__act-label">Replace</span></button><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-u-remove aria-label="Remove ${esc(file.name)}">${icon('delete_outline')}<span class="hk-upload__act-label">Remove</span></button>`;
    }
    function validate(f) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!A.formats.includes(ext)) return `${f.name} is not a supported file type. Upload ${A.label}.`;
      if (f.size > A.maxMB * 1024 * 1024) return `${f.name} is ${size(f.size)}. The maximum is ${A.maxMB} MB; reduce the file size or send a PDF.`;
      if (!f.size) return `${f.name} is empty. Choose another file.`;
      return '';
    }
    function accept(f) {
      if (!f) return;
      const err = validate(f);
      const prev = file && file.status === 'done' ? file : null;
      if (err) {
        showError(prev ? `${err} Your previous file, ${prev.name}, is still attached.` : err);
        live.textContent = 'File not added.';
        input.value = '';
        onChange(status());
        return;
      }
      showError('');
      const isImage = /\.(png|jpe?g|gif|bmp|ico)$/i.test(f.name);
      file = { name: f.name, size: f.size, url: isImage ? URL.createObjectURL(f) : '', status: 'uploading', prev };
      paint(); onChange('uploading');
      live.textContent = `Uploading ${f.name}.`;
      let pct = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        pct = Math.min(100, pct + 9 + Math.random() * 14);
        const bar = $('[data-u-bar]', el); const lbl = $('[data-u-pct]', el);
        if (bar) bar.style.inlineSize = `${pct}%`;
        if (lbl) lbl.textContent = `${Math.round(pct)}%`;
        if (demo === 'upload-error' && pct > 55) {
          clearInterval(timer);
          const failedName = file.name;
          file = prev; input.value = '';
          paint(); onChange(status());
          showError(`${failedName} did not upload: the connection was interrupted.${prev ? ` Your previous file, ${prev.name}, is still attached.` : ''}`, true);
          failed = f;
          live.textContent = 'Upload failed.';
          return;
        }
        if (pct >= 100) {
          clearInterval(timer);
          file.status = 'done'; delete file.prev;
          paint(); onChange('done');
          live.textContent = `${file.name} uploaded.`;
        }
      }, 140);
    }
    input.addEventListener('change', () => accept(input.files[0]));
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragover'); }));
    ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-dragover')));
    zone.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) accept(e.dataTransfer.files[0]); });
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-u-replace]')) { input.value = ''; input.click(); }
      if (e.target.closest('[data-u-retry]') && failed) { const f = failed; failed = null; accept(f); }
      if (e.target.closest('[data-u-preview]') && file && file.url) window.open(file.url, '_blank', 'noopener');
      if (e.target.closest('[data-u-cancel]')) { clearInterval(timer); const p = file.prev; file = p || null; input.value = ''; paint(); onChange(status()); live.textContent = 'Upload cancelled.'; }
      if (e.target.closest('[data-u-remove]')) { const n = file.name; file = null; input.value = ''; showError(''); paint(); onChange('empty'); live.textContent = `${n} removed.`; zone.querySelector('input').focus(); }
    });
    return {
      status,
      name: () => (file && file.status === 'done' ? file.name : ''),
      restore(name) { if (name && !file) { file = { name, size: 0, url: '', status: 'restored', restored: true }; paint(); } },
      focus() { (zone.hidden ? $('[data-u-replace]', el) || input : input).focus(); },
    };
  }

  function infoHTML(m) {
    const methodIds = m.kind === 'configurable' ? m.options.find((o) => o.id === 'method').values.map((v) => v.id) : m.method;
    let more = [];
    const areas = m.kind === 'configurable' && m.options.find((o) => o.type === 'areas');
    if (areas) { 
      const minOf = (id) => (m.quantity.methodMin || {})[id] || m.quantity.moq;
      const maxOf = (id) => { const n = (areas.maxColours || {})[id]; return n === 'full' ? 'Full colour' : n === 1 ? '1 colour' : n ? `Up to ${n} colours` : 'Ask us'; };
      const posOf = (id) => { const on = areas.values.filter((v) => v.methods.includes(id)).map((v) => v.label); return on.length === areas.values.length ? 'All positions' : on.map((l, i) => (i ? l.toLowerCase() : l)).join(', '); };
      const cell = (label, text, attr) => `<td data-label="${label}"${attr || ''}>${esc(text)}</td>`;
      const rules = arr(m.constraints).filter((c) => c.when.method && methodIds.includes(c.when.method)).map((c) => c.why);
      const notes = [`Send your logo as ${R.artwork.label}, up to ${R.artwork.maxMB} MB.`, 'Vector files (AI, EPS or PDF) print most sharply.', 'Each position takes one printing method.', ...rules, 'Our team checks every artwork file before production.'];
      more.push(['branding', 'Printing instructions', `
        <div class="hk-pi-card"><table class="hk-pi-print"><caption class="sr-only">Printing methods for this product</caption>
          <thead><tr><th scope="col">Method</th><th scope="col">Good for</th><th scope="col">Print colours</th><th scope="col">Positions</th><th scope="col">Minimum order</th></tr></thead>
          <tbody>${methodIds.map((id) => { const x = D.methods[id] || { label: C.labels.method[id] || id, note: '' }; return `<tr><th scope="row">${esc(x.label)}</th>${cell('Good for', x.note)}${cell('Print colours', maxOf(id), proto(areas.src))}${cell('Positions', posOf(id), proto(areas.src))}${cell('Minimum order', plural(minOf(id), 'piece', 'pieces'), proto('proto'))}</tr>`; }).join('')}</tbody></table></div>
        <h3 class="hk-pi-title">Before you send your logo</h3>
        <ul class="hk-hex-list hk-pi-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`]);
    } else if (m.kind === 'standard' && methodIds.length) { 
      const bAreas = arr(m.branding && m.branding.areas);
      const posOf = (id) => { const on = bAreas.filter((a) => a.methods.includes(id)).map((a) => a.label); return !on.length ? 'Ask us' : on.length === bAreas.length ? 'All positions' : on.map((l, i) => (i ? l.toLowerCase() : l)).join(', '); };
      const minB = m.moq && m.moq.branded;
      const cols = [['Good for', (x) => x.note], ...(bAreas.length ? [['Positions', (x, id) => posOf(id)]] : []), ...(minB ? [['Minimum order', () => plural(minB, 'piece', 'pieces'), proto(m.moq.src)]] : [])];
      const notes = [`Send your logo as ${R.artwork.label}, up to ${R.artwork.maxMB} MB.`, 'Vector files (AI, EPS or PDF) print most sharply.', ...(bAreas.length ? ['Each position takes one printing method.'] : []), ...bAreas.filter((a) => a.exclusive).map((a) => `A ${a.label.toLowerCase()} print covers the whole product, so it replaces the other positions.`), 'Our team checks every artwork file before production.'];
      more.push(['branding', 'Printing', `
        <div class="hk-pi-card"><table class="hk-pi-print"><caption class="sr-only">Printing methods for this product</caption>
          <thead><tr><th scope="col">Method</th>${cols.map(([l]) => `<th scope="col">${l}</th>`).join('')}</tr></thead>
          <tbody>${methodIds.map((id) => { const x = D.methods[id] || { label: C.labels.method[id] || id, note: '' }; return `<tr><th scope="row">${esc(x.label)}</th>${cols.map(([l, fn, attr]) => `<td data-label="${l}"${attr || ''}>${esc(fn(x, id) || '—')}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
        <h3 class="hk-pi-title">Before you send your logo</h3>
        <ul class="hk-hex-list hk-pi-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`]);
    } else if (methodIds.length) {
      more.push(['branding', m.kind === 'configurable' ? 'Printing instructions' : 'Printing', `
        <ul class="hk-methods" role="list">${methodIds.map((id) => { const x = D.methods[id] || { label: C.labels.method[id] || id, note: '' }; return `<li>${x.img && x.focus ? `<span class="hk-methods__img hk-methods__img--close"><img src="${x.img}" alt="" width="504" height="336" loading="lazy" style="transform-origin:${x.focus}"></span>` : x.img ? `<img class="hk-methods__img" src="${x.img}" alt="" width="504" height="336" loading="lazy">` : `<span class="hk-methods__img hk-methods__img--icon" aria-hidden="true" data-photo-needed="method-${esc(id)}">${icon(x.icon || 'print')}</span>`}<h3 class="hk-methods__title">${esc(x.label)}</h3><p class="hk-methods__text">${esc(x.note)}</p></li>`; }).join('')}</ul>
        <div class="hk-prose" style="margin-block-start:var(--hk-space-6)"><h3>Artwork</h3><p>Send your logo as ${esc(R.artwork.label)}, up to ${R.artwork.maxMB} MB. Vector files (AI, EPS or PDF) print most sharply. Our team checks every artwork file before production.</p></div>`]);
    }
    if (m.kind === 'configurable' && m.options.some((o) => o.id === 'sizes')) {
      const sizes = m.options.find((o) => o.id === 'sizes').values.map((v) => v.label).join(', ');
      more.push(['size-guide', 'Size guide', `<div class="hk-prose" data-demo><p>Available sizes: ${esc(sizes)}. Garment measurements for this T-shirt have not been published yet.</p><p>Ask us for the size chart before you order: <a class="hk-link" href="contact.html">contact us</a> or message us on WhatsApp.</p></div>`]);
    }
    if (m.care) more.push(['care', 'Care information', `<div class="hk-prose">${arr(m.care).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`]);
    const dm = R.delivery.methods;
    more.push(['delivery', 'Delivery and returns', `<div class="hk-prose"><p>We deliver across the UAE: ${esc(R.delivery.emirates.join(', '))}. ${m.kind === 'configurable' ? 'Production time depends on quantity and is shown separately from delivery time.' : ''}</p><ul>${dm.map((d) => `<li><strong>${esc(d.label)}.</strong> ${d.id === 'courier' ? `Delivery charges are ${esc(R.delivery.chargeNote.toLowerCase())}.` : `From ${esc(R.delivery.collection.name)}, ${esc(R.delivery.collection.lines.join(', '))}. ${esc(R.delivery.collection.hours)}. Or from our City Centre branch.`}</li>`).join('')}</ul><p>Returns: see our <a class="hk-link" href="#" data-route="returns-policy">returns policy</a>. Printed and made-to-order items are produced for you, so the policy explains what applies.</p></div>`]);
    more.push(['downloads', 'Attachments and downloads', `<ul class="hk-downloads" role="list">${R.downloads.map((d) => `<li><a href="#" data-route="${d.route}">${icon(d.icon)}<span><strong>${esc(d.label)}</strong><small>${esc(d.meta)}</small></span>${icon('download')}</a></li>`).join('')}</ul>`]);
    const para = (list) => list.map((p) => (typeof p === 'object' ? `<h3>${esc(p.h)}</h3>` : `<p>${esc(p)}</p>`)).join(''); const LONG = 3;
    const long = m.faq && m.description.length > LONG;
    const tags = arr(m.tags).map((t) => `<li><a class="hk-tag-link" href="products.html?purpose=${encodeURIComponent(t)}">#${esc(String(((C.labels.purpose || {})[t]) || t).replace(/\s+(\w)/g, (_, c) => c.toUpperCase()))}</a></li>`).join('');
    const films = arr(m.videos).map((v) => `<li>${v.youtube ? `<a class="hk-link" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.youtube)}" target="_blank" rel="noopener">${esc(v.label)}<span class="sr-only"> (opens in a new tab)</span></a>` : `<video controls preload="none" playsinline${v.poster ? ` poster="${esc(v.poster)}"` : ''} src="${esc(v.src)}" aria-label="${esc(v.label)}"></video><p>${esc(v.label)}</p>`}</li>`).join('');
    const descHTML = `<div class="hk-prose">${para(long ? m.description.slice(0, LONG) : m.description)}${long ? `<div id="pi-more" hidden>${para(m.description.slice(LONG))}</div><button type="button" class="hk-link hk-link--btn" data-pi-more aria-expanded="false" aria-controls="pi-more">Read more</button>` : ''}</div>${films ? `<ul class="hk-pi-films" role="list" aria-label="Product films">${films}</ul>` : ''}${tags ? `<ul class="hk-tag-links" role="list" aria-label="Find similar products">${tags}</ul>` : ''}`;
    if (arr(m.faq).length) more.push(['faq', 'FAQ', `<div class="hk-accordion hk-pi-faq" data-hk-accordion-single>${m.faq.map(([q, a], i) => `<div class="hk-accordion__item"><h3 class="hk-accordion__heading"><button type="button" class="hk-accordion__trigger" id="pi-q${i}" aria-expanded="${!i}" aria-controls="pi-a${i}">${esc(q)}${icon('expand_more')}</button></h3><div class="hk-accordion__panel" id="pi-a${i}" role="region" aria-labelledby="pi-q${i}"><div><div class="hk-accordion__content"><p>${esc(a)}</p></div></div></div></div>`).join('')}</div>`]); 
    const rc = (m.reviews && m.reviews.count) || 0;
    more.push(['reviews', rc ? `Reviews (${num(rc)})` : 'Reviews', reviewsTab(m)]);
    if (m.hideInfo) more = more.filter((t) => !m.hideInfo.includes(t[0]));
    const tabs = [['description', 'Description', descHTML], ['specs', 'Specifications', specsTable(m)], ...more];
    return `<div class="hk-pdp-info hk-tabs">
      <h2 class="sr-only" id="pi-title">Product information</h2>
      <div class="hk-tabs__list" role="tablist" aria-labelledby="pi-title">${tabs.map(([k, l], i) => `<button type="button" class="hk-tab" role="tab" id="pi-${k}-tab" aria-selected="${i === 0}" aria-controls="pi-${k}">${l}</button>`).join('')}</div>
      ${tabs.map(([k, , body], i) => `<div class="hk-tabpanel hk-pdp-info__panel hk-pdp-info__panel--${k}" role="tabpanel" id="pi-${k}" aria-labelledby="pi-${k}-tab" tabindex="0"${i ? ' hidden' : ''}>${body}</div>`).join('')}
    </div>`;
  }
  function placeInfo(m) {
    const slot = $('[data-pdp-info-slot]');
    slot.innerHTML = infoHTML(m);
    $('[data-pdp-info-wrap]').hidden = false;
    HK.init(slot);
  }
  function specsTable(m) {
    if (m.specGroups) { 
      return `<div class="hk-pi-specs">${m.specGroups.map(([title, keys]) => `<div class="hk-pi-card"><table class="hk-specs"><caption>${esc(title)}</caption><tbody>${m.specs.filter(([k]) => keys.includes(k)).sort((a, b) => keys.indexOf(a[0]) - keys.indexOf(b[0])).map(([k, v, src]) => `<tr><th scope="row">${esc(k)}</th><td${proto(src)}${k === 'SKU' ? ' dir="ltr"' : ''}>${esc(v)}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`;
    }
    if (m.kind === 'standard') return `<div class="hk-pi-specs"><div class="hk-pi-card">${specsTable({ ...m, kind: 'plain' })}</div></div>`; 
    return `<table class="hk-specs"><caption class="sr-only">Specifications</caption><tbody>${m.specs.map(([k, v, src]) => `<tr><th scope="row">${esc(k)}</th><td${proto(src)}${k === 'SKU' ? ' dir="ltr"' : ''}>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
  }
  function openInfo(key) {
    const tab = $(`#pi-${key}-tab`); if (!tab) return;
    if (tab.getAttribute('aria-selected') !== 'true') tab.click();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('.hk-pdp-info').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    tab.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => { const r = e.target.closest('[data-pi-more]'); if (r) { const on = r.getAttribute('aria-expanded') !== 'true'; r.setAttribute('aria-expanded', String(on)); $('#pi-more').hidden = !on; r.textContent = on ? 'Read less' : 'Read more'; } });
  const rvShow = (on) => { const fm = $('[data-rv-form]'); const b = $('[data-rv-write]'); if (!fm) return; fm.hidden = !on; b.setAttribute('aria-expanded', String(on)); if (on) { $('[data-rv-done]').hidden = true; $('#rv-r5').focus({ preventScroll: true }); fm.scrollIntoView({ block: 'nearest' }); } else b.focus(); };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-rv-write]')) { rvShow($('[data-rv-form]').hidden); return; }
    if (e.target.closest('[data-rv-cancel]')) { rvShow(false); return; }
    if (e.target.closest('[data-rv-open]')) setTimeout(() => rvShow(true), 50);
  });
  document.addEventListener('submit', (e) => {
    const fm = e.target.closest('[data-rv-form]'); if (!fm) return;
    e.preventDefault();
    const bad = { rating: !fm.querySelector('[name="rv-rating"]:checked'), text: $('#rv-text').value.trim().length < 3, name: !$('#rv-name').value.trim() };
    Object.entries(bad).forEach(([k, v]) => { fm.querySelector(`[data-rv-err="${k}"]`).hidden = !v; const i = k === 'rating' ? null : $(`#rv-${k}`); if (i) i.setAttribute('aria-invalid', String(v)); });
    const first = Object.keys(bad).find((k) => bad[k]);
    if (first) { (first === 'rating' ? $('#rv-r5') : $(`#rv-${first}`)).focus(); return; }
    fm.reset(); fm.hidden = true; $('[data-rv-write]').setAttribute('aria-expanded', 'false');
    const done = $('[data-rv-done]'); done.hidden = false; done.focus();
  });
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-open-info]'); if (t) { e.preventDefault(); openInfo(t.dataset.openInfo); } });

  const STAR = (on) => `<span class="material-symbols-rounded${on ? ' icon-fill' : ''}" aria-hidden="true">star</span>`;
  function reviewsTab(m) {
    const r = m.reviews || {}; const items = arr(r.items); const count = r.count || items.length;
    const avg = count ? Math.round(Number(r.rating || items.reduce((t, x) => t + x.rating, 0) / items.length) * 10) / 10 : 0;
    const head = count
      ? `<div class="hk-rv__sum"><span class="hk-rv__avg">${avg.toFixed(1)}</span><span class="hk-pdp-rating__stars" role="img" aria-label="Rated ${avg} out of 5">${[1, 2, 3, 4, 5].map((i) => STAR(avg >= i - 0.25)).join('')}</span><span class="hk-rv__count">${plural(count, 'review', 'reviews')}</span></div>`
      : `<div class="hk-rv__sum hk-rv__sum--empty"><span class="hk-pdp-rating__stars" aria-hidden="true">${[1, 2, 3, 4, 5].map(() => STAR(false)).join('')}</span><div><p class="hk-rv__empty-title">No reviews yet</p><p class="hk-rv__empty-text">Ordered this product? Tell other buyers how it worked for your team.</p></div></div>`;
    const list = items.length ? `<ul class="hk-rv__list" role="list">${items.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map((x) => `<li class="hk-rv__item">
        <div class="hk-rv__item-head"><span class="hk-pdp-rating__stars" role="img" aria-label="Rated ${x.rating} out of 5">${[1, 2, 3, 4, 5].map((i) => STAR(x.rating >= i)).join('')}</span>${x.title ? `<h3 class="hk-rv__title">${esc(x.title)}</h3>` : ''}</div>
        <p class="hk-rv__text">${esc(x.text)}</p>
        <p class="hk-rv__by">${esc([x.name, x.company].filter(Boolean).join(', '))}${x.date ? ` · <time datetime="${esc(x.date)}">${esc(new Date(x.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</time>` : ''}</p></li>`).join('')}</ul>` : '';
    return `<div class="hk-rv">
      <div class="hk-rv__top">${head}<button type="button" class="hk-btn hk-btn--secondary" data-rv-write aria-expanded="false" aria-controls="rv-form">${icon('rate_review')}Write a review</button></div>
      ${list}
      <form class="hk-rv__form hk-pi-card" id="rv-form" data-rv-form novalidate hidden aria-labelledby="rv-form-title">
        <h3 class="hk-rv__form-title" id="rv-form-title">Write a review</h3>
        <fieldset class="hk-rv__rate"><legend class="hk-label">Your rating</legend>
          <div class="hk-rv__stars">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rv-rating" id="rv-r${n}" value="${n}" data-hk-bound="1"><label for="rv-r${n}" title="${n} out of 5"><span class="sr-only">${n} out of 5</span>${STAR(true)}</label>`).join('')}</div>
          <p class="hk-help hk-rv__err" data-rv-err="rating" role="alert" hidden>${icon('error')}Choose a rating.</p>
        </fieldset>
        <div class="hk-field"><label class="hk-label" for="rv-title">Title <span class="hk-label__opt">(optional)</span></label><input class="hk-input" id="rv-title" maxlength="80" autocomplete="off"></div>
        <div class="hk-field"><label class="hk-label" for="rv-text">Your review</label><textarea class="hk-textarea" id="rv-text" maxlength="1000" aria-describedby="rv-text-help"></textarea><p class="hk-help" id="rv-text-help">Quality, printing, delivery: what should other buyers know?</p><p class="hk-help hk-rv__err" data-rv-err="text" role="alert" hidden>${icon('error')}Write a few words about the product.</p></div>
        <div class="hk-rv__row">
          <div class="hk-field"><label class="hk-label" for="rv-name">Your name</label><input class="hk-input" id="rv-name" autocomplete="name"><p class="hk-help hk-rv__err" data-rv-err="name" role="alert" hidden>${icon('error')}Enter your name.</p></div>
          <div class="hk-field"><label class="hk-label" for="rv-company">Company <span class="hk-label__opt">(optional)</span></label><input class="hk-input" id="rv-company" autocomplete="organization"></div>
        </div>
        <p class="hk-help">Our team checks each review before it appears on this page.</p>
        <div class="hk-rv__actions"><button type="submit" class="hk-btn hk-btn--primary">Send review</button><button type="button" class="hk-btn hk-btn--ghost" data-rv-cancel>Cancel</button></div>
      </form>
      <div class="hk-alert hk-alert--success" role="status" tabindex="-1" data-rv-done hidden>${icon('check_circle')}<div><p style="margin:0">Thank you. Your review was sent to our team and appears here once it is checked.</p></div></div>
    </div>`;
  }
  function reviewsHTML(m) {
    const r = m.reviews;
    const stars = (val) => Array.from({ length: 5 }, (_, i) => {
      const full = val >= i + 1; const half = !full && val >= i + 0.5;
      return `<span class="material-symbols-rounded${full || half ? ' icon-fill' : ''}" aria-hidden="true">${half ? 'star_half' : 'star'}</span>`;
    }).join('');
    if (r && r.count > 0) {
      const v = Math.round(Number(r.rating) * 10) / 10;
      return `<span class="hk-pdp-rating"><span class="hk-pdp-rating__stars" role="img" aria-label="Rated ${v} out of 5">${stars(v)}</span><span class="hk-pdp-rating__value" aria-hidden="true">${v.toFixed(1)}</span><a class="hk-link hk-pdp-rating__count" href="#pi-reviews" data-open-info="reviews">${r.count} ${r.count === 1 ? 'review' : 'reviews'}</a></span>`;
    }
    return `<span class="hk-pdp-rating hk-pdp-rating--empty"><span class="hk-pdp-rating__stars" aria-hidden="true">${stars(0)}</span><span>No reviews yet</span><a class="hk-link hk-pdp-rating__count" href="#pi-reviews" data-open-info="reviews" data-rv-open>Write a review</a></span>`;
  }
  function identityHTML(m, stockKey, priceHTML) {
    const [cls, txt] = STOCK[stockKey] || STOCK.in;
    const catHref = m.catObj ? `products.html?category=${m.cat}${m.sub && m.catObj.subs[m.sub] ? `&sub=${m.sub}` : ''}` : 'products.html';
    const catLabel = m.subLabel || (m.catObj && m.catObj.label) || 'Products';
    return `
      <div class="hk-pdp-id__top"><a class="hk-pdp-id__cat" href="${catHref}">${esc(catLabel)}</a>${HK.lineTagHTML({ sku: m.sku, stock: stockKey === 'quote' || m.stock === 'quote' ? 'sourced' : stockKey })}</div>
      <h1 class="hk-h1 hk-pdp-id__title" id="pdp-title">${esc(m.name)}</h1>
      <p class="hk-pdp-id__meta"><span class="hk-pdp-id__sku">SKU: <span dir="ltr">${esc(m.sku)}</span></span>${reviewsHTML(m)}<span class="hk-stock hk-stock--${cls}" data-pdp-stock${m.sources && m.sources.stock === 'proto' ? ' data-demo' : ''}>${txt}${HK.madeLead(m.sku) && cls === 'mto' ? ` · ${HK.madeLead(m.sku)}` : ''}</span></p>
      ${m.summary ? `<p class="hk-pdp-id__summary">${esc(m.summary)}</p>` : ''}
      ${packingHTML(m)}
      <div class="hk-pdp-price" data-pdp-price>${priceHTML || ''}</div>`;
  }
  function packingHTML(m) {
    const k = HK.commerce ? HK.commerce.cartonOf(m) : null; if (!k) return '';
    const set = HK.lineKey({ sku: m.sku }) === 'set';
    const rows = [[set ? 'Sets per carton' : 'Pieces per carton', num(k.pcs)], ['Carton size', `${k.l} × ${k.w} × ${k.h} cm`], ['Carton weight', `${num(k.gross)} kg`]];
    return `<dl class="hk-pdp-pack" aria-label="Packing details"${m.carton && m.carton.src !== 'proto' ? '' : ' data-demo data-sample'}>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd><bdi>${b}</bdi></dd></div>`).join('')}</dl>`;
  }
  const priceBlock = ({ from = false, amount = null, request = false, unit = '', cond = '', protoAttr = '' }) => (request
    ? `<p class="hk-pdp-price__line"><span class="hk-pdp-price__amount hk-pdp-price__amount--request">Price on request</span></p>${cond ? `<p class="hk-pdp-price__cond">${cond}</p>` : ''}`
    : `<p class="hk-pdp-price__line"${protoAttr}>${from ? '<span class="hk-pdp-price__from">From</span>' : ''}<span class="hk-pdp-price__amount"><small>AED</small>${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><span class="hk-pdp-price__unit">${unit}</span>${vatTag()}</p>${cond ? `<p class="hk-pdp-price__cond">${cond}</p>` : ''}`);
  function shellHTML(m, stockKey, priceHTML, purchaseHTML) {
    return `<div class="hk-pdp hk-pdp--${m.kind === 'configurable' ? 'config' : 'standard'}">
        <div class="hk-pdp__grid">
          <div class="hk-pdp__id" data-pdp-id>${identityHTML(m, stockKey, priceHTML)}</div>
          <div class="hk-pdp__media"><div class="hk-pdp__gal hk-gallery" data-pdp-gallery></div></div>
          <div class="hk-pdp__buy">${toolsHTML(m)}${purchaseHTML}</div>
        </div>
      </div>`;
  }
  const STOCK_KEY = { in: 'in', low: 'low', mto: 'mto', quote: 'sourced', out: 'out' };
  function similarIn(m, n = 2) {
    const pool = C.products.filter((p) => p.sku !== m.sku && ['in', 'low'].includes(p.stock || 'in'));
    return pool.filter((p) => p.cat === m.cat && m.sub && p.sub === m.sub).concat(pool.filter((p) => p.cat === m.cat && !(m.sub && p.sub === m.sub))).slice(0, n);
  }
  function placeSimilar(m, show) {
    const acts = $('[data-buy-actions]'); if (!acts) return;
    let box = $('[data-buy-similar-list]');
    const list = show ? similarIn(m) : [];
    if (!list.length) { if (box) box.hidden = true; return; }
    if (!box) {
      acts.insertAdjacentHTML('afterend', `<section class="hk-pdp-similar" data-buy-similar-list aria-labelledby="pdp-similar-title"><h3 class="hk-pdp-similar__title" id="pdp-similar-title">Similar products in stock</h3><ul class="hk-pdp-similar__grid" role="list"></ul></section>`);
      box = $('[data-buy-similar-list]');
    }
    const key = list.map((p) => p.sku).join();
    if (box.dataset.key !== key) { $('ul', box).innerHTML = list.map((p) => card(p).replace(/id="rel-/g, 'id="sim-')).join(''); box.dataset.key = key; HK.init(box); }
    box.hidden = false;
  }
  function card(p) {
    const href = `product.html?sku=${encodeURIComponent(p.sku)}`;
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href,
      img: p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img,
      badges: p.badges || (p.badge ? [p.badge] : []),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: STOCK_KEY[p.stock] || 'in', action: { kind: 'details', href }, attrs: arr(p.eco),
    }, { variant: 'compact', id: `rel-${p.sku.toLowerCase()}` });
  }
  function renderRelated(m) {
    const pool = C.products.concat(D.extra.filter((e) => !C.products.some((p) => p.sku === e.sku))).filter((p) => p.sku !== m.sku);
    const sameSub = pool.filter((p) => p.cat === m.cat && m.sub && p.sub === m.sub);
    const sameCat = pool.filter((p) => p.cat === m.cat && !sameSub.includes(p));
    let related = sameSub.concat(sameCat);
    if (related.length < 5) {
      const meth = new Set(m.kind === 'configurable' ? m.options.find((o) => o.id === 'method').values.map((v) => v.id) : arr(m.method));
      const textile = (p) => arr(p.material).some((x) => ['cotton', 'polyester', 'canvas', 'jute', 'felt'].includes(x));
      const same = pool.filter((p) => !related.includes(p) && arr(p.method).some((x) => meth.has(x)));
      related = related.concat(same.filter(textile), same.filter((p) => !textile(p)));
    }
    related = related.slice(0, 5);
    const wrap = $('[data-pdp-related]');
    if (related.length) {
      $('[data-pdp-related-grid]').innerHTML = related.map(card).join('');
      if (m.catObj) { const a = $('[data-pdp-related-all]'); a.href = `products.html?category=${m.cat}`; a.firstChild.textContent = `View all ${m.catObj.label.toLowerCase()}`; }
      wrap.hidden = false;
    }
    const best = C.products.filter((p) => p.badge === 'best-seller' && p.sku !== m.sku && !related.some((r) => r.sku === p.sku)).slice(0, 5);
    if (best.length) { $('[data-pdp-best-grid]').innerHTML = best.map(card).join(''); $('[data-pdp-best]').hidden = false; }
    HK.init($('[data-pdp-related]')); HK.init($('[data-pdp-best]'));
  }

  function toolsHTML(m) {
    const inCompare = session.get('hk-plp-compare', []).includes(m.sku);
    const b = (tool, ic, label, pressed) => `<li><button type="button" class="hk-pdp-util" data-tool="${tool}"${pressed == null ? '' : ` aria-pressed="${pressed}"`}>${icon(ic, 'hk-pdp-util__icon')}<span class="hk-pdp-util__label">${label}</span></button></li>`;
    return `<ul class="hk-pdp-utils" role="list" aria-label="Product actions">${b('wish', 'favorite', 'Wishlist', HK.wishlist.has(m.sku))}${HK_SETTINGS.can('draft') ? b('concept', 'create_new_folder', 'Save as draft', null) : ''}${b('compare', inCompare ? 'check' : 'compare_arrows', 'Compare', inCompare)}${b('share', 'share', 'Share', null)}${waInquireHTML(m)}</ul>`;
  }
  function bindTools(scope, m) {
    if (HK.pricesHidden(m)) { document.documentElement.classList.add('hk-prices-off'); const pr = $('[data-pdp-price]'); if (pr && !$('.hk-pdp .hk-price--login')) pr.insertAdjacentHTML('afterend', HK.loginPriceHTML()); }
    scope.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-tool]'); if (!t) return;
      if (t.dataset.tool === 'wish') {
        const on = t.getAttribute('aria-pressed') !== 'true';
        t.setAttribute('aria-pressed', String(on)); HK.wishlist.set(m.sku, on);
        HK.toast(on ? `${m.name} saved to your wishlist.` : `${m.name} removed from your wishlist.`, { type: on ? 'success' : 'info' });
      }
      if (t.dataset.tool === 'concept' && HK.saveToConcept) {
        const vq = [...document.querySelectorAll('[data-vq]')].filter((i) => Number(i.value) > 0);
        const sw = $('[data-cfg] .hk-swatch[aria-checked="true"], [data-gs-var] [aria-checked="true"]');
        const colour = (vq[0] && vq[0].dataset.vq.split('|')[0]) || (sw && sw.dataset.colour) || arr(m.colours)[0] || null;
        const one = $('[data-buy-form] input[type="number"], [data-buy-qty]');
        const qty = vq.reduce((s, i) => s + Number(i.value), 0) || Number(one && one.value) || (m.moq && m.moq.unbranded) || 1;
        const c = HK.colourOf(colour);
        HK.saveToConcept({ sku: m.sku, name: m.name, colour, qty, summary: `${c && c.label ? `${c.label} · ` : ''}${Number(qty).toLocaleString('en-US')} ${qty === 1 ? 'piece' : 'pieces'}` });
      }
      if (t.dataset.tool === 'compare') {
        const list = session.get('hk-plp-compare', []);
        const on = !list.includes(m.sku);
        if (on && list.length >= 4) { HK.toast('You can compare up to 4 products. Remove one on the Compare page first.', { type: 'warning' }); return; }
        session.set('hk-plp-compare', on ? list.concat(m.sku) : list.filter((s) => s !== m.sku));
        t.setAttribute('aria-pressed', String(on)); $('.hk-pdp-util__icon', t).textContent = on ? 'check' : 'compare_arrows';
        HK.toast(on ? `${m.name} added to compare.` : `${m.name} removed from compare.`, { type: on ? 'success' : 'info' });
      }
      if (t.dataset.tool === 'share') {
        const url = location.href;
        try {
          if (navigator.share) { await navigator.share({ title: m.name, url }); return; }
          await navigator.clipboard.writeText(url);
          HK.toast('Product link copied.', { type: 'success' });
        } catch (err) { if (err && err.name !== 'AbortError') HK.toast(`Copy this link to share: ${url}`); }
      }
    });
  }
  const bumpCart = (n) => {
    const cart = document.querySelector('.hk-tool[data-route="cart"]');
    if (!cart) return;
    const c = (parseInt(cart.dataset.count, 10) || 0) + n;
    cart.dataset.count = c; cart.setAttribute('aria-label', `Cart, ${c} item${c === 1 ? '' : 's'}`);
    const b = cart.querySelector('.hk-tool__badge'); if (b) b.textContent = c;
  };
  const costRows = (rows) => rows.map((r) => `<div class="hk-cost__row"><dt>${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</dt><dd${r[3] ? ` class="${r[3]}"` : ''}${r[4] || ''}>${r[1]}</dd></div>${(r[5] || []).map((s) => `<div class="hk-cost__row hk-cost__row--sub"><dt>${s[0]}</dt><dd${r[4] || ''}>${s[1]}</dd></div>`).join('')}`).join('');

  const stepsNavHTML = (labels, price = false) => `<nav class="hk-cfg-steps" aria-label="Order steps" style="--steps:${labels.length}"><ol class="hk-cfg-steps__list">${labels.map((t, i) => `<li><a class="hk-cfg-steps__tab" href="#stage-${i + 1}" data-step-tab="${i + 1}"><span class="hk-cfg-steps__num" data-step-num="${i + 1}" aria-hidden="true">${i + 1}</span><span>${t}</span><span class="sr-only" data-step-sr="${i + 1}"></span></a></li>`).join('')}</ol>${price ? '<p class="hk-cfg-steps__price" data-steps-price hidden></p>' : ''}</nav>`;
  const stageHTML = (n, title, lead, body, rows = false) => `<section class="hk-cfg-stage" id="stage-${n}" data-stage="${n}" aria-labelledby="stage-${n}-title" tabindex="-1">
      <div class="hk-cfg-stage__head"><h3 class="hk-cfg-stage__title" id="stage-${n}-title">${n}. ${title}</h3><span class="hk-cfg-stage__status" data-stage-status="${n}"></span></div>
      ${lead ? `<p class="hk-cfg-stage__lead" data-stage-lead="${n}">${lead}</p>` : ''}
      <div class="hk-cfg-stage__body${rows ? ' hk-cfg-stage__body--rows' : ''}">${body}</div>
      <div data-stage-errors="${n}"></div>
    </section>`;
  const rowHTML = (id, label, inner, optional = false) => `<div class="hk-cfg-opt" data-opt-row="${id}">
      <h4 class="hk-cfg-opt__heading"><button type="button" class="hk-cfg-opt__trigger" id="opt-${id}-btn" aria-expanded="false" aria-controls="opt-${id}-panel" data-opt-toggle="${id}">
        <span class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">${esc(label)}${optional ? ' <span class="hk-cfg-opt__opt">(optional)</span>' : ''}</span><span class="hk-cfg-opt__value" data-opt-value="${id}"></span></span>
        <span class="hk-cfg-opt__status" data-opt-status="${id}"></span>${icon('expand_more', 'hk-cfg-opt__chev')}
      </button></h4>
      <div class="hk-cfg-opt__panel" id="opt-${id}-panel" role="region" aria-labelledby="opt-${id}-btn" hidden>${inner}</div>
    </div>`;
  function setRow(id, value, [cls, ic, word], { error = false, missing = false } = {}) {
    const v = $(`[data-opt-value="${id}"]`); if (!v) return;
    v.textContent = value;
    const sEl = $(`[data-opt-status="${id}"]`); sEl.className = `hk-cfg-opt__status ${cls}`; sEl.innerHTML = `${ic ? icon(ic) : ''}${word}`;
    const row = $(`[data-opt-row="${id}"]`); row.classList.toggle('is-error', error); row.classList.toggle('is-missing', missing);
  }
  function setStage(n, { done = false, error = false, label = '' }) {
    const sec = $(`#stage-${n}`); if (!sec) return;
    sec.classList.toggle('is-complete', done); sec.classList.toggle('is-error', error);
    const stEl = $(`[data-stage-status="${n}"]`);
    stEl.className = `hk-cfg-stage__status${done ? ' is-complete' : error ? ' is-error' : ''}`;
    stEl.innerHTML = `${done ? icon('check_circle') : error ? icon('error') : ''}${label}`;
    const tab = $(`[data-step-tab="${n}"]`);
    tab.classList.toggle('is-complete', done); tab.classList.toggle('is-error', error);
    $(`[data-step-num="${n}"]`).innerHTML = done ? icon('check') : error ? icon('priority_high') : String(n);
    $(`[data-step-sr="${n}"]`).textContent = `, ${label.toLowerCase()}`;
  }
  function Rows(root) {
    let open = null;
    const paint = () => $$('[data-opt-row]', root).forEach((r) => {
      const on = r.dataset.optRow === open;
      r.classList.toggle('is-open', on);
      $('.hk-cfg-opt__panel', r).hidden = !on;
      $('.hk-cfg-opt__trigger', r).setAttribute('aria-expanded', String(on));
    });
    root.addEventListener('click', (e) => { const t = e.target.closest('[data-opt-toggle]'); if (!t) return; open = open === t.dataset.optToggle ? null : t.dataset.optToggle; paint(); });
    return { open(id) { open = id; paint(); }, get current() { return open; } };
  }
  function initSteps(count) {
    const tabs = $$('[data-step-tab]');
    const nav = $('.hk-cfg-steps');
    nav.addEventListener('click', (e) => {
      const t = e.target.closest('[data-step-tab]'); if (!t) return; e.preventDefault();
      const sec = $(`#stage-${t.dataset.stepTab}`);
      sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      sec.focus({ preventScroll: true });
    });
    let frame = 0;
    const spy = () => {
      frame = 0;
      const line = nav.getBoundingClientRect().bottom + 32;
      let cur = 1;
      for (let n = 1; n <= count; n += 1) if ($(`#stage-${n}`).getBoundingClientRect().top <= line) cur = n;
      tabs.forEach((t) => { if (Number(t.dataset.stepTab) === cur) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(spy); }, { passive: true });
    spy();
  }

  const cpickHTML = (list, rows, label = 'Colour') => `<div class="hk-cpick" data-cpick>
      ${HK.swatchesHTML(list, { size: 'lg', label, attrs: 'data-hk-bound="1" data-cp-swatches' })}
      <div class="hk-cpick__note" data-cp-note role="status" hidden></div>
      <div class="hk-vq hk-vq--list" data-cp-rows>${rows}</div>
    </div>`;
  const removeBtn = (c, label) => `<button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm hk-vq__remove" data-cp-remove="${esc(c)}" aria-label="Remove ${esc(label)}">${icon('close')}</button>`;
  const sizesRowHTML = (c, label, dot, cells, tag = '') => `<div class="hk-vq__row hk-vq__row--line hk-vq__row--sizes" role="group" aria-labelledby="vq-name-${esc(c)}" data-vq-row="${esc(c)}" hidden>
      <span class="hk-vq__colour">${dot}<span class="hk-vq__name" id="vq-name-${esc(c)}">${esc(label)}</span></span>
      <span class="hk-vq__avail" data-cp-sub></span>
      ${tag}<button type="button" class="hk-vq__toggle" data-cp-toggle="${esc(c)}" aria-expanded="false" aria-controls="vq-sizes-${esc(c)}"><span data-cp-n></span><span class="sr-only">, sizes for ${esc(label)}</span>${icon('expand_more')}</button>
      ${removeBtn(c, label)}
      <div class="hk-vq__sizes" id="vq-sizes-${esc(c)}" hidden>${cells}</div>
    </div>`;
  function ColourPick(box, o) {
    const { chosen } = o; let open = o.sizes ? o.open || null : null; let goneC = null; 
    const sws = () => $$('[data-cp-swatches] .hk-swatch', box);
    const nameOf = (c) => (o.list.find((x) => x.value === c) || {}).label || '';
    const why = (c) => (o.blocked ? o.blocked(c) : '');
    const isOut = (c) => !!(o.out && o.out(c));
    const say = (t) => { $('[data-pdp-live]').textContent = t; };
    const rowOf = (c) => $$('[data-vq-row]', box).find((r) => r.dataset.vqRow === c);
    $('[data-cp-swatches]', box).setAttribute('role', 'group');
    sws().forEach((b) => b.setAttribute('role', 'checkbox'));
    function add(c) {
      goneC = isOut(c) ? c : null;
      if (goneC || chosen.has(c)) { paint(); return; }
      chosen.add(c); if (o.sizes) open = c;
      o.onPick(c); say(`${nameOf(c)} added.`);
    }
    function drop(c) {
      goneC = null; chosen.delete(c);
      if (open === c) open = chosen.size === 1 ? [...chosen][0] : null;
      o.onRemove(c); say(`${nameOf(c)} removed.`);
    }
    function show(c) { open = c; if (c && o.onShow) o.onShow(c); paint(); }
    function paint() {
      sws().forEach((b) => {
        const c = b.dataset.colour; const w = why(c); const on = chosen.has(c); b.title = nameOf(c); b.tabIndex = 0;
        b.setAttribute('aria-checked', String(on));
        if (w && !on) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
        b.setAttribute('aria-label', `${nameOf(c)}${w ? ' (unavailable)' : isOut(c) ? ' (out of stock)' : ''}`);
      });
      const note = $('[data-cp-note]', box); note.hidden = !goneC;
      const alt = goneC ? o.list.map((x) => x.value).filter((x) => x !== goneC && !why(x) && !isOut(x) && !chosen.has(x)).slice(0, 2) : [];
      note.innerHTML = goneC ? `${icon('info')}<span>${esc(nameOf(goneC))} is out of stock.${alt.length ? ` Available now: ${alt.map((x) => `<button type="button" class="hk-link hk-link--btn" data-cp-open="${esc(x)}"><span class="hk-link__text">${esc(nameOf(x))}</span></button>`).join(' or ')}.` : ''}</span>` : '';
      $('[data-cp-rows]', box).hidden = !chosen.size;
      $$('[data-vq-row]', box).forEach((r) => {
        const c = r.dataset.vqRow; r.hidden = !chosen.has(c); if (r.hidden || !o.sizes) return;
        const n = o.total(c); const b = o.bad ? o.bad(c) : ''; const sub = $('[data-cp-sub]', r);
        sub.textContent = b || (o.tiles && c === open ? '' : n ? o.detail(c) : 'Enter a quantity for each size'); r.classList.toggle('is-open', c === open); sub.classList.toggle('is-bad', !!b);
        $('[data-cp-n]', r).textContent = plural(n, 'piece', 'pieces');
        $('[data-cp-toggle]', r).setAttribute('aria-expanded', String(c === open)); $('.hk-vq__sizes', r).hidden = c !== open;
      });
    }
    box.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-cp-swatches] .hk-swatch');
      if (sw) {
        const c = sw.dataset.colour;
        if (sw.getAttribute('aria-disabled') === 'true') HK.toast(why(c) || `${nameOf(c)} is not available.`, { type: 'warning' });
        else if (chosen.has(c)) drop(c); else add(c);
        return;
      }
      const op = e.target.closest('[data-cp-open]'); if (op) { const c = op.dataset.cpOpen; add(c); const b = sws().find((x) => x.dataset.colour === c); if (b) b.focus(); return; }
      const tg = e.target.closest('[data-cp-toggle]'); if (tg) { show(open === tg.dataset.cpToggle ? null : tg.dataset.cpToggle); return; }
      const rm = e.target.closest('[data-cp-remove]');
      if (rm) { const c = rm.dataset.cpRemove; drop(c); const b = sws().find((x) => x.dataset.colour === c); if (b) b.focus(); }
    });
    const field = (c) => {
      if (!chosen.size) return sws().find((b) => b.getAttribute('aria-disabled') !== 'true') || null;
      const t = chosen.has(c) ? c : chosen.has(open) ? open : o.list.map((x) => x.value).find((x) => chosen.has(x));
      if (o.sizes && open !== t) show(t);
      return $$('input:not([disabled])', rowOf(t))[0] || null;
    };
    return { paint, field };
  }

  function renderStandard(m) {
    const CM = HK.commerce || null;
    const acct = CM ? CM.account() : { type: 'guest', signedIn: false, priceList: 'public' };
    const hid = HK.pricesHidden(m); 
    const allow = CM ? CM.permissions(m) : { cart: true, quote: true };
    const editRaw = CM && params.get('line') ? CM.cart.find(params.get('line')) : null;
    const edit = editRaw && editRaw.sku === m.sku ? editRaw : null;
    const editBranded = !!(edit && edit.rs && Array.isArray(edit.rs.areas) && edit.rs.areas.length);
    const B = m.branding || null;
    const canBrand = !!(B && m.method.length);
    const designIt = canBrand && arr(B.designIt).length > 0;
    const sizes = arr(m.sizes);
    const hasSize = sizes.length > 0;
    const colours = m.colours.length ? m.colours : [null];
    const multiColour = colours.length > 1;
    const sizeLabel = (z) => (C.labels.sizes || {})[z] || String(z).toUpperCase();
    const cLabel = (c) => (c && C.colours[c] ? C.colours[c].label : '');
    const vs = (c, z) => (CM ? CM.stock(m, c, z) : { status: m.stock || 'in' });
    const key = (c, z) => `${c || ''}|${z || ''}`;
    const allOut = colours.every((c) => vs(c).status === 'out');
    const gone = (allOut || m.stock === 'quote') && !allow.quote;
    const cells = []; colours.forEach((c) => (hasSize ? sizes : [null]).forEach((z) => cells.push({ c, z, k: key(c, z) })));
    let moqPlain = CM ? CM.minQty(m) : (m.moq && m.moq.unbranded) || 1;
    let moqBrand = moqPlain; 

    const fromLine = (l) => {
      const q = {};
      const rows = l.rs && Array.isArray(l.rs.variants) ? l.rs.variants : [{ colour: l.colour, size: l.size, qty: l.qty }];
      rows.forEach((r) => { q[key(r.colour, r.size)] = Number(r.qty) || 0; });
      return { q, packaging: l.packaging };
    };
    const store = edit ? fromLine(edit) : session.get(`hk-pdp-${m.sku}`, {});
    const q = {};
    Object.entries(store.q && typeof store.q === 'object' ? store.q : {}).forEach(([k, n]) => { if (cells.some((x) => x.k === k) && Number(n) > 0) q[k] = Math.round(Number(n)); });
    if ((!Object.keys(q).length || (!edit && params.get('qty'))) && !hasSize) {
      Object.keys(q).forEach((k) => delete q[k]);
      const urlC = params.get('colour');
      const c0 = colours.includes(urlC) ? urlC : colours.find((c) => vs(c).status !== 'out') || colours[0];
      q[key(c0, null)] = Math.max(moqPlain, Math.min(1000000, Math.round(Number(params.get('qty'))) || 0)); 
    }
    const pk = CM ? CM.pack(m) : null;
    const st = { packaging: store.packaging || 'standard', print: edit ? (editBranded ? 'yes' : 'none') : store.print || '', ship: store.ship || null, adds: arr(store.adds), addQty: { ...(store.addQty || {}) }, addPrint: { ...(store.addPrint || {}) } };
    const ADDS = CM && HK.addOnsFor && !(edit && edit.addonOf) ? HK.addOnsFor(m.sku) : [];
    if (edit) {
      const own = CM.cart.load().lines.filter((l) => l.addonOf === edit.id && ADDS.some((a) => a.sku === l.sku)); st.adds = own.map((l) => l.sku);
      own.forEach((l) => { if (Number(l.qty) !== HK.addOnQty(l.sku, edit.qty)) st.addQty[l.sku] = Number(l.qty); const x = (ADDS.find((a) => a.sku === l.sku).methods).find((id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label === (l.branding || {}).method); if (x) st.addPrint[l.sku] = x; });
    }
    st.adds = st.adds.filter((k) => ADDS.some((a) => a.sku === k));
    if (pk) { if (moqPlain > 1) moqPlain = Math.ceil(moqPlain / pk.size) * pk.size; if (moqBrand > 1) moqBrand = Math.ceil(moqBrand / pk.size) * pk.size; }
    if (pk && !edit && Object.keys(q).length === 1) Object.keys(q).forEach((k) => { q[k] = Math.ceil(q[k] / pk.size) * pk.size; });
    const touched = { qty: false, tried: '' };
    const packs = arr(m.packaging).length ? arr(m.packaging) : ['standard'];
    if (!packs.includes(st.packaging)) st.packaging = 'standard';
    const PACK = (CM && CM.PACKAGING) || { standard: 'Standard packaging' };
    const prodAt = (list, n) => { const d = HK.commerce.prodDays && HK.commerce.prodDays({ methods: list.map((a) => a.method), proof: ((brandWs() || {}).proof || {}).type || 'mockup', addPrint: addOnLines(ADDS, st, n).some((x) => x.print) }); return d == null ? null : addWorkingDays(today(), (R.fulfilment || {}).processingDays + d); };
    const packCost = (n) => { const r = packRate(st.packaging); return r != null && n ? Math.round(r * n * 100) / 100 : 0; };
    const packText = (k) => k === 'standard' ? 'Standard (included)' : `${PACK[k] || k} (${packRate(k) != null ? `+ ${money(packRate(k))} per piece` : 'price on request'})`;
    const pr = CM ? CM.priceFor(m) : { value: m.price, list: 'public', label: 'List price' };
    const base = pr.value;
    const tiers = base == null ? null : (CM && CM.tiers(m)) || m.priceTiers || (demo === 'qty-pricing' ? [{ min: 50, unit: +(base * 0.95).toFixed(2) }, { min: 100, unit: +(base * 0.9).toFixed(2) }] : null);
    const unitTier = (n) => (tiers ? tiers.filter((t) => n >= t.min).pop() || null : null);
    const unitPrice = (n) => (base == null ? null : (unitTier(n) || { unit: base }).unit);
    const variants = () => cells.filter((x) => q[x.k] > 0).map((x) => ({ colour: x.c, size: x.z, qty: q[x.k] }));
    const total = () => variants().reduce((s, v) => s + v.qty, 0);
    const colourTotal = (c) => cells.filter((x) => x.c === c).reduce((s, x) => s + (q[x.k] || 0), 0);
    const chosenColours = () => colours.filter((c) => colourTotal(c) > 0);
    const save = () => { if (!edit) session.set(`hk-pdp-${m.sku}`, { q, packaging: st.packaging, print: st.print, ship: st.ship, adds: st.adds, addQty: st.addQty, addPrint: st.addPrint }); };
    const productStock = (() => { const any = colours.some((c) => vs(c).status !== 'out'); const st0 = vs(colours[0]).status; return !any ? 'out' : st0 === 'out' ? 'in' : st0; })();

    const stageTxt = (c) => { const s = CM && c ? CM.stages(m, c) : null; return s ? `<small class="hk-vq__stage" data-demo>${[s.transit ? `${num(s.transit)} in transit` : '', s.production ? `${num(s.production)} in production` : ''].filter(Boolean).join(' · ')}</small>` : ''; };
    const seesQty = CM ? CM.seesQty() : false;
    const availTxt = (v) => (v.status === 'out' ? 'Out of stock' : v.available == null ? '' : seesQty ? `${num(v.available)} available` : 'In stock');
    const cellHTML = (x) => {
      const v = vs(x.c, x.z); const out = v.status === 'out' && !allOut; const id = `vq-${x.c || 'p'}-${x.z || 'q'}`;
      const name = [cLabel(x.c), x.z ? sizeLabel(x.z) : ''].filter(Boolean).join(', ');
      return `<div class="hk-vq__cell${out ? ' is-out' : ''}" data-vq-cell="${x.k}">
          ${x.z ? `<label class="hk-vq__size" for="${id}">${esc(sizeLabel(x.z))}</label>` : ''}
          ${hasSize ? '' : `<div class="hk-stepper hk-vq__stepper"><button type="button" class="hk-stepper__btn" data-vq-step="-1" aria-label="Decrease quantity${name ? `, ${esc(name)}` : ''}"${out ? ' disabled' : ''}>${icon('remove')}</button>`}<input class="${hasSize ? 'hk-input' : 'hk-stepper__input'} hk-vq__input" id="${id}" type="number" inputmode="numeric" min="0" step="${pk ? pk.size : 1}" placeholder="0" value="${q[x.k] || ''}" data-vq="${x.k}"${out ? ' disabled' : ''} data-vq-name="${esc(name)}" aria-label="Quantity${name ? `, ${esc(name)}` : ''}" aria-describedby="${id}-a">${hasSize ? '' : `<button type="button" class="hk-stepper__btn" data-vq-step="1" aria-label="Increase quantity${name ? `, ${esc(name)}` : ''}"${out ? ' disabled' : ''}>${icon('add')}</button></div>`}
          <span class="hk-vq__avail" id="${id}-a"${v.src === 'proto' || m.variantStock ? ' data-demo' : ''}>${x.z ? (out ? (seesQty ? 'None' : 'Out of stock') : v.available == null ? '' : seesQty ? `${num(v.available)} left` : 'In stock') : `${esc(allOut ? 'Out of stock' : availTxt(v))}${seesQty ? stageTxt(x.c) : ''}`}</span>
        </div>`;
    };
    const rowsHTML = colours.map((c) => {
      const mine = cells.filter((x) => x.c === c);
      if (multiColour && hasSize) return sizesRowHTML(c, cLabel(c), HK.swatchDot(c), mine.map(cellHTML).join(''));
      const img = (m.gallery || []).find((g) => g.colour === c && !g.proto);
      const head = c ? `<span class="hk-vq__colour">${img && !hasSize ? `<span class="hk-vq__thumb"><img src="${img.src}" alt="" width="40" height="40" loading="lazy"></span>` : HK.swatchDot(c)}<span class="hk-vq__name" id="vq-name-${c}">${esc(cLabel(c))}</span></span>` : `<span class="hk-vq__colour"><span class="hk-vq__name" id="vq-name-p">Quantity</span></span>`;
      return `<div class="hk-vq__row${hasSize ? '' : ' hk-vq__row--line'}"${multiColour ? ' hidden' : ''} role="group" aria-labelledby="vq-name-${c || 'p'}" data-vq-row="${c || ''}">
          ${head}${mine.map(cellHTML).join('')}${hasSize ? `<span class="hk-vq__rowtotal" data-vq-total="${c}"></span>` : ''}${multiColour ? removeBtn(c, cLabel(c)) : ''}
        </div>`;
    }).join('');
    const vqBox = multiColour ? '' : `<div class="hk-vq${hasSize ? ' hk-vq--matrix' : ''}" data-vq-box style="--vq-cols:${hasSize ? sizes.length : 1}">
        ${hasSize ? `<div class="hk-vq__head" aria-hidden="true"><span>Colour</span>${sizes.map((z) => `<span>${esc(sizeLabel(z))}</span>`).join('')}<span>Total</span></div>` : ''}
        ${rowsHTML}
      </div>`;
    const pickList = colours.map((c) => ({ value: c, label: cLabel(c), hex: (C.colours[c] || {}).hex, ...(vs(c).status === 'out' && !allOut ? { stock: 'out' } : {}) }));
    const firstOpen = multiColour ? colours.find((c) => colourTotal(c) > 0) || (colours.includes(params.get('colour')) ? params.get('colour') : colours.find((c) => vs(c).status !== 'out') || colours[0]) : null;
    const vqHTML = multiColour ? cpickHTML(pickList, rowsHTML) : vqBox;
    const byHTML = pk ? `<p class="hk-vq-by__only">${icon('package_2')}<span>Sold in packs of ${num(pk.size)}.</span></p>` : '';
    const bandsHTML = tiers ? '<div class="hk-cl-price"><p class="hk-cl-price__now" data-vq-next data-demo></p><button type="button" class="hk-est__link" data-cl-times aria-haspopup="dialog"><span>View price by quantity</span></button></div>' : '';
    if (tiers && !$('#hk-cl-tiers')) {
      const holder = document.createElement('div');
      holder.innerHTML = `<dialog class="hk-dialog hk-cl-tiersdlg" id="hk-cl-tiers" aria-labelledby="cl-tiers-title"><div class="hk-dialog__header"><h2 class="hk-dialog__title" id="cl-tiers-title">Price by quantity</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
        <div class="hk-dialog__body"><div class="hk-tiers-wrap"><table class="hk-tiers hk-cl-tiers__table" data-demo><thead><tr><th scope="col">Quantity</th><th scope="col">Unit price<small class="hk-vat">${HK.vatLabel()}</small></th><th scope="col">Product subtotal</th></tr></thead><tbody data-bands></tbody></table></div>${multiColour ? '<p class="hk-opt-group__note">Your total across all colours sets the price.</p>' : ''}</div></dialog>`;
      document.body.append(holder); HK.init(holder);
    }
    const paintBands = (n) => {
      if (!tiers) return;
      const on = n ? unitTier(n) : null; const nx = tiers.find((t) => t.min > n);
      $('[data-vq-next]').textContent = nx ? `${num(nx.min)} pieces or more: ${money(nx.unit)} each (${HK.vatLabel()})` : 'Our lowest price';
      $('[data-bands]').innerHTML = tiers.map((t, i) => { const sel = on && on.min === t.min; return `<tr${sel ? ' class="is-selected"' : ''}><td><span class="hk-tiers__qty">${num(t.min)}${i === tiers.length - 1 ? '+' : ''}<span class="sr-only"> pieces${sel ? ', your quantity' : ''}</span></span></td><td>${money(t.unit)}</td><td>${money(t.unit * t.min)}</td></tr>`; }).join('');
    };
    const packBody = packs.length > 1 ? `<div class="hk-field hk-buy__pack" style="margin:0"><label class="hk-label sr-only" for="buy-pack">Packaging</label>
        <select class="hk-select" id="buy-pack" data-buy-pack>${packs.map((k) => `<option value="${k}"${st.packaging === k ? ' selected' : ''}>${esc(packText(k))}</option>`).join('')}</select></div>` : '';
    const title = hasSize ? 'Colours, sizes and quantities' : multiColour ? 'Colours and quantities' : 'Quantity';

    const BKEY = `hk-brand-${m.sku}`; const PR = CM.print; const PP = PR.book(m);
    const mName = (id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label;
    const colourMax = (id) => (PP.maxColours || {})[id] || 0;
    const PAREAS = !canBrand ? [] : (arr(B.areas).length ? B.areas.map((a) => ({ ...a, methods: arr(a.methods).filter((x) => m.method.includes(x)) })).filter((a) => a.methods.length) : [{ id: 'logo', label: 'Logo', methods: m.method.slice(), pricing: 'quoted' }]).map((a) => ({ ...a, sizes: undefined, options: colourOpts(a.methods, colourMax) }));
    if (editBranded && edit.rs.ws && !session.get(BKEY, null)) session.set(BKEY, edit.rs.ws);
    const brandWs = () => session.get(BKEY, null);
    const artCount = () => PR.arts(brandWs(), chosenColours().length, total());
    const storedPrints = () => { const w = brandWs(); if (!w || !w.areas) return []; return PAREAS.filter((a) => { const x = w.areas[a.id]; return x && x.on && a.methods.includes(x.method); }).map((a) => {
      const s = w.areas[a.id]; const mx = PR.maxOf(a); const x = { method: s.method, w: s.w || mx[0], h: s.h || mx[1], opt: s.opt || {} };
      const options = a.options.filter((p) => p.when.method.includes(x.method)).map((p) => (p.values.find((v) => String(v.id) === String(x.opt[p.id])) || p.values[0]).label);
      return { ...a, ...x, methodLabel: mName(x.method), sizeLabel: PR.size(x), options, arts: s.all ? 1 : artCount() }; }); };
    if (!st.print || st.print === 'yes') st.print = storedPrints().length ? 'yes' : 'none';
    const prints = () => (st.print === 'yes' ? storedPrints() : []);
    const printed = () => { const ids = prints().map((x) => x.id); return PAREAS.filter((a) => ids.includes(a.id)); };
    const printSpec = (a) => [a.methodLabel, a.sizeLabel, ...a.options, artsText(a)].filter(Boolean);
    const printRate = (a) => { if (hid) return ''; const r = PR.rate(PP, a); const su = PR.setup(PP, a); return r == null ? 'Price on request' : `${money(r)} per piece${su ? ` + ${money(su)} setup, one-time` : ''}`; };
    function estimate(help) {
      const n = total(); const unit = unitPrice(n); const prod = unit != null ? unit * n : null; const list = prints(); const pc = PR.calc(PP, list, n); const pp = sample(PP.src);
      const sub = prod == null ? null : prod + (pc ? pc.print + pc.setup : 0) + packCost(n); 
      const rows = [
        ['Product cost', prod != null ? money(prod) : 'On request', prod != null ? `${num(n)} × ${money(unit)}, ${HK.vatLabel()}` : '', prod != null ? '' : 'is-pending', prod != null && C.demoPrices ? ' data-demo' : ''],
        ...(!canBrand ? [] : !list.length ? [['Printing cost', 'No printing', '', 'is-muted']]
          : pc ? [['Printing cost', money(pc.print), pc.lines.length === 1 ? esc(`${list[0].label}: ${printSpec(list[0]).join(', ')}, ${money(pc.perPiece)} each`) : '', '', pp, pc.lines.length > 1 ? pc.lines.map((l) => [`${esc(l.a.label)}: ${esc(printSpec(l.a).join(', '))}`, money(l.rate * n)]) : []]]
          : [['Printing cost', 'On request', esc(list.map((a) => `${a.label}: ${printSpec(a).join(', ')}`).join(' · ')), 'is-pending']]),
        ...(pc && pc.setup ? [['Setup', money(pc.setup), `One-time. ${esc(PR.setupText(PP, list))}`, '', pp]] : []),
        packRate(st.packaging) != null && n ? [PACK[st.packaging] || 'Packaging', money(Math.round(packRate(st.packaging) * n * 100) / 100), `${money(packRate(st.packaging))} × ${num(n)}`, '', ' data-demo'] 
          : ['Packaging', st.packaging === 'standard' ? 'Included' : 'On request', '', st.packaging === 'standard' ? 'is-muted' : 'is-pending'],
        ...(help ? [['Design help', 'On request', '', 'is-pending']] : []),
      ];
      return { n, unit, prod, list, pc, sub, rows, open: rows.filter((r) => r[3] === 'is-pending' && r[0] !== 'Product cost') };
    }

    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, gone ? 'out' : productStock, '', `
            <form class="hk-buy hk-buy--unified" data-buy novalidate aria-labelledby="buy-title">
              ${edit ? `<div class="hk-alert hk-buy__editing" role="status">${icon('edit')}<div><p style="margin:0">You are changing an item in your cart. <a class="hk-link" href="cart.html"><span class="hk-link__text">Back to cart without changes</span></a></p></div></div>` : ''}
              <section class="hk-buy-sel" aria-labelledby="buy-title"${gone ? ' hidden' : ''}>
                <div class="hk-buy-sel__head"><h2 class="hk-buy-sel__title" id="buy-title">Configure your order</h2></div>
                <div class="hk-cl-groups">
                  ${clGroup('qty', title, `<div class="hk-cl-grp__body">${byHTML}${vqHTML}
                <div class="hk-vq__sum" data-vq-sum><span data-vq-sum-text></span><span class="hk-badge hk-badge--info hk-vq__moq" data-vq-moq${m.moq && m.moq.src === 'proto' ? ' data-demo' : ''}></span></div>
                <p class="hk-opt-group__note" role="status" data-vq-msg hidden></p>
                <p class="hk-opt-group__note" data-vq-loose hidden></p>
                ${bandsHTML}</div>`, true)}
                  ${canBrand ? clGroup('print', 'Printing', printGroup(PP, m.method, 'Plain product', hid ? null : true), true) : ''}
                  ${packBody ? clGroup('pack', 'Packaging', `<div class="hk-cl-grp__body">${packBody}</div>`, true) : ''}
                </div>
              </section>
              <section class="hk-order-sum hk-order-sum--estimate hk-est" id="buy-summary" aria-labelledby="buy-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="buy-sum-title">${gone ? 'Out of stock' : 'Your estimate'}</h3>
                <p class="hk-est__empty" data-cl-empty role="status" hidden></p>
                <div class="hk-cost hk-cost--flat" data-buy-cost${gone ? ' hidden' : ''}></div>
                ${gone ? '' : `<div class="hk-est__links">${breakdownHTML}${shipHTML(st.ship)}</div>`}
              </section>
              <div class="hk-est-next">
                <p class="hk-est-next__title" id="cl-design-title" data-cl-designby hidden>How do you want to design?</p>
                <div class="hk-alert hk-alert--warning" role="alert" data-buy-alert hidden></div>
                <p class="hk-order__reason" data-buy-help hidden></p>
                <div class="hk-pdp-actions hk-pdp-actions--unified" data-buy-actions></div>
                <p class="hk-buy__note" data-buy-note hidden></p>
                <div class="hk-alert hk-alert--success hk-buy__added" role="status" tabindex="-1" data-buy-added hidden></div>
              </div>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: canBrand ? 'Need help with your logo or artwork?' : 'Ordering in bulk?', text: canBrand ? 'Our team can check your artwork and suggest the best print area and method.' : 'Our team can confirm stock and delivery for larger quantities.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    const gallery = Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    const form = $('[data-buy]');
    const chosenSet = new Set(colours.filter((c) => colourTotal(c) > 0 || (c === firstOpen && vs(c).status !== 'out'))); const lastQ = {};
    const setQs = (o) => Object.entries(o).forEach(([k, v]) => { if (v) q[k] = v; else delete q[k]; const i = $(`[data-vq="${k}"]`); if (i) i.value = v || ''; });
    const pick = !multiColour ? null : ColourPick($('[data-cpick]'), {
      chosen: chosenSet, sizes: hasSize, open: firstOpen,
      onPick: (c) => { const back = lastQ[c] || (!hasSize && !total() ? { [key(c, '')]: moqPlain } : {}); setQs(back); gallery.setColour(c); update(); },
      list: pickList, total: colourTotal, out: (c) => !allOut && vs(c).status === 'out',
      detail: (c) => (hasSize ? cells.filter((x) => x.c === c && q[x.k] > 0).map((x) => `${sizeLabel(x.z)} ${num(q[x.k])}`).join(' · ') : ''),
      bad: (c) => (problems('cart').some((p) => p.key === 'stock' && p.cell.split('|')[0] === c) ? 'More than we have in stock' : ''),
      onShow: (c) => gallery.setColour(c),
      onRemove: (c) => { const mine = cells.filter((x) => x.c === c); lastQ[c] = Object.fromEntries(mine.filter((x) => q[x.k]).map((x) => [x.k, q[x.k]])); setQs(Object.fromEntries(mine.map((x) => [x.k, 0]))); touched.qty = true; update(); },
    });
    const showCell = (i) => { if (!pick || !i) return i; const c = i.dataset.vq.split('|')[0]; const f = pick.field(c); return chosenSet.has(c) ? i : f; };
    if (firstOpen) gallery.setColour(firstOpen);

    const shape = PAREAS.some((a) => /^bottle/.test(a.pic || '')) ? 'bottle' : hasSize || PAREAS.some((a) => /^tee/.test(a.pic || '')) ? 'tee' : 'box';
    function toCart(l) {
      const c = CM.cart.load(); const i = edit ? c.lines.findIndex((x) => x.id === edit.id) : -1; const id = i < 0 ? `l${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}` : edit.id;
      const main = { vatIncl: CM.vatIncl(), ...l, id, ...(edit && edit.addonOf ? { addonOf: edit.addonOf } : {}), ...(l.card === undefined && i >= 0 && c.lines[i].card ? { card: c.lines[i].card } : {}) }; if (i < 0) c.lines.push(main); else c.lines[i] = main;
      c.lines = c.lines.filter((x) => !(x.addonOf === id && ADDS.some((a) => a.sku === x.sku) && !st.adds.includes(x.sku)));
      addOnLines(ADDS, st, main.qty).forEach((x, n) => { const y = c.lines.find((z) => z.addonOf === id && z.sku === x.sku); const b = x.print ? { method: x.print, position: 'Logo' } : null; if (y) { y.qty = x.qty; if (((y.branding || {}).method || '') !== x.print) y.branding = b; } else c.lines.push({ sku: x.sku, colour: x.colour, qty: x.qty, branding: b, packaging: 'standard', vatIncl: CM.vatIncl(), id: `a${Date.now().toString(36)}${n}`, addonOf: id }); });
      CM.cart.save(c); CM.cart.tell(main, 'lines', i >= 0); CM.syncBadge();
      if (!edit) { st.adds = []; st.addQty = {}; st.addPrint = {}; }
      update();
    }
    function addsThenCart(l, { unprinted = false, open = [], done = () => {} } = {}) {
      const go = () => { toCart(l); done(); };
      if (!ADDS.length) { go(); return; }
      const opener = $(unprinted ? '[data-buy-cart]' : '[data-buy-brand]'); const cs = chosenColours().filter(Boolean); const pic = (m.gallery || []).find((g) => cs.length && g.colour === cs[0] && !g.proto) || m.gallery[0];
      if (edit && edit.card && l.card === undefined) l.card = edit.card; 
      addOnStep({ m, st, line: l, adds: ADDS, qty: total(), made: unprinted ? unitPrice(total()) * total() + packCost(total()) : estimate().sub, 
        chips: `${cs.slice(0, 4).map((c) => `<span class="hk-bwd__chip">${HK.swatchDot(c)}<span>${esc(cLabel(c))} <strong>${num(colourTotal(c))}</strong></span></span>`).join('')}${cs.length > 4 ? `<span class="hk-bwd__chip">+${cs.length - 4} more</span>` : ''}`,
        go, back: () => dlg.open(true, 'review'), stay: () => { update(); const b = $(unprinted ? '[data-buy-cart]' : '[data-buy-brand]'); if (b) b.focus({ preventScroll: true }); } });
    }
    let made = null; let openNow = [];
    const dlg = brandingDialog({
      opener: () => $('[data-buy-brand]'),
      canOpen: () => canBrand && !problems('brand').length && printed().length > 0,
      onClosed: (to) => {
        update();
        if (to === 'adds') { addsThenCart(made.line, { open: made.open }); return; }
        const cellsIn = Array.from(document.querySelectorAll('[data-vq]')); const toSel = to === 'selection';
        const t = toSel ? showCell(cellsIn.find((i) => Number(i.value) > 0) || cellsIn.find((i) => !i.disabled)) : $('[data-buy-brand]');
        if (t) { t.focus({ preventScroll: !toSel }); if (toSel) t.scrollIntoView({ block: 'center' }); }
      },
      getOpts: () => ({
        stage: 'art', shape, steps: ADDS.length ? ['Artwork', 'Approval', 'Add-ons'] : ['Artwork', 'Approval'], noDesign: !designIt, hideModes: multiColour ? [] : ['colour'], editLine: edit,
        m: { ...m, branding: { ...B, areas: printed() } }, variants: variants(), packaging: st.packaging,
        charges: (c) => {
          const e = estimate(c.help); const { sub, rows } = e; const open = e.open.map((r) => r[0].toLowerCase());
          openNow = open;
          const label = open.length ? 'Subtotal so far' : 'Estimated total'; const val = sub != null ? money(vatTotal(sub).val) : 'On request'; 
          return { sub, rows, pending: open.length > 0, totalLabel: label, totalValue: val, foot: [[label, val, 'hk-bwd__sub'], ...(open.length ? [['On request', esc(open.join(', ')), '', 'is-muted']] : [])],
            totalNote: sub != null ? `${vatTotal(sub).note}. Shipping is added at checkout.${open.length ? ' Our team confirms the open charges.' : ''}` : inQuote() };
        },
        actions: () => { const can = allow.cart && unitPrice(total()) != null; return [
          ...(allow.quote && !edit ? [{ id: 'quote', label: 'Request a quote', icon: 'request_quote', variant: can ? 'secondary' : '', check: 'quote' }] : []),
          ...(can ? [{ id: 'cart', ...(ADDS.length ? { label: 'Continue to add-ons', icon: 'arrow_forward' } : { label: edit ? 'Update cart item' : 'Add to cart', icon: edit ? 'sync' : 'add_shopping_cart' }), check: 'cart' }] : []),
        ]; },
        onAction: (id, c) => {
          if (!CM) HK.toast('Prototype: the cart is not available on this page.');
          else if (id === 'cart') { made = { line: withPrint(c.line), open: openNow }; setTimeout(() => dlg.close('adds'), 0); return {}; }
          else { CM.cart.addQuote(withPrint(c.line)); CM.syncBadge(); }
          setTimeout(() => dlg.close(), 0); return {};
        },
      }),
    });
    const withPrint = (l) => { const { pc } = estimate(); return pc ? { ...l, rs: { ...l.rs, print: { each: pc.perPiece, setup: pc.setup, src: PP.src } } } : l; };
    const printDialog = (focusId) => printPicker({
      areas: PAREAS, methods: m.method.map((id) => ({ id, label: mName(id), name: mName(id) })), ws: brandWs(), had: prints().length > 0, focusId, src: PP.src,
      why: () => '', priced: !hid, hidden: hid, rate: (x) => PR.rate(PP, x), setup: (x) => PR.setup(PP, x), perColour: (id) => arr(PP.perColour).includes(id), perArtwork: (id) => PR.perArtwork(PP, id), colourMax,
      arts: artCount(), total: total(), colours: chosenColours().length, info: (id) => (colourMax(id) ? `Max colours: ${colourMax(id)}` : ''), warn: () => [], lead: hid ? '' : `Prices are per piece, ${HK.vatLabel()}.`,
      onSave: (next) => { session.set(BKEY, next); st.print = 'yes'; }, onSaved: () => { update(); $('[data-pdp-live]').textContent = `Printing saved: ${prints().map((a) => a.label).join(', ')}.`; }, back: () => $('[data-cl-print="yes"]'),
    });

    function problems(action) {
      const out = [];
      const n = total();
      if (!n) out.push({ key: 'empty', msg: hasSize ? 'Enter a quantity for at least one colour and size.' : multiColour ? 'Enter a quantity for at least one colour.' : 'Enter a quantity.' });
      if (action === 'quote') return out;
      const min = action === 'brand' ? moqBrand : moqPlain;
      if (n && n < min) out.push({ key: 'moq', msg: CM ? CM.minMsg(min, multiColour) : `Minimum ${min} pcs` });
      if (pk) cells.forEach((x) => { if (q[x.k] % pk.size) out.push({ key: 'pack', cell: x.k, msg: CM.packMsg(pk.size) }); });
      cells.forEach((x) => {
        const v = vs(x.c, x.z); const want = q[x.k] || 0;
        if (want && v.available != null && want > v.available) out.push({ key: 'stock', cell: x.k, msg: ((where) => (seesQty ? `Only ${num(v.available)} available in ${where}.` : `Not enough stock in ${where} for this quantity. Reduce it${allow.quote ? ', request a quote,' : ''} or sign in to see the stock.`))([cLabel(x.c), x.z ? `size ${sizeLabel(x.z)}` : ''].filter(Boolean).join(', ').toLowerCase()) });
      });
      return out;
    }
    const sourced = m.stock === 'quote';
    const quoteOnly = base == null || m.type === 'quote' || sourced || allOut;
    const leadDays = sourced ? m.leadDays || (C.sourcedLead && C.sourcedLead(m.sku)) : null;
    const canCart = allow.cart && !quoteOnly; const madeIn = HK.madeLead(m.sku);
    const canQuote = allow.quote;

    function update() {
      const n = total(); const vars = variants(); const cs = chosenColours();
      picFill(cs.length === 1 ? cs[0] : null); 
      const over = new Set(problems('cart').filter((p) => p.key === 'stock').map((p) => p.cell));
      $$('[data-vq-cell]').forEach((el) => { const bad = over.has(el.dataset.vqCell); el.classList.toggle('is-error', bad); $('input', el).setAttribute('aria-invalid', String(bad)); });
      $$('[data-vq-total]').forEach((el) => { const t = colourTotal(el.dataset.vqTotal); el.textContent = t ? num(t) : '—'; });
      $$('[data-vq-row]').forEach((el) => el.classList.toggle('is-chosen', colourTotal(el.dataset.vqRow || null) > 0));
      $$('[data-vq-step="-1"]').forEach((b) => { b.disabled = !(Number(b.parentElement.querySelector('input').value) > 0); });
      if (pick) pick.paint();
      $('[data-vq-sum-text]').innerHTML = n ? `Total <strong>${plural(n, 'piece', 'pieces')}</strong>${multiColour && cs.length > 1 ? ` · ${plural(cs.length, 'colour', 'colours')}` : ''}` : 'Total <strong>0 pieces</strong>';
      $('[data-vq-moq]').innerHTML = moqPlain > 1 ? `${icon('package_2')}Minimum order ${esc(plural(moqPlain, 'piece', 'pieces'))}${multiColour ? ' (all colours together)' : ''}` : ''; 
      const loose = pk ? cells.filter((x) => q[x.k] % pk.size) : [];
      const ln = $('[data-vq-loose]'); ln.hidden = !loose.length;
      ln.className = 'hk-opt-group__note hk-opt-group__note--error';
      ln.innerHTML = loose.length ? `${icon('package_2')}<span>${esc(CM.packMsg(pk.size))}</span>` : '';
      paintBands(n);
      const pc = problems(touched.tried === 'brand' ? 'brand' : 'cart');
      const pm = pc.find((p) => p.key === 'stock') || ((touched.qty || touched.tried) && pc.find((p) => p.key === 'moq')) || (touched.tried && pc.find((p) => p.key === 'empty'));
      const msg = $('[data-vq-msg]');
      msg.hidden = !pm; msg.className = `hk-opt-group__note hk-opt-group__note--${pm && pm.key === 'stock' ? 'warning' : 'error'}`;
      msg.innerHTML = pm ? `${icon(pm.key === 'stock' ? 'inventory_2' : 'error')}<span>${esc(pm.msg)}${pc.filter((p) => p.key === 'stock').length > 1 && pm.key === 'stock' ? ` ${pc.filter((p) => p.key === 'stock').length - 1} more ${pc.filter((p) => p.key === 'stock').length === 2 ? 'option is' : 'options are'} over stock.` : ''}</span>` : '';
      $('[data-cl-sum="qty"]').textContent = n ? [plural(n, 'piece', 'pieces'), multiColour ? plural(cs.length, 'colour', 'colours') : ''].filter(Boolean).join(' · ') : '';
      const qBad = pc.filter((p) => ['stock', 'moq', 'empty'].includes(p.key));
      clStatus($('[data-cl-status="qty"]'), !qBad.length ? { cls: 'is-selected', icon: 'check_circle', text: 'Complete', quiet: true } : touched.tried ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { text: 'Required' });
      const qGrp = $('[data-cl-grp="qty"]'); const qErr = !!touched.tried && !!qBad.length;
      if (qErr && !qGrp.classList.contains('is-error')) clToggle(qGrp, true);
      qGrp.classList.toggle('is-error', qErr);
      if ($('[data-cl-grp="pack"]')) {
        $('[data-cl-sum="pack"]').textContent = packText(st.packaging);
        clStatus($('[data-cl-status="pack"]'), { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true });
      }
      const listNote = acct.signedIn && pr.list !== 'public' ? pr.label : '';
      $('[data-pdp-price]').innerHTML = base == null
        ? priceBlock({ request: true, cond: gone ? '' : canQuote ? `Price and availability are confirmed in a quotation${canBrand ? ', with or without your logo' : ''}.` : 'Contact us for the price and availability.' })
        : priceBlock({ amount: base, unit: 'per piece', protoAttr: C.demoPrices ? ' data-demo' : '', cond: `${[
          canBrand ? 'printing priced separately' : '', 
        ].filter(Boolean).join(' · ').replace(/^p/, 'P')}.${listNote ? ` ${esc(listNote)}.` : ''}` });
      const e = estimate(); const { unit, sub } = e; const tier = unitTier(n); const each = sub != null && n ? (sub - packCost(n)) / n : unit; 
      const packQuoted = st.packaging !== 'standard' && packRate(st.packaging) == null; const excl = vIncl() ? '' : ', excl. VAT';
      const F = { ...R.fulfilment, ...(m.fulfilment || {}) };
      const confirm = quoteOnly || pc.some((p) => p.key === 'stock');
      const rws = [
        ['Quantity', `${plural(n, 'piece', 'pieces')}${pk && n && !loose.length ? ` (${plural(n / pk.size, 'pack', 'packs')})` : ''}`, '', n ? '' : 'is-muted'],
        [`Price per piece${unit == null ? '' : excl}`, unit == null ? 'On request' : money(each), e.list.length && !e.pc ? 'Before printing' : '', unit == null ? 'is-pending' : '', tier || e.pc ? ' data-demo' : ''],
        ...e.open,
      ];
      if (!vIncl() && sub != null && n) rws.push([`VAT (${VATP()}%)`, money(Math.round(sub * R.vat.rate * 100) / 100), '', '']);
      rws.push(madeIn ? ['Lead time', madeIn.replace(/^./, (c) => c.toUpperCase()), '', '', ' data-demo'] : sourced ? ['Lead time', leadDays ? `About ${num(leadDays)} days` : inQuote(), '', leadDays ? '' : 'is-muted', leadDays ? ' data-demo' : '']
        : e.list.length && !confirm && prodAt(e.list, n) ? ['Estimated dispatch', longDate(prodAt(e.list, n)), `If you approve your artwork today.${prodLink()}`, '', ' data-demo'] 
        : e.list.length && !confirm ? ['Estimated dispatch', 'Confirmed with your artwork', '', 'is-muted'] : ['Estimated dispatch', confirm ? inQuote() : longDate(addWorkingDays(today(), F.processingDays)), '', confirm ? 'is-muted' : '', confirm ? '' : sample(F.src)]);
      const minOK = n >= moqPlain;
      const vt = sub != null ? vatTotal(sub) : null; const vatTxt = `Incl. ${VATP()}% VAT`;
      const tot = unit == null ? { label: 'Estimated total', val: 'On request', note: (canQ() ? 'Price confirmed in your quotation' : 'Our team confirms the price') }
        : !n ? { label: 'Estimated total', val: money(0), note: 'Enter your quantities to see your estimate', muted: true }
        : !minOK ? { label: `Products subtotal${excl}`, val: money(sub), note: `Set at least ${plural(moqPlain, 'piece', 'pieces')} to see your estimate`, muted: true }
        : { label: 'Estimated total', val: money(vt.val), note: `${vatTxt}, before shipping${packQuoted ? ' and packaging' : ''}` };
      const isAmount = /^AED/.test(tot.val);
      if (!gone) { $('[data-cl-breakdown]').hidden = unit == null || !minOK; $('[data-cl-rows]').innerHTML = unit != null ? costRows(e.rows.filter((r) => r[3] !== 'is-pending')) : ''; $('[data-cl-ship]').hidden = !minOK; paintShipOut(m, n); }
      if (canBrand) {
        $$('[data-cl-print]', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.clPrint === st.print)));
        const ul = $('[data-cl-prints]'); ul.hidden = !e.list.length; ul.innerHTML = printRows(e.list, PP, (a) => printSpec(a).join(' · '), printRate);
        $('[data-cl-printmore]').hidden = !e.list.length || e.list.some((a) => a.exclusive) || e.list.length >= PAREAS.filter((a) => !a.exclusive).length;
        $('[data-cl-sum="print"]').textContent = e.list.length ? e.list.map((a) => `${a.label}: ${a.methodLabel}`).join(' · ') : 'No printing';
        clStatus($('[data-cl-status="print"]'), e.list.length ? { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true } : { text: 'Optional' });
      }
      $('[data-buy-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(rws)}</dl><dl style="margin:0"><div class="hk-cost__total${tot.muted ? ' is-muted' : ''}"><dt>${tot.label}<small>${tot.note}</small></dt><dd${isAmount ? (C.demoPrices ? ' data-demo' : '') : ' class="is-request"'}>${tot.val}</dd></div></dl>`;
      const acts = [];
      if (gone) acts.push(`<a class="hk-btn hk-btn--lg" href="${esc(HK.similarHref(m.sku))}" data-buy-similar>${icon('grid_view')}<span data-label>See similar products</span></a>`, contactBtn(m, ' hk-btn--secondary'));
      const toArt = !hid && e.list.length > 0 && !sourced && !allOut && (canCart || canQuote);
      if (toArt) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-brand>${icon(editBranded ? 'edit' : 'upload')}<span data-label>${editBranded ? 'Edit artwork' : 'Upload logo'}</span></button>`);
      if (toArt && designIt) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-design>${icon('draw')}<span data-label>Use our design tool</span></button>`);
      if (canCart && !toArt) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-cart>${icon(edit ? 'sync' : 'add_shopping_cart')}<span data-label>${edit ? 'Update cart item' : canBrand ? 'Add to cart unprinted' : 'Add to cart'}</span></button>`);
      if (!canCart && !canQuote && !gone && !acts.length) acts.push(contactBtn(m));
      if (hid && canQuote) acts.push(...guestActs('data-buy-quote'));
      else if (!canCart && canQuote && (!canBrand || sourced || allOut || !toArt)) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--accent" data-buy-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      const actions = $('[data-buy-actions]');
      actions.innerHTML = acts.join(''); actions.hidden = !acts.length;
      actions.style.setProperty('--acts', String(acts.length)); actions.classList.toggle('hk-est-next__ways', toArt && acts.length > 1); $('[data-cl-designby]').hidden = !toArt;
      const note = $('[data-buy-note]');
      const notes = [
        canQuote && canCart && !edit ? `<span>${icon('request_quote')}<span>Prefer a quotation? <button type="button" class="hk-link hk-link--btn" data-buy-quote><span class="hk-link__text">Request a quote</span></button></span></span>` : '',
      ].filter(Boolean);
      note.hidden = !notes.length; note.innerHTML = notes.join('');
      const help = hid && !allOut ? '' : gone ? 'This product is out of stock at the moment. See similar products, or ask our team when it is available.'
        : allOut ? 'This product is out of stock. Request a quote and we confirm when it is available.'
        : !canCart && !canQuote ? 'This product cannot be ordered online at the moment. Contact us and we will help.'
        : !canCart && allow.cart && quoteOnly ? 'This item is supplied on request, so we confirm price and availability in a quotation.'
        : !canCart && !allow.cart ? 'This product is ordered by quotation: our team confirms the price, printing and delivery.' : '';
      $('[data-buy-help]').innerHTML = help ? `${icon('info')}<span>${esc(help)}</span>` : ''; $('[data-buy-help]').hidden = !help;
      placeSimilar(m, gone || allOut); 
      const al = $('[data-buy-alert]');
      if (!al.hidden && touched.tried) { const still = problems(touched.tried); if (!still.length) al.hidden = true; else { const ul = $('ul', al); if (ul) ul.innerHTML = still.map((p) => `<li>${esc(p.msg)}</li>`).join(''); } }
      if (announce) $('[data-pdp-live]').textContent = `${plural(n, 'piece', 'pieces')} selected. ${tot.label} ${isAmount ? tot.val : tot.val.toLowerCase()}.`;
      save();
    }
    let announce = false;
    function showErrors(action) {
      touched.tried = action;
      const probs = problems(action);
      const a = $('[data-buy-alert]');
      update();
      if (!probs.length) { a.hidden = true; return true; }
      a.hidden = false;
      a.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Check your quantities</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probs.map((p) => `<li>${esc(p.msg)}</li>`).join('')}</ul></div>`;
      const p0 = probs[0];
      let target = p0.cell ? $(`[data-vq="${p0.cell}"]`) : $('[data-vq]:not([disabled])');
      target = showCell(target);
      if (target) { target.scrollIntoView({ block: 'center', behavior: 'auto' }); target.focus({ preventScroll: true }); }
      return false;
    }
    const selDesc = () => variants().map((v) => `${num(v.qty)} ${[cLabel(v.colour), v.size ? sizeLabel(v.size) : ''].filter(Boolean).join(' ').toLowerCase() || 'pieces'}`).join(', ');
    function lineData() {
      const vars = variants(); const n = total();
      const v0 = vars[0] || {};
      const pl = estimate().list || [];
      return {
        sku: m.sku, colour: v0.colour || null, size: vars.length === 1 ? v0.size || null : null, qty: n, packaging: st.packaging,
        branding: pl.length ? { method: [...new Set(pl.map((a) => a.methodLabel))].join(', '), position: pl.map((a) => a.label).join(', ') } : null,
        rs: { v: 4, variants: vars.map((v) => ({ ...v, available: vs(v.colour, v.size).available != null ? vs(v.colour, v.size).available : null })), areas: pl.map((a) => ({ id: a.id, label: a.label, method: a.method, methodLabel: a.methodLabel, sizeLabel: printSpec(a).join(', ') })), artwork: null, notes: '', art: {}, unit: unitPrice(n), priceList: pr.list, at: new Date().toISOString() },
      };
    }
    const added = (html) => { const box = $('[data-buy-added]'); box.hidden = false; box.innerHTML = html; box.focus(); };
    const listingHref = () => {
      const back = session.get('hk-plp-return', null);
      if (back && typeof back.url === 'string' && back.url.startsWith('?')) return `products.html${back.url}`;
      try { const r = new URL(document.referrer); if (r.origin === location.origin && /products\.html$/.test(r.pathname)) return `products.html${r.search}`; } catch (e) {  }
      return `products.html?category=${encodeURIComponent(m.cat)}${m.sub ? `&sub=${encodeURIComponent(m.sub)}` : ''}`;
    };
    const setCell = (input) => {
      const k = input.dataset.vq; const raw = String(input.value).trim();
      const v = raw === '' ? 0 : Math.round(Number(raw));
      if (!Number.isFinite(v) || v < 0) { input.value = q[k] || ''; $('[data-pdp-live]').textContent = 'Enter a whole number of 0 or more.'; return; }
      if (v) q[k] = v; else delete q[k];
      if (raw !== '' && String(v) !== raw) input.value = v || '';
      touched.qty = true; update();
    };
    form.addEventListener('input', (e) => { if (e.target.matches('[data-vq]')) setCell(e.target); });
    form.addEventListener('focusin', (e) => { const i = e.target.closest && e.target.closest('[data-vq]'); if (i && multiColour) { const c = i.dataset.vq.split('|')[0]; if (c) gallery.setColour(c); } });
    form.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('[data-vq]')) { if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) e.preventDefault(); if (e.key === 'Enter') e.preventDefault(); } });
    form.addEventListener('change', (e) => { if (e.target.matches('[data-buy-pack]')) { st.packaging = e.target.value; update(); } if (e.target.matches('[data-cl-emirate]')) { st.ship = e.target.value; save(); paintShipOut(m, total()); } });
    form.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-cl-toggle]'); if (tg) { clToggle(tg.closest('[data-cl-grp]')); return; }
      const stp = e.target.closest('[data-vq-step]');
      if (stp) { const i = stp.parentElement.querySelector('input'); const by = pk ? pk.size : 1; i.value = Math.max(0, (Number(i.value) || 0) + Number(stp.dataset.vqStep) * by) || ''; setCell(i); return; }
      if (e.target.closest('[data-buy-brand]')) {
        if (showErrors('brand')) dlg.open(true);
        return;
      }
      const tb = e.target.closest('[data-cl-times]'); if (tb) { HK.openDialog($('#hk-cl-tiers'), tb); return; }
      const pb = e.target.closest('[data-cl-print]');
      if (pb) {
        if (pb.dataset.clPrint === 'none') { st.print = 'none'; update(); } 
        else if (st.print !== 'yes' && storedPrints().length) { st.print = 'yes'; update(); $('[data-pdp-live]').textContent = 'Your earlier printing is back.'; } else printDialog();
        return;
      }
      const pe = e.target.closest('[data-cl-print-edit]'); if (pe) { printDialog(pe.dataset.clPrintEdit); return; }
      const px = e.target.closest('[data-cl-print-rm]');
      if (px) { const w = brandWs(); w.areas[px.dataset.clPrintRm].on = false; session.set(BKEY, w); if (!storedPrints().length) st.print = 'none'; update(); const f = $('[data-cl-print-rm]', form) || $('[data-cl-print="yes"]', form); f.focus({ preventScroll: true }); return; }
      if (e.target.closest('[data-buy-design]')) {
        if (!showErrors('cart')) return;
        HK.toast(`Prototype: the PrintXpand designer opens here with ${m.sku} (${selDesc()}). It is not connected, so no design was created.`);
        return;
      }
      const cartBtn = e.target.closest('[data-buy-cart]');
      if (cartBtn) {
        if (!showErrors('cart')) return;
        const done = () => added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">${edit ? 'Cart item updated' : 'Added to your cart'}</p><p style="margin:0">${esc(`${m.name}: ${selDesc()}`)}, without printing.</p>
            <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`);
        if (CM) addsThenCart(lineData(), { unprinted: true, open: st.packaging === 'standard' || packRate(st.packaging) != null ? [] : ['packaging'], done }); else { bumpCart(1); done(); }
        return;
      }
      if (e.target.closest('[data-buy-quote]')) {
        if (!showErrors('quote')) return;
        if (CM) { CM.cart.addQuote(lineData()); CM.syncBadge(); }
        added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(`${m.name}: ${selDesc()}`)}. Your quote basket is separate from your cart.</p>
          <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(listingHref())}"><span>Continue shopping</span></a></p></div>`);
      }
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
    announce = true;
    if (CM) CM.protoPanel({ actions: true });
    placeInfo(m);
    dlg.resume(); 
  }

  function renderGiftSet(m) {
    const G = window.HK_GIFTSUITE; const s = G.set(m.sku); const CM = HK.commerce; const PR = CM.print; const PP = PR.book(m);
    const [one, many] = G.RULES.unit; const sets = (n) => plural(n, one, many); const pa = ' data-demo';
    if (!Array.isArray(m.specs)) m.specs = [['SKU', m.sku], ['Product line', G.RULES.line], ['Products in the set', s.components.map((c) => c.name).join(', '), 'proto'], ['Packaging', s.packaging.included, 'proto']];
    m.summary = s.summary;
    const BKEY = `hk-brand-${m.sku}`; const KEY = `hk-pdp-${m.sku}`;
    const ge = /^([lq])-(.+)$/.exec(params.get('gsedit') || ''); const list = ge && (ge[1] === 'q' ? 'quotes' : 'lines');
    const found = ge ? CM.cart.load()[list].find((x) => x.id === ge[2]) : null;
    const edit = found && found.sku === m.sku && found.gs && found.gs.cfg ? found : null;
    const view = session.get(KEY, {}); const saved = edit ? edit.gs.cfg : G.store.get(m.sku);
    const cfg = saved ? G.normalize(JSON.parse(JSON.stringify(saved))) : G.blank(m.sku, s.moq.unbranded || 1); 
    if (edit) { cfg.qty = Number(edit.qty) || cfg.qty; session.set(BKEY, G.workspaceOf(edit)); } else if (Number(view.qty) > 0) cfg.qty = Number(view.qty);
    cfg.lineId = null; cfg.list = 'lines';
    const st = { ship: view.ship || '', adds: arr(view.adds), addQty: { ...(view.addQty || {}) }, addPrint: { ...(view.addPrint || {}) } };
    const ADDS = HK.addOnsFor && list !== 'quotes' ? HK.addOnsFor(m.sku) : [];
    if (edit) CM.cart.load().lines.filter((l) => l.addonOf === edit.id).forEach((l) => { if (!st.adds.includes(l.sku)) st.adds.push(l.sku); if (Number(l.qty) !== HK.addOnQty(l.sku, edit.qty)) st.addQty[l.sku] = Number(l.qty); });
    st.adds = st.adds.filter((k) => ADDS.some((a) => a.sku === k));
    const save = () => { if (!edit) session.set(KEY, { qty: cfg.qty, ...st }); G.store.set({ ...cfg, comps: Object.fromEntries(Object.entries(cfg.comps).map(([k, c]) => [k, { ...c, brand: null, pos: {}, artwork: G.blankArt(), notes: '' }])) }); };

    const printable = s.components.filter((c) => c.branding && c.branding.positions.length);
    const colourMax = (id) => (PP.maxColours || {})[id] || 0;
    const areasOfItem = (c) => c.branding.positions.map((p) => ({ id: `${c.id}__${p.id}`, label: p.label, comp: c, pos: p, per: c.qtyPerSet || 1, methods: p.methods.slice(), exclusive: !!p.exclusive, max: p.max, pic: p.pic || '', picSvg: c.pics[p.id] || '', src: 'proto', options: colourOpts(p.methods, colourMax) }));
    const AREAS = printable.flatMap(areasOfItem);
    const brandWs = () => session.get(BKEY, null); const artCount = () => PR.arts(brandWs(), 0, cfg.qty);
    const prints = () => { const w = brandWs(); return w && w.areas ? AREAS.filter((a) => w.areas[a.id] && w.areas[a.id].on && a.methods.includes(w.areas[a.id].method)).map((a) => {
      const z = w.areas[a.id]; const mx = PR.maxOf(a); const x = { method: z.method, w: z.w || mx[0], h: z.h || mx[1], opt: z.opt || {} };
      return { ...a, ...x, full: `${a.comp.name}, ${a.label.toLowerCase()}`, methodLabel: G.methodLabel(x.method), sizeLabel: PR.size(x), options: a.options.filter((p) => p.when.method.includes(x.method)).map((p) => (p.values.find((v) => String(v.id) === String(x.opt[p.id])) || p.values[0]).label), arts: z.all ? 1 : artCount() }; }) : []; };
    const spec = (a) => [a.methodLabel, a.sizeLabel, ...a.options, artsText(a)].filter(Boolean);
    const rateText = (a) => { const r = PR.rate(PP, a); const su = PR.setup(PP, a); return r == null ? 'Price on request' : `${money(r * a.per)} per ${one}${su ? ` + ${money(su)} setup, one-time` : ''}`; };
    const plain = () => { const c = JSON.parse(JSON.stringify(cfg)); Object.values(c.comps).forEach((x) => { x.brand = 'none'; x.pos = {}; x.artwork = G.blankArt(); x.notes = ''; }); c.packaging = {}; return c; };

    const compColour = (c, v) => (c.variants && c.variants.includes(v) ? v : null);
    const follows = s.colours ? s.components.filter((c) => c.variants) : [];
    const setColour = () => (s.colours || []).find((v) => follows.every((c) => !cfg.comps[c.id].split && cfg.comps[c.id].colour === compColour(c, v))) || '';
    const colourLeft = (v) => Math.min(...follows.map((c) => Math.floor(G.stockOf(c, v) / (c.qtyPerSet || 1))));
    const applyColour = (v) => follows.forEach((c) => { const x = compColour(c, v); if (x) { cfg.comps[c.id].colour = x; cfg.comps[c.id].split = null; } });
    if (s.colours && !saved) applyColour(s.colours.find((v) => colourLeft(v) > 0) || s.colours[0]);
    const itemsPerSet = s.components.reduce((a, c) => a + (Number(c.qtyPerSet) || 0), 0);
    const itemsHTML = () => `<ul class="hk-gsp-items" role="list"${pa}>${s.components.map((c) => { const cols = G.coloursOf(cfg, c);
      return `<li class="hk-gsp-item is-plain">
          <span class="hk-gsp-item__media"><img src="${esc(c.img)}" alt="" width="80" height="80" loading="lazy" decoding="async"></span>
          <div class="hk-gsp-item__text">
            <p class="hk-gsp-item__name">${esc(c.name)}</p>
            <p class="hk-gsp-item__meta">${[c.sku ? `SKU <span dir="ltr">${esc(c.sku)}</span>` : '', esc(c.spec || '')].filter(Boolean).join('<span aria-hidden="true"> · </span>')}</p>
            ${cols.length ? `<div class="hk-gsp-item__attrs">${cols.map((x) => `<span class="hk-gs-incl__meta">${HK.swatchDot(x.colour)}<span>${esc(G.colourLabel(x.colour))}${cols.length > 1 ? ` ${num(x.qty)}` : ''}</span></span>`).join('')}</div>` : ''}
          </div>
          <p class="hk-gsp-item__qty">${num(c.qtyPerSet)} per ${one}</p>
        </li>`; }).join('')}</ul>`;
    const colourBody = () => `<div class="hk-cl-grp__body hk-gs-setcol">${HK.swatchesHTML(s.colours.map((v) => ({ value: v, label: G.colourLabel(v), hex: (C.colours[v] || {}).hex, stock: colourLeft(v) > 0 ? 'in' : 'out' })), { selected: setColour(), size: 'md', label: 'Set colour', attrs: 'data-gs-colour' })}<p class="hk-gs-colname" data-gs-colname></p><p class="hk-opt-group__help" data-gs-colnote hidden></p></div>`;
    const tiers = s.price != null && s.tiers ? s.tiers : null; const base = G.evaluate({ ...plain(), qty: 1 }).pricing.unit;
    const unitAt = (n) => G.evaluate({ ...plain(), qty: Math.max(1, n) }).pricing.unit;
    const qtyBody = `<div class="hk-cl-grp__body"><div class="hk-parts__qty"><div class="hk-stepper"><button type="button" class="hk-stepper__btn" data-qty="-1" aria-label="Decrease quantity">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="buy-qty" type="number" inputmode="numeric" min="1" step="1" value="${cfg.qty}" aria-label="Number of ${many}" aria-describedby="buy-qty-min buy-qty-msg"><button type="button" class="hk-stepper__btn" data-qty="1" aria-label="Increase quantity">${icon('add', 'icon-20')}</button></div>
          <p class="hk-parts__each" data-gs-qsum></p></div>
        <p class="hk-opt-group__help" id="buy-qty-min"${pa}><span data-gs-avail></span><span class="hk-badge hk-badge--info hk-vq__moq">${icon('package_2')}Minimum order ${sets(s.moq.branded)}</span></p>
        <p class="hk-opt-group__note" id="buy-qty-msg" role="status" data-buy-qty-msg hidden></p>
        ${tiers ? `<div class="hk-cl-price"><p class="hk-cl-price__now" data-vq-next${pa}></p><button type="button" class="hk-est__link" data-cl-times aria-haspopup="dialog"><span>View price by quantity</span></button></div>` : ''}</div>`;
    if (tiers && !$('#hk-cl-tiers')) {
      const holder = document.createElement('div');
      holder.innerHTML = `<dialog class="hk-dialog hk-cl-tiersdlg" id="hk-cl-tiers" aria-labelledby="cl-tiers-title"><div class="hk-dialog__header"><h2 class="hk-dialog__title" id="cl-tiers-title">Price by quantity</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
        <div class="hk-dialog__body"><div class="hk-tiers-wrap"><table class="hk-tiers hk-cl-tiers__table"${pa}><thead><tr><th scope="col">Sets</th><th scope="col">Price per ${one}<small class="hk-vat">${HK.vatLabel()}</small></th><th scope="col">Product subtotal</th></tr></thead><tbody data-bands></tbody></table></div></div></dialog>`;
      document.body.append(holder); HK.init(holder);
    }
    $('[data-pdp-slot]').innerHTML = shellHTML(m, G.evaluate(cfg).maxSets > 0 ? 'in' : 'out', '', `
      <form class="hk-buy hk-buy--unified hk-gs-buy" data-buy novalidate aria-labelledby="buy-title">
        ${edit ? `<div class="hk-alert hk-buy__editing" role="status">${icon('edit')}<div><p style="margin:0">You are changing an item in your ${list === 'quotes' ? 'quote basket' : 'cart'}. <a class="hk-link" href="${list === 'quotes' ? 'quote.html' : 'cart.html'}"><span class="hk-link__text">Go back without changes</span></a></p></div></div>` : ''}
        <section class="hk-buy-sel" aria-labelledby="buy-title">
          <div class="hk-buy-sel__head"><h2 class="hk-buy-sel__title" id="buy-title">Configure your gift set</h2></div>
          <div class="hk-cl-groups">
            ${clGroup('incl', 'What’s in this set', `<div class="hk-cl-grp__body" data-gs-incl>${itemsHTML()}</div>`, true)}
            ${s.colours ? clGroup('colour', 'Set colour', colourBody(), true) : ''}
            ${clGroup('qty', `Number of ${many}`, qtyBody, true)}
            ${printable.length ? clGroup('print', 'Printing', '<div class="hk-cl-grp__body hk-prn"><ul class="hk-prn__list" role="list" aria-label="Printing of each item" data-gs-prints></ul></div>', true) : ''}
          </div>
        </section>
        <section class="hk-order-sum hk-order-sum--estimate hk-est" id="buy-summary" aria-labelledby="buy-sum-title" tabindex="-1">
          <h3 class="hk-cost__title" id="buy-sum-title">Your estimate</h3>
          <div class="hk-cost hk-cost--flat" data-buy-cost></div>
          <div class="hk-est__links">${breakdownHTML}${shipHTML(st.ship)}</div>
        </section>
        <div class="hk-est-next">
          <p class="hk-est-next__title" data-cl-designby hidden>How do you want to design?</p>
          <p class="hk-order__reason" data-buy-help hidden></p>
          <div class="hk-pdp-actions hk-pdp-actions--unified" data-buy-actions></div>
          <p class="hk-buy__note" data-gs-actnote hidden></p>
        </div>
        ${HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mrs-portrait', title: 'Need help with your gift set?', text: 'Our team can help you choose products, colours and printing for each piece.', cta: 'Chat with our team', message: `Hello HAK Plus, I'd like help with the ${m.name} gift set (${m.sku}).` })}
      </form>
      <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    const gsGallery = [...(m.gallery || []), ...s.components.filter((c) => c.role !== 'packaging' && c.img && !(m.gallery || []).some((g) => (g.src || g) === c.img)).map((c) => (typeof (m.gallery || [])[0] === 'string' ? c.img : { src: c.img, alt: c.name }))];
    Gallery($('[data-pdp-gallery]'), gsGallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    const form = $('[data-buy]'); const qtyIn = $('#buy-qty'); const live = (t) => { $('[data-pdp-live]').textContent = t; };

    function estimate(help) {
      const n = cfg.qty; const unit = unitAt(n); const prod = unit != null ? unit * n : null; const ps = prints(); const pc = PR.calc(PP, ps.map((a) => ({ ...a, label: a.full })), n); const pp = sample(PP.src);
      const sub = prod == null ? null : prod + (pc ? pc.print + pc.setup : 0);
      const rows = [
        ['Gift sets', prod != null ? money(prod) : 'On request', prod != null ? `${num(n)} × ${money(unit)}, ${HK.vatLabel()}` : '', prod != null ? '' : 'is-pending', prod != null && C.demoPrices ? pa : ''],
        ...(!printable.length ? [] : !ps.length ? [['Printing cost', 'No printing', '', 'is-muted']]
          : pc ? [['Printing cost', money(pc.print), '', '', pp, pc.lines.map((l) => [`${esc(l.a.label)}: ${esc(spec(l.a).join(', '))}`, money(l.rate * n)])]]
          : [['Printing cost', 'On request', '', 'is-pending']]),
        ...(pc && pc.setup ? [['Setup', money(pc.setup), `One-time. ${esc(PR.setupText(PP, ps.map((a) => ({ ...a, label: a.full }))))}`, '', pp]] : []),
        ['Packaging', 'Included', esc(s.packaging.included), 'is-muted', pa],
        ...(help ? [['Design help', 'On request', '', 'is-pending']] : []),
      ];
      return { n, unit, prod, ps, pc, sub, rows, open: rows.filter((r) => r[3] === 'is-pending' && r[0] !== 'Gift sets') };
    }
    const problems = (ev) => (ev.out || ev.over || cfg.qty < s.moq.branded || s.components.some((c) => ev.comp[c.id] && !ev.comp[c.id].set.done));
    function update() {
      const ev = G.evaluate(plain()); const e = estimate(); const n = cfg.qty;
      picFill(setColour() || null); 
      const colOut = follows.length && !setColour() ? null : follows.length && colourLeft(setColour()) <= 0 ? setColour() : null;
      const isOut = ev.out && !colOut; const orQ = ev.perm.quote ? 'request a quote' : 'contact us'; const low = n < s.moq.branded;
      const quoteOnly = !colOut && (!ev.perm.cart || ev.quoteReasons.length > 0); 
      $('[data-pdp-price]').innerHTML = base == null
        ? priceBlock({ request: true, cond: ev.perm.quote ? 'Price and availability are confirmed in a quotation.' : 'Contact us for the price and availability.' })
        : priceBlock({ amount: base, unit: `per ${one}`, cond: printable.length ? 'Printing priced separately.' : '', protoAttr: C.demoPrices ? pa : '' }); 
      const stockEl = $('[data-pdp-stock]');
      if (stockEl) { stockEl.className = `hk-stock hk-stock--${isOut ? 'out' : 'in'}`; stockEl.textContent = isOut ? 'Out of stock' : 'In stock'; stockEl.setAttribute('data-demo', ''); }
      if (qtyIn.value !== String(n)) qtyIn.value = n; $('[data-qty="-1"]').disabled = n <= 1;
      $('[data-gs-qsum]').innerHTML = e.unit == null ? '' : `<strong>${money(e.unit)}</strong> per ${one} <small>${HK.vatLabel()}</small>`;
      $('[data-gs-avail]').textContent = !isOut && G.seesQty() ? `${num(ev.maxSets)} ${ev.maxSets === 1 ? one : many} available · ` : '';
      const qm = $('[data-buy-qty-msg]');
      const qp = isOut ? [`This ${one} is out of stock. ${ev.perm.quote ? 'Request a quote' : 'Contact us'} and we confirm when it is available.`]
        : colOut ? [`${G.colourLabel(colOut)} is out of stock. Choose another set colour.`]
        : ev.over ? [G.seesQty() ? `Only ${sets(ev.maxSets)} available. Reduce the quantity, or ${orQ} and we confirm a date.` : `There is not enough stock for this quantity. Reduce it, or ${orQ} and we confirm a date.`, G.seesQty() ? ev.maxSets : null]
        : low ? [`The minimum order is ${sets(s.moq.branded)}. You have ${sets(n)}.`, s.moq.branded] : null;
      qm.hidden = !qp; qm.className = 'hk-opt-group__note hk-opt-group__note--error';
      qm.innerHTML = qp ? `${icon('error')}<span>${esc(qp[0])}${qp[1] ? ` <button type="button" class="hk-link hk-link--btn" data-qty-set="${qp[1]}">Make it ${num(qp[1])}</button>` : ''}</span>` : '';
      $('[data-gs-incl]').innerHTML = itemsHTML();
      $('[data-cl-sum="incl"]').textContent = `${plural(itemsPerSet, 'item', 'items')} per ${one}`; clStatus($('[data-cl-status="incl"]'), { text: '' });
      $('[data-cl-sum="qty"]').textContent = `${sets(n)} · ${plural(n * itemsPerSet, 'item', 'items')}`;
      clStatus($('[data-cl-status="qty"]'), qp ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { cls: 'is-selected', icon: 'check_circle', text: 'Complete', quiet: true });
      if (s.colours) {
        const v = setColour(); const nt = $('[data-gs-colnote]'); $('[data-cl-sum="colour"]').textContent = v ? G.colourLabel(v) : 'Your saved colours'; $('[data-gs-colname]').textContent = v ? G.colourLabel(v) : '';
        clStatus($('[data-cl-status="colour"]'), { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true });
        nt.hidden = !!v; nt.textContent = v ? '' : 'The colours you chose for each item are kept. Choose a set colour to change them all.';
      }
      if (tiers) {
        const nx = tiers.find((t) => t.min > n); const on = tiers.filter((t) => n >= t.min).pop();
        $('[data-vq-next]').textContent = nx ? `${num(nx.min)} ${many} or more: ${money(unitAt(nx.min))} each (${HK.vatLabel()})` : 'Our lowest price';
        $('[data-bands]').innerHTML = tiers.map((t, i) => { const sel = on === t; return `<tr${sel ? ' class="is-selected"' : ''}><td><span class="hk-tiers__qty">${num(t.min)}${i === tiers.length - 1 ? '+' : ''}<span class="sr-only"> ${many}${sel ? ', your quantity' : ''}</span></span></td><td>${money(unitAt(t.min))}</td><td>${money(unitAt(t.min) * t.min)}</td></tr>`; }).join('');
      }
      if (printable.length) { 
        $('[data-gs-prints]').innerHTML = printable.map((c) => { const mine = e.ps.filter((a) => a.comp.id === c.id);
          return `<li class="hk-prn__row hk-gs-prn"><span class="hk-prn__pic hk-gs-prn__img"><img src="${esc(c.img)}" alt="" width="80" height="80" loading="lazy"></span>
            <span class="hk-prn__text"><span class="hk-prn__name">${esc(c.name)}</span>${mine.length ? mine.map((a) => `<span class="hk-prn__spec">${esc([a.label, ...spec(a)].join(' · '))}</span><span class="hk-prn__price"${sample(PP.src)}>${esc(rateText(a))}</span>`).join('') : '<span class="hk-prn__spec">No printing</span>'}</span>
            ${mine.length ? `<button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-gs-print="${c.id}" aria-label="Edit ${esc(c.name)} printing">${icon('edit')}</button><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-gs-unprint="${c.id}" aria-label="Remove ${esc(c.name)} printing">${icon('close')}</button>` : `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-gs-prn__add" data-gs-print="${c.id}" aria-haspopup="dialog">${icon('add')}<span>Add printing<span class="sr-only"> to ${esc(c.name)}</span></span></button>`}</li>`; }).join('');
        const items = [...new Set(e.ps.map((a) => a.comp.id))].length;
        $('[data-cl-sum="print"]').textContent = items ? `${items} of ${plural(printable.length, 'item', 'items')}` : 'No printing';
        clStatus($('[data-cl-status="print"]'), items ? { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true } : { text: 'Optional' });
      }
      const ok = !low && e.sub != null; const vt = e.sub != null ? vatTotal(e.sub) : null;
      const rows = [['Quantity', sets(n)],
        [`Price per ${one}`, e.unit == null ? 'On request' : `<span class="hk-est__amt">${money(e.sub / n)}</span> ${vatTag()}`, e.ps.length && !e.pc && e.unit != null ? 'Before printing' : '', e.unit == null ? 'is-pending' : '', e.unit == null ? '' : pa], ...e.open,
        ['Estimated dispatch', quoteOnly || colOut || ev.over ? inQuote() : e.ps.length && gsProdAt(e.ps) ? longDate(gsProdAt(e.ps)) : e.ps.length ? 'Confirmed with your artwork' : longDate(addWorkingDays(today(), R.fulfilment.processingDays)), '', quoteOnly || e.ps.length || ev.over ? 'is-muted' : '', sample(R.fulfilment.src)]];
      const tot = e.sub == null ? ['On request', canQ() ? 'Price confirmed in your quotation' : 'Our team confirms the price'] : [money(vt.val), `${vt.note}, before shipping.`];
      $('[data-buy-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows(rows)}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>${e.open.length ? 'Subtotal so far' : 'Estimated total'}<small>${tot[1]}</small></dt><dd${e.sub != null ? (C.demoPrices ? pa : '') : ' class="is-request"'}>${tot[0]}</dd></div></dl>`;
      $('[data-cl-breakdown]').hidden = !ok; $('[data-cl-rows]').innerHTML = ok ? costRows(e.rows.filter((r) => r[3] !== 'is-pending')) : ''; $('[data-cl-ship]').hidden = low; paintShipOut(m, n);
      const toArt = e.ps.length > 0 && (!quoteOnly || ev.perm.quote) && !(isOut && !ev.perm.quote); const acts = [];
      const inList = edit ? (list === 'quotes' ? 'Update quote item' : 'Update cart item') : '';
      if (isOut && !ev.perm.quote) acts.push(`<a class="hk-btn hk-btn--lg" href="${esc(HK.similarHref(m.sku))}" data-buy-similar>${icon('grid_view')}<span data-label>See similar products</span></a>`);
      if (toArt) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-brand>${icon(edit ? 'edit' : 'upload')}<span data-label>${edit ? 'Edit artwork' : 'Upload logo'}</span></button>`, `<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-buy-design>${icon('draw')}<span data-label>Use our design tool</span></button>`);
      else if (list === 'quotes') acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-quote>${icon('sync')}<span data-label>${inList}</span></button>`);
      else if (!quoteOnly) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-cart>${icon(edit ? 'sync' : 'add_shopping_cart')}<span data-label>${inList || (printable.length ? 'Add to cart unprinted' : 'Add to cart')}</span></button>`);
      else if (ev.perm.quote) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-buy-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      else acts.push(contactBtn(m, acts.length ? ' hk-btn--secondary' : ''));
      const ab = $('[data-buy-actions]'); ab.innerHTML = acts.join(''); ab.style.setProperty('--acts', String(acts.length)); ab.classList.toggle('hk-est-next__ways', toArt); $('[data-cl-designby]').hidden = !toArt;
      const an = $('[data-gs-actnote]'); const askQ = !toArt && !edit && !quoteOnly && ev.canQuote;
      an.hidden = !askQ; an.innerHTML = askQ ? `<span>${icon('request_quote')}<span>Prefer a quotation? <button type="button" class="hk-link hk-link--btn" data-buy-quote><span class="hk-link__text">Request a quote</span></button></span></span>` : '';
      placeSimilar(m, isOut); 
      const help = quoteOnly && !isOut ? ev.quoteReasons.join(' ') : ''; $('[data-buy-help]').innerHTML = help ? `${icon(ev.perm.quote ? 'request_quote' : 'info')}<span>${esc(help)}</span>` : ''; $('[data-buy-help]').hidden = !help;
      save();
      return ev;
    }
    function setLine(areas, notes, help, proof) {
      const c = plain(); const e = estimate();
      areas.forEach((a) => { const [k, p] = a.id.split('__'); c.comps[k].brand = 'brand'; c.comps[k].pos[p] = { on: true, method: a.method, size: a.sizeLabel || '' }; });
      const l = G.line(c); const g = l.gs; g.ws = areas.length ? JSON.parse(JSON.stringify(brandWs() || {})) : {};
      g.items.forEach((it) => { if (!it.branded) return;
        it.areas = areas.filter((a) => a.id.split('__')[0] === it.id).map((a) => ({ ...a, id: a.id.split('__')[1], label: (AREAS.find((x) => x.id === a.id) || a).label })); it.help = !!help; it.notes = '';
        const names = it.areas.flatMap((a) => a.art.files); it.artwork = { mode: 'standard', art: [{ file: it.areas.every((a) => a.art.complete) ? names.join(', ') : '', from: 'upload' }] }; });
      if (notes) g.notes = notes;
      if (areas.length) { g.brandingPending = !e.pc; if (e.pc) { g.print = { each: e.pc.perPiece, setup: e.pc.setup, src: PP.src }; g.brandingConfirmed = e.pc.print; } }
      if (proof && areas.length) l.proof = proof;
      return l;
    }
    function put(l) {
      const c = CM.cart.load(); const lst = c[list === 'quotes' ? 'quotes' : 'lines']; const i = edit ? lst.findIndex((x) => x.id === edit.id) : -1; const id = i < 0 ? `l${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}` : edit.id;
      const main = { vatIncl: CM.vatIncl(), ...l, id }; if (i < 0) lst.push(main); else lst[i] = { ...main, ...(l.card === undefined && lst[i].card ? { card: lst[i].card } : {}) };
      if (list !== 'quotes') {
        c.lines = c.lines.filter((x) => !(x.addonOf === id && !st.adds.includes(x.sku)));
        addOnLines(ADDS, st, main.qty).forEach((x, n) => { const y = c.lines.find((z) => z.addonOf === id && z.sku === x.sku); const b = x.print ? { method: x.print, position: 'Logo' } : null; if (y) { y.qty = x.qty; y.branding = b; } else c.lines.push({ sku: x.sku, colour: x.colour, qty: x.qty, branding: b, packaging: 'standard', vatIncl: CM.vatIncl(), id: `a${Date.now().toString(36)}${n}`, addonOf: id }); });
      }
      CM.cart.save(c); CM.cart.tell(main, list === 'quotes' ? 'quotes' : 'lines', i >= 0); CM.syncBadge();
      if (!edit) { st.adds = []; st.addQty = {}; st.addPrint = {}; } update();
    }
    let made = null;
    const mainBtn = () => $('[data-buy-actions] .hk-btn');
    const gsProdAt = (ps) => { const d = HK.commerce.prodDays && HK.commerce.prodDays({ methods: ps.map((a) => a.method), proof: ((session.get(BKEY, null) || {}).proof || {}).type || 'mockup' }); return d == null ? null : addWorkingDays(today(), R.fulfilment.processingDays + d); };
    function addsThen(l, unprinted) {
      if (!ADDS.length) { put(l); return; }
      if (edit && edit.card && l.card === undefined) l.card = edit.card; 
      const e = estimate(); addOnStep({ m, st, line: l, adds: ADDS, qty: cfg.qty, units: G.RULES.unit, made: unprinted ? e.prod : e.sub, noun: 'Gift sets', inCart: !!edit, save, unprinted, open: e.open.map((r) => r[0].toLowerCase()), opener: mainBtn(), img: s.img, go: () => put(l), back: () => dlg.open(true, 'review'), stay: () => { update(); mainBtn().focus({ preventScroll: true }); } });
    }
    const dlg = brandingDialog({
      opener: mainBtn, canOpen: () => prints().length > 0 && !problems(G.evaluate(plain())),
      onClosed: (to) => { update(); if (to === 'adds') { addsThen(made); return; } const t = to === 'selection' ? qtyIn : mainBtn(); if (t) { t.focus({ preventScroll: to !== 'selection' }); if (to === 'selection') t.scrollIntoView({ block: 'center' }); } },
      getOpts: () => { const ids = prints().map((a) => a.id); return {
        stage: 'art', shape: 'box', hideModes: ['colour'], units: G.RULES.unit, storeKey: BKEY, steps: ADDS.length ? ['Artwork', 'Approval', 'Add-ons'] : ['Artwork', 'Approval'],
        m: { ...m, price: null, colours: [], method: [...new Set(AREAS.flatMap((a) => a.methods))], moq: { branded: s.moq.branded }, gallery: [{ src: s.img }], branding: { areas: AREAS.filter((a) => ids.includes(a.id)).map(({ comp, pos, ...a }) => ({ ...a, label: `${comp.name}, ${a.label.toLowerCase()}` })), artwork: { routes: ['upload', 'designer'] } } },
        variants: [{ colour: null, size: '', qty: cfg.qty }], packaging: 'standard',
        charges: (c) => { const e = estimate(c.help); const open = e.open.map((r) => r[0].toLowerCase()); const label = open.length ? 'Subtotal so far' : 'Estimated total'; const val = e.sub != null ? money(vatTotal(e.sub).val) : 'On request'; 
          return { sub: e.sub, rows: e.rows, pending: open.length > 0, totalLabel: label, totalValue: val, foot: [[label, val, 'hk-bwd__sub'], ...(open.length ? [['On request', esc(open.join(', ')), '', 'is-muted']] : [])], totalNote: e.sub != null ? `${vatTotal(e.sub).note}. Shipping is added at checkout.${open.length ? ' Our team confirms the open charges.' : ''}` : inQuote() }; },
        actions: () => { const ev = G.evaluate(plain()); const can = ev.perm.cart && !ev.quoteReasons.length && list !== 'quotes'; return [
          ...(ev.perm.quote && list !== 'lines' ? [{ id: 'quote', label: edit ? 'Update quote item' : 'Request a quote', icon: 'request_quote', variant: can ? 'secondary' : '', check: 'quote' }] : []),
          ...(can ? [{ id: 'cart', ...(ADDS.length ? { label: 'Continue to add-ons', icon: 'arrow_forward' } : { label: edit ? 'Update cart item' : 'Add to cart', icon: edit ? 'sync' : 'add_shopping_cart' }), check: 'cart' }] : [])]; },
        onAction: (id, c) => { const l = setLine(c.areasData, c.notes, c.help, c.line.proof); if (id === 'cart') { made = l; setTimeout(() => dlg.close('adds'), 0); } else { if (edit) put(l); else CM.cart.addQuote(l); CM.syncBadge(); setTimeout(() => dlg.close(), 0); } return {}; },
      }; },
    });
    const printDialog = (c) => { const areas = areasOfItem(c); const ids = areas.map((a) => a.id); const mth = [...new Set(areas.flatMap((a) => a.methods))];
      printPicker({ areas, title: `Printing: ${c.name}`, methods: mth.map((id) => ({ id, label: G.methodLabel(id), name: G.methodLabel(id) })), ws: brandWs(), had: prints().some((a) => ids.includes(a.id)), src: PP.src,
        why: () => '', priced: true, rate: (x) => PR.rate(PP, x), setup: (x) => PR.setup(PP, x), perColour: (id) => arr(PP.perColour).includes(id), perArtwork: (id) => PR.perArtwork(PP, id), colourMax,
        arts: artCount(), total: cfg.qty, colours: 0, info: (id) => (colourMax(id) ? `Max colours: ${colourMax(id)}` : ''), warn: () => [], lead: `Prices are per piece, ${HK.vatLabel()}.`,
        onSave: (next) => session.set(BKEY, next), onSaved: () => { update(); live(`Printing saved for ${c.name}.`); }, back: () => $(`[data-gs-print="${c.id}"]`) }); };
    const setQty = (n) => { const v = Math.round(Number(n)); if (!Number.isFinite(v) || v < 1) { live('Enter a whole number of 1 or more.'); qtyIn.value = cfg.qty; return; } cfg.qty = v; update(); };
    const pickColour = (b, focus) => { $$('[data-gs-colour] [role=radio]', form).forEach((o) => { const on = o === b; o.setAttribute('aria-checked', String(on)); o.tabIndex = on ? 0 : -1; }); applyColour(b.dataset.colour); if (focus) b.focus(); update(); live(`Set colour: ${G.colourLabel(b.dataset.colour)}.`); };
    const ready = () => { const ev = update(); if (!problems(ev)) return true; const t = $('[data-qty-set]') || qtyIn; t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); live($('[data-buy-qty-msg]').textContent); return false; };
    form.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-cl-toggle]'); if (tg) { clToggle(tg.closest('[data-cl-grp]')); return; }
      const q = e.target.closest('[data-qty]'); if (q) { setQty(Math.max(1, cfg.qty + Number(q.dataset.qty))); return; }
      const fix = e.target.closest('[data-qty-set]'); if (fix) { setQty(Number(fix.dataset.qtySet)); qtyIn.focus(); return; }
      const sw = e.target.closest('[data-gs-colour] [role=radio]'); if (sw) { pickColour(sw, false); return; }
      const tb = e.target.closest('[data-cl-times]'); if (tb) { HK.openDialog($('#hk-cl-tiers'), tb); return; }
      const pb = e.target.closest('[data-gs-print]'); if (pb) { printDialog(printable.find((c) => c.id === pb.dataset.gsPrint)); return; }
      const px = e.target.closest('[data-gs-unprint]'); if (px) { const w = brandWs(); Object.keys(w.areas).forEach((k) => { if (k.startsWith(`${px.dataset.gsUnprint}__`)) w.areas[k].on = false; }); session.set(BKEY, w); update(); $(`[data-gs-print="${px.dataset.gsUnprint}"]`).focus({ preventScroll: true }); return; }
      if (e.target.closest('[data-buy-brand]')) { const ev = G.evaluate(plain()); if (ev.perm.quote && cfg.qty >= s.moq.branded && ev.quoteReasons.length ? true : ready()) dlg.open(true); return; }
      if (e.target.closest('[data-buy-design]')) { if (ready()) HK.toast(`Prototype: the design tool opens here with your ${sets(cfg.qty)} and print positions. It is not connected yet, so no design was created.`); return; }
      if (e.target.closest('[data-buy-cart]')) { if (ready()) addsThen(setLine([]), true); return; }
      if (e.target.closest('[data-buy-quote]')) { if (edit) put(setLine([])); else CM.cart.addQuote(setLine([])); CM.syncBadge(); }
    });
    form.addEventListener('change', (e) => { if (e.target.matches('[data-cl-emirate]')) { st.ship = e.target.value; save(); paintShipOut(m, cfg.qty); } });
    form.addEventListener('keydown', (e) => {
      const b = e.target.closest && e.target.closest('[data-gs-colour] [role=radio]'); if (!b) return;
      const all = $$('[role=radio]', b.closest('[data-gs-colour]')); const rtl = document.dir === 'rtl'; const d = { ArrowRight: rtl ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); pickColour(all[(all.indexOf(b) + d + all.length) % all.length], true); }
    });
    qtyIn.addEventListener('change', () => setQty(qtyIn.value));
    qtyIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); setQty(qtyIn.value); } if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) e.preventDefault(); });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
    CM.protoPanel({ actions: true });
    placeInfo(m);
    dlg.resume();
  }

  function brandingDialog({ getOpts, opener, canOpen, onClosed }) {
    let dlg = document.getElementById('hk-bwd');
    if (!dlg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-bwd" id="hk-bwd" aria-labelledby="bwd-title"></dialog>'); dlg = document.getElementById('hk-bwd'); }
    let bw = null; let pushed = false; let after = null;
    const close = (then) => { after = then || null; if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', () => {
      if (bw) { bw.destroy(); bw = null; }
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
      if (location.hash === '#branding') { if (pushed) { pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
      const a = after; after = null; onClosed(a);
    });
    function open(push, startView) {
      if (!HK.BrandingWorkspace || bw) return;
      bw = HK.BrandingWorkspace.mount(dlg, { ...getOpts(), startView, onBack: () => close('selection'), onClose: () => close() });
      HK.openDialog(dlg, opener());
      if (push) { history.pushState({ hkBranding: true }, '', '#branding'); pushed = true; }
      bw.focus(); if (startView && bw.setView) bw.setView(startView);
    }
    window.addEventListener('popstate', () => {
      if (location.hash === '#branding') { if (!bw && canOpen()) open(false); } else if (dlg.open) { pushed = false; close(); }
    });
    const resume = () => { if (location.hash === '#branding') { if (canOpen()) open(false); else history.replaceState(null, '', location.pathname + location.search); } };
    return { open, close, resume, isOpen: () => !!bw };
  }
  const lowRate = (b, methods) => Object.entries(b.perPiece).filter(([k]) => methods.includes(k)).reduce((x, y) => (x && x[1] <= y[1] ? x : y), null);
  const printGroup = (b, methods, plain, priced = true) => { const low = priced ? lowRate(b, methods) : null; const from = low ? `<span${sample(b.src)}>From ${money(low[1])} per piece${b.setup[low[0]] ? ' + setup' : ''} <small class="hk-vat">${HK.vatLabel()}</small></span>` : priced == null ? 'Choose the position and method' : 'Price on request'; 
    return `<div class="hk-cl-grp__body hk-prn">
        <div class="hk-pers hk-prn__choice" role="group" aria-label="Printing">${[['none', 'do_not_disturb_on', 'No printing', plain], ['yes', 'format_paint', 'Add printing', from]].map(([k, ic, t, x]) => `<button type="button" class="hk-pers__card" data-cl-print="${k}" aria-pressed="false"${k === 'yes' ? ' aria-haspopup="dialog"' : ''}><span class="hk-pers__icon" aria-hidden="true">${icon(ic)}</span><span class="hk-pers__title">${t}</span><span class="hk-pers__text">${x}</span></button>`).join('')}</div>
        <ul class="hk-prn__list" role="list" aria-label="Your printing" data-cl-prints hidden></ul>
        <p class="hk-prn__more" data-cl-printmore hidden><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-cl-print-edit>${icon('add')}<span>Add another position</span></button></p>
      </div>`; };
  const areaPic = (a) => String(a.picSvg || HK.BrandingWorkspace.areaPic(a.pic)).replace(/(<svg[^>]*>)([\s\S]*?)<path class="hk-opt__line" d="([^"]+)"/, (all, open, mid, d) => `${open}<path class="hk-opt__body" d="${d}"/>${mid}<path class="hk-opt__line" d="${d}"`);
  const picFill = (id) => { const c = id && C.colours[id]; document.documentElement.style.setProperty('--hk-pic-fill', c && c.hex ? c.hex : 'transparent'); };
  const printRows = (areas, b, spec, price) => areas.map((a) => `<li class="hk-prn__row"><span class="hk-prn__pic" aria-hidden="true">${areaPic(a)}</span>
          <span class="hk-prn__text"><span class="hk-prn__name">${esc(a.label)}</span><span class="hk-prn__spec">${esc(spec(a))}</span>${price(a) ? `<span class="hk-prn__price"${sample(b.src)}>${esc(price(a))}</span>` : ''}</span>
          <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-cl-print-edit="${a.id}" aria-label="Edit ${esc(a.label)} printing">${icon('edit')}</button><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-btn--sm" data-cl-print-rm="${a.id}" aria-label="Remove ${esc(a.label)} printing">${icon('close')}</button></li>`).join('');
  const colourOpts = (methods, maxOf) => { const by = methods.filter(maxOf); return by.length ? [{ id: 'colours', label: 'Print colours', when: { method: by }, values: Array.from({ length: Math.max(...by.map(maxOf)) }, (_, i) => ({ id: i + 1, label: plural(i + 1, 'colour', 'colours') })), def: 1 }] : []; };
  const breakdownHTML = '<details class="hk-est__more" data-cl-breakdown hidden><summary><span class="hk-link__text hk-est__show">Show price breakdown</span><span class="hk-link__text hk-est__hide">Hide price breakdown</span>' + icon('expand_more') + '</summary><dl class="hk-cost__rows" data-cl-rows></dl></details>';
  const shipHTML = (emirate) => `<details class="hk-est__more" data-cl-ship hidden><summary><span>Calculate shipping cost</span>${icon('expand_more')}</summary><div class="hk-est__ship"><label class="hk-label" for="cl-emirate">Deliver to</label><select class="hk-select" id="cl-emirate" data-cl-emirate><option value="">Choose an emirate</option>${R.delivery.emirates.map((x) => `<option${emirate === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select><div role="status" data-cl-shipout></div><p class="hk-cost__note">You can also collect your order from our Sharjah headquarters or City Centre branch. Choose delivery or collection at checkout.</p></div></details>`;
  function paintShipOut(m, q) {
    const CM = HK.commerce || null; const emi = $('[data-cl-emirate]').value; const out = $('[data-cl-shipout]'); const k = CM ? CM.cartons(m, q) : null; const r = CM ? CM.rates() : null;
    const zone = r && emi ? (r.courier[emi] != null ? r.courier[emi] : r.courier.default) : null; const sees = !HK.pricesHidden(m); const price = sees && k && zone != null ? money(k.cartons * zone) : null;
    const html = !emi ? '' : `<dl class="hk-cost__rows">${costRows([...(k ? [['Cartons', plural(k.cartons, 'carton', 'cartons'), `About ${num(k.weight)} kg`, '', sample('proto')]] : []),
      ['Shipping cost', price ? `<span class="hk-est__amt">${price}</span> ${vatTag()}` : 'On request', price ? `HAK Plus courier to ${esc(emi)}` : 'Confirmed by our team', price ? '' : 'is-pending', price ? sample('proto') : '']])}</dl><p class="hk-cost__note">Not included in the total above.</p>`;
    if (out.dataset.html !== html) { out.innerHTML = html; out.dataset.html = html; }
  }
  const artsText = (a) => (a.arts > 1 ? `${num(a.arts)} artworks` : '');
  const sizeField = (id, k, mx, v) => `<div class="hk-field"><label class="hk-label" for="prd-${k}-${id}">${k === 'w' ? 'Width' : 'Height'} <span class="hk-text-muted">(mm)</span></label><input class="hk-input" type="number" inputmode="numeric" min="5" max="${mx}" step="1" id="prd-${k}-${id}" value="${esc(String(v))}" placeholder="${mx}" data-prd-side="${id}:${k}" aria-describedby="prd-max-${id}"></div>`;
  const maxText = (id, mx, src) => `<p class="hk-prn__spec" id="prd-max-${id}"${proto(src)}>Max <bdi>${mx[0]} × ${mx[1]} mm</bdi></p>`;
  const artsRow = (n, max, help) => `<li class="hk-prg__size"><div class="hk-prg__sizehead"><p class="hk-prn__name" id="prd-arts-l">Number of artworks</p>${help ? `<p class="hk-prn__spec" id="prd-arts-h">${esc(help)}</p>` : ''}</div><div class="hk-stepper hk-prg__arts"><button type="button" class="hk-stepper__btn" data-prd-arts="-1" aria-label="Fewer artworks"${n <= 1 ? ' disabled' : ''}>${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" type="number" inputmode="numeric" min="1" max="${max}" step="1" value="${n}" data-prd-artsin aria-labelledby="prd-arts-l"${help ? ' aria-describedby="prd-arts-h"' : ''}><button type="button" class="hk-stepper__btn" data-prd-arts="1" aria-label="More artworks"${n >= max ? ' disabled' : ''}>${icon('add', 'icon-20')}</button></div></li>`;
  const sideProblem = (x, k) => { const v = Number(x[k]); const mx = x.max[k === 'w' ? 0 : 1]; const nm = k === 'w' ? 'width' : 'height'; return !x[k] ? `${x.label}: enter the print ${nm}.` : !Number.isInteger(v) || v < 5 ? `${x.label}: the print ${nm} is at least 5 mm.` : v > mx ? `${x.label}: the print ${nm} is up to ${mx} mm.` : ''; };
  function printPicker(o) {
    const POPUP_AREAS = o.areas; const { focusId } = o; const nameOf = (id) => (o.methods.find((x) => x.id === id) || { name: id }).name;
    let dg = document.getElementById('hk-prd');
    if (!dg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-prd" id="hk-prd" aria-labelledby="prd-title"></dialog>'); dg = document.getElementById('hk-prd'); }
    const w = o.ws || {}; const { had } = o; const opener = document.activeElement;
    const dr = Object.fromEntries(POPUP_AREAS.map((a) => { const x = (w.areas || {})[a.id] || {}; return [a.id, { on: !!(x.on && a.methods.includes(x.method)), method: a.methods.includes(x.method) && !o.why(x.method) ? x.method : a.methods.find((id) => !o.why(id)) || a.methods[0], w: x.w || '', h: x.h || '', opt: Object.fromEntries(a.options.map((p) => [p.id, String((x.opt || {})[p.id] || p.def)])) }]; }));
    const PR = HK.commerce.print; const artsMax = Math.min(26, o.total || 26); let arts = Math.min(o.arts || 1, Math.max(artsMax, o.arts || 1));
    const chosen = () => POPUP_AREAS.filter((a) => dr[a.id].on).map((a) => ({ id: a.id, label: a.label, max: PR.maxOf(a), arts: ((w.areas || {})[a.id] || {}).all && arts > 1 ? 1 : arts, ...dr[a.id] }));
    const badSide = sideProblem;
    const METHODS = o.methods.filter((v) => POPUP_AREAS.some((ar) => ar.methods.includes(v.id)));
    const isOn = (ar, id) => dr[ar.id].on && dr[ar.id].method === id;
    const cell = (ar, mt) => {
      if (!ar.methods.includes(mt.id)) return `<td role="cell" class="hk-prg__cell"><span class="hk-prg__na"><span aria-hidden="true">–</span><span class="sr-only">Not available on ${esc(ar.label)}</span></span></td>`;
      const sel = isOn(ar, mt.id);
      return `<td role="cell" class="hk-prg__cell"><label class="hk-check hk-prg__pick"><input type="checkbox" data-prd-pick="${ar.id}:${mt.id}" aria-label="${esc(`${mt.label}, ${ar.label}`)}"${sel ? ' checked' : ''}${o.why(mt.id) ? ' disabled' : ''} data-hk-bound="1"></label></td>`;
    };
    const gridHTML = () => `<table class="hk-prg" role="table" aria-label="Printing methods and positions"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col" class="hk-prg__corner">Method</th>${o.priced ? '<th role="columnheader" scope="col" class="hk-prg__price">Price</th>' : ''}${POPUP_AREAS.map((ar) => `<th role="columnheader" scope="col" class="hk-prg__pos">${areaPic(ar) ? `<span class="hk-prn__pic" aria-hidden="true">${areaPic(ar)}</span>` : ''}${esc(ar.label)}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${METHODS.map((mt) => {
        const su = o.setup({ method: mt.id, opt: {} }); const per = o.perColour(mt.id); const why = o.why(mt.id);
        const r = o.rate({ method: mt.id, opt: {} }); const info = o.info(mt.id);
        return `<tr role="row"><th role="rowheader" scope="row" class="hk-prg__method"><span class="hk-prg__mname">${esc(nameOf(mt.id))}</span>${info ? `<small>${esc(info)}</small>` : ''}${why ? `<small class="is-blocked">${esc(why)}</small>` : ''}</th>${o.priced ? `<td role="cell" class="hk-prg__price"${r != null ? sample(o.src) : ''}>${r != null ? `<small>From</small> ${money(r)}${per ? ' <small>per colour</small>' : ''}${su ? `<small class="hk-prg__setup">+ ${money(su)} setup${per ? ' per colour' : ''}</small>` : ''}` : '<span class="hk-prg__ask">On request</span>'}</td>` : ''}${POPUP_AREAS.map((ar) => cell(ar, mt)).join('')}</tr>`;
      }).join('')}</tbody></table>`;
    const detailHTML = () => {
      const list = POPUP_AREAS.filter((ar) => dr[ar.id].on); if (!list.length) return '';
      const notes = o.warn([...new Set(list.map((ar) => dr[ar.id].method))]); const whole = list.find((ar) => ar.exclusive); if (whole) notes.push(`${whole.label} covers the whole product, so it is the only print position.`);
      const colours = (ar) => { const mt = dr[ar.id].method; const op = ar.options.find((p) => p.id === 'colours' && p.when.method.includes(mt)); return op ? `<div class="hk-field"><label class="hk-label" for="prd-col-${ar.id}">Colours in your design</label><select class="hk-select" id="prd-col-${ar.id}" data-prd-colours="${ar.id}">${op.values.filter((v) => v.id <= o.colourMax(mt)).map((v) => `<option value="${v.id}"${String(dr[ar.id].opt.colours) === String(v.id) ? ' selected' : ''}>${v.label}</option>`).join('')}</select></div>` : ''; };
      const artHelp = list.some((ar) => o.perArtwork(dr[ar.id].method)) ? `${[...new Set(list.map((ar) => dr[ar.id].method).filter(o.perArtwork))].map(nameOf).join(' and ')} needs one setup for each artwork.` : '';
      return `<ul class="hk-prg__sizes" role="list" aria-label="Print size of each position">${list.map((ar) => { const mx = PR.maxOf(ar); return `<li class="hk-prg__size" role="group" aria-label="${esc(ar.label)}"><div class="hk-prg__sizehead"><p class="hk-prn__name">${esc(ar.label)}</p><p class="hk-prn__spec">${esc(nameOf(dr[ar.id].method))}</p>${maxText(ar.id, mx, ar.src || o.src)}</div>${sizeField(ar.id, 'w', mx[0], dr[ar.id].w)}${sizeField(ar.id, 'h', mx[1], dr[ar.id].h)}${colours(ar)}</li>`; }).join('')}${artsRow(arts, artsMax, artHelp)}</ul>${notes.map((x) => `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>${esc(x)}</span></p>`).join('')}`;
    };
    dg.innerHTML = `<div class="hk-dialog__header"><div><h2 class="hk-dialog__title" id="prd-title" tabindex="-1">${esc(o.title || 'Printing')}</h2><p class="hk-prd__lead">Tick one method for each position you want printed, then enter the print size. ${o.lead}</p></div><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-prd-close aria-label="Close without changes">${icon('close')}</button></div>
      <div class="hk-dialog__body"><div class="hk-prg-card" style="--prg-cols:${Math.max(3, POPUP_AREAS.length)}" data-prd-grid></div><div class="hk-prg__detail" data-prd-detail></div></div>
      <div class="hk-dialog__footer hk-prd__foot"><p class="hk-prd__sum" role="status" data-prd-sum></p><button type="button" class="hk-btn hk-btn--secondary" data-prd-close>Cancel</button><button type="button" class="hk-btn" data-prd-save>${o.saveLabel || (had ? 'Update printing' : 'Add printing')}</button></div>`;
    const sumUp = (err) => {
      const c = chosen(); const el = $('[data-prd-sum]', dg); el.classList.toggle('is-error', !!err);
      const per = c.reduce((t, x) => t + (o.rate(x) || 0), 0); const su = c.reduce((t, x) => t + o.setup(x), 0); const known = c.every((x) => o.rate(x) != null);
      const open = c.some((x) => badSide(x, 'w') || badSide(x, 'h'));
      el.innerHTML = err ? esc(err) : !c.length ? 'No position chosen yet' : open && known ? 'Enter the print size to see the price' : o.hidden ? plural(c.length, 'position', 'positions') : `${plural(c.length, 'position', 'positions')} · <strong>${known ? `${money(per)} per piece${su ? ` + ${money(su)} setup` : ''}` : 'Price on request'}</strong>${known ? ` <small class="hk-vat">${HK.vatLabel()}</small>` : ''}`;
    };
    const redraw = () => { $('[data-prd-grid]', dg).innerHTML = gridHTML(); $('[data-prd-detail]', dg).innerHTML = detailHTML(); sumUp(); };
    const focusPick = (id) => { const t = $(`[data-prd-pick^="${id}:"]:checked`, dg) || $(`[data-prd-pick^="${id}:"]:not([disabled])`, dg); if (t) t.focus({ preventScroll: true }); };
    const ac = new AbortController(); const on = (t, f) => dg.addEventListener(t, f, { signal: ac.signal });
    let saved = false;
    on('click', (e) => {
      if (e.target === dg || e.target.closest('[data-prd-close]')) { dg.close(); return; }
      const pk = e.target.closest('[data-prd-pick]');
      if (pk) { const [id, mt] = pk.dataset.prdPick.split(':'); const x = dr[id]; if (x.on && x.method === mt) x.on = false; else { x.on = true; x.method = mt; const me = POPUP_AREAS.find((a) => a.id === id); POPUP_AREAS.forEach((a) => { if (a.id !== id && (me.exclusive || a.exclusive)) dr[a.id].on = false; }); } redraw(); const t = $(`[data-prd-pick="${id}:${mt}"]`, dg); if (t) t.focus({ preventScroll: true }); return; }
      const ab = e.target.closest('[data-prd-arts]'); if (ab) { setArts(arts + Number(ab.dataset.prdArts)); return; }
      if (!e.target.closest('[data-prd-save]')) return;
      const c = chosen();
      if (!c.length) { sumUp('Tick a method for at least one position, or cancel.'); const t = $('[data-prd-pick]:not([disabled])', dg); if (t) t.focus(); return; }
      for (const x of c) for (const k of ['w', 'h']) { const b = badSide(x, k); if (b) { sumUp(b); const t = $(`[data-prd-side="${x.id}:${k}"]`, dg); t.setAttribute('aria-invalid', 'true'); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); return; } }
      const next = { notes: '', help: false, ...w, active: c.some((x) => x.id === w.active) ? w.active : c[0].id, areas: { ...(w.areas || {}) } };
      POPUP_AREAS.forEach((a) => { const x = dr[a.id]; next.areas[a.id] = { ...(next.areas[a.id] || {}), ...(x.on ? { ...x, w: Number(x.w), h: Number(x.h) } : {}), on: x.on }; });
      next.pers = PR.withArts(next, arts, o.colours || 0, o.total || 0);
      o.onSave(next); saved = true; dg.close();
    });
    const setArts = (n) => { arts = Math.min(artsMax, Math.max(1, Math.round(Number(n)) || 1)); const i = $('[data-prd-artsin]', dg); i.value = arts; $('[data-prd-arts="-1"]', dg).disabled = arts <= 1; $('[data-prd-arts="1"]', dg).disabled = arts >= artsMax; sumUp(); };
    on('input', (e) => { const i = e.target.closest('[data-prd-side]'); if (!i) return; const [id, k] = i.dataset.prdSide.split(':'); dr[id][k] = i.value.trim(); const b = i.value ? badSide(chosen().find((x) => x.id === id), k) : ''; i.setAttribute('aria-invalid', String(!!b)); sumUp(b); });
    on('change', (e) => { if (e.target.matches('[data-prd-artsin]')) { setArts(e.target.value); return; } const s = e.target.closest('[data-prd-colours]'); if (s) { dr[s.dataset.prdColours].opt.colours = s.value; sumUp(); } });
    on('close', () => {
      ac.abort(); if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
      if (saved && o.onSaved()) return; 
      const t = opener && opener !== document.body && opener.isConnected && opener.getClientRects().length ? opener : o.back(); if (t) t.focus({ preventScroll: true });
    });
    redraw(); HK.openDialog(dg, opener); $('#prd-title', dg).focus({ preventScroll: true });
    if (focusId) focusPick(focusId);
  }
  const clGroup = (id, title, body, open) => `<div class="hk-cfg-opt hk-cl-grp${open ? ' is-open' : ''}" data-cl-grp="${id}" id="cl-${id}">
      <h3 class="hk-cfg-opt__heading"><button type="button" class="hk-cfg-opt__trigger" id="cl-${id}-btn" aria-expanded="${open}" aria-controls="cl-${id}-panel" data-cl-toggle="${id}">
        <span class="hk-cfg-opt__text"><span class="hk-cfg-opt__label">${esc(title)}</span><span class="hk-cfg-opt__value" data-cl-sum="${id}"></span></span>
        <span class="hk-cfg-opt__status" data-cl-status="${id}"></span>${icon('expand_more', 'hk-cfg-opt__chev')}
      </button></h3>
      <div class="hk-cfg-opt__panel hk-cl-grp__panel" id="cl-${id}-panel" role="region" aria-labelledby="cl-${id}-btn"${open ? '' : ' hidden'}>${body}</div>
    </div>`;
  const clToggle = (row, open) => {
    const btn = row.querySelector('[data-cl-toggle]'); const panel = row.querySelector('.hk-cl-grp__panel');
    const on = open != null ? open : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(on)); panel.hidden = !on; row.classList.toggle('is-open', on);
  };
  const clStatus = (el, s) => { if (!el) return; el.className = `hk-cfg-opt__status${s.cls ? ` ${s.cls}` : ''}`; el.innerHTML = s.icon ? `${icon(s.icon)}<span${s.quiet ? ' class="sr-only"' : ''}>${esc(s.text)}</span>` : esc(s.text || ''); };
  const chipHTML = (name, type, v, checked, extra = '') => `<label class="hk-opt" data-cl-chip="${name}:${esc(String(v.id))}"><input type="${type}" name="${name}" value="${esc(String(v.id))}"${checked ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span>${extra}<span class="hk-opt__label">${esc(v.label)}${v.hint ? ` <span class="hk-opt__hint">· ${esc(v.hint)}</span>` : ''}</span></label>`;

  function renderCraftB(m) {
    const CM = HK.commerce || null;
    const allow = CM ? CM.permissions(m) : { cart: true, quote: true };
    const hid = HK.pricesHidden(m); 
    const inQuote = () => (allow.quote ? 'Confirmed in your quotation' : 'Confirmed by our team'); 
    const Q = CM && m.quantity && Array.isArray(m.quantity.tiers) ? { ...m.quantity, tiers: m.quantity.tiers.map((t) => ({ ...t, unit: CM.net(t.unit) })) } : m.quantity;
    const printIncl = !!(Q.includes && Q.includes.printing); 
    const O = Object.fromEntries(m.options.map((o) => [o.id, o]));
    const AREA = O.position;
    const vl = (oid, vid) => ((O[oid].values.find((x) => String(x.id) === String(vid)) || {}).label || vid);
    const methodName = (id) => (D.methods[id] || { label: vl('method', id) }).label;
    const KEY = `hk-cfg-${m.sku}`; const BKEY = `hk-brand-${m.sku}`;
    const GARMENT = ['style', 'fabric', 'weight'].filter((id) => O[id]);
    const SIZE_ORDER = O.sizes.values.map((v) => v.id);
    const st = { opt: {}, colours: [], sizes: [], q: {}, extras: [], adds: [], addQty: {}, addPrint: {}, print: '', ship: null };
    GARMENT.forEach((id) => { st.opt[id] = O[id].def || ''; });
    try {
      const sv = session.get(KEY, null);
      if (sv && sv.opt) {
        const v3 = sv.v === 3;
        GARMENT.forEach((id) => { if (O[id].values.some((v) => v.id === sv.opt[id])) st.opt[id] = sv.opt[id]; });
        const okC = (c) => O.colour.values.some((v) => v.id === c); const okZ = (z) => SIZE_ORDER.includes(z);
        st.colours = arr(v3 ? sv.colours : sv.opt.colour).filter(okC);
        st.sizes = arr(v3 ? sv.sizes : sv.opt.sizes).filter(okZ);
        st.extras = arr(v3 ? sv.extras : sv.opt.extras).filter((x) => O.extras && O.extras.values.some((v) => v.id === x));
        Object.entries((v3 ? sv.q : sv.splitQty) || {}).forEach(([k, n]) => {
          const key = k.includes('|') ? k : st.colours.length === 1 ? `${st.colours[0]}|${k}` : '';
          const [c, z] = key.split('|');
          if (key && okC(c) && okZ(z) && Number(n) > 0) st.q[key] = Math.round(Number(n));
        });
        if (['none', 'yes'].includes(sv.print)) st.print = sv.print;
        st.adds = arr(sv.adds); st.addQty = { ...(sv.addQty || {}) }; st.addPrint = { ...(sv.addPrint || {}) };
        if (sv.ship) st.ship = typeof sv.ship === 'string' ? { method: sv.ship, emirate: sv.emirate || '' } : sv.ship;
      }
    } catch (e) {  }
    const usedSizes = () => SIZE_ORDER.filter((z) => st.colours.some((c) => st.q[`${c}|${z}`] > 0));
    const chosenC = new Set(st.colours.length ? st.colours : [(O.colour.values.find((v) => v.id === 'black') || O.colour.values[0]).id]); const lastC = {};
    const syncColours = () => { const all = O.colour.values.map((v) => v.id).filter((c) => chosenC.has(c)); const withQ = all.filter((c) => colourTotal(c) > 0); st.colours = withQ.length ? withQ : all; };
    const save = () => session.set(KEY, { v: 3, opt: st.opt, colours: st.colours, sizes: usedSizes(), q: st.q, extras: st.extras, adds: st.adds, addQty: st.addQty, addPrint: st.addPrint, print: st.print, ship: st.ship });
    const sortSizes = (list) => list.slice().sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));

    const PR = CM.print;
    const brandWs = () => session.get(BKEY, null);
    const colourMax = (id) => { const n = (AREA.maxColours || {})[id]; return n > 1 ? n : 0; };
    const areaOpts = (v) => colourOpts(arr(v.methods), colourMax);
    const POPUP_AREAS = AREA.values.map((v) => ({ id: v.id, label: v.label, pic: `tee-${v.id}`, methods: arr(v.methods), max: v.max, sizes: [], src: v.src || AREA.src, options: areaOpts(v) }));
    const storedAreas = () => {
      const w = brandWs(); if (!w || !w.areas) return [];
      return POPUP_AREAS.filter((a) => w.areas[a.id] && w.areas[a.id].on && w.areas[a.id].method && a.methods.includes(w.areas[a.id].method)).map((a) => {
        const s = w.areas[a.id]; const mx = PR.maxOf(a); const x = { ...s, w: s.w || mx[0], h: s.h || mx[1] }; 
        const opt = a.options.filter((o) => o.when.method.includes(x.method)).map((o) => (o.values.find((w2) => String(w2.id) === String((x.opt || {})[o.id])) || {}).label).filter(Boolean);
        return { id: a.id, label: a.label, method: x.method, methodLabel: methodName(x.method), w: x.w, h: x.h, sizeLabel: PR.size(x), arts: x.all ? 1 : PR.arts(w, st.colours.length, total()), options: opt, opt: Object.fromEntries(a.options.map((o) => [o.id, (x.opt || {})[o.id]])), mode: x.mode || 'same' };
      });
    };
    const brandAreas = () => (st.print === 'yes' ? storedAreas() : []);
    const LINE = `cfg-${m.sku}`;
    const ADDS = (HK.addOnsFor ? HK.addOnsFor(m.sku) : []);
    st.adds = st.adds.filter((s) => ADDS.some((a) => a.sku === s));
    if (CM && CM.cart.find(LINE)) st.adds = CM.cart.load().lines.filter((l) => l.addonOf === LINE && ADDS.some((a) => a.sku === l.sku)).map((l) => l.sku); 
    if (CM && CM.cart.find(LINE)) { 
      const c = CM.cart.load().lines; const main = Number((c.find((l) => l.id === LINE) || {}).qty) || 0;
      c.filter((l) => l.addonOf === LINE && st.adds.includes(l.sku)).forEach((l) => { if (Number(l.qty) === HK.addOnQty(l.sku, main)) delete st.addQty[l.sku]; else st.addQty[l.sku] = Number(l.qty); });
    }
    const addMethod = (a) => (a.methods.includes(st.addPrint[a.sku]) ? st.addPrint[a.sku] : '');
    const mLabel = (id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label;
    const addLines = (q) => ADDS.filter((a) => st.adds.includes(a.sku)).map((a) => { const n = q ? HK.addOnQty(a.sku, st.addQty[a.sku] || q) : 0; const x = addMethod(a); return { ...a, qty: n, sum: n * a.price, print: x ? mLabel(x) : '' }; });
    const addHave = (a) => { const s = CM ? CM.stock(CM.record(a.sku), a.colour) : {}; const p = (C.products || []).find((x) => x.sku === a.sku) || {}; return s.status === 'out' ? 0 : s.available != null ? s.available : p.qty != null ? p.qty : null; };
    const addShort = (a) => { const h = addHave(a); if (h == null || a.qty <= h) return ''; return h > 0 && CM && CM.seesQty() ? `Only ${num(h)} in stock.` : h > 0 ? 'Not enough stock for this quantity. Lower the quantity.' : 'Out of stock.'; };
    const methodsOn = () => [...new Set(brandAreas().map((a) => a.method))];

    const has = (oid, vid) => (oid === 'method' ? methodsOn().includes(vid) : oid === 'colour' ? st.colours.includes(vid) : oid === 'sizes' ? usedSizes().includes(vid) : st.opt[oid] === vid);
    const blockedBy = (oid, vid) => m.constraints.filter((c) => c.block[oid] && c.block[oid].includes(vid) && Object.entries(c.when).every(([k, v]) => k !== oid && has(k, v))).map((c) => c.why);
    const methodWhy = (mth) => { const c = m.constraints.find((r) => r.when.method === mth && Object.entries(r.block).some(([k, ids]) => ids.some((id) => has(k, id)))); return c ? `${c.why} Change it on the product page.` : ''; };
    function conflicts() {
      const out = [];
      GARMENT.forEach((id) => { const w = blockedBy(id, st.opt[id]); if (w.length) out.push({ group: 'garment', msg: `${O[id].label}: ${vl(id, st.opt[id])} is not available. ${w[0]}` }); });
      st.colours.forEach((c) => { const w = blockedBy('colour', c); if (w.length) out.push({ group: 'qty', msg: `${vl('colour', c)} is not available. ${w[0]}` }); });
      usedSizes().forEach((z) => { const w = blockedBy('sizes', z); if (w.length) out.push({ group: 'qty', msg: `${z.startsWith('W-') ? vl('sizes', z) : `Size ${z}`} is not available. ${w[0]} Move its pieces to another size.` }); });
      return out;
    }
    const minOf = (x) => (Q.methodMin && Q.methodMin[x]) || 0;
    const minQty = () => Math.max(Q.moq, ...methodsOn().map(minOf));
    const minMethod = () => methodsOn().reduce((b, x) => (minOf(x) > minOf(b) ? x : b), '');
    const printMinText = () => Object.entries(Q.methodMin || {}).filter(([, v]) => v > Q.moq).map(([x, v]) => `${methodName(x).toLowerCase()} from ${num(v)}`).join(', ');
    const cellKeys = () => st.colours.flatMap((c) => SIZE_ORDER.map((z) => `${c}|${z}`));
    const total = () => cellKeys().reduce((s, k) => s + (st.q[k] || 0), 0);
    const colourTotal = (c) => SIZE_ORDER.reduce((s, z) => s + (st.q[`${c}|${z}`] || 0), 0);
    if (!st.print || st.print === 'yes') st.print = storedAreas().length ? 'yes' : 'none';
    const kept = () => Object.keys(st.q).filter((k) => st.q[k] > 0 && !cellKeys().includes(k)); 
    const tierFor = (q) => Q.tiers.filter((t) => q >= t.min).pop() || null;
    const priceOnRequest = () => hid || !!Q.priceOnRequest || demo === 'price-request';
    const listed = (q) => Q.tiers.some((t) => t.min === q);
    const unitFor = (q) => { if (priceOnRequest() || !q || q < minQty()) return null; if (Q.customPricing !== 'tier' && !listed(q)) return null; const t = tierFor(q); return t ? t.unit : null; };
    const PP = PR.book(m); 
    const oneCol = (a) => (PP && !priceOnRequest() && !a.options.length && arr(PP.perColour).includes(a.method) ? 'priced for 1 colour' : '');
    const areaRate = (a) => (a.method ? PR.rate(PP, a) : null);
    const areaSetup = (a) => (a.method ? PR.setup(PP, a) : 0);
    const printCalc = (areas, q) => {
      const paid = printIncl ? areas.slice(1) : areas;
      return paid.length ? PR.calc(PP, paid, q) : { lines: [], perPiece: 0, print: 0, setup: 0 };
    };
    const quoteReason = () => {
      const q = total();
      if (priceOnRequest()) return allow.quote ? 'Prices for this product are confirmed in a quotation.' : 'Contact us for the price of this product.';
      if (q >= minQty() && unitFor(q) == null && !allow.quote) { const near = [tierFor(q), Q.tiers.find((r) => r.min > q)].filter(Boolean).map((r) => num(r.min)).join(' or '); return `${num(q)} pieces is between the listed quantities. Choose ${near} pieces to see the price, or contact us for this quantity.`; }
      if (q >= minQty() && unitFor(q) == null) return `${num(q)} pieces is between the listed quantities, so the price is confirmed in your quotation.`;
      const open = [...new Set(brandAreas().filter((a) => areaRate(a) == null).map((a) => a.methodLabel))];
      if (open.length) return allow.quote ? `The price for ${open.join(' and ').toLowerCase()} is confirmed in a quotation.` : `Contact us for the price of ${open.join(' and ').toLowerCase()}.`;
      return null;
    };
    function problems() {
      const out = conflicts();
      if (!st.colours.length) out.push({ group: 'qty', msg: 'Choose at least one T-shirt colour.' });
      const q = total();
      if (st.colours.length && !q) out.push({ group: 'qty', msg: 'Enter a quantity for at least one colour and size.' });
      else if (q && q < minQty()) out.push({ group: 'qty', key: 'moq', msg: minQty() > Q.moq && q >= Q.moq ? `${methodName(minMethod())} starts at ${num(minQty())} pieces. You have ${plural(q, 'piece', 'pieces')}.` : `The minimum order is ${plural(minQty(), 'piece', 'pieces')}. You have ${plural(q, 'piece', 'pieces')}.` });
      return out;
    }

    const radioGroup = (id) => `<fieldset class="hk-opt-group" id="cl-opt-${id}"><legend class="hk-opt-group__label">${esc(O[id].label)}</legend>
        <div class="hk-opts">${O[id].values.map((v) => chipHTML(`cl-${id}`, 'radio', v, st.opt[id] === v.id)).join('')}</div><p class="hk-opt-group__help" data-cl-rule="${id}" hidden></p></fieldset>`;
    const garmentBody = `<div class="hk-cl-grp__body">${GARMENT.map(radioGroup).join('')}</div>`;
    const pickList = O.colour.values.map((v) => ({ value: v.id, label: v.label, hex: (HK.colourOf(v.id) || v).hex }));
    const clCell = (c, z) => { const k = `${c}|${z}`; const id = `clq-${c}-${z}`; return `<div class="hk-vq__cell" data-cl-cell="${k}"><label class="hk-vq__size" for="${id}">${esc((O.sizes.values.find((x) => x.id === z) || {}).short || vl('sizes', z))}</label><input class="hk-input hk-vq__input" id="${id}" type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="${st.q[k] || ''}" data-cl-q="${k}" aria-label="Quantity, ${esc(vl('colour', c))}, size ${esc(vl('sizes', z))}" aria-describedby="cl-price"></div>`; };
    const FITS = arr(O.sizes.fits).map(([f, t]) => [t, O.sizes.values.filter((v) => (v.fit || '') === f).map((v) => v.id)]).filter(([, zs]) => zs.length);
    const clCells = (c) => (FITS.length > 1 ? FITS.map(([t, zs]) => `<p class="hk-vq__fit">${esc(t)}</p>${zs.map((z) => clCell(c, z)).join('')}`).join('') : SIZE_ORDER.map((z) => clCell(c, z)).join(''));
    const qtyBody = `<div class="hk-cl-grp__body">
        <div class="hk-cl-sec hk-cl-qty" id="cl-qty" tabindex="-1">
          ${cpickHTML(pickList, pickList.map((v) => sizesRowHTML(v.value, v.label, HK.swatchDot(v), clCells(v.value), `<span class="hk-vq__price" data-cl-each${proto(Q.src || 'proto')}></span>`)).join(''), esc(O.colour.label))}
          <p class="hk-opt-group__help" data-cl-rule="colour" hidden></p>
          <p class="hk-opt-group__help" data-cl-rule="sizes" hidden></p>
          <p class="hk-opt-group__note" role="status" data-cl-qmsg hidden></p>
        </div>
        <div class="hk-cl-price"><p class="hk-cl-price__now" id="cl-price" data-cl-priceline${proto(Q.src || 'proto')}></p>${hid ? '' : '<button type="button" class="hk-est__link" data-cl-times aria-haspopup="dialog"><span>View price by quantity</span></button>'}</div>
      </div>`;
    const printBody = printGroup(PP, O.method.values.map((v) => v.id), 'Plain T-shirts', hid ? null : !priceOnRequest());
    const addMore = (x) => { const r = CM ? CM.record(x.sku) : {}; const pk = CM && CM.pack(r); return `<div class="hk-addon__opts" data-cl-addopts="${x.sku}"${st.adds.includes(x.sku) ? '' : ' hidden'}>
        <div class="hk-addon__opt"><label class="hk-label" for="cl-aq-${x.sku}">Quantity</label><div class="hk-stepper" data-hk-stepper data-hk-stepper-msg="cl-aq-${x.sku}-msg"><button type="button" class="hk-stepper__btn" data-hk-step="down" data-cl-addstep="${x.sku}" aria-label="Decrease quantity of ${esc(x.name)}">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="cl-aq-${x.sku}" type="number" inputmode="numeric" min="${CM ? CM.minQty(r) : 1}" max="100000" step="${pk ? pk.size : 1}" value="${st.addQty[x.sku] || ''}" data-cl-addq="${x.sku}"><button type="button" class="hk-stepper__btn" data-hk-step="up" data-cl-addstep="${x.sku}" aria-label="Increase quantity of ${esc(x.name)}">${icon('add', 'icon-20')}</button></div></div>
        ${x.methods.length ? `<div class="hk-addon__opt"><label class="hk-label" for="cl-ap-${x.sku}">Printing</label><select class="hk-select" id="cl-ap-${x.sku}" data-cl-addp="${x.sku}"><option value="">No printing</option>${x.methods.map((id) => `<option value="${id}"${st.addPrint[x.sku] === id ? ' selected' : ''}>${esc(mLabel(id))} (price on request)</option>`).join('')}</select></div>` : ''}
        <p class="hk-field-msg hk-addon__msg" id="cl-aq-${x.sku}-msg" role="status"></p></div>`; };
    const XICON = { polybag: 'shopping_bag', label: 'sell' };
    const addCard = (kind, id, on, pic, title, price, attrs = '', more = '') => `<li class="hk-adc${on ? ' is-on' : ''}"${attrs} data-adc="${kind}:${esc(id)}"><span class="hk-adc__pic" aria-hidden="true">${pic}</span><div class="hk-adc__text"><h4 class="hk-adc__name">${esc(title)}</h4><p class="hk-adc__price">${price}</p></div><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-adc__btn" data-adc-toggle></button>${more}</li>`;
    const best = Q.tiers.reduce((x, t) => (t.unit < x.unit ? t : x), Q.tiers[0]);
    const priceHTML = priceOnRequest()
      ? priceBlock({ request: true, cond: `Quantities and lead times are shown as a guide. Minimum order ${plural(Q.moq, 'piece', 'pieces')}${printMinText() ? `; ${printMinText()}` : ''}.` })
      : priceBlock({ from: true, amount: best.unit, unit: 'per piece', protoAttr: proto('proto'), cond: `For ${num(best.min)} pieces${printIncl ? ' · one print area included' : ''}. Minimum order ${plural(Q.moq, 'piece', 'pieces')}${printMinText() ? `; ${printMinText()}` : ''}.` });

    if (!$('#hk-cl-tiers')) {
      const holder = document.createElement('div');
      holder.innerHTML = `<dialog class="hk-dialog hk-cl-tiersdlg" id="hk-cl-tiers" aria-labelledby="cl-tiers-title"><div class="hk-dialog__header"><h2 class="hk-dialog__title" id="cl-tiers-title">Price and production time by quantity</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
        <div class="hk-dialog__body"><div class="hk-tiers-wrap"><table class="hk-tiers hk-cl-tiers__table" aria-describedby="cl-tier-note"${proto('proto')}><thead><tr><th scope="col">Quantity</th><th scope="col">Unit price<small class="hk-vat">${HK.vatLabel()}</small></th><th scope="col">Product subtotal</th><th scope="col">Production</th><th scope="col">Delivery</th></tr></thead><tbody data-cl-tiers></tbody></table></div>
          <p class="hk-opt-group__note" id="cl-tier-note" data-cl-tier-note></p></div></dialog>`;
      document.body.append(holder); HK.init(holder);
    }
    const slot = $('[data-pdp-slot]');
    slot.innerHTML = shellHTML(m, m.stock || 'mto', priceHTML, `
            <form class="hk-buy hk-buy--unified hk-buy--craft" data-cl novalidate aria-labelledby="cl-title">
              <section class="hk-buy-sel" aria-labelledby="cl-title">
                <div class="hk-buy-sel__head"><h2 class="hk-buy-sel__title" id="cl-title">Configure your T-shirts</h2></div>
                <div class="hk-cl-groups">
                  ${clGroup('garment', 'Garment', garmentBody, true)}
                  ${clGroup('qty', 'Colours, sizes and quantities', qtyBody, true)}
                  ${clGroup('print', 'Printing', printBody, true)}
                </div>
              </section>
              <section class="hk-order-sum hk-order-sum--estimate hk-est" id="buy-summary" aria-labelledby="cl-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="cl-sum-title">Your estimate</h3>
                <p class="hk-est__empty" data-cl-empty role="status"></p>
                <div class="hk-cost hk-cost--flat" data-cl-cost hidden></div>
                <div class="hk-est__links">
                  ${breakdownHTML}
                  ${shipHTML('')}
                  <button type="button" class="hk-est__link" data-cl-times aria-haspopup="dialog"><span>View production times</span>${icon('chevron_right', 'icon-dir')}</button>
                </div>
              </section>
              <div class="hk-est-next" data-cl-next>
                <p class="hk-est-next__title" id="cl-design-title" data-cl-designby hidden>How do you want to design?</p>
                <div class="hk-alert hk-alert--warning" role="alert" data-cl-alert hidden tabindex="-1"></div>
                <p class="hk-order__reason" data-cl-reason hidden></p>
                <div class="hk-pdp-actions hk-pdp-actions--unified" data-cl-actions></div>
                <p class="hk-buy__note" data-cl-note></p>
                <div class="hk-alert hk-alert--success hk-buy__added" role="status" tabindex="-1" data-cl-added hidden></div>
              </div>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: 'Need help with your artwork?', cta: 'Chat with our team', message: `Hello HAK Plus, I need help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    placeInfo(m);
    const form = $('[data-cl]');
    let tried = false;

    const setCl = (o) => Object.entries(o).forEach(([k, v]) => { if (v) st.q[k] = v; else delete st.q[k]; const i = $(`[data-cl-q="${k}"]`); if (i) i.value = v || ''; });
    const pick = ColourPick($('[data-cpick]'), { tiles: true,
      list: pickList, chosen: chosenC, sizes: true, open: st.colours[0] || [...chosenC][0], total: colourTotal,
      detail: (c) => SIZE_ORDER.filter((z) => st.q[`${c}|${z}`] > 0).map((z) => `${vl('sizes', z)} ${num(st.q[`${c}|${z}`])}`).join(' · '),
      blocked: (c) => blockedBy('colour', c)[0] || '', bad: (c) => blockedBy('colour', c)[0] || '',
      onPick: (c) => { setCl(lastC[c] || {}); update(); },
      onRemove: (c) => { const ks = SIZE_ORDER.map((z) => `${c}|${z}`); lastC[c] = Object.fromEntries(ks.filter((k) => st.q[k]).map((k) => [k, st.q[k]])); setCl(Object.fromEntries(ks.map((k) => [k, 0]))); update(); },
    });
    const qtyField = () => pick.field();
    function paintRules() {
      pick.paint();
      const rule = (oid, ids, name) => {
        const why = new Set();
        ids.forEach((vid) => {
          const w = blockedBy(oid, vid); const inp = form.querySelector(`input[name="${name}"][value="${vid}"]`); if (!inp) return;
          const chosen = has(oid, vid);
          inp.disabled = !!w.length && !chosen; inp.closest('label').classList.toggle('is-error', !!w.length && chosen);
          w.forEach((x) => why.add(x));
        });
        const n = $(`[data-cl-rule="${oid}"]`); if (n) { n.hidden = !why.size; n.textContent = [...why].join(' '); }
      };
      GARMENT.forEach((id) => rule(id, O[id].values.map((v) => v.id), `cl-${id}`));
      const cWhy = [...new Set(O.colour.values.flatMap((v) => blockedBy('colour', v.id)))]; const cn = $('[data-cl-rule="colour"]'); cn.hidden = !cWhy.length; cn.textContent = cWhy.join(' ');
      const zWhy = new Set();
      SIZE_ORDER.forEach((z) => { const w = blockedBy('sizes', z); w.forEach((x) => zWhy.add(x)); $$(`[data-cl-cell$="|${z}"]`, form).forEach((cell) => { const i = $('input', cell); const want = st.q[cell.dataset.clCell] || 0; const no = w.length > 0; i.disabled = no && !want; cell.classList.toggle('is-error', no && want > 0); cell.classList.toggle('is-off', no && !want); }); });
      const zn = $('[data-cl-rule="sizes"]'); zn.hidden = !zWhy.size; zn.textContent = [...zWhy].join(' ');
    }
    function paintTiers() {
      const q = total(); const unit = unitFor(q); const t = tierFor(q); const min = minQty(); const por = priceOnRequest();
      $('[data-cl-tiers]').innerHTML = Q.tiers.map((r, i) => {
        const off = r.min < min; const sel = q >= min && t && t.min === r.min;
        const last = i === Q.tiers.length - 1;
        return `<tr class="${sel ? 'is-selected' : ''}${off ? ' is-disabled' : ''}"><td><span class="hk-tiers__qty">${num(r.min)}${last ? '+' : ''}<span class="sr-only"> pieces${sel ? (unit != null ? ', your quantity' : `, the band your quantity falls in, ${allow.quote ? 'price confirmed in your quotation' : 'contact us for the price'}`) : ''}${off ? `, below the minimum of ${num(min)}` : ''}</span></span></td><td>${por ? '<span class="hk-tiers__req">On request</span>' : money(r.unit)}</td><td>${por ? '—' : money(r.unit * r.min)}</td><td>${esc(r.production)}</td><td>${esc(r.delivery)}</td></tr>`;
      }).join('');
      const nx = Q.tiers.find((r) => r.min > q && r.min >= min);
      const now = por ? null : unitFor(Math.max(q, min));
      const next = q < min ? (min > Q.moq ? `minimum ${num(min)} pieces with ${methodName(minMethod()).toLowerCase()}` : `minimum ${plural(min, 'piece', 'pieces')} in total${printMinText() ? `; ${printMinText()}` : ''}`) : now == null ? '' : nx ? `${num(nx.min)} pieces or more: ${money(nx.unit)} each (${HK.vatLabel()})` : 'our lowest price';
      const line = $('[data-cl-priceline]'); const lineHTML = esc(next.charAt(0).toUpperCase() + next.slice(1)); 
      $$('[data-cl-each]').forEach((x) => { x.hidden = now == null; x.innerHTML = now == null ? '' : `<strong>${money(now)}</strong> per piece <small>${HK.vatLabel()}</small>`; });
      line.hidden = !lineHTML; if (line.dataset.html !== lineHTML) { line.innerHTML = lineHTML; line.dataset.html = lineHTML; }
      const msgs = [];
      if (por) msgs.push(`${allow.quote ? 'Prices for this product are confirmed in a quotation.' : 'Contact us for the price of this product.'} Quantities and lead times are shown as a guide.`);
      if (min > Q.moq) msgs.push(`${methodName(minMethod())} starts at ${num(min)} pieces.`);
      if (!por && q >= min) {
        if (unit == null) { const lo = t; const hi = Q.tiers.find((r) => r.min > q); msgs.push(!allow.quote ? quoteReason() : `${num(q)} pieces is between the listed quantities, so the price is confirmed in your quotation.${lo || hi ? ` Listed prices apply at exactly ${[lo, hi].filter(Boolean).map((r) => num(r.min)).join(' or ')} pieces.` : ''}`); }
      } else if (!por && !q) msgs.push(Q.customPricing === 'tier' ? 'Your total quantity sets the price band. Printing is priced per position.' : 'Your total quantity sets the price. Listed prices apply at exactly the quantities in the table'.concat(allow.quote ? '; other quantities are priced in your quotation.' : '.'));
      const note = $('[data-cl-tier-note]');
      note.innerHTML = msgs.length ? `${icon('info')}<span>${esc(msgs.join(' '))}</span>` : ''; note.hidden = !msgs.length;
    }
    const inCart = () => !!(CM && CM.cart.find(LINE));
    const rateText = (x) => { if (hid) return ''; const r = priceOnRequest() ? null : areaRate(x); const su = r == null ? 0 : areaSetup(x); return r == null ? 'Price on request' : `${money(r)} per piece${su ? ` + ${money(su)} setup, one-time` : ''}`; };
    let printKey = null;
    function paintPrint() {
      $$('[data-cl-print]', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.clPrint === st.print)));
      const areas = brandAreas(); const key = JSON.stringify([areas, priceOnRequest()]); if (key === printKey) return; printKey = key;
      const ul = $('[data-cl-prints]'); ul.hidden = !areas.length; $('[data-cl-printmore]').hidden = !areas.length || areas.length === POPUP_AREAS.length;
      ul.innerHTML = printRows(areas.map((a) => ({ ...a, pic: `tee-${a.id}` })), PP, (a) => [a.methodLabel, a.sizeLabel, ...a.options, artsText(a), oneCol(a)].filter(Boolean).join(' · '), rateText);
    }
    const printDialog = (focusId) => {
      const per = (id) => arr(PP.setupPerColour).includes(id); const por = priceOnRequest();
      printPicker({
        areas: POPUP_AREAS, methods: O.method.values.map((v) => ({ id: v.id, label: v.label, name: methodName(v.id) })), ws: brandWs(), had: brandAreas().length > 0, focusId, src: PP.src, arts: PR.arts(brandWs(), st.colours.length, total()), total: total(), colours: st.colours.length, perArtwork: (id) => PR.perArtwork(PP, id),
        why: methodWhy, priced: !hid, hidden: hid, rate: (x) => (por ? null : areaRate(x)), setup: (x) => (por ? 0 : areaSetup(x)), perColour: per, colourMax, lead: hid ? '' : `Prices are per piece, ${HK.vatLabel()}.`,
        info: (id) => { const mc = (AREA.maxColours || {})[id]; return [mc === 'full' ? 'Full colour' : mc ? `Max colours: ${mc}` : '', minOf(id) > Q.moq ? `From ${num(minOf(id))} pieces` : ''].filter(Boolean).join(' · '); },
        warn: (ids) => { const q = total(); return q ? ids.filter((x) => minOf(x) > q).map((x) => `${methodName(x)} starts at ${num(minOf(x))} pieces. You have ${num(q)}. You can change the quantity on the page.`) : []; },
        onSave: (next) => { session.set(BKEY, next); st.print = 'yes'; },
        onSaved: () => { update(); $('[data-pdp-live]').textContent = `Printing saved: ${brandAreas().map((a) => a.label).join(', ')}.`; }, back: () => $('[data-cl-print="yes"]'),
      });
    };
    function estimate(full) {
      const q = total(); const unit = unitFor(q); const t = tierFor(Math.max(q, Q.moq)); const reason = quoteReason();
      const areas = brandAreas(); const incl = printIncl && areas.length ? areas[0] : null; const extra = printIncl ? areas.slice(1) : areas;
      const screen = areas.some((a) => a.method === 'screen'); const w = brandWs() || {};
      const adds = priceOnRequest() || !full ? [] : addLines(q); const addSum = adds.reduce((t2, x) => t2 + x.sum, 0);
      const aText = (a) => [a.methodLabel, a.sizeLabel, ...a.options, artsText(a), oneCol(a)].filter(Boolean).join(', ');
      const prod = unit != null ? unit * q : null;
      const pc = areas.length && prod != null ? printCalc(areas, q) : null;
      const made = prod != null ? prod + (pc ? pc.print + pc.setup : 0) : null; 
      const sub = made != null ? made + addSum : null;
      const pp = sample(PP && PP.src);
      const rows = [
        ['Quantity', q ? plural(q, 'piece', 'pieces') : 'Not set', esc(((l) => (l.length > 1 ? l : []))(st.colours.filter((c) => colourTotal(c))).map((c) => `${vl('colour', c)} ${num(colourTotal(c))}`).join(' · ')), q ? '' : 'is-muted'], 
        ['Product cost', prod != null ? money(prod) : q >= minQty() ? 'On request' : '—', prod != null && t ? `${num(q)} × ${money(unit)}, ${HK.vatLabel()}` : '', prod == null && q >= minQty() ? 'is-pending' : '', prod != null ? proto('proto') : ''],
        !areas.length ? ['Printing cost', 'No printing', '', 'is-muted']
          : pc ? ['Printing cost', money(pc.print), [pc.lines.length === 1 ? esc(`${pc.lines[0].a.label}: ${aText(pc.lines[0].a)}, ${money(pc.lines[0].rate)} each`) : '', m.handling ? 'Handling fee included' : ''].filter(Boolean).join('<br>'), '', pp, pc.lines.length > 1 ? pc.lines.map((l) => [`${esc(l.a.label)}: ${esc(aText(l.a))}`, money(l.rate * q)]) : []]
          : incl ? ['Printing cost', extra.length ? `1 included, ${extra.length} on request` : 'Included, 1 area', esc(areas.map((a) => `${a.label}: ${aText(a)}`).join(' · ')), extra.length ? 'is-pending' : 'is-muted']
          : ['Printing cost', prod == null ? '—' : 'On request', esc(areas.map((a) => `${a.label}: ${aText(a)}`).join(' · ')), prod == null ? 'is-muted' : 'is-pending'],
        ...(pc && pc.setup ? [['Setup', money(pc.setup), `One-time. ${esc(PR.setupText(PP, areas))}`, '', pp]] : screen && !pc ? [['Screen setup', 'On request', 'Per colour, after artwork review', 'is-pending']] : []),
        ...(m.handling && areas.length && !pc ? [['Handling fee', m.handling.amount != null ? 'Included in printing' : printIncl ? 'Included in unit price' : 'On request', '', printIncl || m.handling.amount != null ? 'is-muted' : 'is-pending']] : []),
        ...(!pc && areas.some((a) => a.mode !== 'same') ? [['Personalisation', 'On request', '', 'is-pending']] : []),
        ...(full && st.adds.length && q ? [['Add-ons', adds.length ? money(addSum) : 'On request', esc(addLines(q).map((x) => (adds.length ? `${x.name}: ${num(x.qty)} × ${money(x.price)}` : x.name)).join(' · ')), adds.length ? '' : 'is-pending', adds.length ? proto('proto') : '']] : []),
        ...(full && addLines(q).some((x) => x.print) && q ? [['Add-on printing', 'On request', esc(addLines(q).filter((x) => x.print).map((x) => `${x.name}: ${x.print}`).join(' · ')), 'is-pending']] : []),
        ...(full && st.extras.length ? [['Finishing', 'On request', esc(st.extras.map((x) => vl('extras', x)).join(', ')), 'is-pending']] : []),
        ...(w.help && areas.length ? [['Design help', 'On request', '', 'is-pending']] : []),
        ['Estimated shipping', 'At checkout', 'Calculated from your delivery address and cartons', 'is-muted'],
      ];
      const pending = rows.some((r) => r[3] === 'is-pending');
      const lead = [['Estimated dispatch', reason || !t ? inQuote() : longDate(addWorkingDays(today(), maxDays(t.production))), reason || !t ? '' : areas.length ? 'If you order and approve your artwork today' : 'If you order today', reason || !t ? 'is-muted' : '', sample('proto')]];
      return { q, unit, prod, pc, made, addSum, sub, rows, pending, lead, reason, areas, incl, extra, screen };
    }
    const paintShip = () => paintShipOut(m, total());
    function update() {
      syncColours(); paintRules(); paintTiers();
      picFill(st.colours.find((c) => colourTotal(c)) || st.colours[0] || null); 
      const q = total(); const e = estimate(); const probs = problems();
      $$('[data-vq-total]', form).forEach((el) => { const n = colourTotal(el.dataset.vqTotal); el.textContent = n ? num(n) : '—'; });
      $$('[data-vq-row]', form).forEach((el) => el.classList.toggle('is-chosen', colourTotal(el.dataset.vqRow) > 0));
      const qm = $('[data-cl-qmsg]'); const kp = kept();
      const pq = probs.find((p) => p.key === 'moq') || (tried && probs.find((p) => p.group === 'qty'));
      const msg = pq ? pq.msg : kp.length ? `${plural(kp.reduce((s, k) => s + st.q[k], 0), 'piece is', 'pieces are')} kept for a colour or size you removed. They are not counted until you choose it again.` : '';
      qm.hidden = !msg; qm.className = `hk-opt-group__note hk-opt-group__note--${pq ? (tried || pq.key === 'moq' ? 'error' : 'warning') : 'warning'}`;
      const qmHTML = msg ? `${icon(pq ? 'error' : 'info')}<span>${esc(msg)}${pq && pq.key === 'moq' ? ` <button type="button" class="hk-link hk-link--btn" data-cl-minfix>Make it ${num(minQty())} pieces</button>` : ''}</span>` : '';
      if (qm.dataset.html !== qmHTML) { qm.innerHTML = qmHTML; qm.dataset.html = qmHTML; }
      $('[data-cl-sum="garment"]').textContent = GARMENT.map((id) => vl(id, st.opt[id])).join(' · ');
      $('[data-cl-sum="qty"]').textContent = q ? `${plural(q, 'piece', 'pieces')} · ${plural(st.colours.length, 'colour', 'colours')} · ${plural(usedSizes().length, 'size', 'sizes')}` : '';
      paintPrint();
      $('[data-cl-sum="print"]').textContent = st.print === 'yes' ? e.areas.map((a) => `${a.label}: ${a.methodLabel}`).join(' · ') : 'No printing';
      clStatus($('[data-cl-status="print"]'), st.print === 'yes' ? { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true } : { text: 'Optional' });
      
      const gBad = probs.filter((p) => p.group === 'garment'); const qBad = probs.filter((p) => p.group === 'qty');
      clStatus($('[data-cl-status="garment"]'), gBad.length ? { cls: 'is-error', icon: 'error', text: 'Check' } : { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true });
      clStatus($('[data-cl-status="qty"]'), !qBad.length ? { cls: 'is-selected', icon: 'check_circle', text: 'Complete', quiet: true } : tried ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { cls: '', text: 'Required' });
      $('[data-cl-grp="garment"]').classList.toggle('is-error', !!gBad.length);
      $('[data-cl-grp="qty"]').classList.toggle('is-error', tried && !!qBad.length);
      const ready = q >= minQty();
      const tot = e.unit == null
        ? { label: 'Estimated total', val: q >= minQty() ? 'On request' : '—', note: e.reason ? '' : esc(inQuote()), muted: q < minQty() }
        : { label: e.pending ? 'Subtotal so far' : 'Estimated total', val: money(vatTotal(e.sub).val), note: `${vatTotal(e.sub).note}, before shipping.` };
      const open = e.rows.filter((r) => r[3] === 'is-pending'); const priced = ready && e.unit != null;
      const eachNote = [e.areas.length && !e.pc && !e.incl].filter(Boolean).map(() => 'Before printing').join('');
      const top = [e.rows[0], ...e.lead, ...(priced ? [['Price per piece', `<span class="hk-est__amt">${money(e.made / q)}</span> ${vatTag()}`, eachNote, '', C.demoPrices ? ' data-demo' : ''], ...open] : [])];
      const em = $('[data-cl-empty]'); const emT = ready ? '' : q ? `Add ${plural(minQty() - q, 'more piece', 'more pieces')} to see your ${priceOnRequest() ? 'estimate' : 'price'}. The minimum order is ${num(minQty())}.` : priceOnRequest() ? 'Enter your quantities to see your estimate.' : 'Enter your quantities to see your price.';
      if (em.textContent !== emT) em.textContent = emT; em.hidden = ready;
      $('[data-cl-breakdown]').hidden = !priced; $('[data-cl-ship]').hidden = !ready;
      $('[data-cl-rows]').innerHTML = priced ? costRows(e.rows.slice(1).filter((r) => r[3] !== 'is-pending' && r[0] !== 'Estimated shipping')) : '';
      paintShip();
      $('[data-cl-cost]').hidden = !ready;
      $('[data-cl-cost]').innerHTML = !ready ? '' : `<dl class="hk-cost__rows" style="margin:0">${costRows(top)}</dl><dl style="margin:0"><div class="hk-cost__total${tot.muted ? ' is-muted' : ''}"><dt>${tot.label}${tot.note ? `<small>${tot.note}</small>` : ''}</dt><dd${e.unit == null ? ' class="is-request"' : C.demoPrices ? ' data-demo' : ''}>${tot.val}</dd></div></dl>`;
      const toArt = !hid && st.print === 'yes' && (allow.quote || (allow.cart && !e.reason)); const toCart = st.print !== 'yes' && allow.cart && !e.reason;
      const acts = hid && allow.quote ? guestActs('data-cl-quote') : [];
      $('[data-cl-designby]').hidden = !toArt;
      if (toArt) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-cl-brand>${icon(inCart() ? 'edit' : 'upload')}<span data-label>${inCart() ? 'Edit artwork' : 'Upload logo'}</span></button>`, `<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-cl-design>${icon('draw')}<span data-label>Use our design tool</span></button>`);
      if (toCart) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-cl-cart>${icon(inCart() ? 'sync' : 'add_shopping_cart')}<span data-label>${inCart() ? 'Update cart item' : 'Add to cart unprinted'}</span></button>`);
      if (hid) {  } else if (allow.quote) acts.push(`<button type="button" class="hk-btn hk-btn--lg${acts.length ? ' hk-btn--secondary' : ''}" data-cl-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      else if (e.reason || !allow.cart) acts.push(contactBtn(m, '', askText()));
      const box = $('[data-cl-actions]'); const actHTML = acts.join('');
      if (box.dataset.html !== actHTML) { const f = document.activeElement && box.contains(document.activeElement); box.innerHTML = actHTML; box.dataset.html = actHTML; if (f && box.firstElementChild) box.firstElementChild.focus({ preventScroll: true }); }
      box.style.setProperty('--acts', String(acts.length)); box.hidden = !acts.length; box.classList.toggle('hk-est-next__ways', toArt);
      if (toArt) { box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', 'cl-design-title'); } else { box.removeAttribute('role'); box.removeAttribute('aria-labelledby'); }
      const noteT = hid ? '' : !allow.cart ? (allow.quote ? 'This product is ordered by quotation.' : 'This product cannot be ordered online at the moment. Contact us and we will help.') : e.reason ? e.reason + (allow.quote ? ' Request a quote and our team replies with prices and dates.' : '') : '';
      $('[data-cl-note]').hidden = !noteT; $('[data-cl-note]').innerHTML = noteT ? `<span>${icon('info')}<span>${esc(noteT)}</span></span>` : '';
      const al = $('[data-cl-alert]'); if (!al.hidden && !probs.length) al.hidden = true;
      save();
    }
    function paintAdds(q) {
      ADDS.forEach((x) => {
        const on = st.adds.includes(x.sku); const box = $(`[data-cl-addopts="${x.sku}"]`); if (!box) return; box.hidden = !on; const i = $('[data-cl-addq]', box); if (!on || i === document.activeElement) return;
        const n = st.addQty[x.sku] || q ? HK.addOnQty(x.sku, st.addQty[x.sku] || q) : ''; if (String(i.value) !== String(n)) i.value = n;
        const [dn, up] = $$('[data-hk-step]', box); dn.disabled = !n || Number(n) <= Number(i.min); up.disabled = false;
        const a = addLines(q).find((y) => y.sku === x.sku); const t = a ? addShort(a) : ''; const h = addHave(x); const ms = $('.hk-addon__msg', box);
        ms.classList.toggle('hk-field-msg--error', !!t); ms.innerHTML = t ? `${esc(t)}${h > 0 && CM.seesQty() ? ` <button type="button" class="hk-link hk-link--btn" data-cl-addfix="${x.sku}" data-have="${h}">Make it ${num(h)}</button>` : ''}` : '';
      });
    }
    const setAddQty = (sku, v) => { const n = Math.round(Number(v)); const q = total(); if (!(n > 0) || n === HK.addOnQty(sku, q)) delete st.addQty[sku]; else st.addQty[sku] = HK.addOnQty(sku, n); save(); paintAddStep(); };
    const askText = () => {
      const q = total(); const ad = addLines(q);
      return [`Hello HAK Plus, I'd like a price for ${m.name} (${m.sku}).`, `Garment: ${GARMENT.map((id) => vl(id, st.opt[id])).join(', ')}.`,
        q ? `Quantity: ${plural(q, 'piece', 'pieces')} (${st.colours.filter((c) => colourTotal(c)).map((c) => `${vl('colour', c)} ${num(colourTotal(c))}`).join(', ')}).` : '',
        brandAreas().length ? `Printing: ${brandAreas().map((a) => `${a.label}, ${a.methodLabel}`).join('; ')}.` : '',
        ad.length ? `Add-ons: ${ad.map((x) => `${x.name}, ${num(x.qty)}${x.print ? `, ${x.print}` : ''}`).join('; ')}.` : '', st.extras.length ? `Finishing: ${st.extras.map((x) => vl('extras', x)).join(', ')}.` : ''].filter(Boolean).join('\n');
    };
    let lastCell = '';
    const minFix = () => {
      const keys = cellKeys(); const k = keys.includes(lastCell) && st.q[lastCell] ? lastCell : keys.filter((x) => st.q[x]).sort((x, y) => st.q[y] - st.q[x])[0]; if (!k) return;
      const add = minQty() - total(); st.q[k] += add; const i = $(`[data-cl-q="${k}"]`); if (i) i.value = st.q[k];
      update(); const [c, z] = k.split('|'); $('[data-pdp-live]').textContent = `${plural(add, 'piece', 'pieces')} added to ${vl('colour', c)}, size ${vl('sizes', z)}. You now have ${num(total())}.`; if (i) i.focus({ preventScroll: true });
    };
    function showErrors() {
      tried = true; update();
      const probs = problems(); const al = $('[data-cl-alert]');
      if (!probs.length) { al.hidden = true; return true; }
      al.hidden = false;
      al.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Check your T-shirts</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probs.map((p) => `<li>${esc(p.msg)}</li>`).join('')}</ul></div>`;
      const g = $(`[data-cl-grp="${probs[0].group}"]`); if (g) clToggle(g, true);
      const t = probs[0].group === 'garment' ? $('[data-cl-grp="garment"] input:checked') : probs[0].cell ? (pick.field(probs[0].cell.split('|')[0]), $(`[data-cl-q="${probs[0].cell}"]`)) : !st.colours.length ? qtyField() : qtyField() || $('#cl-qty');
      if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); }
      $('[data-pdp-live]').textContent = `${plural(probs.length, 'detail needs', 'details need')} your attention.`;
      return false;
    }

    const persText = (w, areas) => {
      const p = w.pers; const t = { multiple: 'Multiple artworks', colour: 'Different artwork for each colour', piece: 'Different artwork on each piece' }[p.mode] || '';
      const sets = p.mode === 'multiple' ? arr(p.sets).map((x, i) => (x.qty > 0 ? `${String.fromCharCode(65 + i)} ${plural(x.qty, 'piece', 'pieces')}` : '')).filter(Boolean).join(', ') : '';
      const same = areas.filter((a) => w.areas && w.areas[a.id] && w.areas[a.id].all).map((a) => a.label);
      return `${t}${sets ? `: ${sets}` : ''}${same.length ? `. ${same.join(', ')}: same file on every piece` : ''}`;
    };
    function cfgLine(areas, w) {
      const q = total(); w = areas.length ? w || {} : {}; 
      const unit0 = unitFor(q); const pc = areas.length && unit0 != null ? printCalc(brandAreas(), q) : null;
      const allIn = unit0 != null ? (unit0 * q + (pc ? pc.print + pc.setup : 0)) / q : null;
      const aText = (a) => [a.methodLabel, a.sizeLabel, ...arr(a.options), artsText(brandAreas().find((x) => x.id === a.id) || a), oneCol({ ...a, options: arr(a.options) })].filter(Boolean).join(', ');
      const files = areas.flatMap((a) => (a.art ? a.art.files : []));
      const complete = areas.length && areas.every((a) => a.art && a.art.complete);
      const ex = printIncl ? areas.slice(1) : areas;
      const shipTxt = st.ship && st.ship.method ? ({ courier: `Courier${st.ship.emirate ? ` to ${st.ship.emirate}` : ''}`, collect: 'Collect from HAK Plus', own: 'Your own courier' }[st.ship.method] || '') : '';
      const rows = [
        ...GARMENT.map((id) => [O[id].label, vl(id, st.opt[id])]),
        ['Colours', st.colours.map((c) => vl('colour', c)).join(', ')], ['Sizes', usedSizes().map((z) => vl('sizes', z)).join(', ')],
        ...areas.map((a, i) => [`Print area: ${a.label}`, `${aText(a)}${printIncl ? (i === 0 ? ' (included)' : ' (quoted)') : pc ? `, ${money(pc.lines[i] ? pc.lines[i].rate : 0)} per piece` : ''}`]),
        ...(pc ? [['Price per piece', `${money(unit0)} T-shirt + ${money(pc.perPiece)} printing${pc.setup ? ` + ${money(pc.setup)} setup (one-time)` : ''}`]] : []),
        ...(st.extras.length ? [['Finishing', st.extras.map((x) => vl('extras', x)).join(', ')]] : []),
        ...(areas.length && w.pers && w.pers.mode !== 'same' ? [['Personalisation', persText(w, areas)]] : []),
        ...(areas.length ? [['Artwork', w.help ? 'Design help requested' : complete ? `${plural(files.length, 'file', 'files')}, not reviewed yet` : 'To follow']] : []),
        ...(w.notes && w.notes.trim() ? [['Special instructions', w.notes.trim()]] : []),
        ...(shipTxt ? [['Delivery preference', shipTxt]] : []),
      ];
      return {
        id: LINE, sku: m.sku, colour: st.colours[0] || null, qty: q, unit: allIn,
        branding: areas.length ? { method: [...new Set(areas.map((a) => a.methodLabel))].join(', '), position: areas.map((a) => a.label).join(', ') } : null,
        packaging: 'standard',
        config: {
          v: 2, rows, moq: minQty(), printQuoted: !pc && ex.length > 0, priceList: 'public',
          price: pc ? { product: unit0 * q, printing: pc.print, setup: pc.setup, src: PP.src } : null,
          quoted: [...(pc ? [] : ex.map((a) => `Print area: ${a.label}`)), ...(!pc && areas.some((a) => a.method === 'screen') ? ['Screen setup'] : []), ...(!pc && areas.some((a) => a.mode && a.mode !== 'same') ? ['Personalisation'] : []), ...st.extras.map((x) => vl('extras', x))],
          sizes: usedSizes().map((z) => vl('sizes', z)), colours: st.colours.slice(), split: Object.fromEntries(cellKeys().filter((k) => st.q[k] > 0).map((k) => [k, st.q[k]])),
          areas: areas.map((a) => ({ id: a.id, label: a.label, method: a.methodLabel, sizeLabel: a.sizeLabel })),
          artwork: { file: files[0] || '', help: !!w.help }, delivery: st.ship && st.ship.method ? { method: st.ship.method, emirate: st.ship.method === 'courier' ? st.ship.emirate || '' : '' } : null,
          notes: (w.notes || '').trim(),
        },
      };
    }
    const quoteAdded = () => `${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(`${m.name}, ${plural(total(), 'piece', 'pieces')}`)}. Our team replies with prices and dates. Your quote basket is separate from your cart.</p>
        <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a></p></div>`;
    const adLine = (x) => ({ sku: x.sku, colour: x.colour, qty: x.qty, branding: x.print ? { method: x.print, position: 'Logo' } : null, packaging: 'standard', vatIncl: CM.vatIncl() });
    const addQuote = (line) => {
      if (!CM) { HK.toast('Prototype: the quote basket is not available on this page.'); return false; }
      const { id, ...rest } = line; CM.cart.addQuote(rest);
      const ad = addLines(line.qty); if (ad.length) { const c = CM.cart.load(); ad.forEach((x, i) => c.quotes.push({ ...adLine(x), id: `q${Date.now()}${i}` })); CM.cart.save(c); }
      CM.syncBadge(); return true;
    };
    function toCartLine(line) {
      if (!CM) { HK.toast('Prototype: the cart is not available on this page.'); return; }
      const c = CM.cart.load(); const i = c.lines.findIndex((l) => l.id === LINE); line.vatIncl = CM.vatIncl();
      if (i < 0) c.lines.push(line); else c.lines[i] = line;
      c.lines = c.lines.filter((l) => !(l.addonOf === LINE && ADDS.some((x) => x.sku === l.sku) && !st.adds.includes(l.sku)));
      addLines(line.qty).forEach((x, n) => { const l = c.lines.find((y) => y.addonOf === LINE && y.sku === x.sku); if (l) { l.qty = x.qty; if (((l.branding || {}).method || '') !== x.print) l.branding = adLine(x).branding; } else c.lines.push({ ...adLine(x), id: `a${Date.now().toString(36)}${n}`, addonOf: LINE }); });
      CM.cart.save(c); CM.cart.tell(line, 'lines', i >= 0); CM.syncBadge();
    }

    const hasAdds = ADDS.length > 0 || !!O.extras;
    let makeLine = null;
    const finishOrder = () => { const f = makeLine; makeLine = null; if (!f) return; const line = f(); line.card = st.card && st.card.on ? { on: true, message: String(st.card.message || '').trim() } : null; toCartLine(line); update(); }; 
    const toAddOns = (f) => { makeLine = f; if (hasAdds) addsDialog(); else finishOrder(); };
    const addsOn = () => st.adds.length + st.extras.length + (st.card && st.card.on ? 1 : 0);
    const tsCard = () => (CM && CM.rates ? CM.rates().card : null); 
    function paintAddStep() {
      const dg = document.getElementById('hk-adw'); if (!dg || !dg.open) return;
      const e = estimate(true); paintAdds(e.q);
      $$('[data-adc]', dg).forEach((li) => {
        const [k, id] = li.dataset.adc.split(':'); const on = (k === 'add' ? st.adds : st.extras).includes(id); const b = $('[data-adc-toggle]', li); const n = $('.hk-adc__name', li).textContent;
        li.classList.toggle('is-on', on); if (b.dataset.on === String(on)) return;
        b.dataset.on = String(on); b.innerHTML = `${icon(on ? 'close' : 'add')}<span>${on ? 'Remove' : 'Add'}</span><span class="sr-only"> ${esc(n)}</span>`;
      });
      const open = e.rows.filter((r) => r[3] === 'is-pending').flatMap((r) => (r[0] === 'Finishing' ? st.extras.map((x) => vl('extras', x).toLowerCase()) : [r[0].toLowerCase()]));
      const card = st.card && st.card.on; const rate = tsCard(); const cardSum = card && rate != null ? Math.round(rate * e.q * 100) / 100 : 0;
      if (card && rate == null) open.push('greeting card'); const box = $('[data-adw-card-box]', dg); if (box) box.hidden = !card;
      $('[data-adw-price]', dg).innerHTML = [['T-shirts', money(e.made)], ['Add-ons', !addsOn() ? 'None' : st.adds.length || cardSum ? money(e.addSum + cardSum) : 'On request', '', st.adds.length || cardSum ? '' : 'is-muted'], [`${e.pending || open.length ? 'Subtotal so far' : 'Estimated total'}, ${HK.vatLabel()}`, money(e.sub + cardSum), 'hk-bwd__sub'], ...(open.length ? [['On request', esc(open.join(', ')), '', 'is-muted']] : [])]
        .map((f) => `<div${f[2] ? ` class="${f[2]}"` : ''}><dt>${f[0]}</dt><dd${f[3] ? ` class="${f[3]}"` : ''}>${f[1]}</dd></div>`).join('');
      const go = $('[data-adw-go]', dg); const t = addsOn() ? (inCart() ? 'Update cart item' : 'Add to cart') : 'Continue without add-ons';
      if (go.dataset.t !== t) { go.dataset.t = t; go.innerHTML = `${icon(!addsOn() ? 'arrow_forward' : inCart() ? 'sync' : 'add_shopping_cart', addsOn() ? '' : 'icon-dir')}<span>${t}</span>`; }
    }
    function addsDialog() {
      let dg = document.getElementById('hk-adw');
      if (!dg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-bwd hk-adw" id="hk-adw" aria-labelledby="adw-title"></dialog>'); dg = document.getElementById('hk-adw'); }
      const printed = st.print === 'yes'; const q = total(); const cs = st.colours.filter((c) => colourTotal(c));
      const steps = printed ? ['Artwork', 'Approval', 'Add-ons'] : [];
      if (st.card === undefined && CM && CM.cart.find(LINE)) { const l = CM.cart.load().lines.find((x) => x.id === LINE); if (l && l.card) st.card = { ...l.card }; }
      dg.innerHTML = `<header class="hk-bwd__head"><span class="hk-bwd__media"><img src="${esc(((m.gallery || []).find((g) => g.colour === cs[0]) || (m.gallery || [])[0] || {}).src || C.imagePath + m.img)}" alt="" width="56" height="56"></span>
          <div class="hk-bwd__id"><h2 class="hk-bwd__title" id="adw-title" tabindex="-1">Add-ons</h2><p class="hk-bwd__name">${esc(m.name)}</p><div class="hk-bwd__sel"><strong class="hk-bwd__qty">${plural(q, 'piece', 'pieces')}</strong>${cs.slice(0, 4).map((c) => `<span class="hk-bwd__chip">${HK.swatchDot(c)}<span>${esc(vl('colour', c))} <strong>${num(colourTotal(c))}</strong></span></span>`).join('')}${cs.length > 4 ? `<span class="hk-bwd__chip">+${cs.length - 4} more</span>` : ''}</div></div>
          <div class="hk-bwd__hacts"><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-adw-close aria-label="Close. Your choices are kept">${icon('close')}</button></div>
          ${steps.length ? `<ol class="hk-bwd__steps" aria-label="Steps">${steps.map((t, i) => `<li${i === 2 ? ' aria-current="step"' : ' class="is-done"'}><span class="hk-steps-ind__mark hk-bwd__stepn" aria-hidden="true">${i < 2 ? icon('check') : 3}</span><span>${t}${i < 2 ? '<span class="sr-only">, done</span>' : ''}</span></li>`).join('')}</ol>` : ''}</header>
        <div class="hk-bwd__body"><h3 class="hk-adw__title">Would you like to add anything? <span class="hk-text-muted">(optional)</span></h3><ul class="hk-adcs" role="list">${[
          ...ADDS.map((x) => addCard('add', x.sku, st.adds.includes(x.sku), `<img src="${x.img}" alt="" loading="lazy">`, x.name, `${money(x.price)} per piece <small class="hk-vat">${HK.vatLabel()}</small>`, ' data-demo', addMore(x))),
          ...(O.extras ? O.extras.values.map((v) => addCard('extra', v.id, st.extras.includes(v.id), XPIC[v.id] || icon(XICON[v.id] || 'add_box'), v.label, 'Price on request', XPIC[v.id] ? ' data-demo' : '')) : [])].join('')}</ul>${greetingCardHTML(st, tsCard(), 'piece')}</div>
        <footer class="hk-bwd__foot"><div class="hk-bwd__bar"><dl class="hk-bwd__price" data-adw-price></dl><div class="hk-bwd__acts">${printed ? `<button type="button" class="hk-btn hk-btn--lg hk-btn--ghost" data-adw-back>${icon('arrow_back', 'icon-dir')}<span>Back to approval</span></button>` : ''}<button type="button" class="hk-btn hk-btn--lg" data-adw-go></button></div></div></footer>
        <p class="sr-only" role="status" data-adw-live></p>`;
      const ac = new AbortController(); const on = (t, f) => dg.addEventListener(t, f, { signal: ac.signal }); let next = '';
      const leave = (n) => { next = n; dg.close(); };
      on('click', (e) => {
        if (e.target === dg || e.target.closest('[data-adw-close]')) { leave(''); return; }
        if (e.target.closest('[data-adw-back]')) { leave('back'); return; }
        const tb = e.target.closest('[data-adc-toggle]');
        if (tb) {
          const li = tb.closest('[data-adc]'); const [k, id] = li.dataset.adc.split(':'); const key = k === 'add' ? 'adds' : 'extras'; const was = st[key].includes(id);
          st[key] = (k === 'add' ? ADDS.map((x) => x.sku) : O.extras.values.map((v) => v.id)).filter((x) => (x === id ? !was : st[key].includes(x)));
          save(); paintAddStep(); $('[data-adw-live]', dg).textContent = `${$('.hk-adc__name', li).textContent} ${was ? 'removed' : 'added'}.`; return;
        }
        const af = e.target.closest('[data-cl-addfix]'); if (af) { const k = af.dataset.clAddfix; setAddQty(k, af.dataset.have); $(`[data-cl-addq="${k}"]`, dg).focus({ preventScroll: true }); return; }
        const as = e.target.closest('[data-cl-addstep]'); if (as) { setAddQty(as.dataset.clAddstep, $(`#cl-aq-${as.dataset.clAddstep}`).value); return; }
        if (e.target.closest('[data-adw-go]')) {
          if (st.card && st.card.on && !String(st.card.message || '').trim()) { const t = $('[data-adw-card-msg]', dg); t.setAttribute('aria-invalid', 'true'); $('#adw-card-err', dg).textContent = 'Enter the greeting card message, or untick the greeting card.'; t.focus(); return; }
          const bad = addLines(total()).find((a) => addShort(a));
          if (bad) { const i = $(`[data-cl-addq="${bad.sku}"]`, dg); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); $('[data-adw-live]', dg).textContent = `${bad.name}: ${addShort(bad)}`; return; }
          leave('go');
        }
      });
      on('change', (e) => {
        if (e.target.matches('[data-adw-card]')) { st.card = { on: e.target.checked, message: (st.card && st.card.message) || '' }; save(); paintAddStep(); if (e.target.checked) $('[data-adw-card-msg]', dg).focus(); return; }
        if (e.target.matches('[data-cl-addq]')) setAddQty(e.target.dataset.clAddq, e.target.value);
        else if (e.target.matches('[data-cl-addp]')) { const k = e.target.dataset.clAddp; if (e.target.value) st.addPrint[k] = e.target.value; else delete st.addPrint[k]; save(); paintAddStep(); }
      });
      on('input', (e) => { if (e.target.matches('[data-adw-card-msg]')) { st.card = { on: true, message: e.target.value }; e.target.removeAttribute('aria-invalid'); $('#adw-card-err', dg).textContent = ''; save(); } });
      on('close', () => {
        ac.abort(); dg.innerHTML = ''; if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
        if (next === 'go') { finishOrder(); return; }
        makeLine = null; if (next === 'back') { dlg.open(true, 'review'); return; }
        update(); const t = $('[data-cl-actions] .hk-btn'); if (t) t.focus({ preventScroll: true });
      });
      HK.init(dg); HK.openDialog(dg, $('[data-cl-actions] .hk-btn')); paintAddStep(); $('#adw-title', dg).focus({ preventScroll: true });
    }

    const variants = () => cellKeys().filter((k) => st.q[k] > 0).map((k) => { const [colour, size] = k.split('|'); return { colour, size, qty: st.q[k] }; });
    const dlg = brandingDialog({
      opener: () => $('[data-cl-brand]') || $('[data-cl-actions] .hk-btn'),
      canOpen: () => !hid && st.print === 'yes' && !problems().length,
      onClosed: (after) => {
        update(); if (after === 'adds') { addsDialog(); return; }
        const t = after === 'selection' ? qtyField() : $('[data-cl-brand]') || $('[data-cl-actions] .hk-btn');
        if (t) { t.focus({ preventScroll: after !== 'selection' }); if (after === 'selection') t.scrollIntoView({ block: 'center' }); }
      },
      getOpts: () => ({
        stage: 'art', steps: hasAdds ? ['Artwork', 'Approval', 'Add-ons'] : ['Artwork', 'Approval'],
        m: { ...m, price: null, colours: st.colours, method: O.method.values.map((v) => v.id), moq: { branded: Q.moq }, branding: { areas: POPUP_AREAS.filter((a) => brandAreas().some((x) => x.id === a.id)), artwork: { routes: ['upload', 'designer'] } } },
        variants: variants(), packaging: 'standard',
        charges: () => {
          const e = estimate(); const label = e.pending ? 'Subtotal so far' : 'Estimated total'; const val = e.sub != null ? money(vatTotal(e.sub).val) : 'On request'; 
          const open = e.rows.filter((r) => r[3] === 'is-pending' && r[0] !== 'Product cost').map((r) => r[0].toLowerCase());
          return {
            sub: e.sub, rows: e.rows.filter((r) => r[0] !== 'Quantity' && r[0] !== 'Estimated shipping'), pending: e.pending, totalLabel: label, totalValue: val,
            foot: [[label, val, 'hk-bwd__sub'], ...(open.length ? [['On request', esc(open.join(', ')), '', 'is-muted']] : [])],
            totalNote: e.sub != null ? `${vatTotal(e.sub).note}. Shipping is added at checkout.${e.pending ? ' Our team confirms the open charges.' : ''}` : esc(e.reason || inQuote()),
          };
        },
        actions: () => {
          const can = allow.cart && !quoteReason() && unitFor(total()) != null;
          return [
            ...(allow.quote ? [{ id: 'quote', label: 'Request a quote', icon: 'request_quote', variant: can ? 'secondary' : '', check: 'quote' }] : []),
            ...(can ? [{ id: 'cart', ...(hasAdds ? { label: 'Continue to add-ons', icon: 'arrow_forward' } : { label: inCart() ? 'Update cart item' : 'Add to cart', icon: inCart() ? 'sync' : 'add_shopping_cart' }), check: 'cart' }] : []),
          ];
        },
        onAction: (id, c) => {
          const w = brandWs() || {}; const line = () => ({ ...cfgLine(c.areasData, w), ...(w.proof ? { proof: w.proof } : {}) });
          if (id === 'quote') addQuote(line()); else if (hasAdds) makeLine = line; else toCartLine(line());
          setTimeout(() => dlg.close(id === 'cart' && hasAdds ? 'adds' : ''), 0);
          return {};
        },
      }),
    });

    form.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-cl-toggle]'); if (tg) { clToggle(tg.closest('[data-cl-grp]')); return; }
      if (e.target.closest('[data-cl-brand]')) { if (showErrors()) dlg.open(true); return; }
      if (e.target.closest('[data-cl-design]')) { if (showErrors()) HK.toast(`Prototype: the design tool opens here with your ${plural(total(), 'T-shirt', 'T-shirts')} and print positions. It is not connected yet, so no design was created.`); return; }
      if (e.target.closest('[data-cl-minfix]')) { minFix(); return; }
      const tb = e.target.closest('[data-cl-times]'); if (tb) { HK.openDialog($('#hk-cl-tiers'), tb); return; }
      if (e.target.closest('[data-cl-cart]')) { if (showErrors()) toAddOns(() => cfgLine([], {})); return; }
      const pb = e.target.closest('[data-cl-print]');
      if (pb) {
        if (pb.dataset.clPrint === 'none') { st.print = 'none'; update(); } 
        else if (st.print !== 'yes' && storedAreas().length) { st.print = 'yes'; update(); $('[data-pdp-live]').textContent = 'Your earlier printing is back.'; }
        else printDialog();
        return;
      }
      const pe = e.target.closest('[data-cl-print-edit]'); if (pe) { printDialog(pe.dataset.clPrintEdit); return; }
      const pr = e.target.closest('[data-cl-print-rm]');
      if (pr) {
        const w = brandWs(); w.areas[pr.dataset.clPrintRm].on = false; session.set(BKEY, w);
        if (!storedAreas().length) st.print = 'none';
        update(); const t = $('[data-cl-print-rm]') || $('[data-cl-print="none"]'); t.focus({ preventScroll: true }); $('[data-pdp-live]').textContent = st.print === 'none' ? 'No printing.' : 'Print position removed.';
        return;
      }
      const qb = e.target.closest('[data-cl-quote]');
      if (qb) {
        if (!showErrors()) return;
        const w = brandWs() || {};
        const areas = brandAreas().map((a) => ({ ...a, art: null }));
        if (addQuote({ ...cfgLine(areas, w), ...(areas.length && w.proof ? { proof: w.proof } : {}) })) { const b = $('[data-cl-added]'); b.hidden = false; b.innerHTML = quoteAdded(); b.focus(); }
      }
    });
    form.addEventListener('change', (e) => {
      if (e.target.matches('[data-cl-emirate]')) { st.ship = e.target.value ? { method: 'courier', emirate: e.target.value } : null; save(); paintShip(); return; } 
      const t = e.target; const n = t.name || '';
      if (n.startsWith('cl-') && GARMENT.includes(n.slice(3))) st.opt[n.slice(3)] = t.value;
      else return;
      update();
    });
    form.addEventListener('input', (e) => {
      const i = e.target.closest('[data-cl-q]'); if (!i) return; lastCell = i.dataset.clQ;
      const raw = String(i.value).trim(); const v = raw === '' ? 0 : Math.round(Number(raw));
      if (!Number.isFinite(v) || v < 0) { i.value = st.q[i.dataset.clQ] || ''; $('[data-pdp-live]').textContent = 'Enter a whole number of 0 or more.'; return; }
      if (v) st.q[i.dataset.clQ] = v; else delete st.q[i.dataset.clQ];
      update();
    });
    form.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('[data-cl-q]')) { if (['-', '+', 'e', 'E', '.', ','].includes(e.key) || e.key === 'Enter') e.preventDefault(); } });
    form.addEventListener('submit', (e) => e.preventDefault());
    if (st.ship && st.ship.emirate) $('[data-cl-emirate]').value = st.ship.emirate;
    update();
    if (CM) CM.protoPanel({ actions: true });
    dlg.resume();
  }

  const greetingCardHTML = (st, cardRate, per) => `<section class="hk-adw-card" aria-labelledby="adw-card-t"><h3 class="hk-adw__title" id="adw-card-t">Greeting card <span class="hk-text-muted">(optional)</span></h3>
      <label class="hk-check"><input type="checkbox" data-adw-card${st.card && st.card.on ? ' checked' : ''}><span>Add a greeting card <span class="hk-text-secondary">(${cardRate != null ? `${money(cardRate)} per ${per}` : 'price on request'})</span></span></label>
      <div class="hk-field hk-field--float hk-field--float-textarea" data-adw-card-box${st.card && st.card.on ? '' : ' hidden'}><textarea class="hk-textarea" id="adw-card-msg" rows="2" maxlength="300" placeholder=" " data-adw-card-msg aria-describedby="adw-card-err">${esc((st.card && st.card.message) || '')}</textarea><label class="hk-label" for="adw-card-msg">Card message<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span></label><p class="hk-field-msg hk-field-msg--error" id="adw-card-err" role="alert"></p></div></section>`;
  const XPIC = {
    polybag: '<svg class="hk-adc__art" viewBox="0 0 120 96" aria-hidden="true"><rect x="22" y="8" width="76" height="82" rx="4" class="hk-adc__bag"/><path d="M22 20h76" class="hk-adc__seal"/><path d="M36 34l10-6h28l10 6v44H36z" class="hk-adc__tee"/><path d="M52 28c2 5 14 5 16 0" class="hk-adc__line"/><path d="M36 50h48" class="hk-adc__line"/><path d="M84 14l8 8" class="hk-adc__shine"/></svg>',
    label: '<svg class="hk-adc__art" viewBox="0 0 120 96" aria-hidden="true"><path d="M10 30l28-16c6 14 38 14 44 0l28 16-10 22-14-6v44H34V46l-14 6z" class="hk-adc__tee"/><path d="M38 14c6 14 38 14 44 0" class="hk-adc__line"/><rect x="48" y="22" width="24" height="14" rx="2" class="hk-adc__label"/><path d="M53 27h14M53 31h10" class="hk-adc__labeltext"/></svg>',
  };
  const addOnLines = (adds, st, q) => adds.filter((a) => st.adds.includes(a.sku)).map((a) => { const n = q ? HK.addOnQty(a.sku, st.addQty[a.sku] || q) : 0; const x = a.methods.includes(st.addPrint[a.sku]) ? st.addPrint[a.sku] : ''; return { ...a, qty: n, sum: n * a.price, print: x ? (D.methods[x] || { label: (C.labels.method || {})[x] || x }).label : '' }; });
  function addOnStep(o) {
    const CM = HK.commerce; const { m, st, adds } = o; const q = o.qty;
    const have = (a) => { const s = CM.stock(CM.record(a.sku), a.colour); const p = (C.products || []).find((x) => x.sku === a.sku) || {}; return s.status === 'out' ? 0 : s.available != null ? s.available : p.qty != null ? p.qty : null; };
    const short = (a) => { const h = have(a); if (h == null || a.qty <= h) return ''; return h > 0 && CM.seesQty() ? `Only ${num(h)} in stock.` : h > 0 ? 'Not enough stock for this quantity. Lower the quantity.' : 'Out of stock.'; };
    const mLabel = (id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label;
    const cardRate = CM.rates ? CM.rates().card : null; const per = (o.units || ['piece'])[0];
    if (st.card === undefined && o.line && o.line.card) st.card = { ...o.line.card };
    const cardBlock = greetingCardHTML(st, cardRate, per);
    let dg = document.getElementById('hk-adw');
    if (!dg) { document.body.insertAdjacentHTML('beforeend', '<dialog class="hk-dialog hk-bwd hk-adw" id="hk-adw" aria-labelledby="adw-title"></dialog>'); dg = document.getElementById('hk-adw'); }
    const more = (x) => { const r = CM.record(x.sku); const pk = CM.pack(r); return `<div class="hk-addon__opts" data-cl-addopts="${x.sku}" hidden>
        <div class="hk-addon__opt"><label class="hk-label" for="cl-aq-${x.sku}">Quantity</label><div class="hk-stepper" data-hk-stepper data-hk-stepper-msg="cl-aq-${x.sku}-msg"><button type="button" class="hk-stepper__btn" data-hk-step="down" data-cl-addstep="${x.sku}" aria-label="Decrease quantity of ${esc(x.name)}">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="cl-aq-${x.sku}" type="number" inputmode="numeric" min="${CM.minQty(r)}" max="100000" step="${pk ? pk.size : 1}" value="" data-cl-addq="${x.sku}"><button type="button" class="hk-stepper__btn" data-hk-step="up" data-cl-addstep="${x.sku}" aria-label="Increase quantity of ${esc(x.name)}">${icon('add', 'icon-20')}</button></div></div>
        ${x.methods.length ? `<div class="hk-addon__opt"><label class="hk-label" for="cl-ap-${x.sku}">Printing</label><select class="hk-select" id="cl-ap-${x.sku}" data-cl-addp="${x.sku}"><option value="">No printing</option>${x.methods.map((id) => `<option value="${id}"${st.addPrint[x.sku] === id ? ' selected' : ''}>${esc(mLabel(id))} (price on request)</option>`).join('')}</select></div>` : ''}
        <p class="hk-field-msg hk-addon__msg" id="cl-aq-${x.sku}-msg" role="status"></p></div>`; };
    const steps = o.unprinted ? [] : ['Artwork', 'Approval', 'Add-ons'];
    dg.innerHTML = `<header class="hk-bwd__head"><span class="hk-bwd__media"><img src="${esc(o.img || m.gallery[0].src)}" alt="" width="56" height="56"></span>
        <div class="hk-bwd__id"><h2 class="hk-bwd__title" id="adw-title" tabindex="-1">Add-ons</h2><p class="hk-bwd__name">${esc(m.name)}</p><div class="hk-bwd__sel"><strong class="hk-bwd__qty">${plural(q, ...(o.units || ['piece', 'pieces']))}</strong>${o.chips || ''}</div></div>
        <div class="hk-bwd__hacts"><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-adw-close aria-label="Close. Your choices are kept">${icon('close')}</button></div>
        ${!steps.length ? '' : `<ol class="hk-bwd__steps" aria-label="Steps">${steps.map((t, i) => `<li${i === 2 ? ' aria-current="step"' : ' class="is-done"'}><span class="hk-steps-ind__mark hk-bwd__stepn" aria-hidden="true">${i < 2 ? icon('check') : 3}</span><span>${t}${i < 2 ? '<span class="sr-only">, done</span>' : ''}</span></li>`).join('')}</ol>`}</header>
      <div class="hk-bwd__body"><h3 class="hk-adw__title">Would you like to add anything? <span class="hk-text-muted">(optional)</span></h3><ul class="hk-adcs" role="list">${adds.map((x) => `<li class="hk-adc" data-demo data-adc="add:${esc(x.sku)}"><span class="hk-adc__pic" aria-hidden="true"><img src="${x.img}" alt="" loading="lazy"></span><div class="hk-adc__text"><h4 class="hk-adc__name">${esc(x.name)}</h4><p class="hk-adc__price">${money(x.price)} per piece <small class="hk-vat">${HK.vatLabel()}</small></p></div><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-adc__btn" data-adc-toggle></button>${more(x)}</li>`).join('')}</ul>${cardBlock}</div>
      <footer class="hk-bwd__foot"><div class="hk-bwd__bar"><dl class="hk-bwd__price" data-adw-price></dl><div class="hk-bwd__acts">${o.unprinted ? '' : `<button type="button" class="hk-btn hk-btn--lg hk-btn--ghost" data-adw-back>${icon('arrow_back', 'icon-dir')}<span>Back to approval</span></button>`}<button type="button" class="hk-btn hk-btn--lg" data-adw-go></button></div></div></footer>
      <p class="sr-only" role="status" data-adw-live></p>`;
    const say = (t) => { $('[data-adw-live]', dg).textContent = t; };
    const cardMsgBox = () => $('[data-adw-card-box]', dg);
    function paint() {
      const lines = addOnLines(adds, st, q); const card = st.card && st.card.on; const cardSum = card && cardRate != null ? Math.round(cardRate * q * 100) / 100 : 0;
      const sum = lines.reduce((t, x) => t + x.sum, 0) + cardSum; const open = [...arr(o.open), ...(lines.some((x) => x.print) ? ['add-on printing'] : []), ...(card && cardRate == null ? ['greeting card'] : [])];
      if (cardMsgBox()) cardMsgBox().hidden = !card;
      $$('[data-adc]', dg).forEach((li) => {
        const k = li.dataset.adc.slice(4); const x = adds.find((y) => y.sku === k); const on = st.adds.includes(k); const b = $('[data-adc-toggle]', li);
        li.classList.toggle('is-on', on);
        if (b.dataset.on !== String(on)) { b.dataset.on = String(on); b.innerHTML = `${icon(on ? 'close' : 'add')}<span>${on ? 'Remove' : 'Add'}</span><span class="sr-only"> ${esc(x.name)}</span>`; }
        const box = $('.hk-addon__opts', li); box.hidden = !on; const i = $('[data-cl-addq]', box); if (!on || i === document.activeElement) return;
        const l = lines.find((y) => y.sku === k); if (String(i.value) !== String(l.qty)) i.value = l.qty;
        const [dn, up] = $$('[data-hk-step]', box); dn.disabled = l.qty <= Number(i.min); up.disabled = false;
        const t = short(l); const h = have(x); const ms = $('.hk-addon__msg', box);
        ms.classList.toggle('hk-field-msg--error', !!t); ms.innerHTML = t ? `${esc(t)}${h > 0 && CM.seesQty() ? ` <button type="button" class="hk-link hk-link--btn" data-cl-addfix="${k}" data-have="${h}">Make it ${num(h)}</button>` : ''}` : '';
      });
      $('[data-adw-price]', dg).innerHTML = [[o.noun, money(o.made)], ['Add-ons', lines.length || cardSum ? money(sum) : 'None', '', lines.length || cardSum ? '' : 'is-muted'], [`${open.length ? 'Subtotal so far' : 'Estimated total'}, ${HK.vatLabel()}`, money(o.made + sum), 'hk-bwd__sub'], ...(open.length ? [['On request', esc(open.join(', ')), '', 'is-muted']] : [])]
        .map((f) => `<div${f[2] ? ` class="${f[2]}"` : ''}><dt>${f[0]}</dt><dd${f[3] ? ` class="${f[3]}"` : ''}>${f[1]}</dd></div>`).join('');
      const go = $('[data-adw-go]', dg); const t = lines.length || card ? (o.inCart ? 'Update cart item' : 'Add to cart') : 'Continue without add-ons';
      if (go.dataset.t !== t) { go.dataset.t = t; go.innerHTML = `${icon(!(lines.length || card) ? 'arrow_forward' : o.inCart ? 'sync' : 'add_shopping_cart', lines.length || card ? '' : 'icon-dir')}<span>${t}</span>`; }
    }
    const setQ = (sku, v) => { const n = Math.round(Number(v)); if (!(n > 0) || n === HK.addOnQty(sku, q)) delete st.addQty[sku]; else st.addQty[sku] = HK.addOnQty(sku, n); o.save(); paint(); };
    const ac = new AbortController(); const on = (t, f) => dg.addEventListener(t, f, { signal: ac.signal }); let next = 'stay';
    const leave = (n) => { next = n; dg.close(); };
    on('click', (e) => {
      if (e.target === dg || e.target.closest('[data-adw-close]')) { leave('stay'); return; }
      if (e.target.closest('[data-adw-back]')) { leave('back'); return; }
      const tb = e.target.closest('[data-adc-toggle]');
      if (tb) { const k = tb.closest('[data-adc]').dataset.adc.slice(4); const was = st.adds.includes(k); st.adds = adds.map((x) => x.sku).filter((x) => (x === k ? !was : st.adds.includes(x))); o.save(); paint(); say(`${adds.find((x) => x.sku === k).name} ${was ? 'removed' : 'added'}.`); return; }
      const af = e.target.closest('[data-cl-addfix]'); if (af) { const k = af.dataset.clAddfix; setQ(k, af.dataset.have); $(`[data-cl-addq="${k}"]`, dg).focus({ preventScroll: true }); return; }
      const as = e.target.closest('[data-cl-addstep]'); if (as) { setQ(as.dataset.clAddstep, $(`#cl-aq-${as.dataset.clAddstep}`).value); return; }
      if (e.target.closest('[data-adw-go]')) {
        if (st.card && st.card.on && !String(st.card.message || '').trim()) { const t = $('[data-adw-card-msg]', dg); t.setAttribute('aria-invalid', 'true'); $('#adw-card-err', dg).textContent = 'Enter the greeting card message, or untick the greeting card.'; t.focus(); return; }
        const bad = addOnLines(adds, st, q).find((a) => short(a));
        if (bad) { const i = $(`[data-cl-addq="${bad.sku}"]`, dg); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); say(`${bad.name}: ${short(bad)}`); return; }
        leave('go');
      }
    });
    on('change', (e) => {
      if (e.target.matches('[data-adw-card]')) { st.card = { on: e.target.checked, message: (st.card && st.card.message) || '' }; if (o.save) o.save(); paint(); if (e.target.checked) $('[data-adw-card-msg]', dg).focus(); return; }
      if (e.target.matches('[data-cl-addq]')) setQ(e.target.dataset.clAddq, e.target.value);
      else if (e.target.matches('[data-cl-addp]')) { const k = e.target.dataset.clAddp; if (e.target.value) st.addPrint[k] = e.target.value; else delete st.addPrint[k]; o.save(); paint(); }
    });
    on('input', (e) => { if (e.target.matches('[data-adw-card-msg]')) { st.card = { on: true, message: e.target.value }; e.target.removeAttribute('aria-invalid'); $('#adw-card-err', dg).textContent = ''; if (o.save) o.save(); } });
    on('close', () => { if (next === 'go' && st.card && o.line) o.line.card = st.card.on ? { on: true, message: String(st.card.message || '').trim() } : null; ac.abort(); dg.innerHTML = ''; if (!document.querySelector('dialog[open]')) document.body.classList.remove('hk-scroll-locked'); o[next](); });
    HK.init(dg); HK.openDialog(dg, o.opener || $('[data-cl-actions] .hk-btn')); paint(); $('#adw-title', dg).focus({ preventScroll: true });
  }

  function renderParts(m) {
    const CM = HK.commerce || null;
    const allow = CM ? CM.permissions(m) : { cart: true, quote: false };
    const net = (v) => (CM ? CM.net(v) : v);
    const Q = { ...m.quantity, tiers: m.quantity.tiers.map((t) => ({ ...t, unit: net(t.unit) })) };
    const hid = HK.pricesHidden(m); 
    const [one, many] = m.noun; const O = Object.fromEntries(m.options.map((o) => [o.id, o]));
    const OPTS = m.parts.flatMap((g) => g.opts); const LINE0 = `cfg-${m.sku}`;
    const LINE = (params.get('line') || '').startsWith(`${LINE0}-`) ? params.get('line') : LINE0;
    const KEY = LINE === LINE0 ? `hk-cfg-${m.sku}` : `hk-cfg-${LINE}`; const BKEY = LINE === LINE0 ? `hk-brand-${m.sku}` : `hk-brand-${LINE}`;
    const val = (id, v) => O[id].values.find((x) => x.id === (v || st.opt[id]));
    const st = { opt: Object.fromEntries(OPTS.map((id) => [id, O[id].def])), size: {}, qty: Q.def, adds: [], addQty: {}, addPrint: {}, ship: null };
    const sv = session.get(KEY, null);
    if (sv && sv.parts) {
      OPTS.forEach((id) => { if (sv.opt && O[id].values.some((v) => v.id === sv.opt[id])) st.opt[id] = sv.opt[id]; });
      if (Number(sv.qty) >= 0) st.qty = Math.round(Number(sv.qty));
      st.adds = arr(sv.adds); st.addQty = { ...(sv.addQty || {}) }; st.addPrint = { ...(sv.addPrint || {}) }; st.ship = sv.ship || null; st.size = { ...(sv.size || {}) };
    }
    const ADDS = HK.addOnsFor && CM ? HK.addOnsFor(m.sku) : [];
    const cartLine = () => (CM ? CM.cart.find(LINE) : null); const inCart = () => !!cartLine();
    if (inCart()) { 
      const c = CM.cart.load().lines; st.qty = Number(cartLine().qty) || st.qty;
      const own = c.filter((l) => l.addonOf === LINE); st.adds = own.map((l) => l.sku);
      own.forEach((l) => { if (Number(l.qty) === HK.addOnQty(l.sku, st.qty)) delete st.addQty[l.sku]; else st.addQty[l.sku] = Number(l.qty); });
    }
    st.adds = st.adds.filter((k) => ADDS.some((a) => a.sku === k));
    const save = () => session.set(KEY, { v: 3, parts: true, opt: st.opt, size: st.size, qty: st.qty, adds: st.adds, addQty: st.addQty, addPrint: st.addPrint, ship: st.ship });

    const shown = (id) => { const w = O[id].when; return !w || Object.entries(w).every(([k, set]) => val(k).set === set && !val(k).none); };
    const chosen = () => OPTS.filter(shown).map((id) => [id, val(id)]).filter(([, v]) => !v.none);
    const extras = () => chosen().filter(([, v]) => v.add).map(([id, v]) => ({ id, label: v.label, each: net(v.add) }));
    const extraEach = () => extras().reduce((t, x) => t + x.each, 0);
    const por = () => hid || !!Q.priceOnRequest || demo === 'price-request';
    const tierFor = (q) => Q.tiers.filter((t) => q >= t.min).pop() || null;
    const okQty = () => st.qty >= Q.moq && st.qty <= Q.max;
    const full = (id, v) => [v.label, v.hint].filter(Boolean).join(', ');
    const areaDefs = () => chosen().flatMap(([, v]) => arr(v.areas)).map(([id, label, method]) => ({ id, label, pic: id === 'patch' ? 'lanyard-patch' : 'lanyard-strap', methods: [method || O.method.def], options: [], max: id === 'patch' ? m.maxPrint.patch : [Number(st.opt.width), m.maxPrint.length] }));
    const sizeOf = (a) => { const z = st.size[a.id] || {}; return { ...a, w: z.w == null ? a.max[0] : z.w, h: z.h == null ? a.max[1] : z.h }; };
    const sizes = () => areaDefs().map(sizeOf); const sizeBad = () => { for (const x of sizes()) for (const k of ['w', 'h']) { const t = sideProblem(x, k); if (t) return { id: x.id, k, t }; } return null; };
    const PR = HK.commerce.print; const artCount = () => PR.arts(session.get(BKEY, null), 0, st.qty); const artsMax = () => Math.min(26, Math.max(1, st.qty));
    const problems = () => (st.qty < Q.moq ? [`The minimum order is ${num(Q.moq)} ${many}.`] : st.qty > Q.max ? [`For more than ${num(Q.max)} ${many}, contact us.`] : []);
    const stops = () => [...problems(), ...(sizeBad() ? [sizeBad().t] : [])];
    function estimate() {
      const q = st.qty; const t = tierFor(q); const unit = !por() && okQty() && t ? t.unit : null; const ex = extras(); const each = unit == null ? null : unit + extraEach();
      return { q, t, unit, ex, each, made: each == null ? null : each * q };
    }
    const priceRows = (e) => { const { q } = e; return [[many.replace(/^./, (c) => c.toUpperCase()), money(e.unit * q), `${num(q)} × ${money(e.unit)}, ${HK.vatLabel()}`, '', proto(Q.src)],
          ...e.ex.map((x) => [`${O[x.id].sets ? (val(x.id).set === 'patch' ? 'Phone patch' : 'Card holder') : O[x.id].one || O[x.id].label}`, money(x.each * q), `${esc(x.label)}, ${num(q)} × ${money(x.each)}`, '', proto(m.addSrc)]),
          ['Packaging', 'Included', esc(m.packaging), 'is-muted']]; };

    const isDef = () => OPTS.every((id) => st.opt[id] === O[id].def) && !Object.values(st.size).some((z) => Object.keys(z).length);
    const tile = (id, v) => `<label class="hk-opt hk-opt--photo"><input type="radio" name="cl-${id}" value="${esc(v.id)}"${st.opt[id] === v.id ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span>
        ${v.none || v.icon ? `<span class="hk-opt__photo is-none">${icon(v.icon || 'block')}</span>` : `<span class="hk-opt__photo"><img src="${esc(v.img)}" alt="" loading="lazy" decoding="async"></span>`}
        <span class="hk-opt__label">${esc(v.label)}</span>${v.hint ? `<span class="hk-opt__hint">${esc(v.hint)}</span>` : ''}${v.add && !por() ? `<span class="hk-parts__add"${proto(m.addSrc)}><bdi dir="ltr">+ ${money(net(v.add))}</bdi><span class="sr-only"> per piece, ${HK.vatLabel()}</span></span>` : ''}</label>`;
    const tiles = (id, vs) => `<div class="hk-opts hk-opts--photos">${vs.map((v) => tile(id, v)).join('')}</div>`;
    const field = (id) => { const o = O[id]; return `<fieldset class="hk-opt-group" id="cl-opt-${id}" data-parts-opt="${id}"${o.sets ? ` aria-label="${esc(o.label)}"` : ''}>${o.whyNot ? `<p class="hk-opt-group__help" data-parts-why="${id}" hidden>${esc(o.whyNot)}</p>` : ''}${o.sets
      ? o.sets.map(([k, t]) => `<div class="hk-parts__set hk-parts__set--${k}"><p class="hk-opt-group__label">${esc(t)}</p>${tiles(id, o.values.filter((v) => v.set === k))}</div>`).join('')
      : `<legend class="sr-only">${esc(o.label)}</legend>${tiles(id, o.values)}`}
      ${o.values.some((v) => v.pms) ? `<p class="hk-opt-group__help" data-parts-pms="${id}" hidden>Write your PMS code in the instructions when you add your artwork.</p>` : ''}</fieldset>${o.values.some((v) => v.areas) ? `<div class="hk-parts__sizes" data-parts-size="${id}"></div>` : ''}`; };
    const qtyBody = `<div class="hk-cl-grp__body"><div class="hk-parts__qty"><div class="hk-stepper"><button type="button" class="hk-stepper__btn" data-parts-step="-1" aria-label="Decrease quantity">${icon('remove', 'icon-20')}</button><input class="hk-stepper__input" id="cl-qty-in" type="number" inputmode="numeric" min="${Q.moq}" max="${Q.max}" step="1" value="${st.qty || ''}" aria-label="Quantity" aria-describedby="cl-qmsg cl-price"><button type="button" class="hk-stepper__btn" data-parts-step="1" aria-label="Increase quantity">${icon('add', 'icon-20')}</button></div>
          <p class="hk-parts__each" data-cl-each${proto(Q.src)}></p></div>
        <p class="hk-opt-group__note hk-opt-group__note--error" id="cl-qmsg" role="status" data-cl-qmsg hidden></p>
        <div class="hk-cl-price"><p class="hk-cl-price__now" id="cl-price" data-cl-priceline${proto(Q.src)}></p>${hid ? '' : '<button type="button" class="hk-est__link" data-cl-times aria-haspopup="dialog"><span>View price by quantity</span></button>'}</div></div>`;
    const best = Q.tiers[Q.tiers.length - 1];
    const priceHTML = por() ? priceBlock({ request: true, cond: `Minimum order ${plural(Q.moq, 'piece', 'pieces')}.` }) : priceBlock({ from: true, amount: best.unit, unit: 'per piece', protoAttr: proto(Q.src), cond: `For ${num(best.min)} pieces.` });
    if (!$('#hk-cl-tiers')) {
      const holder = document.createElement('div');
      holder.innerHTML = `<dialog class="hk-dialog hk-cl-tiersdlg" id="hk-cl-tiers" aria-labelledby="cl-tiers-title"><div class="hk-dialog__header"><h2 class="hk-dialog__title" id="cl-tiers-title">Price by quantity</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
        <div class="hk-dialog__body"><div class="hk-tiers-wrap"><table class="hk-tiers hk-cl-tiers__table hk-parts__tiers"${proto(Q.src)}><thead><tr><th scope="col">Quantity</th><th scope="col">Production</th><th scope="col">Price per piece<small class="hk-vat">${HK.vatLabel()}</small></th>${Q.shipping.map((x) => `<th scope="col">${esc(x.label)}</th>`).join('')}</tr></thead><tbody data-cl-tiers></tbody></table></div></div></dialog>`;
      document.body.append(holder); HK.init(holder);
    }
    $('[data-pdp-slot]').innerHTML = shellHTML(m, m.stock || 'mto', priceHTML, `
            <form class="hk-buy hk-buy--unified hk-buy--craft hk-parts" data-cl novalidate aria-labelledby="cl-title">
              <section class="hk-buy-sel" aria-labelledby="cl-title">
                <div class="hk-buy-sel__head hk-parts__head"><h2 class="hk-buy-sel__title" id="cl-title">Configure your ${esc(many)}</h2><button type="button" class="hk-link hk-link--btn" data-parts-reset hidden><span class="hk-link__text">Restore to default</span></button></div>
                <div class="hk-cl-groups">
                  ${m.parts.map((g) => clGroup(g.id, O[g.opts[0]].label, `<div class="hk-cl-grp__body">${g.opts.map(field).join('')}</div>`, !!g.open)).join('')}
                  ${clGroup('qty', 'Quantity', qtyBody, true)}
                </div>
              </section>
              <section class="hk-order-sum hk-order-sum--estimate hk-est" id="buy-summary" aria-labelledby="cl-sum-title" tabindex="-1">
                <h3 class="hk-cost__title" id="cl-sum-title">Your estimate</h3>
                <p class="hk-est__empty" data-cl-empty role="status"></p>
                <div class="hk-cost hk-cost--flat" data-cl-cost hidden></div>
                <div class="hk-est__links">
                  ${breakdownHTML}
                  ${shipHTML(st.ship && st.ship.emirate)}
                  <button type="button" class="hk-est__link" data-cl-times aria-haspopup="dialog"><span>View production and shipping times</span>${icon('chevron_right', 'icon-dir')}</button>
                </div>
              </section>
              <div class="hk-est-next">
                <div class="hk-pdp-actions hk-pdp-actions--unified" data-cl-actions></div>
                <p class="hk-buy__note" data-cl-note hidden></p>
              </div>
              ${HK.assistHTML ? HK.assistHTML({ cls: 'hk-pdp-assist', pose: 'mr-portrait', title: 'Need help with your artwork?', cta: 'Chat with our team', message: `Hello HAK Plus, I need help with ${m.name} (${m.sku}).` }) : ''}
            </form>
            <p class="sr-only" role="status" aria-live="polite" data-pdp-live></p>`);
    Gallery($('[data-pdp-gallery]'), m.gallery, { name: m.name, badge: m.badge, eco: m.eco });
    bindTools($('.hk-pdp-utils'), m);
    placeInfo(m);
    const form = $('[data-cl]'); const qtyIn = $('#cl-qty-in'); const live = (t) => { $('[data-pdp-live]').textContent = t; };

    const askText = () => [`Hello HAK Plus, I'd like a price for ${m.name} (${m.sku}).`, ...chosen().map(([id, v]) => `${O[id].label}: ${full(id, v)}.`), st.qty ? `Quantity: ${plural(st.qty, 'piece', 'pieces')}.` : ''].filter(Boolean).join('\n');
    const paintShip = () => paintShipOut(m, st.qty);
    function paintSizes() {
      $$('[data-parts-size]', form).forEach((box) => { const id = box.dataset.partsSize; const mine = shown(id) ? arr(val(id).areas).map(([k]) => k) : []; const list = sizes().filter((a) => mine.includes(a.id)); const strap = id === 'position';
        const key = JSON.stringify([list.map((a) => [a.id, a.label, a.max]), strap ? [artCount(), artsMax()] : 0]);
        if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = list.length ? `<ul class="hk-prg__sizes" role="list" aria-label="Print size">${list.map((a) => `<li class="hk-prg__size" role="group" aria-label="${esc(a.label)}"><div class="hk-prg__sizehead"><p class="hk-prn__name">${esc(a.label)}</p>${maxText(a.id, a.max, m.maxPrint.src)}</div>${sizeField(a.id, 'w', a.max[0], a.w)}${sizeField(a.id, 'h', a.max[1], a.h)}</li>`).join('')}${strap ? artsRow(artCount(), artsMax(), '') : ''}</ul><p class="hk-opt-group__note hk-opt-group__note--error" role="status" data-parts-sizemsg hidden></p>` : ''; }
        const b = sizeBad(); const ms = $('[data-parts-sizemsg]', box); const here = b && mine.includes(b.id) ? b : null; $$('[data-prd-side]', box).forEach((i) => i.setAttribute('aria-invalid', String(!!here && i.dataset.prdSide === `${here.id}:${here.k}`)));
        if (ms) { ms.hidden = !here; ms.innerHTML = here ? `${icon('error')}<span>${esc(here.t)}</span>` : ''; } });
    }
    function update() {
      const e = estimate(); const q = e.q; const prob = problems()[0] || ''; const ready = okQty();
      OPTS.forEach((id) => { const fs = $(`[data-parts-opt="${id}"]`, form); fs.disabled = !shown(id); const w = $(`[data-parts-why="${id}"]`, form); if (w) w.hidden = shown(id); const p = $(`[data-parts-pms="${id}"]`, form); if (p) p.hidden = !val(id).pms; });
      $('[data-parts-reset]').hidden = isDef(); paintSizes(); const sb = sizeBad(); const sz = sizes();
      m.parts.forEach((g) => {
        const id = g.opts[0]; const v = val(id, shown(id) ? '' : O[id].def);
        $(`[data-cl-sum="${g.id}"]`).textContent = [v.set === 'patch' ? `${v.label} phone patch` : full(id, v), ...(shown(id) ? [...new Set(arr(v.areas).map(([k]) => sz.find((a) => a.id === k)).filter(Boolean).map((a) => PR.size(a)))] : [])].filter(Boolean).join(' · ');
        clStatus($(`[data-cl-status="${g.id}"]`), sb && shown(id) && arr(v.areas).some(([k]) => k === sb.id) ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : v.id === O[id].def ? { text: 'Default' } : { cls: 'is-selected', icon: 'check_circle', text: 'Chosen', quiet: true });
      });
      $('[data-cl-sum="qty"]').textContent = q ? plural(q, 'piece', 'pieces') : '';
      clStatus($('[data-cl-status="qty"]'), prob ? { cls: 'is-error', icon: 'error', text: 'Needs attention' } : { cls: 'is-selected', icon: 'check_circle', text: 'Complete', quiet: true });
      $('[data-cl-grp="qty"]').classList.toggle('is-error', !!prob); qtyIn.setAttribute('aria-invalid', String(!!prob));
      const qm = $('[data-cl-qmsg]'); qm.hidden = !prob; qm.innerHTML = prob ? `${icon('error')}<span>${esc(prob)}${st.qty < Q.moq ? ` <button type="button" class="hk-link hk-link--btn" data-cl-minfix>Make it ${num(Q.moq)}</button>` : ''}</span>` : '';
      $('[data-parts-step="-1"]').disabled = q <= Q.moq; $('[data-parts-step="1"]').disabled = q >= Q.max;
      const xe = extraEach(); const now = por() ? null : (tierFor(Math.max(q, Q.moq)).unit + xe); const nx = por() ? null : Q.tiers.find((t) => t.min > q && t.min > Q.moq);
      $('[data-cl-each]').innerHTML = now == null ? '' : `<strong>${money(now)}</strong> per piece <small>${HK.vatLabel()}</small>`;
      $('[data-cl-priceline]').textContent = por() ? `Minimum ${plural(Q.moq, 'piece', 'pieces')}` : nx ? `${num(nx.min)} pieces or more: ${money(nx.unit + xe)} each (${HK.vatLabel()})` : 'Our lowest price';
      $('[data-cl-tiers]').innerHTML = Q.tiers.map((r, i) => { const sel = e.t && ready && e.t.min === r.min; return `<tr class="${sel ? 'is-selected' : ''}" role="row"><td role="cell"><span class="hk-tiers__qty"><span>${num(r.min)}${i === Q.tiers.length - 1 ? '+' : ''}<span class="sr-only"> pieces${sel ? ', your quantity' : ''}</span></span></span></td><td role="cell" data-label="Production">${esc(r.production)}</td><td role="cell">${por() ? '<span class="hk-tiers__req">On request</span>' : money(r.unit + xe)}</td>${Q.shipping.map((x) => `<td role="cell" data-label="${esc(x.label)}">${esc(x.days)}${x.add && !por() ? ` <span class="hk-parts__extra">(<bdi dir="ltr">+ ${money(net(x.add))}</bdi> per piece)</span>` : ''}</td>`).join('')}</tr>`; }).join('');
      const em = $('[data-cl-empty]'); const emT = ready ? '' : st.qty > Q.max ? 'Contact us for this quantity.' : `Enter ${num(Q.moq)} pieces or more to see your ${por() ? 'estimate' : 'price'}.`; if (em.textContent !== emT) em.textContent = emT; em.hidden = ready;
      const priced = e.unit != null; const tot = priced ? { val: money(vatTotal(e.made).val), note: `${vatTotal(e.made).note}, before delivery cost.` } : { val: 'On request', note: 'Confirmed by our team' };
      $('[data-cl-breakdown]').hidden = !priced; $('[data-cl-ship]').hidden = !ready; $('[data-cl-cost]').hidden = !ready;
      if (ready) {
        $('[data-cl-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${costRows([['Quantity', plural(q, 'piece', 'pieces')],
          ['Estimated dispatch', priced ? longDate(addWorkingDays(today(), maxDays(e.t.production))) : 'Confirmed by our team', priced ? 'If you order and approve your artwork today' : '', priced ? '' : 'is-muted', sample('proto')],
          ...(priced ? [['Price per piece', `<span class="hk-est__amt">${money(e.each)}</span> ${vatTag()}`, '', '', proto(Q.src)]] : [])])}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>Estimated total<small>${tot.note}</small></dt><dd${priced ? proto(Q.src) : ' class="is-request"'}>${tot.val}</dd></div></dl>`;
        $('[data-cl-rows]').innerHTML = priced ? costRows(priceRows(e)) : '';
      }
      paintShip();
      const can = allow.cart && priced; const art = can || (!ready && allow.cart && !por() && st.qty < Q.moq); const acts = hid && allow.quote ? guestActs('data-parts-quote') : art
        ? [`<button type="button" class="hk-btn hk-btn--lg" data-cl-brand>${icon(inCart() ? 'edit' : 'upload')}<span data-label>${inCart() ? 'Edit artwork' : 'Upload logo'}</span></button>`, `<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-cl-design>${icon('draw')}<span data-label>Use our design tool</span></button>`] : [contactBtn(m, '', askText())]; 
      if (!hid && allow.quote && st.qty <= Q.max) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-parts-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      const box = $('[data-cl-actions]'); const h = acts.join('');
      if (box.dataset.html !== h) { const f = box.contains(document.activeElement); box.innerHTML = h; box.dataset.html = h; if (f) box.firstElementChild.focus({ preventScroll: true }); }
      box.style.setProperty('--acts', String(acts.length)); box.classList.toggle('hk-est-next__ways', acts.length > 1);
      let another = $('[data-cl-another]');
      if (!another) { box.parentElement.insertAdjacentHTML('beforeend', '<p class="hk-buy__note hk-cl-another" data-cl-another hidden></p>'); another = $('[data-cl-another]'); }
      const versions = CM ? CM.cart.load().lines.filter((x) => x.sku === m.sku && String(x.id).startsWith(LINE0)).length : 0;
      another.hidden = !inCart();
      if (inCart()) another.innerHTML = `${icon('add')}<span>${versions > 1 ? `${versions} versions in your cart. ` : ''}<a class="hk-link" href="${esc(`${location.pathname.split('/').pop()}?${location.pathname.endsWith('product.html') ? `sku=${encodeURIComponent(m.sku)}&` : ''}line=${LINE0}-${Date.now().toString(36)}`)}">Order another version</a> with other options or artwork.</span>`;
      const note = art || hid ? '' : !allow.cart ? 'This product cannot be ordered online at the moment. Contact us and we will help.' : allow.quote && st.qty <= Q.max ? 'Contact us or request a quote for the price. Your choices go along with it.' : 'Contact us for the price. Your choices go along with the message.';
      const nt = $('[data-cl-note]'); nt.hidden = !note; nt.innerHTML = note ? `<span>${icon('info')}<span>${esc(note)}</span></span>` : '';
      save();
    }
    const setQty = (v) => { const n = Math.round(Number(v)); st.qty = Number.isFinite(n) && n > 0 ? n : 0; if (qtyIn.value !== String(st.qty || '')) qtyIn.value = st.qty || ''; update(); };
    const valid = () => { if (!stops().length) return true; const b = !problems().length && sizeBad(); if (b) { const i = $(`[data-prd-side="${b.id}:${b.k}"]`, form); clToggle(i.closest('[data-cl-grp]'), true); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); live(b.t); return false; } clToggle($('[data-cl-grp="qty"]'), true); qtyIn.scrollIntoView({ block: 'center' }); qtyIn.focus({ preventScroll: true }); live(problems()[0]); return false; };

    const PERS = { multiple: 'Multiple artworks', piece: 'Different artwork on each piece' };
    function line(areas, w) {
      const e = estimate(); const files = areas.flatMap((a) => (a.art ? a.art.files : [])); const done = areas.length && areas.every((a) => a.art && a.art.complete); const pm = w.pers && w.pers.mode;
      const code = (v) => (/^(L\d|S1|ML)/.test(v.id) ? ` (${v.id.replace('-PMS', '')})` : '');
      const rows = [
        ...chosen().filter(([id]) => id !== 'sample').map(([id, v]) => [O[id].sets ? (v.set === 'patch' ? 'Phone patch' : 'Card holder') : O[id].one || O[id].label, `${full(id, v)}${code(v)}${v.add && e.unit != null ? `, ${money(net(v.add))} per piece` : ''}`]),
        ...areas.map((a) => [a.id === 'patch' ? 'Print size, phone patch' : `Print size, ${a.label.toLowerCase()}`, a.sizeLabel]).filter((r) => r[1]),
        ...(e.unit == null ? [] : [['Price per piece', `${money(e.unit)} ${one}${e.each > e.unit ? ` + ${money(e.each - e.unit)} options` : ''}`]]),
        ...(PERS[pm] ? [['Personalisation', `${PERS[pm]}${pm === 'multiple' ? `: ${arr(w.pers.sets).filter((x) => x.qty > 0).map((x, i) => `${String.fromCharCode(65 + i)} ${plural(x.qty, 'piece', 'pieces')}`).join(', ')}` : ''}`]] : []),
        ['Artwork', w.help ? 'Design help requested' : done ? `${plural(files.length, 'file', 'files')}, not reviewed yet` : 'To follow'],
        ...(w.notes && w.notes.trim() ? [['Special instructions', w.notes.trim()]] : []),
      ];
      return {
        id: LINE, sku: m.sku, colour: null, qty: e.q, unit: e.each, packaging: 'standard', ...(w.proof ? { proof: w.proof } : {}),
        branding: { method: [...new Set(areas.map((a) => a.methodLabel))].join(', '), position: areas.map((a) => a.label).join(', ') },
        config: { v: 2, one: true, noun: one, extra: extraEach(), facts: [val('width').label, val('clip').label, ...['safety', 'accessory'].filter((id) => !val(id).none).map((id) => (id === 'safety' ? 'Safety breakaway' : val(id).set === 'patch' ? `${val(id).label} phone patch` : val(id).label))],
          rows, moq: Q.moq, printQuoted: false, priceList: 'public', price: null, quoted: [], areas: areas.map((a) => ({ id: a.id, label: a.label, method: a.methodLabel, sizeLabel: a.sizeLabel })),
          artwork: { file: files[0] || '', help: !!w.help }, delivery: st.ship && st.ship.emirate ? { method: 'courier', emirate: st.ship.emirate } : null, notes: (w.notes || '').trim() },
      };
    }
    function toQuote(done) {
      const w = session.get(BKEY, null) || {}; const l = line(done || sizes().map((a) => ({ id: a.id, label: a.label, sizeLabel: PR.size(a), methodLabel: (O.method.values.find((x) => x.id === a.methods[0]) || { label: 'Printed logo' }).label, art: null })), w);
      const proof = val('sample').proof; if (done) {  } else if (proof) l.proof = { type: proof, ref: '' }; else delete l.proof;
      const { id, ...rest } = l; const c = CM.cart.load(); const i = c.quotes.findIndex((x) => x.sku === m.sku && x.config && x.config.one);
      if (i < 0) CM.cart.addQuote(rest); else { c.quotes[i] = { ...rest, vatIncl: CM.vatIncl(), id: c.quotes[i].id }; CM.cart.save(c); CM.cart.tell(c.quotes[i], 'quotes', true); }
      CM.syncBadge();
    }
    function toCart(l) {
      const c = CM.cart.load(); const i = c.lines.findIndex((x) => x.id === LINE); l.vatIncl = CM.vatIncl(); if (l.card === undefined && i >= 0 && c.lines[i].card) l.card = c.lines[i].card; 
      if (i < 0) c.lines.push(l); else c.lines[i] = l;
      c.lines = c.lines.filter((x) => !(x.addonOf === LINE && !st.adds.includes(x.sku)));
      addOnLines(ADDS, st, l.qty).forEach((x, n) => { const y = c.lines.find((z) => z.addonOf === LINE && z.sku === x.sku); const b = x.print ? { method: x.print, position: 'Logo' } : null; if (y) { y.qty = x.qty; if (((y.branding || {}).method || '') !== x.print) y.branding = b; } else c.lines.push({ sku: x.sku, colour: x.colour, qty: x.qty, branding: b, packaging: 'standard', vatIncl: CM.vatIncl(), id: `a${Date.now().toString(36)}${n}`, addonOf: LINE }); });
      CM.cart.save(c); CM.cart.tell(l, 'lines', i >= 0); CM.syncBadge(); update();
    }

    const syncAreas = () => { const w = session.get(BKEY, null) || { notes: '', help: false, areas: {} }; const on = sizes(); Object.values(w.areas || {}).forEach((x) => { x.on = false; }); on.forEach((a) => { w.areas[a.id] = { ...(w.areas[a.id] || {}), on: true, method: a.methods[0], w: Number(a.w), h: Number(a.h) }; }); if (!on.some((a) => a.id === w.active)) w.active = on[0].id; const want = val('sample').proof || ''; const has = (w.proof || {}).type || ''; if (want ? has !== want : ['photo', 'sample'].includes(has)) w.proof = { type: want || 'mockup', ref: '' }; session.set(BKEY, w); };
    const syncSample = () => { const t = ((session.get(BKEY, null) || {}).proof || {}).type; const v = O.sample.values.find((x) => x.proof && x.proof === t) || O.sample.values[0]; st.opt.sample = v.id; $(`input[name="cl-sample"][value="${v.id}"]`, form).checked = true; };
    let made = null; const mainBtn = () => $('[data-cl-actions] .hk-btn');
    const next = () => { if (!ADDS.length) { toCart(made); return; }
      if (made && made.card === undefined && cartLine() && cartLine().card) made.card = cartLine().card; 
      addOnStep({ m, st, get line() { return made; }, adds: ADDS, qty: st.qty, made: estimate().made, noun: many.replace(/^./, (c) => c.toUpperCase()), open: (session.get(BKEY, null) || {}).help ? ['design help'] : [], inCart: inCart(), save, go: () => toCart(made), back: () => dlg.open(true, 'review'), stay: () => { update(); mainBtn().focus({ preventScroll: true }); } }); };
    const dlg = brandingDialog({
      opener: mainBtn, canOpen: () => allow.cart && estimate().made != null && !sizeBad(),
      onClosed: (after) => { syncSample(); update(); if (after === 'adds') { next(); return; } const t = after === 'selection' ? $('[data-cl-toggle]', form) : mainBtn(); if (t) { t.focus({ preventScroll: after !== 'selection' }); if (after === 'selection') $('#cl-title').scrollIntoView({ block: 'start' }); } },
      getOpts: () => { syncAreas(); const defs = areaDefs(); return {
        stage: 'art', shape: 'strap', noDesign: true, hideModes: ['colour'], steps: ADDS.length ? ['Artwork', 'Approval', 'Add-ons'] : ['Artwork', 'Approval'],
        m: { ...m, price: null, colours: [], method: [...new Set(defs.flatMap((a) => a.methods))], moq: { branded: Q.moq }, branding: { areas: defs, artwork: { routes: ['upload', 'designer'] } } },
        variants: [{ colour: null, size: '', qty: st.qty }], packaging: 'standard',
        charges: (c) => { const e = estimate(); const v = e.made != null ? money(vatTotal(e.made).val) : 'On request';  const label = c.help ? 'Subtotal so far' : 'Estimated total'; return { sub: e.made, rows: [...(e.unit != null ? priceRows(e) : []), ...(c.help ? [['Design help', 'On request', '', 'is-pending']] : [])], pending: c.help, totalLabel: label, totalValue: v, foot: [[label, v, 'hk-bwd__sub'], ...(c.help ? [['On request', 'design help', '', 'is-muted']] : [])], totalNote: `${e.made != null ? vatTotal(e.made).note : vatShort()}. Shipping is added at checkout.${c.help ? ' Our team confirms the open charges.' : ''}` }; },
        actions: () => [...(allow.quote ? [{ id: 'quote', label: 'Request a quote', icon: 'request_quote', variant: 'secondary', check: 'quote' }] : []), { id: 'cart', ...(ADDS.length ? { label: 'Continue to add-ons', icon: 'arrow_forward' } : { label: inCart() ? 'Update cart item' : 'Add to cart', icon: inCart() ? 'sync' : 'add_shopping_cart' }), check: 'cart' }],
        onAction: (id, c) => { if (id === 'quote') { toQuote(c.areasData); setTimeout(() => dlg.close(''), 0); return {}; } made = line(c.areasData, session.get(BKEY, null) || {}); setTimeout(() => { dlg.close('adds'); }, 0); return {}; },
      }; },
    });

    form.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-cl-toggle]'); if (tg) { clToggle(tg.closest('[data-cl-grp]')); return; }
      const sp = e.target.closest('[data-parts-step]'); if (sp) { const d = Number(sp.dataset.partsStep) * Q.step; setQty(Math.min(Q.max, Math.max(Q.moq, st.qty + d))); live(plural(st.qty, 'piece', 'pieces')); return; }
      if (e.target.closest('[data-cl-minfix]')) { setQty(Q.moq); qtyIn.focus({ preventScroll: true }); return; }
      const ab = e.target.closest('[data-prd-arts]'); if (ab) { setArts(artCount() + Number(ab.dataset.prdArts), ab.dataset.prdArts); return; }
      if (e.target.closest('[data-parts-reset]')) { st.size = {}; $$('[data-parts-size]', form).forEach((b) => { b.dataset.key = ''; }); OPTS.forEach((id) => { st.opt[id] = O[id].def; $(`input[name="cl-${id}"][value="${O[id].def}"]`, form).checked = true; }); update(); live('Options restored to default. Your quantity is kept.'); $('[data-cl-toggle]', form).focus({ preventScroll: true }); return; }
      const tb = e.target.closest('[data-cl-times]'); if (tb) { HK.openDialog($('#hk-cl-tiers'), tb); return; }
      if (e.target.closest('[data-parts-quote]')) { if (valid()) toQuote(); return; }
      if (e.target.closest('[data-cl-brand]')) { if (valid()) dlg.open(true); return; }
      if (e.target.closest('[data-cl-design]')) { if (valid()) HK.toast(`Prototype: the design tool opens here with your ${plural(st.qty, 'lanyard', 'lanyards')} and print positions. It is not connected yet, so no design was created.`); return; } 
    });
    form.addEventListener('change', (e) => {
      if (e.target.matches('[data-cl-emirate]')) { st.ship = e.target.value ? { method: 'courier', emirate: e.target.value } : null; save(); paintShip(); return; }
      if (e.target.matches('[data-prd-artsin]')) { setArts(e.target.value); return; }
      const id = (e.target.name || '').slice(3); if (OPTS.includes(id) && e.target.type === 'radio') { st.opt[id] = e.target.value; if (id === 'width') Object.values(st.size).forEach((z) => { delete z.w; }); update(); }
    });
    function setArts(v, back) { const n = Math.min(artsMax(), Math.max(1, Math.round(Number(v)) || 1)); const w = session.get(BKEY, null) || { notes: '', help: false, areas: {} }; w.pers = PR.withArts(w, n, 0, st.qty); session.set(BKEY, w); update(); const t = $(back ? `[data-prd-arts="${back}"]` : '[data-prd-artsin]', form); if (t) (t.disabled ? $('[data-prd-artsin]', form) : t).focus({ preventScroll: true }); live(plural(n, 'artwork', 'artworks')); }
    form.addEventListener('input', (e) => { const i = e.target.closest('[data-prd-side]'); if (!i) return; const [id, k] = i.dataset.prdSide.split(':'); const a = areaDefs().find((x) => x.id === id); const v = i.value.trim(); const z = { ...(st.size[id] || {}) }; if (v !== '' && Number(v) === a.max[k === 'w' ? 0 : 1]) delete z[k]; else z[k] = v; st.size[id] = z; update(); });
    qtyIn.addEventListener('input', () => { st.qty = Math.max(0, Math.round(Number(qtyIn.value)) || 0); update(); });
    qtyIn.addEventListener('keydown', (e) => { if (['-', '+', 'e', 'E', '.', ',', 'Enter'].includes(e.key)) e.preventDefault(); });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
    if (CM) CM.protoPanel({ actions: true });
    dlg.resume();
  }

  function renderEmpty(kind) {
    const slot = $('[data-pdp-slot]');
    const E = {
      unavailable: ['inventory_2', 'This product is no longer available', 'It may have been discontinued or renamed. Browse similar products, or tell us what you need and we will source it.'],
      error: ['cloud_off', 'We couldn’t load this product', 'Check your connection and try again. Your selections on other products are kept.'],
    }[kind];
    slot.innerHTML = `<div class="hk-pdp-empty">${icon(E[0])}<h1 id="pdp-title" tabindex="-1">${E[1]}</h1><p>${E[2]}</p><div class="hk-pdp-empty__actions">${kind === 'error' ? '<button type="button" class="hk-btn hk-btn--lg" data-pdp-retry>Try again</button>' : '<a class="hk-btn hk-btn--lg" href="products.html">Browse products</a>'}<a class="hk-btn hk-btn--secondary hk-btn--lg" href="contact.html">Contact us</a></div></div>`;
    const r = $('[data-pdp-retry]'); if (r) r.addEventListener('click', () => { const p = new URLSearchParams(location.search); p.delete('demo'); location.search = p.toString(); });
    document.title = `${E[1]} | HAK Plus`;
  }
  function crumbs(m) {
    const items = ['<li><a href="index.html">Home</a></li>', '<li><a href="products.html">Products</a></li>'];
    if (m.catObj) items.push(`<li><a href="products.html?category=${m.cat}">${esc(m.catObj.label)}</a></li>`);
    if (m.catObj && m.subLabel) items.push(`<li><a href="products.html?category=${m.cat}&amp;sub=${encodeURIComponent(m.sub)}">${esc(m.subLabel)}</a></li>`);
    const rec = C.products.find((p) => p.sku === m.sku) || m; const tree = ((window.HK_MENU_TYPES || {})[m.cat] || {})[m.sub] || [];
    const lvl = tree.find(([, , q]) => q && [].concat(rec[q[0]] == null ? [] : rec[q[0]]).includes(q[1]));
    if (m.catObj && m.subLabel && lvl) items.push(`<li data-demo><a href="products.html?category=${m.cat}&amp;sub=${encodeURIComponent(m.sub)}&amp;${lvl[2][0]}=${encodeURIComponent(lvl[2][1])}">${esc(lvl[0])}</a></li>`);
    items.push(`<li><span aria-current="page">${esc(m.name)}</span></li>`);
    $('[data-pdp-crumbs]').innerHTML = items.join('');
  }

  const SUB_ALIAS = { 'a5-notebooks': ['notebooks', 'a5'], 'a6-notebooks': ['notebooks'] };
  $$('a[data-route^="category"], a[data-route="categories"], a[data-route="products"]').forEach((a) => {
    const [, cat, sub] = a.dataset.route.split('/');
    const p = new URLSearchParams();
    if (cat && C.categories.some((c) => c.slug === cat)) p.set('category', cat);
    if (sub) { const al = SUB_ALIAS[sub]; p.set('sub', al ? al[0] : sub); if (al && al[1]) p.set('size', al[1]); }
    a.href = `products.html${p.toString() ? `?${p}` : ''}`;
    a.removeAttribute('data-route');
  });
  $$('[data-hk-search] input[type="search"]').forEach((input) => input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !input.value.trim()) return;
    if (input.getAttribute('aria-activedescendant')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = `products.html?q=${encodeURIComponent(input.value.trim())}`;
  }, true));

  const sku = (params.get('sku') || document.body.dataset.pdpSku || 'HK91').toUpperCase(); 
  function start() {
    root.setAttribute('aria-busy', 'false');
    if (demo === 'error') { renderEmpty('error'); return; }
    const m = demo === 'unavailable' ? null : resolve(sku);
    if (!m) { renderEmpty('unavailable'); return; }
    document.title = `${m.name} | HAK Plus`;
    crumbs(m);
    if (m.flow === 'parts') renderParts(m); else if (m.kind === 'configurable') renderCraftB(m); else if (window.HK_GIFTSUITE && HK_GIFTSUITE.SETS[m.sku] && HK_GIFTSUITE.set(m.sku)) renderGiftSet(m); else renderStandard(m);
    phoneBar();
    renderRelated(m);
  }
  function phoneBar() {
    if (!HK.phoneBar) return;
    const total = (sel) => () => {
      if (document.documentElement.classList.contains('hk-prices-off')) return null; 
      const t = $(`${sel} .hk-cost__total`); if (!t) return null;
      const dt = $('dt', t); const dd = $('dd', t);
      return {
        label: dt ? Array.from(dt.childNodes).filter((n) => n.nodeName !== 'SMALL').map((n) => n.textContent).join('').trim() : '',
        value: dd ? dd.textContent.trim() : '', muted: t.classList.contains('is-muted'), proto: !!dd && dd.hasAttribute('data-demo'),
      };
    };
    const [cost, acts] = $('[data-cl-actions]') ? ['[data-cl-cost]', '[data-cl-actions]'] : ['[data-buy-cost]', '[data-buy-actions]'];
    if (!$(acts)) return;
    HK.phoneBar({ name: 'Estimate shortcut', mode: 'past', observe: $('#buy-summary'), watch: () => $(acts), action: () => $(`${acts} > .hk-btn`), figure: total(cost) });
  }
  if (demo === 'loading') return; 
  setTimeout(start, 250); 
})();
