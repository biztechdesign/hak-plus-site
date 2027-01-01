(function () {
  'use strict';
  const C = window.HK_CATALOGUE;
  if (!C || !window.HK) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const money = (v) => HK.aed(v);
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const product = (sku) => C.products.find((p) => p.sku === sku);
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const STOCK_KEY = { in: 'in', low: 'low', mto: 'mto', quote: 'sourced', out: 'out' };

  const KEY = 'hk-cart-v1';
  const SAMPLE = {
    lines: [
      { id: 'l1', sku: 'HK91', colour: 'black', qty: 250, branding: { method: 'Laser engraving', position: 'Front, 1 position' }, printNow: 3, packaging: 'standard' },
      { id: 'l2', sku: 'HK0107', colour: 'cork', qty: 200, branding: null, packaging: 'standard' },
      { id: 'l3', sku: 'HK317', colour: 'navy', qty: 300, branding: { method: 'Embroidery', position: 'Front panel' }, printNow: 3.5, packaging: 'standard' },
    ],
    quotes: [{ id: 'q1', sku: 'HK0422', colour: 'black', qty: 500 }],
    saved: [],
  };
  const REVIEW = /(^|\/)(cart|checkout|quote)\.html$/.test(location.pathname);
  const empty = () => (REVIEW ? JSON.parse(JSON.stringify(SAMPLE)) : { lines: [], quotes: [], saved: [] });
  const load = () => { try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : empty(); } catch (e) { return empty(); } };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {  } };
  const EXTRAS_KEY = 'hk-cart-extras-v1';
  const ADDONS = ['stickers', 'repacking', 'express']; 
  const extras = (() => { const d = { greetingCard: false, cardMessage: '', stickers: false, stickersPerCarton: '1', labelSize: 'A6', repacking: false, express: false }; try { return { ...d, ...JSON.parse(sessionStorage.getItem(EXTRAS_KEY) || '{}') }; } catch (e) { return d; } })();
  const saveExtras = () => { try { sessionStorage.setItem(EXTRAS_KEY, JSON.stringify(extras)); } catch (e) {  } };
  const sampleOrder = () => cart.lines.length > 0 && cart.lines.every((l) => l.sample); 
  const mayUse = (n) => ({ stickers: window.HK_SETTINGS.can('cartonLabels'), repacking: window.HK_SETTINGS.can('repacking') })[n] !== false;
  const addonNames = (skip) => { const L = { stickers: `Carton labels (${extras.labelSize}, ${extras.stickersPerCarton} per carton)`, repacking: 'Repacking', express: 'Express production' }; return sampleOrder() ? [] : ADDONS.filter((n) => extras[n] && n !== skip && mayUse(n)).map((n) => L[n]); };
  const quoteAddons = () => (cart.lines.length ? [] : addonNames());
  const hasCard = (l) => !!(l.card && l.card.on && !l.sample && !l.gsQuote);
  const cardMissing = () => cart.lines.some((l) => hasCard(l) && !String(l.card.message || '').trim());
  const vatAmt = (t) => Math.round(t.subtotal * 0.05 * 100) / 100;
  const grand = (t) => (t.incl === false ? Math.round((t.subtotal + vatAmt(t)) * 100) / 100 : t.subtotal);
  const cardHTML = (l, o) => {
    if (o.quote || l.sample) return '';
    const c = l.card || {};
    if (o.static) return c.on ? `<p class="hk-cart-line__card">Greeting card: <strong>${c.message ? `“${esc(c.message)}”` : 'message to follow'}</strong></p>` : '';
    const id = `${o.prefix || 'ln'}-card-${l.id}`;
    return `<div class="hk-cart-line__card" role="group" aria-labelledby="${id}-t"><p class="hk-label" id="${id}-t">Greeting card</p>
        <label class="hk-check"><input type="checkbox" data-line-card="${l.id}"${c.on ? ' checked' : ''}><span>Add a greeting card <span class="hk-text-secondary">(${rate('card') != null ? `${money(rate('card'))} per ${l.gs ? 'set' : 'piece'}` : 'price on request'})</span></span></label>
        ${c.on ? `<div class="hk-field hk-field--float hk-field--float-textarea"><textarea class="hk-textarea" id="${id}" rows="2" maxlength="300" placeholder=" " data-line-card-msg="${l.id}" aria-describedby="${id}-err">${esc(c.message || '')}</textarea><label class="hk-label" for="${id}">Card message<span class="hk-label__req" aria-hidden="true">*</span><span class="sr-only"> (required)</span></label><p class="hk-field-msg hk-field-msg--error" id="${id}-err" role="alert"></p></div>` : ''}
      </div>`;
  };
  const params = new URLSearchParams(location.search);
  let cart = params.get('state') === 'empty' ? { lines: [], quotes: [], saved: [] } : load();
  const gone = [...cart.lines, ...cart.quotes].filter((l) => !product(l.sku)).map((l) => l.sku);
  cart.lines = cart.lines.filter((l) => product(l.sku)); cart.quotes = cart.quotes.filter((l) => product(l.sku)); cart.saved = (cart.saved || []).filter((l) => product(l.sku));

  const PACKAGING = { standard: 'Standard packaging', 'gift-wrap': 'Gift wrap', special: 'Special packaging', 'mug-box': 'Mug box' };
  const packagingFor = (p) => Object.keys(PACKAGING).filter((k) => k !== 'mug-box' || p.sub === 'mugs');
  const minGroup = (l) => cart.lines.filter((x) => x.sku === l.sku && !x.sample && !x.gs);
  const baseMin = (l) => (l.config ? l.config.moq || 1 : CM ? CM.minQty(rec(l.sku)) : 1);
  const moqOf = (l) => {
    if (l.gs) return GS && GS.SETS[l.sku] && l.gs.items.some((i) => i.positions && i.positions.length) ? GS.SETS[l.sku].moq.branded : 1;
    if (l.sample) return 1;
    const k = packOf(l);
    return k ? Math.ceil(baseMin(l) / k.size) * k.size : baseMin(l);
  };
  const lineMin = (l) => (!l.gs && !l.sample && minGroup(l).length > 1 ? (packOf(l) ? packOf(l).size : 1) : moqOf(l));
  const inB = (l, v) => (CM ? CM.inBasis(v, l.vatIncl) : v);
  const noPrice = (l) => !l.sample && !l.gs && l.unitNow === undefined && !!HK.pricesHidden && HK.pricesHidden({ sku: l.sku });
  const unitOf = (l, p) => (noPrice(l) ? null : l.gs ? inB(l, l.gs.unit) : l.sample && l.unitPrice != null ? inB(l, l.unitPrice) : l.config ? (l.unit != null ? inB(l, l.unit) : null) : bandOf(l) ? bandOf(l).unit : l.rs ? rsUnit(l, p) : CM ? CM.net(p.price) : p.price);
  const sameProduct = (l) => cart.lines.filter((x) => x.sku === l.sku && !x.sample && !x.gs && !x.config);
  const piecesOf = (list) => list.reduce((s, x) => s + Number(x.qty), 0);
  function bandOf(l) {
    if (!CM || l.sample || l.gs || l.config || cart.quotes.includes(l)) return null;
    if (!cart.lines.includes(l)) return l.unitNow != null ? { unit: inB(l, l.unitNow), min: 0 } : null;
    if (sim() === 'price' && firstRs() === l) return null;
    return CM.tierAt(rec(l.sku), piecesOf(sameProduct(l)));
  }
  function bandNote(l) {
    const t = cart.lines.includes(l) ? bandOf(l) : null; if (!t) return '';
    const n = sameProduct(l);
    return `<small class="hk-cart-line__band" data-demo>${CM.bandText(rec(l.sku), t)} pieces${n.length > 1 ? `: ${piecesOf(n).toLocaleString('en-US')} across ${n.length} lines` : ''}</small>`;
  }
  const packOf = (l) => (CM && !l.sample && !l.gs && !l.config ? CM.pack(rec(l.sku)) : null);
  function packNote(l) {
    const k = packOf(l); if (!k) return '';
    const n = Number(l.qty); const f = (v) => v.toLocaleString('en-US');
    return offPack(l, k) ? '' : `${f(n / k.size)} ${n === k.size ? 'pack' : 'packs'} of ${k.size}`;
  }
  const sampleUnits = (sku, exceptId) => cart.lines.reduce((s, x) => s + (x.sample && x.sku === sku && x.id !== exceptId ? Number(x.qty) : 0), 0);
  const sampleRoom = (l) => Math.max(1, l.maxScope === 'variant' ? (l.variantMax || l.max || 1) : Math.min((l.max || 1) - sampleUnits(l.sku, l.id), l.variantMax || Infinity));
  const SR = () => (window.HK_SAMPLE ? window.HK_SAMPLE.RULES : null);
  const sampleMixBlocked = () => { const r = SR(); return !!(r && !r.mixedCart && cart.lines.some((l) => l.sample) && cart.lines.some((l) => !l.sample)); };
  function setQty(l, n) {
    const was = Number(l.qty); l.qty = n; if (was === n) return;
    if (l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length === 1) l.rs.variants[0].qty = n;
    if (l.gs && Array.isArray(l.gs.items)) l.gs.items.forEach((x) => { x.pieces = n * (x.qtyPerSet || 1); if (x.colours && x.colours.length === 1) x.colours[0].qty = x.pieces; });
    if (l.gs && l.gs.unit != null && GS && GS.SETS[l.sku]) { const u = GS.unitAt(l.sku, n); if (u != null) { l.gs.unit = u; if (l.gs.print && CM && l.vatIncl !== CM.vatIncl()) l.gs.print = { ...l.gs.print, each: inB(l, l.gs.print.each), setup: inB(l, l.gs.print.setup || 0) }; if (CM) l.vatIncl = CM.vatIncl(); } }
    if (l.config) repriceConfig(l, was);
    cart.lines.filter((x) => x.addonOf === l.id && Number(x.qty) === was).forEach((x) => { const k = packOf(x); x.qty = k ? Math.ceil(n / k.size) * k.size : n; });
  }
  const oneCell = (l) => !!(l.config && (l.config.one || (l.config.split && Object.keys(l.config.split).length === 1)) && configTiers(l));
  const configTiers = (l) => { const q = rec(l.sku).quantity; return q && Array.isArray(q.tiers) ? q.tiers : null; };
  function repriceConfig(l, was) {
    const cf = l.config; const t = configTiers(l); const n = Number(l.qty); if (!t) return;
    if (cf.split && Object.keys(cf.split).length === 1) cf.split[Object.keys(cf.split)[0]] = n;
    const band = t.filter((x) => n >= x.min).pop(); if (!band) { l.unit = null; return; }
    const unit0 = CM ? CM.net(band.unit) : band.unit; const ex = cf.extra ? inB(l, cf.extra) : 0; const pp = cf.price ? inB(l, cf.price.printing) / was : 0; const setup = cf.price ? inB(l, cf.price.setup) : 0;
    l.unit = (unit0 * n + ex * n + pp * n + setup) / n; if (CM) l.vatIncl = CM.vatIncl(); if (cf.extra) cf.extra = ex;
    if (cf.price) cf.price = { ...cf.price, product: unit0 * n, printing: pp * n, setup };
    const row = (cf.rows || []).find(([k]) => k === 'Price per piece'); if (row) row[1] = cf.one ? `${money(unit0)} ${cf.noun || 'product'}${ex ? ` + ${money(ex)} options` : ''}` : `${money(unit0)} T-shirt + ${money(pp)} printing${setup ? ` + ${money(setup)} setup (one-time)` : ''}`;
  }
  const areasOf = (l) => (l.rs && Array.isArray(l.rs.areas) ? l.rs.areas : []);
  function printInfo(l) {
    if (l.sample) return null;
    if (noPrice(l)) return l.branding || l.config ? { ask: true } : null;
    const own = (l.gs || l.rs || {}).print; 
    if (own) { const e = inB(l, own.each); const su = inB(l, own.setup || 0); return { each: e, setup: su, amount: Math.round((e * Number(l.qty) + su) * 100) / 100, areas: areasOf(l).length || 1 }; }
    if (l.gs) { const c = Number(l.gs.brandingConfirmed) || 0; const q0 = l.gs.cfg && Number(l.gs.cfg.qty); if (l.gs.brandingPending) return { ask: true }; if (c && q0) { const e = inB(l, c) / q0; return { each: e, amount: Math.round(e * Number(l.qty) * 100) / 100, areas: 1 }; } return l.branding ? { incl: true } : null; }
    if (!l.branding && !areasOf(l).length) return null;
    if (l.config) {
      if (l.config.printQuoted) return { ask: true };
      const r = (l.config.rows || []).find(([k]) => k === 'Price per piece'); const m = r && /\+ (AED [\d.,]*\d) printing(?: \+ (AED [\d.,]*\d) setup)?/.exec(r[1]);
      return m && (!CM || l.vatIncl === undefined || l.vatIncl === CM.vatIncl()) ? { incl: true, text: `${m[1]} per piece${m[2] ? ` + ${m[2]} setup` : ''}, in the price` } : l.unit != null ? { incl: true } : { ask: true };
    }
    const priced = (each) => ({ each, amount: Math.round(each * Number(l.qty) * 100) / 100, areas: areasOf(l).length || 1 });
    if (l.printNow != null) return priced(inB(l, l.printNow));
    if (l.unitNow != null || !CM || cart.quotes.includes(l)) return { ask: true };
    const t = CM.printTiers(rec(l.sku)); const n = cart.lines.includes(l) ? piecesOf(sameProduct(l)) : Number(l.qty);
    const band = t ? t.filter((x) => n >= x.min).pop() : null;
    return band ? priced(Math.round(band.unit * (areasOf(l).length || 1) * 100) / 100) : { ask: true };
  }
  const rate = (part, key) => { const r = CM && CM.rates ? CM.rates() : null; const v = r && (key ? (r[part] || {})[key] : r[part]); return v == null ? null : v; };
  const hasPack = (l) => !!(l.packaging && l.packaging !== 'standard');
  const sent = (l) => l.unitNow !== undefined; 
  const packEach = (l) => (!hasPack(l) ? null : sent(l) ? (l.packNow != null ? l.packNow : null) : rate('packaging', l.packaging));
  const cardEach = (l) => (!hasCard(l) ? null : sent(l) ? (l.cardNow != null ? l.cardNow : null) : rate('card'));
  const times = (each, l) => Math.round((each || 0) * Number(l.qty) * 100) / 100;
  const printQuoted = (l) => !!(printInfo(l) || {}).ask;
  const printAmount = (l) => (printInfo(l) || {}).amount || 0;
  const lineSum = (l) => { const u = unitOf(l, product(l.sku)); return u == null ? null : Math.round((u * l.qty + printAmount(l) + times(packEach(l), l) + times(cardEach(l), l)) * 100) / 100; };

  const again = () => {
    let n = 0; cart.lines.forEach((l) => {
      if (!l.again) return; delete l.again; n += 1;
      if (l.config && l.unit == null) repriceConfig(l, Number(l.qty));
      if (l.gsAgain && GS && GS.SETS[l.sku]) { const keep = { id: l.id, card: l.card, proof: l.proof }; const cfg = GS.blank(l.sku, Number(l.qty)); Object.entries(l.gsAgain).forEach(([c, pos]) => { const st = cfg.comps[c]; if (!st) return; st.brand = 'brand'; Object.entries(pos).forEach(([p, method]) => { st.pos[p] = { ...(st.pos[p] || {}), on: true, method }; }); }); Object.assign(l, GS.line(cfg), keep, { vatIncl: CM ? CM.vatIncl() : true }); delete l.gsAgain; }
    }); if (n) save();
  };
  const CM = HK.commerce || null;
  const GS = window.HK_GIFTSUITE || null;
  const acct = () => (CM ? CM.account() : { signedIn: false, type: 'guest' });
  const sim = () => { try { return sessionStorage.getItem('hk-proto-cart-sim') || ''; } catch (e) { return ''; } };
  const rec = (sku) => (CM ? CM.record(sku) : product(sku));
  const firstRs = () => cart.lines.find((x) => x.rs) || null;
  function rsUnit(l, p) {
    if (l.rs.ackUnit != null) return inB(l, l.rs.ackUnit);
    const now = CM ? CM.priceFor(rec(l.sku)).value : p.price;
    if (sim() === 'price' && firstRs() === l && l.rs.unit != null && !l.rs.ack) return +(inB(l, l.rs.unit) * 1.1).toFixed(2);
    return now != null ? now : p.price;
  }
  const artOf = (l) => (l.rs && l.rs.art ? Object.values(l.rs.art) : []);
  const multiVar = (l) => !!(l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length > 1);
  const sizeName = (z) => (C.labels.sizes || {})[z] || String(z || '').toUpperCase();
  const varByColour = (l) => { const out = []; (l.rs.variants || []).forEach((v) => { let g = out.find((x) => x.colour === v.colour); if (!g) { g = { colour: v.colour, qty: 0, sizes: [] }; out.push(g); } g.qty += Number(v.qty); if (v.size) g.sizes.push(`${sizeName(v.size)} ${Number(v.qty).toLocaleString('en-US')}`); }); return out; };
  const artPending = (l) => artOf(l).filter((a) => !(a.route === 'upload' && a.file)).length;
  const designFee = (l) => artOf(l).some((a) => a.route === 'designer') || (artState(l) || [])[1] === 'Design help requested' || !!(l.gs && (l.gs.items || []).some((x) => x.branded && x.help));
  const ART_TXT = (a) => (CM ? CM.artStatus(a).text : a.route);
  const offPack = (l, k) => (multiVar(l) ? l.rs.variants.some((v) => Number(v.qty) % k.size) : Number(l.qty) % k.size !== 0);
  function ruleIssues(l) {
    if (!CM || l.sample || l.gs || !cart.lines.includes(l)) return [];
    const out = []; const k = packOf(l); const edit = `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}`;
    if (k && offPack(l, k)) out.push({ kind: 'stock', block: true, ...(multiVar(l) ? { edit } : { fix: Math.ceil(Number(l.qty) / k.size) * k.size }), msg: CM.packMsg(k.size) });
    const group = minGroup(l); const min = moqOf(l);
    if (piecesOf(group) < min) {
      const together = group.length > 1 || multiVar(l) || (rec(l.sku).colours || []).length > 1;
      out.push({ kind: 'stock', block: true, ...(group.length === 1 && !multiVar(l) ? { fix: min } : l.rs ? { edit } : {}), msg: CM.minMsg(min, together) });
    }
    return out;
  }
  const quoteOn = () => window.HK_SETTINGS.can('quote');
  const NOQ = [[/^The price of this gift set is confirmed in a quotation\.$/, 'Contact us for the price of this gift set.'], [/, so this set is ordered by quotation\./, '. Contact us to order it.'], [/Request a quote for (.+?) and we confirm a date\./, 'Contact us about $1 and we confirm a date.'], [/Request a quote and we confirm/, 'Contact us and we confirm'], [/^This gift set is ordered by quotation only\.$/, 'Contact us to order this gift set.']];
  const mayQuoteLine = (l) => { const k = HK.lineKey ? HK.lineKey({ sku: l.sku }) : 'ready'; return window.HK_SETTINGS.canQuote(k); }; 
  const noQuote = (list, l) => list.map((i) => { const k = i.fix && i.kind === 'stock' ? packOf(l) : null; return k && i.fix % k.size ? { ...i, fix: Math.floor(i.fix / k.size) * k.size || undefined } : i; }).map((i) => (i.quote && !mayQuoteLine(l) ? { ...i, quote: false, contact: true, similar: i.kind === 'stock' && HK.similarHref ? HK.similarHref(l.sku) : '', msg: NOQ.reduce((m, [a, b]) => m.replace(a, b), i.msg) } : i));
  function lineIssues(l) {
    if (l.gs && GS) return noQuote(GS.cartIssues(l), l);
    const out = ruleIssues(l); addonIssues(l, out);
    if (noPrice(l)) return [...out, { kind: 'eligibility', block: true, quote: mayQuoteLine(l), login: true, msg: 'Log in to see the price and order this product.' }];
    if (!l.rs || !CM) return noQuote(out, l);
    const m = rec(l.sku); const seesQty = CM.seesQty();
    const short = (n, where) => (seesQty ? `Stock changed: only ${n.toLocaleString('en-US')} available now${where}.` : `Stock changed: there is not enough stock${where} for this quantity.`);
    const perm = CM.permissions(m);
    if (Array.isArray(l.rs.variants) && l.rs.variants.length && (l.rs.variants.length > 1 || l.rs.variants[0].size)) {
      l.rs.variants.forEach((x) => {
        const v = CM.stock(m, x.colour, x.size); const nm = [HK.colourOf(x.colour) ? HK.colourOf(x.colour).label : '', x.size ? sizeName(x.size) : ''].filter(Boolean).join(', ');
        if (v.status === 'out') out.push({ kind: 'stock', block: true, quote: perm.quote, edit: `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}`, msg: `${nm} is now out of stock.` });
        else if (v.available != null && Number(x.qty) > v.available) out.push({ kind: 'stock', block: true, quote: perm.quote, edit: `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}`, msg: short(v.available, ` in ${nm.toLowerCase()}`) });
      });
    } else {
    const v = CM.stock(m, l.colour);
    const col = HK.colourOf(l.colour);
    const avail = sim() === 'stock' && firstRs() === l ? Math.max(1, Math.floor(Number(l.qty) / 2)) : v.available;
    if (v.status === 'out') out.push({ kind: 'stock', block: true, quote: perm.quote, msg: `${col ? col.label : 'This variant'} is now out of stock.` });
    else if (avail != null && Number(l.qty) > avail) out.push({ kind: 'stock', block: true, quote: perm.quote, ...(seesQty ? { fix: avail } : { edit: `product.html?sku=${encodeURIComponent(l.sku)}&line=${encodeURIComponent(l.id)}` }), msg: short(avail, col ? ` in ${col.label.toLowerCase()}` : '') });
    }
    const cur = rsUnit(l, product(l.sku));
    if (cur != null && l.rs.unit != null && cur !== inB(l, l.rs.unit) && !bandOf(l)) out.push({ kind: 'price', msg: `Price updated from ${money(inB(l, l.rs.unit))} to ${money(cur)} per piece.` });
    if (!perm.cart) out.push({ kind: 'eligibility', block: true, quote: perm.quote, msg: perm.quote && quoteOn() ? 'This product is now ordered by quotation only.' : 'This product can no longer be ordered online.' });
    return noQuote(out, l);
  }
  const addonsOf = (l) => cart.lines.filter((x) => x.addonOf === l.id);
  const parentOf = (l) => (l.addonOf ? cart.lines.find((x) => x.id === l.addonOf) : null);
  function addonIssues(l, out) {
    const main = parentOf(l); if (!main || !cart.lines.includes(l)) return;
    const p = product(l.sku); const s = CM ? CM.stock(rec(l.sku), l.colour) : {}; const have = s.status === 'out' ? 0 : s.available != null ? s.available : p.qty;
    const n = Number(l.qty); const need = Number(main.qty); const f = (v) => v.toLocaleString('en-US'); const seen = CM && CM.seesQty();
    if (have != null && n > have) out.push({ kind: 'stock', block: true, quote: true, ...(have > 0 && seen ? { fix: have } : {}), msg: have > 0 ? (seen ? `Only ${f(have)} of this add-on are in stock, for ${f(need)} ${main.gs ? 'sets' : 'pieces'} of ${product(main.sku).name}.` : `There is not enough stock of this add-on for ${f(need)} ${main.gs ? 'sets' : 'pieces'}. Lower the quantity.`) : 'This add-on is now out of stock.' });
    else if (n < need) out.push({ kind: 'stock', msg: `You have ${f(n)} add-ons for ${f(need)} ${main.gs ? 'sets' : 'pieces'} of ${product(main.sku).name}.` });
  }
  const inOrder = (list) => { const main = list.filter((l) => !(l.addonOf && list.some((x) => x.id === l.addonOf))); return main.flatMap((l) => [l, ...list.filter((x) => x.addonOf === l.id)]).filter((l, i, all) => !(l.sample && l.pack) || all.findIndex((x) => x.sample && x.pack && x.pack.id === l.pack.id) === i); };
  const packLines = (l, list) => (l.sample && l.pack ? list.filter((x) => x.sample && x.pack && x.pack.id === l.pack.id) : []);
  let quoteBusy = false;
  let quoteFailed = false; 
  const QUOTE_DRAFT = 'hk-quote-draft-v1'; 
  function sendQuote(btn, onFail) {
    if (!CM || quoteBusy || !cart.quotes.length) return false;
    quoteBusy = true; if (btn) { HK.setLoading(btn, true); btn.disabled = true; }
    if (params.get('demo') === 'quote-error' && !quoteFailed && onFail) {
      quoteFailed = true;
      setTimeout(() => { quoteBusy = false; if (btn) { HK.setLoading(btn, false); btn.disabled = false; } onFail(); }, 1000);
      return true;
    }
    if (HK.loader) HK.loader('Sending your request…');
    const qc = document.getElementById('qr-form'); const g = (n) => (qc && qc.elements[n] ? String(qc.elements[n].value || '').trim() : '');
    setTimeout(() => { CM.submit({ kind: 'quote', guest: !acct().signedIn, contact: { name: g('name'), company: g('company'), email: g('email'), mobile: g('mobile') }, addons: quoteAddons(), branding: (brandOf(document.getElementById('qr-form')) || {}).text || '', lines: cart.quotes.map((l) => ({ ...l })), consent: ((f) => (f ? { newsletter: !!(f.elements.consentNewsletter || {}).checked, email: !!(f.elements.consentEmail || {}).checked, whatsapp: !!(f.elements.consentWhatsapp || {}).checked } : null))(document.getElementById('qr-form')) }); try { sessionStorage.removeItem(QUOTE_DRAFT); if (!cart.lines.length) sessionStorage.removeItem(EXTRAS_KEY); } catch (e) {  } location.href = 'order-confirmation.html'; }, 1000);
    return true;
  }
  const vStock = (l, p) => { const m = CM && l.colour ? rec(l.sku) : null; if (m && m.variantStock && m.variantStock[l.colour]) return { key: CM.stock(m, l.colour).status === 'out' ? 'out' : 'in' }; return { key: STOCK_KEY[p.stock] || 'in', qty: p.qty }; };
  const blocked = () => cart.lines.some((l) => lineIssues(l).some((i) => i.block));

  function totals() {
    const priced = cart.lines.map((l) => ({ l, p: product(l.sku) }));
    const pieces = priced.reduce((s, x) => s + (x.l.gs ? 0 : Number(x.l.qty)), 0);
    const sets = priced.reduce((s, x) => s + (x.l.gs ? Number(x.l.qty) : 0), 0); 
    const products = priced.reduce((s, x) => { const u = unitOf(x.l, x.p); return s + (u != null ? u * x.l.qty : 0); }, 0);
    const print = Math.round(priced.reduce((s, x) => s + printAmount(x.l), 0) * 100) / 100; 
    const each = (f) => Math.round(priced.reduce((s, x) => s + times(f(x.l), x.l), 0) * 100) / 100;
    const packCost = each(packEach); const cardCost = each(cardEach); 
    const subtotal = Math.round((products + print + packCost + cardCost) * 100) / 100;
    return {
      none: priced.length > 0 && !products && priced.every((x) => noPrice(x.l)), lines: priced.length, pieces, sets, products, print, packCost, cardCost, subtotal, incl: CM ? CM.vatIncl() : true,
      cards: priced.filter((x) => hasCard(x.l) && cardEach(x.l) == null).length, 
      branded: priced.some((x) => printQuoted(x.l)),
      printing: priced.some((x) => x.l.branding),
      packaging: priced.some((x) => hasPack(x.l) && packEach(x.l) == null),
      artwork: priced.reduce((s, x) => s + artPending(x.l), 0),
      design: priced.some((x) => designFee(x.l)),
      cartons: CM ? priced.reduce((s, x) => { const c = CM.cartons(rec(x.l.sku), Number(x.l.qty)); return c ? { ...s, n: s.n + 1, cartons: s.cartons + c.cartons, cbm: s.cbm + c.cbm, weight: s.weight + c.weight } : { ...s, noData: x.l.sample ? s.noData : [...new Set([...s.noData, x.p.name])] }; }, { n: 0, cartons: 0, cbm: 0, weight: 0, noData: [] }) : null,
      options: priced.some((x) => x.l.config && (x.l.config.quoted || []).some((q) => !/^Print area/.test(q))),
    };
  }

  function updateHeaderBadge() {
    const n = cart.lines.length;
    if (HK.syncCounts) HK.syncCounts(); 
    $$('[data-hk-cart-link]').forEach((a) => {
      a.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
      const b = $('.hk-tool__badge', a); if (b) b.textContent = n;
    });
  }

  function lineHTML(l, o = {}) {
    if (l.sample && l.pack) return kitLineHTML(l, o);
    const main = o.quote || o.saved ? null : (o.list || cart.lines).find((x) => x.id === l.addonOf);
    const p = product(l.sku); const col = HK.colourOf(l.colour); const cf = l.config; const k = l.kit; const n = Number(l.qty);
    const isStatic = !!(o.static || o.saved);
    const href = l.gs && GS ? GS.editHref(l, o.quote) : l.sample ? `sample-kit.html?sku=${encodeURIComponent(p.sku)}${l.colour ? `&colour=${encodeURIComponent(l.colour)}` : ''}` : `product.html?sku=${encodeURIComponent(p.sku)}${(l.rs || (l.config && String(l.id).startsWith(`cfg-${l.sku}-`))) && !o.quote && !o.saved ? `&line=${encodeURIComponent(l.id)}` : ''}`; 
    const nameId = `${o.prefix || 'cl'}-${l.id}`;
    const units = l.gs ? ['set', 'sets'] : k && k.unit ? k.unit : ['piece', 'pieces'];
    const qtyText = `${n.toLocaleString('en-US')} ${units[n === 1 ? 0 : 1]}`;
    const dt = (label, html) => (html ? `<div class="hk-attrs__item"><dt>${label}</dt><dd>${html}</dd></div>` : '');
    const pr = o.quote ? null : printInfo(l);

    const facts = rowFacts(l).map((x) => `${(x.colours || []).map((c) => HK.swatchDot(c)).join('')}${esc(x.text)}`);
    const art = artState(l);
    if (art && art[0] === 'error') facts.push(`<span class="hk-cart-line__need">${esc(art[1])}</span>`);
    if (l.sample) facts.push('<span class="hk-badge hk-badge--brand hk-cart-line__sample">Sample kit</span>');
    if (main) facts.unshift(`<span class="hk-badge hk-badge--brand">Add-on</span><span class="sr-only"> for ${esc(product(main.sku).name)}</span>`);

    const cfRow = (key) => (cf && cf.rows ? (cf.rows.find(([x]) => x === key) || [])[1] : '') || '';
    const cfSizes = cf ? (cf.sizes ? cf.sizes.join(', ') : cfRow('Available sizes')) : '';
    const cfItems = () => {
      let colourDone = false; const cols = cf.colours || [];
      return [...cf.rows.filter(([label]) => !(label === 'Price per piece' && (noPrice(l) || (!o.quote && unitOf(l, p) != null)))).map(([label, v0]) => { const value = (label === 'Sizes' && CM && CM.splitText(cf)) || (noPrice(l) ? String(v0).replace(/, AED [\d.,]+ per piece$/, '') : v0);
        const v = String(value == null ? '' : value);
        if (!colourDone && /colour/i.test(label)) {
          colourDone = true;
          if (col && !v.includes(', ')) return null; 
          const names = v.split(', '); 
          if (names.length === cols.length) return { label, colours: names.map((x, i) => ({ id: cols[i], label: x })) };
        }
        return { label, value: v };
      }), (cf.quoted || []).length ? { label: 'Charges on request', value: cf.quoted.join(', ') } : null];
    };
    const dRow = (label, value) => ({ label, value });
    const artTxt = (a) => (!a ? '' : a.help ? 'Design help requested' : a.file ? 'Single common file' : 'Needed');
    const rsVar = l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length && (multiVar(l) || l.rs.variants[0].size);
    const rsItems = () => {
      const areas = areasOf(l); const v4 = l.rs.v >= 4;
      return [
        ...(rsVar ? varByColour(l).map((g) => ({ label: HK.colourOf(g.colour) ? HK.colourOf(g.colour).label : 'Sizes', labelColour: g.colour, value: g.sizes.length ? g.sizes.join(' · ') : g.qty.toLocaleString('en-US') })) : []),
        ...(areas.length ? areas.map((a) => ({ ...dRow(a.label, [a.methodLabel || a.method, a.sizeLabel].filter(Boolean).join(' · ')), note: v4 ? [a.mode && a.mode !== 'same' ? a.modeLabel : '', (a.art && a.art.complete) || (l.rs.artwork && l.rs.artwork.help) ? '' : (a.art && a.art.text) || 'Artwork needed'].filter(Boolean).join(': ') : '' }))
          : [l.branding ? dRow(l.branding.position || 'Print area', l.branding.method) : null]),
        !v4 && l.rs.artwork ? dRow('Artwork', artTxt(l.rs.artwork)) : !v4 && artOf(l).length ? dRow('Artwork', artPending(l) ? 'Needed' : 'Supplied') : null,
        l.rs.notes ? dRow('Printing instructions', l.rs.notes) : null];
    };
    const body = l.gs && GS ? GS.cartDetails(l) : ''; const cells = l.gs && GS ? '' : cf ? HK.attrsHTML(cfItems(), { cells: true }) : l.rs ? HK.attrsHTML(rsItems(), { cells: true }) : '';
    const unit = unitOf(l, p); const together = minGroup(l).length > 1 || (rec(l.sku).colours || []).length > 1;
    const minText = l.sample ? (l.pack ? '1 of each product. The products in a ready-made kit stay together'
      : l.maxScope === 'variant' ? `Maximum ${l.variantMax || l.max || 1} for this option` : `Maximum ${l.max || 1} per product${l.variantMax ? `, ${l.variantMax} per option` : ''}${sampleUnits(l.sku, l.id) ? ` (${sampleUnits(l.sku, l.id)} in other ${l.size ? 'options' : 'colours'})` : ''}`)
      : l.gs ? (moqOf(l) > 1 ? `Minimum ${moqOf(l)} sets` : 'Complete sets only')
      : cf && oneCell(l) ? `Minimum ${(cf.moq || 1).toLocaleString('en-US')} pcs` : cf ? 'Change it with Edit' : o.quote && !k ? 'Minimum confirmed in the quotation'
      : moqOf(l) > 1 ? CM.minMsg(moqOf(l), together) : 'Minimum 1 piece';
    const qtyNote = [packNote(l), minText, multiVar(l) && !o.quote ? 'Change quantities with Edit' : ''].filter(Boolean).join(' · ');
    const kitRows = k ? [
      ...k.items.map((it) => dt(esc(it.name), it.branded ? esc([it.position, it.method].filter(Boolean).join(' · ')) : 'No printing')),
      dt('Artwork', esc(k.artwork || '')), dt('Personalisation', k.names ? `${Number(k.names).toLocaleString('en-US')} names` : ''),
      k.approval ? dt('Approval', esc(k.approval)) : k.mockup ? dt('Mock-up', 'Before production') : '',
      dt('Packaging', esc((k.addons || []).join(', '))),
    ].join('') : '';
    const meta = [
      dt('Product code', `<bdi>${esc(p.sku)}</bdi>${l.sample ? '' : HK.lineTagHTML({ sku: p.sku })}`),
      l.gs && GS ? GS.cartMeta(l) : kitRows,
      isStatic || ['Minimum 1 piece', 'Change it with Edit'].includes(qtyNote) ? '' : /^Minimum /.test(qtyNote) ? dt('Minimum order', esc(qtyNote.replace(/^Minimum (.)/, (m, c) => c.toUpperCase()))) : dt('Quantity', esc(qtyNote)),
      isStatic || l.gs || (!o.quote && lineShip(l)) ? '' : dt('Availability', HK.stockHTML(vStock(l, p))),
      o.quote || unit == null || !bandNote(l) ? '' : dt(cf ? 'Estimated unit price' : 'Unit price', `${money(unit)}${bandNote(l)}`),
      l.sample && l.discount && l.listPrice != null ? dt('Discount', `Sample discount, list price ${money(l.listPrice)}`) : '',
      l.sample && l.pack ? `<div class="hk-attrs__item" data-demo><dt>Part of</dt><dd>${esc(l.pack.name)} (counts as ${l.pack.count} samples)</dd></div>` : '', 
      (isStatic || o.quote) && !cf && l.packaging && l.packaging !== 'standard' && packEach(l) == null ? dt('Packaging', esc(PACKAGING[l.packaging] || l.packaging)) : '',
      !o.quote && packEach(l) != null ? `<div class="hk-attrs__item" data-demo><dt>${esc(PACKAGING[l.packaging] || 'Packaging')}</dt><dd>${money(packEach(l))} × ${qtyText} = ${money(times(packEach(l), l))}</dd></div>` : '',
      !o.quote && cardEach(l) != null ? `<div class="hk-attrs__item" data-demo><dt>Greeting card</dt><dd>${money(cardEach(l))} × ${qtyText} = ${money(times(cardEach(l), l))}</dd></div>` : '',
      cells,
      art && !cf ? dt('Artwork', art[0] === 'error' ? `<span class="hk-cart-line__need">${esc(art[1])}</span>` : esc(art[1])) : '',
      !pr ? '' : pr.each != null ? `<div class="hk-attrs__item" data-demo data-sample><dt>Printing</dt><dd>${money(pr.each)} × ${qtyText}${pr.setup ? ` + ${money(pr.setup)} setup` : ''} = ${money(pr.amount)}${pr.areas > 1 ? ` (${pr.areas} print areas)` : ''}, confirmed with your artwork</dd></div>`
        : dt('Printing price', pr.ask ? 'On request' : pr.text ? esc(pr.text.replace(/^./, (c) => c.toUpperCase())) : 'Included in the price'),
      l.proof && CM && CM.proofText(l.proof) ? dt('Approval', `${esc(CM.proofText(l.proof))}${l.proof.type === 'sample' ? `<span${rec(l.sku).sampleCharge || CM.examplesOn() ? ' data-demo' : ''}>${esc(CM.sampleChargeText(rec(l.sku)).replace(/^Sample c/, ', c'))}</span>` : ''}`) : '',
    ].join('');
    const pack = isStatic || o.quote || l.sample || l.gs || cf ? '' : `<div class="hk-field hk-cart-line__pack">
          <label class="hk-label" for="pk-${l.id}">Packaging</label>
          <select class="hk-select" id="pk-${l.id}" data-line-pack="${l.id}">${packagingFor(p).map((x) => `<option value="${x}"${(l.packaging || 'standard') === x ? ' selected' : ''}>${x === 'standard' ? 'Standard (included)' : `${PACKAGING[x]} (${rate('packaging', x) != null ? `${money(rate('packaging', x))} per piece` : 'on request'})`}</option>`).join('')}</select>
        </div>`;
    const cfgEdit = cf && o.prefix === 'rv' ? `<p class="hk-cart-line__cfg-edit"><a class="hk-link" href="${href}">${icon('edit')}<span class="hk-link__text">Edit configuration</span><span class="sr-only"> ${esc(p.name)}</span></a></p>` : '';
    const extras = `${pack}${o.saved ? '' : cardHTML(l, o)}`;
    const panel = `<div class="hk-attrs"><dl class="hk-attrs__grid hk-cart-line__meta">${meta}</dl></div>${body}${extras ? (isStatic ? extras : `<div class="hk-cart-line__extras">${extras}</div>`) : ''}${cfgEdit}`;

    const issues = o.quote || o.saved || o.prefix === 'cf' ? [] : lineIssues(l); 
    const issuesHTML = issues.length ? `<div class="hk-cart-line__issues">${issues.map((i) => `<div class="hk-alert hk-alert--${i.block ? 'error' : 'warning'} hk-cart-line__issue" role="${i.block ? 'alert' : 'status'}">${icon(i.kind === 'price' ? 'sell' : i.kind === 'stock' ? 'inventory_2' : 'block')}<div class="hk-alert__body"><p>${esc(i.msg)}</p>${o.static ? '' : `<p class="hk-cart-line__issue-actions">${i.fix ? `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-line-fix="${l.id}" data-fix="${i.fix}">Set quantity to ${i.fix.toLocaleString('en-US')}</button>` : ''}${i.quote ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-line-to-quote="${l.id}">${icon('request_quote')}Move to quote basket</button>` : ''}${i.similar ? `<a class="hk-btn hk-btn--ghost hk-btn--sm" href="${esc(i.similar)}">${icon('grid_view')}See similar products</a>` : ''}${i.login ? `<a class="hk-btn hk-btn--secondary hk-btn--sm" href="${HK.loginHref()}">${icon('login')}Log in for price</a>` : ''}${i.contact ? `<a class="hk-btn hk-btn--ghost hk-btn--sm" href="contact.html">${icon('support_agent')}Contact us</a>` : ''}${i.edit ? `<a class="hk-btn hk-btn--secondary hk-btn--sm" href="${esc(i.edit)}">${icon('tune')}Review configuration</a>` : ''}${i.kind === 'price' ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-line-ack="${l.id}">Accept new price</button>` : ''}</p>`}</div></div>`).join('')}</div>` : '';

    const qtyId = `qty-${l.id}`; const full = l.sample && l.qty >= sampleRoom(l);
    const fixed = isStatic || (cf && !oneCell(l)) || (multiVar(l) && !o.quote) || (l.sample && l.pack);
    const qty = fixed ? `<p class="hk-cart-line__qtyfix"><span class="sr-only">Quantity: </span>${qtyText}</p>` : `<label class="sr-only" for="${qtyId}">Quantity of ${esc(p.name)}</label>
          <div class="hk-stepper" data-hk-stepper data-hk-stepper-msg="${qtyId}-msg" data-unit="${units[1]}">
            <button type="button" class="hk-stepper__btn" data-hk-step="down" aria-label="Decrease quantity of ${esc(p.name)}">${icon('remove', 'icon-20')}</button>
            <input class="hk-stepper__input" id="${qtyId}" type="number" inputmode="numeric" min="${lineMin(l)}" max="${l.sample ? sampleRoom(l) : 100000}" step="${packOf(l) ? packOf(l).size : 1}" value="${l.qty}" data-line-qty="${l.id}" aria-describedby="${qtyId}-help ${qtyId}-msg">
            <button type="button" class="hk-stepper__btn" data-hk-step="up" aria-label="Increase quantity of ${esc(p.name)}">${icon('add', 'icon-20')}</button>
          </div>
          <p class="sr-only" id="${qtyId}-help">${esc(qtyNote)}</p>
          <p class="hk-field-msg${full ? ' hk-field-msg--error' : ''}" id="${qtyId}-msg" role="status">${full ? 'Maximum sample quantity reached.' : ''}</p>`;
    const nm = `<span class="sr-only">: ${esc(p.name)}</span>`;
    const actions = o.saved ? `<li><button type="button" class="hk-cart-line__action" data-line-restore="${l.id}">${icon('add_shopping_cart')}Move to cart${nm}</button></li>` : o.static ? '' : `
        <li><a class="hk-cart-line__action" href="${l.sample ? `sample-kit.html?edit=${encodeURIComponent(l.id)}` : href}">${icon('edit')}${l.sample && l.pack ? 'Edit kit' : 'Edit'}<span class="sr-only"> ${esc(p.name)}${l.sample ? ' sample' : ''}</span></a></li>
        ${o.quote || l.sample ? '' : `<li><button type="button" class="hk-cart-line__action" data-line-save="${l.id}">${icon('bookmark')}Save for later${nm}</button></li>`}
        <li><button type="button" class="hk-cart-line__action hk-cart-line__action--remove" data-line-remove="${l.id}" data-list="${o.quote ? 'quotes' : 'lines'}">${icon('delete')}${l.sample && l.pack ? 'Remove kit' : 'Remove'}<span class="sr-only"> ${esc(l.sample && l.pack ? l.pack.name : p.name)}</span></button></li>`;
    const sum = lineSum(l); const was = document.getElementById(`${nameId}-more`); 
    return HK.lineRowHTML({
      nameId, id: o.prefix ? '' : `line-${l.id}`, attrs: `data-line="${l.id}" tabindex="-1"${main ? ' data-addon' : ''}`, isStatic, name: p.name, href, img: imgOf(p), facts, note: o.quote || o.saved || o.prefix === 'cf' ? '' : esc(lineShip(l)).replace(/^(In stock|Made to order)/, (t) => HK.stockHTML(t === 'In stock' ? 'in' : 'mto')).replace(/(Estimated dispatch [^·]+)$/, '<span data-sample>$1</span>'), qty, 
      total: o.quote ? '<span class="hk-cart-line__ask">In your quotation</span>' : sum != null ? `<span class="sr-only">Line total: </span><span data-line-total>${money(sum)}</span>` : '<span class="hk-cart-line__ask">On request</span>',
      each: o.quote || unit == null ? '' : `${money(unit)} each${[pr && pr.each != null ? ' + printing' : '', packEach(l) != null ? ' + packaging' : '', cardEach(l) != null ? ' + card' : ''].join('')} <span class="hk-vat">${vatOfList()}</span>`,
      actions, issues: issuesHTML, panel, open: was ? !was.hidden : false,
    });
  }
  let listIncl = null; const vatOfList = () => (listIncl == null ? HK.vatLabel() : listIncl ? 'Incl. VAT' : 'Excl. VAT');
  function kitLineHTML(l, o) {
    const list = packLines(l, o.list || cart.lines); const nameId = `${o.prefix || 'cl'}-${l.id}`; const isStatic = !!(o.static || o.saved);
    const units = list.map((x) => unitOf(x, product(x.sku))); const sum = units.some((u) => u == null) ? null : units.reduce((s, u, i) => s + u * Number(list[i].qty), 0);
    const issue = o.prefix === 'cf' ? [] : list.flatMap((x) => lineIssues(x));
    return HK.lineRowHTML({
      nameId, id: o.prefix ? '' : `line-${l.id}`, attrs: `data-line="${l.id}" data-demo tabindex="-1"`, isStatic, name: l.pack.name, href: isStatic ? 'sample-kit.html' : `sample-kit.html?edit=${encodeURIComponent(l.id)}`, img: imgOf(product(l.sku)),
      facts: [esc(list.map((x) => product(x.sku).name).join(', ')), '<span class="hk-badge hk-badge--brand hk-cart-line__sample">Sample kit</span>'],
      qty: '<p class="hk-cart-line__qtyfix"><span class="sr-only">Quantity: </span>1 kit</p>',
      total: sum != null ? `<span class="sr-only">Line total: </span>${money(sum)}` : '<span class="hk-cart-line__ask">On request</span>', each: `${list.length} samples <span class="hk-vat">${vatOfList()}</span>`,
      actions: isStatic ? '' : `<li><a class="hk-cart-line__action" href="sample-kit.html?edit=${encodeURIComponent(l.id)}">${icon('edit')}Edit<span class="sr-only"> ${esc(l.pack.name)}</span></a></li><li><button type="button" class="hk-cart-line__action hk-cart-line__action--remove" data-line-remove="${l.id}" data-list="lines">${icon('delete')}Remove<span class="sr-only"> ${esc(l.pack.name)}</span></button></li>`,
      issues: issue.length ? `<div class="hk-cart-line__issues">${issue.map((i) => `<div class="hk-alert hk-alert--error hk-cart-line__issue" role="alert">${icon('block')}<div class="hk-alert__body"><p>${esc(i.msg)}</p></div></div>`).join('')}</div>` : '',
      panel: HK.attrsHTML([{ label: 'Sample limit', value: `Counts as ${l.pack.count} samples` }, ...list.map((x) => ({ label: product(x.sku).name, value: [(HK.colourOf(x.colour) || {}).label, x.size ? `Size ${sizeName(x.size)}` : '', unitOf(x, product(x.sku)) != null ? money(unitOf(x, product(x.sku))) : ''].filter(Boolean).join(' · ') }))]),
      open: false,
    });
  }
  function lineShip(l) {
    if (l.sample || l.gs || l.kit || !CM) return '';
    const m = rec(l.sku); let days = null; let inStock = false; const lead = HK.madeLead(l.sku); 
    if (l.config) {
      const t = l.unit != null && !l.config.printQuoted ? (configTiers(l) || []).filter((x) => Number(l.qty) >= x.min).pop() : null;
      if (t && t.production) days = Math.max(...t.production.match(/\d+/g).map(Number));
    } else if (!lead) {
      const vs = l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length ? l.rs.variants : [{ colour: l.colour, size: l.size, qty: l.qty }];
      inStock = vs.every((x) => { const v = CM.stock(m, x.colour, x.size); return v.status !== 'out' && (v.available == null || Number(x.qty) <= v.available); });
      const f = (window.HK_PRODUCTS.rules || {}).fulfilment; if (inStock && !l.branding && !areasOf(l).length && f) days = f.processingDays;
      else if (inStock && f && areasOf(l).length && CM.prodDays) { const d = CM.prodDays({ methods: areasOf(l).map((a) => a.method), proof: (l.proof || {}).type || 'mockup' }); if (d != null) days = f.processingDays + d; } 
    }
    const d = new Date(); let n = days; while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n -= 1; }
    return [lead ? `Made to order${days ? '' : ` · ${lead}`}` : inStock ? 'In stock' : '', days ? `Estimated dispatch ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''].filter(Boolean).join(' · ');
  }
  function rowFacts(l) {
    if (l.gs || l.kit) return lineFacts(l);
    const cf = l.config; const out = [];
    const vars = l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length > 1 ? varByColour(l).map((g) => g.colour).filter(Boolean) : [];
    const cols = vars.length ? vars : cf && cf.colours && cf.colours.length ? cf.colours : [l.colour];
    const known = cols.filter((c) => HK.colourOf(c));
    if (known.length) out.push({ colours: known, text: known.length > 2 ? `${known.length} colours` : known.map((c) => HK.colourOf(c).label).join(', ') });
    if (l.size) out.push({ text: `Size ${(C.labels.sizes || {})[l.size] || l.size}` });
    const areas = areasOf(l).map((a) => a.label).filter(Boolean);
    const where = areas.length ? areas : l.branding ? String(l.branding.position || '').split(', ').filter(Boolean) : [];
    out.push({ text: l.sample || (!l.branding && !areas.length) ? 'No printing' : where.length > 2 ? `Printing: ${where.length} positions` : where.length ? `Printing: ${where.join(', ')}` : 'Printed' });
    return out;
  }
  function lineFacts(l, quote) {
    const col = HK.colourOf(l.colour); const cf = l.config; const out = []; const areas = areasOf(l);
    const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    if (l.gs) { const b = l.gs.items.filter((x) => x.branded).length; const n = l.gs.items.length; return [{ text: `${count(n, 'product', 'products')} per set` }, { text: b ? `${b} of ${n} items printed` : 'No printing' }]; }
    if (l.kit) { const b = l.kit.items.filter((x) => x.branded).length; return [{ text: b ? `${b} of ${l.kit.items.length} items printed` : 'No printing' }]; }
    const vars = l.rs && Array.isArray(l.rs.variants) && l.rs.variants.length > 1 ? varByColour(l) : [];
    if (vars.length > 1) vars.forEach((g) => out.push({ colour: g.colour, text: `${HK.colourOf(g.colour) ? HK.colourOf(g.colour).label : ''} ${g.qty.toLocaleString('en-US')}` }));
    else if (col) out.push({ colour: l.colour, text: col.label });
    if (vars.some((g) => g.sizes.length)) out.push({ text: count(new Set(l.rs.variants.map((v) => v.size)).size, 'size', 'sizes') });
    else if (l.size) out.push({ text: `Size ${(C.labels.sizes || {})[l.size] || l.size}` });
    if (cf && cf.sizes && cf.sizes.length) { const z = CM && cf.colours && cf.colours.length === 1 ? CM.splitText(cf) : ''; out.push({ text: `${cf.sizes.length === 1 ? 'Size' : 'Sizes'} ${z || cf.sizes.join(', ')}` }); }
    if (cf && cf.facts) cf.facts.forEach((t) => out.push({ text: t }));
    const uniq = (a) => [...new Set(a.filter(Boolean))].join(', ');
    if (l.sample) out.push({ text: 'No printing' });
    else if (areas.length) out.push({ text: `${uniq(areas.map((a) => a.methodLabel || a.method))}, ${areas.length === 1 ? areas[0].label : `${areas.length} print areas`}` });
    else if (l.branding) { const n = String(l.branding.position || '').split(', ').filter(Boolean); out.push({ text: `${l.branding.method}${cf && n.length > 1 ? `, ${n.length} print areas` : n.length ? `, ${n[0]}` : ''}` }); }
    else out.push({ text: 'No printing' });
    if (l.packaging && l.packaging !== 'standard') out.push({ text: PACKAGING[l.packaging] || l.packaging });
    if (!quote && hasCard(l)) out.push({ text: 'Greeting card' });
    return out;
  }
  function artState(l) {
    if (l.config) {
      if (!l.branding) return null;
      const row = (l.config.rows.find(([x]) => x === 'Artwork') || [])[1] || '';
      const a = l.config.artwork || { file: /^(Design help|Uploading|To follow)/.test(row) ? '' : row, help: /^Design help/.test(row), later: /^To follow/.test(row) };
      return a.help ? ['info', 'Design help requested'] : a.file ? ['warn', 'Uploaded, awaiting review'] : a.later ? ['info', 'Artwork to follow'] : ['error', 'Artwork needed'];
    }
    if (!l.rs || !(l.rs.artwork || artOf(l).length)) return null;
    const a = l.rs.artwork;
    return a ? (a.help ? ['info', 'Design help requested'] : a.file ? ['warn', 'Uploaded, awaiting review'] : ['error', 'Artwork needed']) : artPending(l) ? ['error', 'Artwork needed'] : ['warn', 'Uploaded, awaiting review'];
  }
  function sumItemHTML(l, amount, extra = '') {
    if (l.sample && l.pack) { const list = packLines(l, cart.lines); const sum = list.reduce((s, x) => s + (lineSum(x) || 0), 0); return `<li${extra}><img src="${imgOf(product(l.sku))}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(l.pack.name)}</strong><span>${esc(list.map((x) => product(x.sku).name).join(', '))}</span></div><span class="hk-sum-items__amt">${money(sum)}</span></li>`; }
    const p = product(l.sku); const n = Number(l.qty); const u = l.gs ? (n === 1 ? 'set' : 'sets') : l.kit && l.kit.unit ? l.kit.unit[n === 1 ? 0 : 1] : n === 1 ? 'piece' : 'pieces';
    return `<li${extra}${parentOf(l) ? ' data-addon' : ''}><img src="${imgOf(p)}" alt="" width="48" height="48" loading="lazy"><div><strong>${esc(p.name)}</strong><span>${[parentOf(l) ? 'Add-on' : '', `${n.toLocaleString('en-US')} ${u}`, ...lineFacts(l, amount === null).map((x) => x.text), l.sample ? 'Sample kit' : ''].filter(Boolean).map(esc).join(' · ')}</span></div><span class="hk-sum-items__amt">${amount === null ? 'In your quotation' : amount}</span></li>`;
  }

  const row = (dt, dd, cls = '', small = '') => {
    if (dd === 'On request') dd = 'On&nbsp;request'; 
    return `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd${cls ? ` class="${cls}"` : ''}>${dd}</dd></div>`;
  };
  const itemRows = (t, pack) => [
    row('Items', `${t.lines} ${t.lines === 1 ? 'product' : 'products'}${t.pieces || !t.sets ? ` · ${(t.pieces || 0).toLocaleString('en-US')} ${t.pieces === 1 ? 'piece' : 'pieces'}` : ''}${t.sets ? ` · ${t.sets.toLocaleString('en-US')} gift ${t.sets === 1 ? 'set' : 'sets'}` : ''}`, 'is-text'),
    row(`Products subtotal${t.incl === false ? ', excl. VAT' : ''}`, t.none ? 'On request' : money(t.products != null ? t.products : t.subtotal), t.none ? 'is-muted' : ''),
    t.print ? row('Printing', money(t.print)) : '',
    t.packCost ? row(pack, money(t.packCost)) : '',
    t.cardCost ? row('Greeting cards', money(t.cardCost)) : '',
  ].join('');
  const openRows = (t, pack, add) => [
    t.branded ? row('Printing', 'On request', 'is-muted') : '',
    t.design ? row('Design help', 'On request', 'is-muted') : '',
    t.packaging ? row(pack, 'On request', 'is-muted') : '',
    t.options ? row('Setup and product options', 'On request', 'is-muted') : '',
    ...add.map((x) => row(esc(x), 'On request', 'is-muted')),
    t.cards ? row('Greeting cards', 'On request', 'is-muted') : '',
    t.artwork ? row('Artwork', 'Needed before production', 'is-muted') : '',
  ].join('');
  const vatRow = (t) => (t.incl === false ? row('VAT (5%)', money(vatAmt(t))) : '');
  const sumHTML = (rows, label, note, t) => `<dl class="hk-cost__rows" style="margin:0">${rows}</dl><dl style="margin:0"><div class="hk-cost__total"><dt>${label}<small>${note}</small></dt><dd>${t.none ? 'On request' : money(grand(t))}</dd></div></dl>`;
  function costHTML(t) {
    const add = addonNames();
    const open = t.branded || t.packaging || t.design || t.options || add.length || t.cards;
    const ship = row('Shipping', 'Calculated at checkout', 'is-muted');
    return sumHTML(itemRows(t, 'Packaging add-ons') + vatRow(t) + openRows(t, 'Packaging add-ons', add) + ship + cartonRow(t), 'Estimated total', `Incl. 5% VAT, before shipping${open ? ' and charges on request' : ''}`, t);
  }

  function cartonRow(t) {
    const c = t.cartons; if (!c || !c.n) return ''; const miss = c.noData || [];
    const list = miss.length > 2 ? `${miss.slice(0, 2).join(', ')} and ${miss.length - 2} more` : miss.join(' and ');
    const v = `${c.cartons.toLocaleString('en-US')} · ${c.cbm.toFixed(2)} CBM · ${c.weight.toLocaleString('en-US')} kg`;
    return row('Estimated cartons', v, 'is-text', miss.length ? `Without ${esc(list)}` : '').replace('<div class="hk-cost__row">', '<div class="hk-cost__row" data-demo data-sample data-cart-cartons>');
  }

  function card(p, prefix) {
    const href = `product.html?sku=${encodeURIComponent(p.sku)}`;
    return HK.productCard({
      sku: p.sku, brand: p.brand, name: p.name, href, img: imgOf(p),
      badges: p.badges || (p.badge ? [p.badge] : []),
      colours: arr(p.colours).map((c) => ({ value: c, label: C.colours[c].label, hex: C.colours[c].hex })),
      price: p.type === 'custom' && p.price == null ? { type: 'configure' } : p.price == null ? { type: 'request' } : { type: 'fixed', value: p.price },
      stock: STOCK_KEY[p.stock] || 'in', action: { kind: 'details', href }, attrs: arr(p.eco),
    }, { variant: 'compact', id: `${prefix}-${p.sku.toLowerCase()}` });
  }
  function renderRecs() {
    const inCart = new Set([...cart.lines, ...cart.quotes, ...cart.saved].map((l) => l.sku));
    const priced = (p) => p.price != null;
    const best = C.products.filter((p) => p.badge === 'best-seller' && priced(p) && !inCart.has(p.sku)).slice(0, 8);
    const cats = new Set([...cart.lines, ...cart.quotes].map((l) => product(l.sku).cat));
    let rec = C.products.filter((p) => cats.has(p.cat) && priced(p) && !inCart.has(p.sku) && !best.includes(p));
    if (rec.length < 5) rec = rec.concat(C.products.filter((p) => priced(p) && !inCart.has(p.sku) && !best.includes(p) && !rec.includes(p) && p.badge === 'new-arrival'));
    rec = rec.slice(0, 8);
    [['best', best], ['rec', rec]].forEach(([k, list]) => {
      const sec = $(`[data-cart-recs="${k}"]`); if (!sec) return;
      const track = $('[data-hk-carousel-track]', sec);
      if (track.dataset.done) return;
      track.innerHTML = list.map((p) => card(p, k)).join('');
      track.dataset.done = '1';
      sec.hidden = !list.length;
      HK.init(sec);
      window.dispatchEvent(new Event('resize'));
    });
  }
  function cartGroups(samples) {
    const ul = $('[data-cart-lines]');
    let head = $('[data-cart-group="regular"]'); let box = $('[data-cart-group="samples"]');
    if (!samples) { if (head) head.remove(); if (box) box.remove(); return; }
    if (!head) { head = document.createElement('h3'); head.className = 'hk-cart-group__title'; head.setAttribute('data-cart-group', 'regular'); head.textContent = 'Regular products'; ul.before(head); }
    if (!box) { box = document.createElement('div'); box.className = 'hk-cart-group'; box.setAttribute('data-cart-group', 'samples'); ul.after(box); }
    box.innerHTML = `<h3 class="hk-cart-group__title">Sample kit</h3><ul class="hk-cart-lines" role="list">${inOrder(samples).map((l) => lineHTML(l)).join('')}</ul>`;
  }
  function renderCart() {
    const root = $('[data-cart]'); if (!root) return;
    if (cartAddons.paint) cartAddons.paint();
    const t = totals();
    const empty = !cart.lines.length && !cart.quotes.length;
    $('[data-cart-empty]').hidden = !empty;
    $('[data-cart-filled]').hidden = empty;
    $('.hk-flow__sub', root).hidden = empty;
    const nl = cart.lines.length; const nq = cart.quotes.length;
    $('[data-cart-count]').textContent = [
      nl ? `${nl} ${nl === 1 ? 'product' : 'products'} to order` : '',
      nq && quoteOn() ? `${nq} ${nq === 1 ? 'quote item' : 'quote items'}` : '',
    ].filter(Boolean).join(' · ');
    $('[data-cart-count]').hidden = empty;
    updateHeaderBadge();
    if (!empty) {
      const linesWrap = $('[data-cart-lines-wrap]');
      linesWrap.hidden = !cart.lines.length;
      const samples = cart.lines.filter((l) => l.sample); const regular = cart.lines.filter((l) => !l.sample);
      const grouped = samples.length > 0 && regular.length > 0;
      $('[data-cart-lines]').innerHTML = inOrder(grouped ? regular : cart.lines).map((l) => lineHTML(l)).join('');
      cartGroups(grouped ? samples : null);
      const q = $('[data-cart-quote]');
      q.hidden = !cart.quotes.length || !quoteOn();
      $('[data-cart-quote-lines]').innerHTML = cart.quotes.map((l) => lineHTML(l, { quote: true, prefix: 'qb' })).join('');
      $('[data-cart-sum]').hidden = !cart.lines.length;
      $('[data-cart-cost]').innerHTML = costHTML(t);
      cartState();
      HK.init(root);
    }
    const saved = $('[data-cart-saved]');
    saved.hidden = !cart.saved.length;
    $('[data-cart-saved-list]').innerHTML = inOrder(cart.saved).map((l) => lineHTML(l, { saved: true, prefix: 'sv', list: cart.saved })).join('');
    renderRecs();
  }

  const goLine = (id) => { const li = document.getElementById(`line-${id}`); if (!li) return false; li.scrollIntoView({ block: 'center' }); li.focus({ preventScroll: true }); return true; };
  const nameOf = (l) => {
    if (cart.lines.filter((x) => x.sku === l.sku).length < 2) return product(l.sku).name;
    const cols = (multiVar(l) ? varByColour(l).map((g) => g.colour) : [l.colour]).map((c) => (HK.colourOf(c) || {}).label).filter(Boolean).map((x) => x.toLowerCase());
    return `${product(l.sku).name} (${[...cols, Number(l.qty).toLocaleString('en-US')].join(', ')})`;
  };
  const listOf = (names) => { const u = [...new Set(names)]; return u.length > 3 ? `${u.slice(0, 2).join(', ')} and ${u.length - 2} more` : u.length > 1 ? `${u.slice(0, -1).join(', ')} and ${u[u.length - 1]}` : u[0] || ''; };
  const blockedOf = () => cart.lines.filter((l) => lineIssues(l).some((i) => i.block));
  function cartState() {
    const main = $('[data-cart-filled] .hk-flow__main'); if (!main) return;
    let box = $('[data-cart-alerts]');
    if (!box) { box = document.createElement('div'); box.className = 'hk-cart-alerts'; box.setAttribute('data-cart-alerts', ''); main.prepend(box); }
    const notes = [];
    const bad = blockedOf(); const nBlock = bad.length;
    const at = (l, text) => ({ id: l.id, name: nameOf(l), text });
    if (nBlock) notes.push(['error', 'error', `${nBlock === 1 ? 'One product needs' : `${nBlock} products need`} your attention before checkout`, '', bad.map((l) => at(l, lineIssues(l).filter((i) => i.block).map((i) => i.msg).join(' ')))]);
    const mix = sampleMixBlocked(); const smp = cart.lines.filter((l) => l.sample); const oth = cart.lines.filter((l) => !l.sample);
    if (mix) notes.push(['error', 'error', 'Samples can’t be ordered with other products', `Samples have their own quantity limits and no printing or add-ons, so they go in an order of their own. Your samples: ${listOf(smp.map(nameOf))}. Other products: ${listOf(oth.map(nameOf))}. Keep one of the two in this cart; the other products can wait in Saved for later.`, null, `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-mix="save">Save the other products for later</button><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-mix="samples">Remove the samples</button>`]);
    const min = CM ? CM.minOrder() : null; const sub = totals().products;
    if (min != null && cart.lines.some((l) => !l.sample) && sub < min) notes.push(['warning', 'info', `Minimum order value: ${money(min)}`, `Your products come to ${money(sub)}. Add products worth ${money(min - sub)} to reach it.`]);
    if (gone.length) notes.push(['warning', 'info', gone.length === 1 ? 'A product was removed from your cart' : `${gone.length} products were removed from your cart`, `${gone.join(', ')} ${gone.length === 1 ? 'is' : 'are'} no longer available.`]);
    const noArt = cart.lines.filter((l) => { const a = artState(l); return a && (a[0] === 'error' || a[1] === 'Artwork to follow'); });
    if (noArt.length) notes.push(['info', 'schedule', `Artwork missing for ${noArt.length === 1 ? 'one product' : `${noArt.length} products`}`, 'You can order now and send it later. Production starts once our team approves it.', noArt.map((l) => { const n = artPending(l); const m = artOf(l).length; return at(l, m > 1 ? `Artwork needed for ${n} of ${m} print areas.` : `Artwork needed for ${(areasOf(l)[0] || {}).label || (l.branding && l.branding.position) || 'the print area'}.`); })]);
    box.innerHTML = notes.map(([kind, ic, title, text, list, acts]) => `<div class="hk-alert${kind === 'info' ? '' : ` hk-alert--${kind}`}" role="${kind === 'error' ? 'alert' : 'status'}">${icon(ic)}<div class="hk-alert__body"><p class="hk-alert__title">${esc(title)}</p>${text ? `<p>${esc(text)}</p>` : ''}${list && list.length ? `<ul class="hk-cart-alerts__list" role="list">${list.map((x) => `<li><a class="hk-link" href="#line-${esc(x.id)}" data-go-line="${esc(x.id)}">${esc(x.name)}</a>: ${esc(x.text)}</li>`).join('')}</ul>` : ''}${acts ? `<p class="hk-cart-line__issue-actions">${acts}</p>` : ''}</div></div>`).join('');
    box.hidden = !notes.length;
    const go = $('a[href="checkout.html"]', $('[data-cart-sum]'));
    if (go) {
      if (nBlock || mix) { go.setAttribute('aria-disabled', 'true'); go.setAttribute('aria-describedby', 'cart-block-msg'); } else { go.removeAttribute('aria-disabled'); go.removeAttribute('aria-describedby'); }
      let msg = $('#cart-block-msg');
      if (!msg) { msg = document.createElement('p'); msg.id = 'cart-block-msg'; msg.className = 'hk-field-msg hk-field-msg--error'; go.after(msg); }
      msg.textContent = nBlock ? `To continue, check ${listOf(bad.map(nameOf))} in your cart.` : mix ? 'To continue, keep only samples or only other products in this cart.' : ''; msg.hidden = !nBlock && !mix;
    }
  }

  function cartAddons() {
    const paint = () => {
      if (!cart.lines.length && !cart.quotes.length && ADDONS.some((n) => extras[n])) { ADDONS.forEach((n) => { extras[n] = false; }); extras.cardMessage = ''; saveExtras(); }
    };
    const err = () => {
      const l = cart.lines.find((x) => hasCard(x) && !String(x.card.message || '').trim()); if (!l) return;
      const t = document.querySelector(`[data-line-card-msg="${l.id}"]`); if (!t) return;
      const more = $(`[data-line="${l.id}"] [data-hk-line-more]`); if (more) HK.lineMore(more, true);
      t.setAttribute('aria-invalid', 'true'); document.getElementById(`${t.id}-err`).textContent = `Enter the greeting card message for ${nameOf(l)}.`; t.focus();
    };
    $('[data-cart]').addEventListener('click', (e) => {
      const go = e.target.closest('a[href="checkout.html"]');
      if (go && go.getAttribute('aria-disabled') !== 'true' && cardMissing()) { e.preventDefault(); err(); }
    });
    cartAddons.paint = paint; paint();
  }

  function saveCartDraft() {
    const now = new Date(); const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const list = cart.lines.filter((l) => !l.sample); if (!list.length) { HK.toast('Samples can’t be saved as a draft.'); return; }
    try {
      const had = JSON.parse(sessionStorage.getItem('hk-account-add-choices') || '[]').filter((y) => !list.some((l) => `D-${l.id}` === y.id));
      sessionStorage.setItem('hk-account-add-choices', JSON.stringify([...had, ...list.map((l) => ({ id: `D-${l.id}`, sku: l.sku, colour: l.colour, qty: Number(l.qty), branding: lineFacts(l).filter((x) => !x.colour).map((x) => x.text).concat(l.proof && CM ? CM.proofText(l.proof) : []).filter(Boolean).join(', '), saved: day, status: 'saved', line: JSON.parse(JSON.stringify(l)) }))]));
    } catch (e) { HK.toast('Your browser could not save the draft.'); return; }
    HK.toast(`${list.length} ${list.length === 1 ? 'product' : 'products'} saved in Drafts, with printing, add-ons and approval. Your cart stays as it is.`, { type: 'success' });
  }
  function cartDoc(kind) {
    const pf = kind === 'proforma'; const t = totals(); const c = (acct().contact) || {}; const title = pf ? 'Proforma invoice' : 'Packing list';
    const about = (l) => [parentOf(l) ? `Add-on for ${product(parentOf(l).sku).name}` : '', ...lineFacts(l).map((x) => x.text), l.proof && CM ? `Approval: ${CM.proofText(l.proof)}` : '', l.sample ? 'Sample' : ''].filter(Boolean).map(esc).join(' · ');
    const unitName = (l) => (l.gs ? (Number(l.qty) === 1 ? 'set' : 'sets') : Number(l.qty) === 1 ? 'piece' : 'pieces');
    const open = [t.branded ? 'printing' : '', t.packaging ? 'packaging' : '', t.cards ? 'greeting cards' : '', t.design ? 'design help' : '', t.options ? 'setup and product options' : '', 'delivery', ...addonNames().map((x) => x.toLowerCase())].filter(Boolean);
    const rows = inOrder(cart.lines).flatMap((l) => (l.sample && l.pack ? packLines(l, cart.lines) : [l])).map((l) => {
      const p = product(l.sku); const n = Number(l.qty).toLocaleString('en-US'); const first = `<td><strong>${esc(p.name)}</strong><br><bdi>${esc(p.sku)}</bdi><br>${about(l)}</td><td>${n} ${unitName(l)}</td>`;
      if (pf) { const u = unitOf(l, p); const s = lineSum(l); return `<tr>${first}<td>${u != null ? money(u) : 'On request'}</td><td>${s != null ? money(s) : 'On request'}</td></tr>`; }
      const k = CM ? CM.cartons(rec(l.sku), Number(l.qty)) : null; return `<tr>${first}<td>${k ? k.cartons.toLocaleString('en-US') : 'To confirm'}</td><td>${k ? `${k.cbm.toFixed(2)} CBM, ${k.weight.toLocaleString('en-US')} kg` : 'To confirm'}</td></tr>`;
    }).join('');
    let d = $('#cart-doc'); if (!d) { d = document.createElement('dialog'); d.id = 'cart-doc'; d.className = 'hk-dialog hk-dialog--lg'; d.setAttribute('aria-labelledby', 'cart-doc-title'); document.body.append(d); }
    d.innerHTML = `<div class="hk-dialog__header"><h2 class="hk-dialog__title" id="cart-doc-title">${title}</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
      <div class="hk-dialog__body"><div class="hk-share__preview" role="region" aria-label="Preview" tabindex="0"><div class="hk-share-sheet"><div class="hk-share-sheet__head"><img src="assets/images/brand/hak-plus-logo.png" alt="HAK Plus"><div><p class="hk-share-sheet__title">${title}</p><p>${esc(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}${c.company || c.name ? ` · ${esc(c.company || c.name)}` : ''}</p></div></div>
        <table class="hk-doc-table"><thead><tr><th scope="col">Product</th><th scope="col">Quantity</th><th scope="col">${pf ? `Unit price<small>${HK.vatLabel()}</small>` : 'Cartons'}</th><th scope="col">${pf ? `Total<small>${HK.vatLabel()}</small>` : 'Volume and weight'}</th></tr></thead><tbody>${rows}</tbody></table>
        ${pf ? `${t.incl === false ? `<p class="hk-share-sheet__total"><span>VAT (5%)</span><strong>${money(vatAmt(t))}</strong></p>` : ''}<p class="hk-share-sheet__total"><span>Total, including 5% VAT</span><strong>${money(grand(t))}</strong></p><p class="hk-share-sheet__vat">Not in this total: ${esc(open.join(', '))}.</p>` : `<p class="hk-share-sheet__total"><span>Cartons</span><strong>${t.cartons && t.cartons.n ? t.cartons.cartons.toLocaleString('en-US') : 'To confirm'}</strong></p>${t.cartons && t.cartons.noData.length ? `<p class="hk-share-sheet__vat">Not counted, carton size not on file yet: ${esc(t.cartons.noData.join(', '))}.</p>` : ''}`}
        <p class="hk-share-sheet__vat">Made from your cart. It is not an order or a tax document. Our team sends the final version.</p></div></div></div>
      <div class="hk-dialog__footer"><button type="button" class="hk-btn hk-btn--ghost" data-hk-dialog-close>Close</button><button type="button" class="hk-btn" data-doc-pdf>${icon('download')}Download PDF</button></div>`;
    $('[data-doc-pdf]', d).addEventListener('click', () => HK.printSheet($('.hk-share-sheet', d), d));
    HK.openDialog(d);
  }

  function initCart() {
    const root = $('[data-cart]'); if (!root) return; again();
    cartAddons();
    if (CM) CM.protoPanel({ actions: true, cartSim: true });
    const mode = sim();
    if (mode === 'loading' || mode === 'error') {
      const filled = $('[data-cart-filled]'); filled.hidden = true; $('[data-cart-empty]').hidden = true;
      const st = document.createElement('div'); st.className = 'hk-cart-load'; st.setAttribute('data-cart-load', '');
      st.innerHTML = mode === 'loading'
        ? `<div class="hk-cart-load__busy" role="status" aria-live="polite"><span class="hk-cart-load__spin" aria-hidden="true"></span>Loading your cart and checking prices and stock…</div>`
        : `<div class="hk-alert hk-alert--error" role="alert">${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">We couldn’t load your cart</p><p>Prices and stock could not be checked just now. Your items are kept. Try again in a moment.</p><p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-cart-retry>Try again</button></p></div></div>`;
      filled.before(st);
      const done = () => { st.remove(); try { sessionStorage.removeItem('hk-proto-cart-sim'); } catch (e) {  } renderCart(); };
      if (mode === 'loading') setTimeout(() => { st.remove(); filled.hidden = false; renderCart(); }, 1500);
      else $('[data-cart-retry]', st).addEventListener('click', done);
    } else renderCart();
    if (gone.length) save(); 
    if (/^#line-/.test(location.hash)) requestAnimationFrame(() => goLine(location.hash.slice(6)));
    if (HK.phoneBar) {
      HK.phoneBar({ name: 'Checkout shortcut', mode: 'offscreen', observe: $('[data-cart-sum]'), action: () => $('[data-cart-sum] .hk-order-sum__actions a[href="checkout.html"]'),
        figure: () => {
          const t = $('[data-cart-cost] .hk-cost__total'); if (!t) return null;
          const dt = $('dt', t); const dd = $('dd', t);
          return { label: dt ? Array.from(dt.childNodes).filter((n) => n.nodeName !== 'SMALL').map((n) => n.textContent).join('').trim() : '', value: dd ? dd.textContent.trim() : '' };
        } });
    }
    try { const r = JSON.parse(sessionStorage.getItem('hk-reorder-note')); if (r) { sessionStorage.removeItem('hk-reorder-note'); HK.toast(`${r.n} ${r.n === 1 ? 'product' : 'products'} from order ${r.no} added at today's prices.${r.left.length ? ` No longer available: ${r.left.join(', ')}.` : ''}${r.quote ? ` ${r.quote} ${r.quote === 1 ? 'product is' : 'products are'} in your quote basket.` : ''} Printing, add-ons and approval are kept. Check them with Edit.`, { type: 'success' }); } } catch (e) {  }
    if (params.get('added') === 'samples') HK.toast('Your samples were added to the cart. They are not printed and charged at the normal product price.', { type: 'success' });
    $('[data-cart-assist]').innerHTML = HK.assistHTML({ pose: 'mr-portrait', title: 'Ordering for a large team?', text: quoteOn() ? 'Our team can confirm lead times, split deliveries and prepare a formal quotation.' : 'Our team can confirm lead times and split deliveries.', message: 'Hello HAK Plus, I have a question about my cart.' });
    const focusAfter = () => { const next = $('.hk-cart-line__name a', root) || $('[data-cart-title]'); if (next) next.focus(); };
    root.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-line-remove]');
      if (rm) {
        const list = rm.dataset.list; const l = cart[list].find((x) => x.id === rm.dataset.lineRemove);
        cart[list] = cart[list].filter((x) => x !== l && !(list === 'lines' && x.addonOf === l.id) && !(l.sample && l.pack && x.pack && x.pack.id === l.pack.id)); save(); renderCart(); focusAfter(); 
        HK.toast(`${l.sample && l.pack ? l.pack.name : product(l.sku).name} removed from your ${list === 'quotes' ? 'quote basket' : 'cart'}.`);
        return;
      }
      const sv = e.target.closest('[data-line-save]');
      if (sv) {
        const l = cart.lines.find((x) => x.id === sv.dataset.lineSave);
        const go = [l, ...addonsOf(l)]; cart.lines = cart.lines.filter((x) => !go.includes(x)); cart.saved.push(...go); save(); renderCart(); focusAfter(); 
        HK.toast(`${product(l.sku).name} saved for later${go.length > 1 ? ' with its add-ons' : ''}.`);
        return;
      }
      const jump = e.target.closest('[data-go-line]');
      if (jump) { if (goLine(jump.dataset.goLine)) e.preventDefault(); return; }
      const mx = e.target.closest('[data-mix]');
      if (mx) {
        const keep = mx.dataset.mix === 'save';
        if (keep) cart.saved.push(...cart.lines.filter((x) => !x.sample));
        cart.lines = cart.lines.filter((x) => (keep ? x.sample : !x.sample)); save(); renderCart(); focusAfter();
        HK.toast(keep ? 'Your other products are in Saved for later.' : 'The samples were removed from your cart.');
        return;
      }
      const rs = e.target.closest('[data-line-restore]');
      if (rs) {
        const l = cart.saved.find((x) => x.id === rs.dataset.lineRestore);
        const back = [l, ...cart.saved.filter((x) => x.addonOf === l.id)]; cart.saved = cart.saved.filter((x) => !back.includes(x)); cart.lines.push(...back); save(); renderCart(); focusAfter();
        HK.toast(`${product(l.sku).name} moved to your cart.`, { type: 'success' });
        return;
      }
      const fx = e.target.closest('[data-line-fix]');
      if (fx) { const l = cart.lines.find((x) => x.id === fx.dataset.lineFix); setQty(l, Number(fx.dataset.fix)); if (sim() === 'stock') { try { sessionStorage.removeItem('hk-proto-cart-sim'); } catch (er) {  } } save(); renderCart(); HK.toast(`Quantity set to ${l.qty.toLocaleString('en-US')}.`); const n = $(`[data-line="${l.id}"] .hk-cart-line__name a`, root); if (n) n.focus(); return; }
      const tq = e.target.closest('[data-line-to-quote]');
      if (tq) { const l = cart.lines.find((x) => x.id === tq.dataset.lineToQuote); const go = [l, ...addonsOf(l)]; cart.lines = cart.lines.filter((x) => !go.includes(x)); go.forEach((x, i) => cart.quotes.push({ ...x, addonOf: undefined, id: `q${Date.now()}${i}` })); save(); renderCart(); focusAfter(); HK.toast(`${product(l.sku).name} moved to your quote basket.`); return; }
      const ak = e.target.closest('[data-line-ack]');
      if (ak) { const l = cart.lines.find((x) => x.id === ak.dataset.lineAck); const cur = rsUnit(l, product(l.sku)); l.rs.unit = cur; l.rs.ackUnit = cur; save(); renderCart(); HK.toast('New price accepted.'); return; }
      const go = e.target.closest('a[aria-disabled="true"][href="checkout.html"]');
      if (go) { e.preventDefault(); const first = $('.hk-cart-line__issue .hk-btn', root) || $('[data-cart-alerts] .hk-alert', root); if (first) { if (!first.matches('button, a')) first.setAttribute('tabindex', '-1'); first.focus(); } return; }
      if (e.target.closest('[data-hk-step]')) requestAnimationFrame(syncQty);
      if (e.target.closest('[data-cart-draft]')) { saveCartDraft(); return; }
      const dc = e.target.closest('[data-cart-doc]'); if (dc) { cartDoc(dc.dataset.cartDoc); return; }
      const demo = e.target.closest('[data-cart-demo]');
      if (demo) HK.toast(demo.dataset.cartDemo);
    });
    function syncQty() {
      const of = (inp) => cart.lines.find((x) => x.id === inp.dataset.lineQty) || cart.quotes.find((x) => x.id === inp.dataset.lineQty);
      $$('[data-line-qty]', root).filter((inp) => { const l = of(inp); return l && Number(inp.value) !== Number(l.qty); }).forEach((inp) => {
        const l = of(inp);
        if (l.sample) { 
          if (Number(inp.value) > sampleRoom(l)) inp.value = sampleRoom(l);
          const m = document.getElementById(`${inp.id}-msg`);
          if (m) { const at = Number(inp.value) >= sampleRoom(l); m.textContent = at ? 'Maximum sample quantity reached.' : ''; m.classList.toggle('hk-field-msg--error', at); }
        }
        if (Number(inp.value) === l.qty) return;
        setQty(l, Number(inp.value));
        const p = product(l.sku);
        const tot = $(`[data-line="${l.id}"] [data-line-total]`, root);
        if (tot && unitOf(l, p) != null) tot.textContent = money(lineSum(l));
      });
      save(); $('[data-cart-cost]').innerHTML = costHTML(totals());
      if (cart.lines.some((l) => l.rs || l.gs || l.config || l.addonOf || packOf(l) || moqOf(l) > 1 || (CM && CM.tiers(rec(l.sku)))) || (CM && CM.minOrder() != null)) { const f = document.activeElement && document.activeElement.id; renderCart(); if (f && document.getElementById(f)) document.getElementById(f).focus(); }
    }
    root.addEventListener('input', (e) => {
      const t = e.target.closest('[data-line-card-msg]'); if (!t) return;
      const l = cart.lines.find((x) => x.id === t.dataset.lineCardMsg); if (!l) return;
      l.card = { on: true, message: t.value }; save();
      if (t.value.trim()) { t.removeAttribute('aria-invalid'); const er = document.getElementById(`${t.id}-err`); if (er) er.textContent = ''; }
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-line-card]')) {
        const l = cart.lines.find((x) => x.id === e.target.dataset.lineCard); if (!l) return;
        l.card = { on: e.target.checked, message: (l.card && l.card.message) || '' }; save(); renderCart();
        const t = document.querySelector(`[data-line-card-msg="${l.id}"]`); (t || document.querySelector(`[data-line-card="${l.id}"]`)).focus();
      }
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-line-qty]')) requestAnimationFrame(syncQty);
      if (e.target.matches('[data-line-pack]')) {
        const l = cart.lines.find((x) => x.id === e.target.dataset.linePack); l.packaging = e.target.value; save(); renderCart();
        const again = document.getElementById(`pk-${l.id}`); if (again) again.focus();
      }
    });
    const promo = $('[data-promo]');
    if (promo) promo.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('input', promo); const msg = $('[data-promo-msg]', promo); const v = input.value.trim();
      input.setAttribute('aria-invalid', String(!v));
      msg.classList.toggle('hk-field-msg--error', !v);
      let offer = ''; try { offer = sessionStorage.getItem('hk-offer-code') || ''; } catch (err) {  }
      const known = !!offer && v.toUpperCase() === offer;
      msg.classList.toggle('hk-field-msg--success', known);
      msg.textContent = known ? `“${offer}” accepted. The discount has not been set yet, so your total stays the same.` : v ? `“${v}” can’t be checked in this prototype, so no discount is applied. The order system validates promo codes.` : 'Enter a promo code.';
      if (!v) input.focus();
    });
    const qf = $('#quote-basket-form');
    if (qf) qf.addEventListener('hk:valid', () => {
      if (sendQuote($('button[type="submit"]', qf))) return;
      const st = $('[data-quote-status]', qf);
      st.hidden = false;
      st.innerHTML = `${icon('info')}<div class="hk-alert__body"><p class="hk-alert__title">Demonstration only</p><p>Nothing was sent. On the live site this creates an enquiry for your salesperson, who replies with a quotation; accepting it opens checkout.</p></div>`;
    });
  }

  function flowFrame() {
    const head = $('header'); const set = () => document.documentElement.style.setProperty('--hk-ckg-head', `${head ? Math.round(head.getBoundingClientRect().height) : 0}px`);
    set(); if (head && window.ResizeObserver) new ResizeObserver(set).observe(head);
    const sum = $('.hk-ckg-sum'); const btn = $('[data-ck-sum-toggle]');
    btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); sum.classList.toggle('is-open', open); });
  }

  const stepStatus = (name, i, n, next) => `<strong>${name}</strong><span>Step ${i + 1} of ${n}${next ? `<span class="hk-ckg-steps__next"> · Next: ${next}</span>` : ''}</span>`;

  function guideQuote(form, root, onPaint) {
    const STEPS = ['items', 'delivery', 'details']; const END = 'details';
    const NAME = { items: 'Items', delivery: 'Delivery', details: 'Your details' };
    const A = acct(); const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const secOf = (k) => $(`[data-ck-step="${k}"]`, form);
    const confirmed = new Set(); let current = 'items'; let reviewed = false;
    flowFrame();

    const CONTACT = ['name', 'company', 'email', 'mobile'];
    const FIELDS = ['delivery', 'deliverTo', 'neededBy', 'deliveryBranding', 'brandLogo', 'notes', ...CONTACT];
    brandInit(form);
    const saveDraft = () => {
      const v = {}; FIELDS.forEach((n) => { v[n] = val(form, n); }); const f = form.elements.references;
      try { sessionStorage.setItem(QUOTE_DRAFT, JSON.stringify({ account: A.key, v, confirmed: [...confirmed], reviewed, files: !!(f.files && f.files.length) })); } catch (e) {  }
    };
    const setField = (n, v) => {
      if (!v) return; const f = form.elements[n];
      if (f instanceof RadioNodeList) { const r = form.querySelector(`input[name="${n}"][value="${v}"]`); if (r) r.checked = true; } else if (f.type === 'checkbox') f.checked = true; else { f.value = v; f.classList.remove('is-empty'); }
    };
    const moreBtn = $('[data-qr-more]', form);
    const more = (open) => { moreBtn.setAttribute('aria-expanded', String(open)); $('.material-symbols-rounded', moreBtn).textContent = open ? 'remove' : 'add'; $('#qr-more').hidden = !open; };
    moreBtn.addEventListener('click', () => { const open = moreBtn.getAttribute('aria-expanded') !== 'true'; more(open); if (open) form.elements.notes.focus(); });
    let d = null; try { d = JSON.parse(sessionStorage.getItem(QUOTE_DRAFT) || 'null'); } catch (e) { d = null; }
    if (d && d.v) {
      FIELDS.forEach((n) => { if (d.account === A.key || !CONTACT.includes(n) || !form.elements[n].value) setField(n, d.v[n]); });
      (d.confirmed || []).forEach((k) => confirmed.add(k)); reviewed = !!d.reviewed;
      if (d.v.notes || d.files) more(true);
      $('[data-qr-lost]').hidden = !d.files;
    }
    if (A.signedIn) {
      $('[data-qr-details-desc]').textContent = 'You are signed in, so your details are filled in for you.';
      const to = !A.pendingApproval ? savedAddresses().find((a) => a.ship) : null;
      if (to && !form.elements.deliverTo.value) setField('deliverTo', to.city);
    }
    showBlock($('[data-qr-when]', form), val(form, 'delivery') === 'hakplus');
    brandSync(form, may('whiteLabel'));
    { const box = $('[data-qr-extras]', form); const show = () => { const n = quoteAddons(); box.hidden = !n.length; $('[data-qr-extras-list]', box).textContent = n.join(', '); }; show();
      $('button', box).addEventListener('click', () => { ADDONS.forEach((n) => { extras[n] = false; }); saveExtras(); show(); root.dispatchEvent(new Event('hk:extras')); paint(); }); }

    const valid = (k) => $$('input, select, textarea', secOf(k)).filter((x) => !x.disabled).every((x) => x.checkValidity());
    const ready = (k) => confirmed.has(k) && valid(k);
    const gate = () => { const i = STEPS.findIndex((k) => k !== END && !ready(k)); return i < 0 ? STEPS.length - 1 : i; }; 
    const fmtDate = (v) => new Date(`${v}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const summary = (k) => {
      if (k === 'items') return [cart.quotes.map((l) => `${Number(l.qty).toLocaleString('en-US')} × ${product(l.sku).name}`).join(', ')];
      const own = val(form, 'delivery') === 'own'; const by = val(form, 'neededBy');
      return [own ? 'Your own courier' : 'HAK Plus delivery', own ? '' : val(form, 'deliverTo'), by ? `Needed by ${fmtDate(by)}` : '', brandOf(form) ? `Delivery branding: ${brandOf(form).text}` : '', ...quoteAddons()];
    };

    const paint = () => {
      const g = gate(); const cur = STEPS.indexOf(current);
      STEPS.forEach((k, i) => {
        secOf(k).hidden = k !== current;
        const li = $(`[data-ck-ind="${k}"]`); const b = $('.hk-steps-ind__link', li); const done = k !== current && k !== END && ready(k); const broken = k !== current && reviewed && k !== END && !ready(k);
        b.disabled = i > g && i !== cur; li.classList.toggle('is-complete', done); li.classList.toggle('is-attention', broken); li.classList.toggle('is-linked', k !== END && ready(k));
        if (k === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : broken ? icon('priority_high') : String(i + 1);
        $('[data-ck-ind-state]', li).textContent = done ? ', completed' : broken ? ', needs attention' : b.disabled ? ', not available yet' : '';
        const fold = $(`[data-ck-fold="${k}"]`, form); if (!fold) return;
        const show = done && current === END; fold.hidden = !show; 
        const html = show ? `<span class="hk-hex-icon hk-ckg-fold__mark" aria-hidden="true">${icon('check')}</span><div class="hk-ckg-fold__text"><h2 class="hk-ckg-fold__title">${i + 1}. ${NAME[k]}</h2><p>${summary(k).filter(Boolean).map(esc).join(' · ')}</p></div><button type="button" class="hk-link hk-ckg-fold__edit" data-ck-edit="${k}"><span class="hk-link__text">Edit</span><span class="sr-only"> ${NAME[k].toLowerCase()}</span></button>` : '';
        if (fold.dataset.html !== html) { fold.innerHTML = html; fold.dataset.html = html; } 
      });
      $('[data-ck-ind-status]').innerHTML = stepStatus(NAME[current], cur, STEPS.length, NAME[STEPS[cur + 1]]);
      const label = $('[data-ck-next-label]', secOf(current));
      if (label) {
        const html = reviewed ? 'Save<span class="hk-ckg-foot__to"> and return to your details</span>' : `Continue<span class="hk-ckg-foot__to"> to ${label.dataset.next}</span>`;
        if (label.innerHTML !== html) label.innerHTML = html;
      }
    };
    const go = (k, o = {}) => {
      current = k; if (k === END) reviewed = true;
      paint(); saveDraft();
      if (o.silent) return;
      const sec = secOf(k); $('[data-ck-msg]', sec).textContent = '';
      if (!reduce) { sec.classList.remove('is-entering'); void sec.offsetWidth; sec.classList.add('is-entering'); }
      if (!o.pop) history.pushState({ qr: k }, '');
      const head = $('header'); const pos = getComputedStyle(head).position;
      const top = $('[data-ck-progress]').getBoundingClientRect().top + window.scrollY - 16 - (pos === 'sticky' || pos === 'fixed' ? head.offsetHeight : 0);
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      $('.hk-ckg-head__title', sec).focus({ preventScroll: true });
    };
    const open = (k) => { const i = STEPS.indexOf(k); if (i > -1 && i <= gate()) go(k); };
    const next = () => {
      const sec = secOf(current);
      if (!valid(current)) {
        const bad = HK.checkFields(sec);
        $('[data-ck-msg]', sec).innerHTML = `${icon('error')}<span>${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} your attention before you continue.</span>`;
        if (bad[0]) bad[0].focus();
        return;
      }
      confirmed.add(current); go(reviewed ? STEPS[gate()] : STEPS[STEPS.indexOf(current) + 1]);
    };
    const changed = () => { paint(); saveDraft(); if (valid(current)) { $('[data-ck-msg]', secOf(current)).textContent = ''; $('[data-hk-form-summary]', form).hidden = true; } };
    root.addEventListener('change', changed); root.addEventListener('input', changed); 
    $$('.hk-steps-ind__link', root).forEach((b) => b.addEventListener('click', () => open(b.closest('[data-ck-ind]').dataset.ckInd)));
    form.addEventListener('click', (e) => {
      const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
      const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-ck-step]'); if (sec && sec.dataset.ckStep !== current) go(sec.dataset.ckStep);
    }, true);
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-ck-next]')) { next(); return; }
      if (e.target.closest('[data-ck-back]')) { open(STEPS[STEPS.indexOf(current) - 1]); return; }
      const ed = e.target.closest('[data-ck-edit]'); if (ed) open(ed.dataset.ckEdit);
    });
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && current !== END && e.target.matches('input') && e.target.type !== 'file') { e.preventDefault(); next(); } });
    form.addEventListener('submit', (e) => { if (current === END && gate() === STEPS.length - 1) return; e.preventDefault(); e.stopImmediatePropagation(); if (current === END) go(STEPS[gate()]); else next(); }, true);
    window.addEventListener('popstate', (e) => { const k = (e.state && e.state.qr) || 'items'; if (STEPS.indexOf(k) <= gate()) go(k, { pop: true }); });
    onPaint(paint);
    if (cart.quotes.length) { go('items', { silent: true }); history.replaceState({ qr: 'items' }, '', location.pathname + location.search); }
  }

  const BRANDING = { hakplus: 'HAK Plus', white: 'White label', logo: 'Customer logo' };
  function brandInit(form) { const mine = CM && CM.logos ? CM.logos() : []; form.elements.brandLogo.innerHTML = [...mine.filter((l) => l.main), ...mine.filter((l) => !l.main)].map((l) => `<option>${esc(l.name)}</option>`).join('') + '<option value="upload">Upload another logo</option>'; }
  function brandSync(form, show) {
    const logo = show && val(form, 'deliveryBranding') === 'logo'; const pick = form.elements.brandLogo; const mine = pick.options.length > 1;
    showBlock($('[data-brand-block]', form), show); showBlock($('[data-brand-logo]', form), logo);
    showBlock($('[data-brand-pick]', form), logo && mine); showBlock($('[data-brand-file]', form), logo && pick.value === 'upload');
  }
  function brandOf(form) {
    if (!form || !form.elements.deliveryBranding || !may('whiteLabel')) return null;
    const type = val(form, 'deliveryBranding') || 'hakplus'; const pick = val(form, 'brandLogo'); const f = form.elements.logoFile.files[0];
    const logo = type !== 'logo' ? '' : pick !== 'upload' ? pick : f ? f.name : '';
    return { type, text: [BRANDING[type], logo].filter(Boolean).join(', ') };
  }

  function initQuote() {
    const root = $('[data-quote-page]'); if (!root) return;
    if (quoteOn() && window.HK_SETTINGS.on('quoteAccount') && !acct().signedIn) { 
      $('[data-qr-empty]').hidden = true; $('[data-qr-filled]').hidden = true; updateHeaderBadge();
      $('[data-qr-empty]').insertAdjacentHTML('afterend', `<div class="hk-empty hk-empty--page">${HK.giftmateHTML('couple-hands', 'feature', { cls: 'hk-empty__giftmate', eager: true })}<h1 class="hk-empty__title">Sign in to request a quote</h1><p class="hk-empty__text">Your products are kept. Sign in or create an account to send them to our team.</p><div class="hk-empty__actions"><a class="hk-btn" href="login.html?next=quote.html">Sign in</a><a class="hk-btn hk-btn--secondary" href="register.html">Create an account</a></div></div>`); if (CM) CM.protoPanel({}); return;
    }
    if (!quoteOn()) { $('[data-qr-empty]').hidden = true; $('[data-qr-filled]').hidden = true; updateHeaderBadge(); return; } 
    const form = $('#qr-form');
    const added = params.get('added');
    const render = () => {
      const empty = !cart.quotes.length;
      $('[data-qr-empty]').hidden = !empty;
      $('[data-qr-filled]').hidden = empty;
      updateHeaderBadge();
      if (empty) return;
      const n = cart.quotes.length;
      $('[data-qr-count]').textContent = `${n} ${n === 1 ? 'item' : 'items'}. ${cart.quotes.some((l) => !l.config) ? 'Change quantities here' : 'Use Edit to change an item'}; prices come with the quotation.`; 
      $('[data-qr-lines]').innerHTML = cart.quotes.map((l) => lineHTML(l, { quote: true, prefix: 'qr' })).join('');
      const nl = cart.lines.length;
      $('[data-qr-orderable]').hidden = !nl;
      $('[data-qr-orderable-text]').innerHTML = `Your cart also has ${nl} ${nl === 1 ? 'product' : 'products'} to order at listed prices. They aren’t part of this request. <a class="hk-link" href="cart.html">Go to your cart</a>`;
      $('[data-qr-sum-items]').innerHTML = cart.quotes.map((l) => sumItemHTML(l, null)).join('');
      $('[data-qr-table]').innerHTML = cart.quotes.map((l) => {
        const p = product(l.sku); const u = l.kit && l.kit.unit ? l.kit.unit[Number(l.qty) === 1 ? 0 : 1] : 'pieces';
        const nb = l.kit ? l.kit.items.filter((x) => x.branded).length : 0;
        const br = l.kit ? (nb ? `${nb} of ${l.kit.items.length} items printed` : 'No printing') : l.branding ? `${l.branding.method} · ${l.branding.position}` : 'No printing';
        const on = !pdfOff.has(l.id);
        return `<tr${on ? '' : ' class="is-excluded"'}><td><input type="checkbox" class="hk-qr-table__pick" data-qr-pick="${l.id}"${on ? ' checked' : ''} aria-label="Include ${esc(p.name)} in the PDF"></td><td>${esc(p.name)}</td><td class="hk-num">${esc(p.sku)}</td><td>${Number(l.qty).toLocaleString('en-US')} ${u}</td><td>${esc(br)}</td><td>In your quotation</td></tr>`;
      }).join('');
      const branded = cart.quotes.some((l) => l.branding);
      const pack = cart.quotes.some((l) => l.packaging && l.packaging !== 'standard');
      $('[data-qr-cost]').innerHTML = `<dl class="hk-cost__rows" style="margin:0">${[
        row('Items', `${n} ${n === 1 ? 'item' : 'items'}`),
        row('Products', 'In your quotation', 'is-muted'),
        branded ? row('Printing', 'In your quotation', 'is-muted', 'After we review your artwork') : '',
        pack ? row('Packaging add-ons', 'In your quotation', 'is-muted') : '',
        quoteAddons().length ? row('Order add-ons', 'In your quotation', 'is-muted', esc(quoteAddons().join(', '))) : '',
        row('Shipping', 'In your quotation', 'is-muted'),
      ].join('')}</dl>`;
      $('[data-ck-sum-count]').textContent = `${n} ${n === 1 ? 'item' : 'items'}`;
      HK.init(root); if (paint) paint();
    };
    let paint = null; const pdfOff = new Set();
    render(); root.addEventListener('hk:extras', render);
    const just = added && cart.quotes.find((l) => l.id === added);
    if (just) {
      const box = $('[data-qr-added]'); box.hidden = false;
      $('[data-qr-added-title]').textContent = `${product(just.sku).name} added to your quote request`;
      box.focus();
    }
    $('[data-qr-assist]').innerHTML = `<p class="hk-ckg-note">${icon('support_agent')}<span>Questions about quantities, lead times or split deliveries? <a class="hk-link" href="${HK.waHref('Hello HAK Plus, I have a question about my quote request.')}" target="_blank" rel="noopener"><span class="hk-link__text">Chat with our team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a></span></p>`; 
    const syncQty = () => {
      $$('[data-line-qty]', root).forEach((inp) => { const l = cart.quotes.find((x) => x.id === inp.dataset.lineQty); if (l && Number(inp.value) >= Number(inp.min)) l.qty = Number(inp.value); });
      save();
    };
    root.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-line-remove]');
      if (rm) {
        const l = cart.quotes.find((x) => x.id === rm.dataset.lineRemove);
        cart.quotes = cart.quotes.filter((x) => x !== l); save(); render();
        HK.toast(`${product(l.sku).name} removed from your quote request.`);
        const next = $('.hk-cart-line__name a', root) || $('[data-qr-empty] .hk-btn'); if (next) next.focus();
        return;
      }
      if (e.target.closest('[data-hk-step]')) requestAnimationFrame(syncQty);
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-line-qty]')) requestAnimationFrame(syncQty);
      const pick = e.target.closest('[data-qr-pick]');
      if (pick) {
        if (pick.checked) pdfOff.delete(pick.dataset.qrPick); else pdfOff.add(pick.dataset.qrPick);
        pick.closest('tr').classList.toggle('is-excluded', !pick.checked); $('[data-qr-pdf-err]').hidden = true;
      }
      if (e.target.name === 'delivery') syncDelivery();
      if (['deliveryBranding', 'brandLogo'].includes(e.target.name)) brandSync(form, may('whiteLabel'));
    });
    const syncDelivery = () => { $$('[data-qr-when]', form).forEach((el) => { const [k, v] = el.dataset.qrWhen.split('='); showBlock(el, val(form, k) === v); }); };
    syncDelivery();
    const printList = () => {
      const panel = $('#qr-pdf-panel'); const closed = panel.hidden; panel.hidden = false; 
      document.body.classList.add('hk-printing-quote'); window.print();
      setTimeout(() => { document.body.classList.remove('hk-printing-quote'); panel.hidden = closed; }, 300);
    };
    root.addEventListener('click', (e) => {
      const pdfOpen = e.target.closest('[data-qr-pdf-open]');
      if (pdfOpen) {
        if (cart.quotes.length === 1) { pdfOff.clear(); render(); printList(); return; }
        const open = pdfOpen.getAttribute('aria-expanded') !== 'true'; pdfOpen.setAttribute('aria-expanded', String(open)); $('#qr-pdf-panel').hidden = !open;
        if (open) $('#qr-table-title').focus();
        return;
      }
      if (e.target.closest('[data-qr-pdf]')) {
        if (!$$('[data-qr-pick]:checked', root).length) { $('[data-qr-pdf-err]').hidden = false; return; }
        printList();
      }
      if (e.target.closest('[data-qr-draft]')) {
        const done = $('[data-qr-done]');
        if (acct().signedIn) { done.innerHTML = `${icon('check_circle')}<span><strong>Saved as a draft.</strong> You find it in My account under <a class="hk-link" href="saved-concepts.html">Drafts</a>. Demonstration only: nothing was saved.</span>`; done.focus(); return; }
        done.innerHTML = `${icon('info')}<span><strong>Sign in to save drafts.</strong> Drafts are kept in your account under Drafts, ready to add to a new or existing draft order and move to your cart in one step. <a class="hk-link" href="login.html">Sign in</a> or <a class="hk-link" href="register.html">create an account</a>. Demonstration only: nothing was saved.</span>`;
        done.focus();
      }
    });
    { const A = acct(); const ct = A.signedIn && A.contact;
      if (ct) [['name', 'name'], ['company', 'company'], ['email', 'email'], ['mobile', 'phone']].forEach(([f, k]) => { const el = form.elements[f]; if (el && !el.value && ct[k]) el.value = ct[k]; }); }
    guideQuote(form, root, (fn) => { paint = fn; });
    const quoteFail = () => {
      $('[data-qr-done]').innerHTML = '';
      $('[data-qr-done]').insertAdjacentHTML('beforebegin', `<div class="hk-alert hk-alert--error" role="alert" tabindex="-1" data-qr-fail>${icon('error')}<div class="hk-alert__body"><p class="hk-alert__title">Your request was not sent</p><p>The connection was interrupted. Everything you entered is still here: send it again.</p></div></div>`);
      $('[data-qr-fail]').focus();
    };
    form.addEventListener('hk:valid', () => {
      const prevFail = $('[data-qr-fail]'); if (prevFail) prevFail.remove();
      if (sendQuote($('button[type="submit"]', form), quoteFail)) return;
      const done = $('[data-qr-done]');
      done.innerHTML = `${icon('info')}<span><strong>Demonstration only: nothing was sent.</strong> On the live site this creates an enquiry for your salesperson, who replies with a quotation and a proof for printed items; accepting it opens checkout.</span>`;
      done.focus();
    });
  }

  const SHIP = {
    courier: { label: 'HAK Plus courier (UAE)', dd: 'On request', cls: 'is-muted', small: 'By carton count and delivery zone' },
    dhl: { label: 'DHL Express (international)', dd: 'On request', cls: 'is-muted', small: 'By carton count' },
    own: { label: 'Your own courier', dd: 'Arranged by you', cls: 'is-muted' },
    collect: { label: 'Collect from HAK Plus', dd: 'Free', cls: '' },
  };
  const PAY = { card: 'Card or online payment', link: 'Payment link by email', bank: 'Bank transfer', cheque: 'Cheque', 'on-collection': 'Cash or card on collection', cod: 'Cash on delivery', 'no-cash': 'No cash, no delivery', 'no-cheque': 'No cheque, no delivery', credit: 'Credit terms' };
  const ON_DELIVERY = ['cod', 'no-cash', 'no-cheque']; 
  const CUSTOMER = { registered: 'Registered customer', new: 'New customer (account created)', guest: 'Guest' };
  const BUYER = { corporate: 'A company', reseller: 'A reseller or distributor', personal: 'Myself' };
  const ORDER = ['account', 'delivery', 'billing', 'payment']; const LAST = 'payment';
  const STEP_NAME = { account: 'Account', delivery: 'Delivery', billing: 'Billing details', payment: 'Payment and review' };
  const DRAFT = 'hk-checkout-draft-v2';
  const savedAddresses = () => (CM ? CM.addresses() : []);
  const WAREHOUSE = 'Warehouse 1, 2, 3, Industrial Area 17, Sharjah';
  const POINT = { hq: ['Sharjah headquarters', WAREHOUSE], city: ['City Centre branch'], later: ['Collection point to confirm later'] };

  function showBlock(el, show) {
    if (!el) return;
    el.hidden = !show;
    $$('input, select, textarea, button', el).forEach((f) => { if (!f.hasAttribute('data-ck-keep')) f.disabled = !show; });
  }
  const may = (name) => window.HK_SETTINGS.can(name);
  const val = (form, name) => { const f = form.elements[name]; if (!f) return ''; if (f instanceof RadioNodeList) return f.value; return f.type === 'checkbox' ? f.checked : f.value.trim(); };

  function chargesHTML(t, o) {
    const own = !!(((window.HK_PRODUCTS || {}).rules || {}).rates);
    const charged = (o.charged || []).map((c) => { const r = row(esc(c.dt), money(c.amount), '', esc(c.small)); return own ? r : r.replace('<div class="hk-cost__row">', '<div class="hk-cost__row" data-sample>'); }).join('');
    return sumHTML(itemRows(t, 'Product packaging') + charged + vatRow(t) + openRows(t, 'Product packaging', o.addons || []) + o.ship + cartonRow(t), o.total, o.note, t);
  }

  function initCheckout() {
    const form = $('#checkout-form'); if (!form) return;
    updateHeaderBadge();
    const t = totals();
    if (!cart.lines.length) { $('[data-ck-empty]').hidden = false; $('[data-ck-filled]').hidden = true; return; }
    const A = acct(); 
    if (CM) CM.protoPanel({ payment: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const secOf = (k) => $(`[data-ck-step="${k}"]`, form);
    const radio = (n, v) => form.querySelector(`input[name="${n}"][value="${v}"]`);
    const yes = (n) => { const r = form.elements[n]; return !!r && !r.disabled && r.checked; };
    const OPT = { cartonLabels: 'stickers', repack: 'repacking', express: 'express' }; 
    const fileName = (n) => { const f = form.elements[n]; return f && !f.disabled && f.files && f.files[0] ? f.files[0].name : ''; };
    const labelFile = (input) => {
      const f = input.files && input.files[0]; const mb = Number(input.dataset.maxMb) || 5; let msg = '';
      if (f && !/\.(jpe?g|png|pdf)$/i.test(f.name)) { msg = `${f.name} can’t be used. Choose a JPG, JPEG, PNG or PDF file.`; input.value = ''; }
      else if (f && f.size > mb * 1024 * 1024) { msg = `${f.name} is larger than ${mb} MB. Choose a smaller file.`; input.value = ''; }
      const err = $('#ck-label-file-err'); err.hidden = !msg; $('span:last-child', err).textContent = msg;
      const kept = input.files && input.files[0]; const zone = input.closest('.hk-file'); const title = $('.hk-file__title', zone);
      if (!title.dataset.label) title.dataset.label = title.textContent;
      zone.classList.toggle('has-file', !!kept); title.textContent = kept ? 'Replace file' : title.dataset.label;
      const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
      $('#ck-label-file-list').innerHTML = kept ? `<li class="hk-file__item">${icon('draft', 'icon-20')}<span>${esc(kept.name)}</span><span class="hk-caption hk-text-muted hk-num">${size(kept.size)}</span><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-ck-file-remove aria-label="Remove ${esc(kept.name)}">${icon('delete_outline')}<span>Remove</span></button></li>` : '';
    };

    flowFrame();

    const items = $('[data-ck-items]'); const SHOW = 3;
    const listed = inOrder(cart.lines);
    items.innerHTML = listed.map((l, i) => { const a = lineSum(l); return sumItemHTML(l, a != null ? money(a) : 'On request', i >= SHOW ? ' data-more hidden' : ''); }).join('');
    const all = $('[data-ck-items-all]');
    if (listed.length > SHOW) {
      const more = listed.length - SHOW; all.hidden = false;
      const label = (open) => { all.setAttribute('aria-expanded', String(open)); all.innerHTML = `<span>${open ? 'Show fewer products' : `Show ${more} more ${more === 1 ? 'product' : 'products'}`}</span>${icon('expand_more')}`; $$('[data-more]', items).forEach((li) => { li.hidden = !open; }); };
      label(false); all.addEventListener('click', () => label(all.getAttribute('aria-expanded') !== 'true'));
    }
    $('[data-ck-review-lines]').innerHTML = listed.map((l) => lineHTML(l, { static: true, prefix: 'rv' })).join('');

    const charges = () => {
      const r = CM && CM.rates ? CM.rates() : null; const c = t.cartons; const base = c && c.n === t.lines ? c.cartons : null;
      const open = []; const charged = []; const n = base == null ? null : yes('repack') && r && r.repack ? Math.ceil(base / (r.repack.ratio || 1)) : base;
      const cart1 = (k) => `${k.toLocaleString('en-US')} ${k === 1 ? 'carton' : 'cartons'}`; const r2 = (v) => Math.round(v * 100) / 100;
      const add = (dt, amount, small, name) => { if (amount == null) open.push(name || dt); else charged.push({ dt, amount: r2(amount), small }); return amount == null ? null : r2(amount); };
      const per = Number(extras.stickersPerCarton); const lab = r ? r.label[extras.labelSize] : null;
      const names = Object.fromEntries(addonNames().map((x) => [x.split(' ')[0], x]));
      const out = { n, base, labelEach: lab != null ? lab : null, repackEach: r && r.repack ? r.repack.unit : null };
      if (yes('cartonLabels')) out.labels = add('Carton labels', n != null && lab != null ? n * per * lab : null, n != null ? `${(n * per).toLocaleString('en-US')} labels, ${extras.labelSize}` : '', names.Carton);
      if (yes('repack')) out.repack = add('Repacking', n != null && r && r.repack ? n * r.repack.unit : null, n != null ? `${cart1(base)} into ${n.toLocaleString('en-US')}` : '');
      if (yes('express')) open.push('Express production');
      { const b = brandOf(form); if (b && b.type !== 'hakplus') open.push(b.type === 'white' ? 'White label delivery' : 'Customer logo on the delivery'); }
      const em = val(form, 'emirate'); const zones = r ? r.courier : {}; const zone = em ? (zones[em] != null ? zones[em] : zones.default) : null; const method = val(form, 'shipMethod');
      const of = (each) => (n != null && each != null && !several() ? r2(n * each) : null); const low = Object.values(zones); out.cartons = n != null ? cart1(n) : '';
      out.courier = of(zone); out.courierFrom = em || !low.length ? null : of(Math.min(...low)); out.dhl = of(r ? r.dhl : null);
      if (['courier', 'dhl'].includes(method) && out[method] != null) { out.ship = out[method]; charged.push({ dt: 'Delivery', amount: out.ship, small: [method === 'dhl' ? 'DHL Express' : 'HAK Plus courier', method === 'dhl' ? val(form, 'country') : em, cart1(n)].filter(Boolean).join(', ') }); }
      out.open = open; out.charged = charged;
      out.t = { ...t, subtotal: r2(t.subtotal + charged.reduce((s, x) => s + x.amount, 0)), cartons: c && n != null ? { ...c, cartons: n } : c };
      return out;
    };
    const pendingCharges = (ship) => { const ch = charges(); return !!(t.branded || t.packaging || t.cards || t.design || t.options || ch.open.length || (['courier', 'dhl'].includes(ship) && ch.ship == null)); };
    const blockedLines = cart.lines.filter((l) => lineIssues(l).some((i) => i.block)).length + (sampleMixBlocked() ? 1 : 0);
    const blockedMsg = () => { const bad = blockedOf(); return bad.length ? bad.map((l) => `<strong>${esc(nameOf(l))}:</strong> ${esc(lineIssues(l).filter((i) => i.block).map((i) => i.msg).join(' '))} <a class="hk-link" href="cart.html#line-${esc(l.id)}"><span class="hk-link__text">Fix it in your cart</span></a>`).join('<br>') : '<strong>Samples can’t be ordered with other products.</strong> <a class="hk-link" href="cart.html"><span class="hk-link__text">Choose which to keep in your cart</span></a>'; };
    const sampleOnly = cart.lines.every((l) => l.sample);

    const confirmed = new Set(); let current = 'account'; let reviewed = false; let lostFiles = false;
    const FILES = ['lpoFile', 'vatCertificate', 'addressList', 'labelFile', 'logoFile', 'bankSlip', 'chequePhoto'];
    brandInit(form);
    let draft = null; try { draft = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch (e) { draft = null; }
    const saveDraft = () => {
      const v = {};
      [...form.elements].forEach((f) => {
        if (!f.name || f.type === 'file' || f.name === 'terms' || f.name === 'password') return; 
        if (f.type === 'radio') { if (f.checked) v[f.name] = f.value; } else v[f.name] = f.type === 'checkbox' ? f.checked : f.value;
      });
      try { sessionStorage.setItem(DRAFT, JSON.stringify({ account: A.key, values: v, confirmed: [...confirmed], current, reviewed, files: FILES.some(fileName) })); } catch (e) {  }
    };
    const setField = (n, v) => {
      const f = form.elements[n]; if (!f || v == null) return;
      if (f instanceof RadioNodeList) { const r = radio(n, v); if (r) r.checked = true; } else if (f.type === 'checkbox') f.checked = !!v && v !== 'no'; else { f.value = v; f.classList.toggle('is-empty', f.type === 'date' && !v); }
    };
    let wantEm = ''; 
    if (draft && draft.values) {
      Object.entries(draft.values).forEach(([n, v]) => setField(n, v));
      (draft.confirmed || []).forEach((k) => confirmed.add(k)); current = draft.current || current; reviewed = !!draft.reviewed; lostFiles = !!draft.files;
      if (!A.signedIn && draft.values && (draft.values.customerType === 'new' || (draft.values.customerType === 'guest' && draft.values.createAccount))) { confirmed.delete('account'); current = 'account'; } 
    } else {
      const pref = (cart.lines.find((l) => l.config && l.config.delivery) || {}).config; const d = pref && pref.delivery; if (d && d.method === 'courier') wantEm = d.emirate || '';
      if (d && radio('shipMethod', d.method)) { setField('shipMethod', d.method); const em = form.elements.emirate; if (d.emirate && [...em.options].some((o) => o.value === d.emirate || o.text === d.emirate)) em.value = d.emirate; }
    }
    const saved = A.signedIn && !A.pendingApproval ? savedAddresses() : [];
    const useAddress = (a) => { if (!a) return; const k = a.text.lastIndexOf(', '); setField('recipient', (A.contact || {}).name); setField('recipientTel', a.phone); setField('emirate', a.city); setField('addrArea', k > 0 ? a.text.slice(k + 2) : a.city); setField('addrLine', k > 0 ? a.text.slice(0, k) : a.text); };
    if (saved.length) form.elements.savedAddress.innerHTML = saved.map((a) => `<option value="${esc(a.id)}">${esc(a.label)}</option>`).join('') + '<option value="">Enter a new address</option>';
    if (A.signedIn) {
      const c = A.contact || {};
      setField('customerType', 'registered'); confirmed.add('account');
      if (!draft || draft.account !== A.key) {
        setField('buyerType', A.type); setField('fullName', c.name); setField('company', c.company); setField('email', c.email); setField('mobile', c.phone);
        const to = wantEm ? saved.find((a) => a.city === wantEm) : saved.find((a) => a.ship) || saved[0]; const inv = saved.find((a) => a.invoice) || saved[0];
        if (inv) setField('billingAddress', `${inv.text}, ${inv.city}`);
        if (to && !val(form, 'shipMethod')) setField('shipMethod', 'courier');
        if (to && val(form, 'shipMethod') === 'courier') { form.elements.savedAddress.value = to.id; useAddress(to); confirmed.add('billing'); }
        else if (wantEm && saved.length) { form.elements.savedAddress.value = ''; setField('recipient', c.name); setField('recipientTel', c.phone); confirmed.add('billing'); }
        if (current === 'account') current = 'delivery';
      }
      $('[data-ck-choose]').hidden = true; 
      const s = $('[data-ck-signed]'); s.hidden = false; s.setAttribute('data-demo', '');
      s.innerHTML = `<span class="hk-hex-icon" aria-hidden="true">${icon('person')}</span><div><p class="hk-ckg-signed__name">${esc(c.name || A.label)}</p><p>${[c.company, c.email].filter(Boolean).map(esc).join(' · ')}</p></div><a class="hk-link" href="login.html?next=checkout.html"><span class="hk-link__text">Use another account</span></a>`;
      if (draft && draft.account === A.key && draft.values && draft.values.savedAddress != null) setField('savedAddress', draft.values.savedAddress);
      $('[data-ck-desc]', secOf('account')).textContent = 'You are signed in, so your details are filled in for you.';
      if (A.pendingApproval) s.insertAdjacentHTML('afterend', `<p class="hk-ckg-note">${icon('hourglass_top')}<span>Your business account is waiting for approval. You can still order at list prices.</span></p>`);
    } else if (draft && draft.account !== A.key && val(form, 'customerType') === 'registered') { setField('customerType', 'guest'); confirmed.delete('account'); }
    Object.entries(OPT).forEach(([n, k]) => setField(n, !!extras[k])); setField('stickersPerCarton', extras.stickersPerCarton); setField('labelSize', extras.labelSize);
    let editAddress = false; 

    const valid = (k) => {
      const sec = secOf(k); const f = $$('input, select, textarea', sec).filter((x) => !x.disabled);
      const groups = [...new Set(f.filter((x) => x.type === 'radio').map((x) => x.name))];
      return groups.every((n) => form.querySelector(`input[name="${n}"]:checked`)) && f.every((x) => x.type === 'radio' || x.checkValidity());
    };
    const ready = (k) => confirmed.has(k) && valid(k);
    const gate = () => { const i = ORDER.findIndex((k) => k !== LAST && !ready(k)); return i < 0 ? ORDER.length - 1 : i; }; 

    const fmtDate = (v) => { if (!v) return ''; const d = new Date(`${v}T00:00:00`); return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
    const address = () => {
      const ship = val(form, 'shipMethod');
      if (ship === 'collect') return (POINT[val(form, 'collectPoint')] || []).join(', ');
      if (ship === 'own') return WAREHOUSE;
      return [val(form, 'recipient'), val(form, 'addrLine'), val(form, 'addrArea'), val(form, 'landmark'), ship === 'dhl' ? val(form, 'country') : val(form, 'emirate')].filter(Boolean).join(', ');
    };
    const several = () => !!val(form, 'multiAddress') && !!val(form, 'shipMethod') && val(form, 'shipMethod') !== 'collect';
    const summary = (k, full) => {
      const ship = val(form, 'shipMethod'); const buyer = val(form, 'buyerType'); const biz = buyer !== 'personal'; const tax = val(form, 'taxInvoice');
      if (k === 'account') return [A.signedIn ? 'Signed in' : val(form, 'createAccount') ? CUSTOMER.new : CUSTOMER[val(form, 'customerType')], val(form, 'fullName'), val(form, 'email'), full ? val(form, 'mobile') : ''];
      const labels = yes('cartonLabels');
      if (k === 'delivery') return full ? [SHIP[ship] ? SHIP[ship].label : '', ship === 'own' && val(form, 'ownCourier') ? `${val(form, 'ownCourier')} collects from our warehouse` : '', address(), ship === 'courier' || ship === 'dhl' ? val(form, 'recipientTel') : '', several() ? `Several addresses${fileName('addressList') ? `: ${fileName('addressList')}` : ''}` : '',
        brandOf(form) ? `Delivery branding: ${brandOf(form).text}` : '', labels ? `Outer carton labels: ${extras.labelSize}, ${extras.stickersPerCarton} per carton${fileName('labelFile') ? `, ${fileName('labelFile')}` : ''}` : '', labels && val(form, 'labelNotes') ? `Label comments: ${val(form, 'labelNotes')}` : '', yes('repack') ? 'Repacking: Yes' : '', yes('express') ? 'Express production: Yes' : '',
        val(form, 'neededBy') ? `Needed by ${fmtDate(val(form, 'neededBy'))}` : '', val(form, 'instructions') ? `Instructions: ${val(form, 'instructions')}` : '']
        : [SHIP[ship] ? SHIP[ship].label : '', ship === 'courier' ? val(form, 'emirate') : ship === 'dhl' ? val(form, 'country') : ship === 'collect' ? (POINT[val(form, 'collectPoint')] || [''])[0] : '', several() ? 'Several addresses' : '', brandOf(form) && brandOf(form).type !== 'hakplus' ? BRANDING[brandOf(form).type] : '', labels ? 'Outer carton labels' : '', yes('repack') ? 'Repacking' : '', yes('express') ? 'Express production' : ''];
      if (k === 'billing') return [biz ? val(form, 'company') : '', BUYER[buyer] ? `For ${BUYER[buyer].toLowerCase()}` : '', !full ? (tax ? 'Tax invoice' : '') : '', ...(full ? [biz ? val(form, 'designation') : '', val(form, 'orderRef') ? `Purchase order reference: ${val(form, 'orderRef')}` : '', fileName('lpoFile') ? `Purchase order file: ${fileName('lpoFile')}` : '',
        tax ? `Tax invoice, TRN ${val(form, 'trn')}` : '', tax && val(form, 'billingAddress') ? `Billing address: ${val(form, 'billingAddress')}` : '', tax && val(form, 'financeContact') ? `Accounts contact: ${val(form, 'financeContact')}` : '', fileName('vatCertificate') ? `VAT certificate: ${fileName('vatCertificate')}` : ''] : [])];
      return [];
    };

    const notice = (k, html, tone = 'warning') => { const n = $('[data-ck-notice]', secOf(k)); n.hidden = !html; n.className = `hk-alert hk-alert--${tone}`; n.innerHTML = html ? `${icon(tone === 'info' ? 'info' : 'warning')}<div class="hk-alert__body"><p>${html}</p></div>` : ''; };

    const refresh = () => {
      const cust = val(form, 'customerType'); const buyer = val(form, 'buyerType'); const ship = val(form, 'shipMethod'); const biz = buyer === 'corporate' || buyer === 'reseller';
      showBlock($('[data-ck-signin]'), cust === 'registered' && !A.signedIn);
      const signIn = cust === 'registered' && !A.signedIn; 
      showBlock($('[data-ck-person]'), !signIn); showBlock($('[data-ck-create]'), cust === 'guest');
      showBlock($('[data-ck-newacc]'), cust === 'new' || (cust === 'guest' && val(form, 'createAccount')));
      showBlock($('[data-ck-guest]'), cust === 'guest');
      showBlock($('[data-ck-buyer]'), !!buyer); showBlock($('[data-ck-billing]'), !!buyer);
      if (buyer) {
        showBlock($('[data-ck-company]'), biz); showBlock($('[data-ck-desig]'), biz); showBlock($('[data-ck-lpo]'), biz);
        showBlock($('[data-ck-tax]'), !!val(form, 'taxInvoice'));
      }
      const addr = ship === 'courier' || ship === 'dhl';
      showBlock($('[data-ck-address]'), addr);
      showBlock($('[data-ck-saved]'), ship === 'courier' && saved.length > 0);
      if (addr) { showBlock($('[data-ck-emirate]'), ship === 'courier'); showBlock($('[data-ck-country]'), ship === 'dhl'); }
      { const one = ship === 'courier' && saved.length > 0 && !!val(form, 'savedAddress') && !editAddress && $$('[data-ck-addr-fields] input, [data-ck-addr-fields] select').filter((x) => !x.disabled).every((x) => x.checkValidity());
        $('[data-ck-addr-fields]').hidden = one; const c = $('[data-ck-addr-card]'); c.hidden = !one;
        if (one) $('address', c).innerHTML = `<strong>${esc(val(form, 'recipient'))}</strong>, <bdi dir="ltr">${esc(val(form, 'recipientTel'))}</bdi><br>${[val(form, 'addrLine'), val(form, 'addrArea'), val(form, 'landmark'), val(form, 'emirate')].filter(Boolean).map(esc).join(', ')}`; }
      const once = $('[data-ck-once]'); if (once) once.hidden = !A.signedIn || !!A.pendingApproval || ship !== 'courier'; 
      showBlock($('[data-ck-owncourier]'), ship === 'own');
      showBlock($('[data-ck-collect]'), ship === 'collect');
      showBlock($('[data-ck-multi]'), !!ship && ship !== 'collect');
      showBlock($('[data-ck-multi-file]'), several());
      showBlock($('[data-ck-when-block]'), !!ship);
      brandSync(form, !!ship && may('whiteLabel'));
      const opts = { stickers: !sampleOnly && may('cartonLabels'), repack: !sampleOnly && may('repacking'), express: !sampleOnly };
      const nOpts = Object.values(opts).filter(Boolean).length; showBlock($('[data-ck-pack]'), !!ship && nOpts > 0);
      if (ship) Object.entries(opts).forEach(([k, on]) => showBlock($(`[data-ck-opt="${k}"]`), on));
      $('[data-ck-opts]').dataset.n = nOpts;
      $('[data-ck-pack-title]').textContent = opts.stickers || opts.repack ? 'Cartons and production' : 'Production';
      showBlock($('[data-ck-labels]'), yes('cartonLabels'));
      { const c = $('[data-ck-count]'); const n = form.elements.labelNotes; if (c && n) c.textContent = `${n.value.length.toLocaleString('en-US')} / ${n.maxLength.toLocaleString('en-US')}`; }
      let dropped = '';
      const payGate = (v, okNow, reason) => {
        const ok = okNow && may(`pay-${v}`); 
        const r = radio('payment', v); if (!ok && r.checked) { r.checked = false; dropped = PAY[v]; }
        r.disabled = !ok; $('.hk-rcard__reason', r.closest('.hk-rcard')).textContent = ok ? '' : reason;
      };
      ON_DELIVERY.forEach((v) => payGate(v, ship === 'courier' && !A.pendingApproval, 'Available with HAK Plus delivery in the UAE.'));
      payGate('on-collection', ship === 'collect' && !A.pendingApproval, 'Available when you collect from HAK Plus.');
      const ct = A.creditTerms; const room = ct ? ct.limit - ct.used : 0;
      if (ct && cust === 'registered') { const txt = $('.hk-rcard__text', radio('payment', 'credit').closest('.hk-rcard')); txt.textContent = `${money(room)} of your ${money(ct.limit)} credit limit is available.`; txt.setAttribute('data-demo', ''); }
      { const n = $('[data-ck-creditnote]'); n.hidden = !(ct && cust === 'registered'); if (!n.hidden) $('span:last-child', n).textContent = `You have approved credit terms: ${money(room)} of ${money(ct.limit)} is available. You can choose credit terms in the next step.`; }
      const creditOk = cust === 'registered' && (CM ? A.credit : true);
      payGate('credit', creditOk && !(ct && charges().t.subtotal > room), creditOk ? 'This order is above your available credit.' : cust === 'guest' ? 'Not available for guest orders.' : A.signedIn && !A.credit ? 'Your account has no approved credit terms.' : 'For approved credit accounts after sign-in.');
      ['card', 'link', 'bank', 'cheque'].forEach((v) => payGate(v, true, ''));
      Object.keys(PAY).forEach((v) => { const r = radio('payment', v); const wait = !!A.pendingApproval && ['on-collection', 'credit', ...ON_DELIVERY].includes(v); r.closest('.hk-rcard').hidden = wait || (r.disabled && !(v === 'credit' && ct && cust === 'registered' && may('pay-credit'))); });
      if (dropped) { confirmed.delete('payment'); notice('payment', `${esc(dropped)} isn’t available with your latest choices. Please choose another payment method.`); }
      const pend = pendingCharges(ship);
      if (current === LAST && !pend && (!A.signedIn || A.type === 'personal') && !val(form, 'payment')) setField('payment', 'card');
      const pay = val(form, 'payment');
      showBlock($('[data-ck-bank]'), pay === 'bank'); showBlock($('[data-ck-cheque]'), pay === 'cheque');
      showBlock($('[data-ck-link]'), pay === 'link'); showBlock($('[data-ck-card]'), pay === 'card');
      const later = 'After we confirm your order';
      const onDel = { cod: 'Cash to our driver on delivery', 'no-cash': 'Cash first, then we hand over', 'no-cheque': 'Cheque first, then we hand over' };
      const when = pend ? { card: later, link: later, bank: later, cheque: later, 'on-collection': 'When you collect', credit: 'Invoiced on your terms', ...onDel }
        : { card: 'Paid now', link: 'Paid from the email link', bank: 'Needs finance approval', cheque: 'Needs finance approval', 'on-collection': 'When you collect', credit: 'Invoiced on your terms', ...onDel };
      $$('[data-ck-when]', form).forEach((el) => { el.textContent = when[el.dataset.ckWhen]; });
      $('[data-ck-terms-print]').hidden = !pend || !pay;
      $('[data-ck-terms-noprint]').hidden = pend || !['bank', 'cheque'].includes(pay);

      const ch = charges(); const s = SHIP[ship]; const shipOpen = !s || (['courier', 'dhl'].includes(ship) && ch.ship == null);
      const shipRow = ch.ship != null ? '' : !s ? row('Delivery', 'Not chosen yet', 'is-muted')
        : ship === 'collect' ? row('Delivery', 'You collect', 'is-muted')
        : ship === 'own' ? row('Delivery', s.dd, s.cls)
        : row('Delivery', s.dd, s.cls);
      const part = pend || !s; const total = part ? 'Confirmed so far' : 'Total to pay';
      $('[data-ck-cost]').innerHTML = chargesHTML(ch.t, { ship: shipRow, shipOpen, charged: ch.charged, addons: ch.open, total, note: part ? 'Incl. 5% VAT, before the open charges' : 'Incl. 5% VAT' });
      $('[data-ck-sum-count]').textContent = `${t.lines} ${t.lines === 1 ? 'product' : 'products'}`;
      $('[data-ck-sum-label]').textContent = total; $('[data-ck-sum-amt]').textContent = money(grand(ch.t));
      const price = (k, amount, unit, small) => { const el = $(`[data-ck-price="${k}"]`); el.textContent = amount != null ? money(amount) : unit != null ? `${money(unit)} ${small}` : el.dataset.none; el.toggleAttribute('data-demo', amount != null || unit != null); el.toggleAttribute('data-sample', amount != null || unit != null); };
      price('stickers', ch.labels, ch.labelEach, 'per label'); price('repack', ch.repack, ch.repackEach, 'per carton'); 
      { const one = (k, v, from) => { const el = $(`[data-ck-price="${k}"]`); el.innerHTML = v != null ? `${from ? 'From ' : ''}${money(v)} <span class="hk-vat">${HK.vatLabel()}</span> · ${ch.cartons}` : 'On request'; el.toggleAttribute('data-demo', v != null); el.toggleAttribute('data-sample', v != null); }; one('courier', ch.courier != null ? ch.courier : ch.courierFrom, ch.courier == null); one('dhl', ch.dhl); }

      { const add = $('[data-ck-review-addons]'); const cards = cart.lines.filter(hasCard); add.hidden = !cards.length; add.innerHTML = `${cards.map((l) => `<p>Greeting card, ${esc(product(l.sku).name)}: “${esc(l.card.message || '')}”</p>`).join('')}`; }
      $('[data-ck-submit-label]').textContent = pend ? 'Submit order request' : pay === 'card' ? 'Pay and place order' : 'Place order';
      $('[data-ck-submit-note]').textContent = pend ? 'Nothing is charged now. Our team confirms the remaining charges and payment with you before production.'
        : pay === 'card' ? 'You pay on the payment provider’s secure page. Your cart is kept until the payment is confirmed.'
        : pay === 'credit' ? 'Invoiced within your approved credit terms.'
        : sampleOnly ? 'Your salesperson confirms the order and the delivery date.'
        : 'Your salesperson confirms the order, artwork and delivery date before production starts.';
      paint();
    };

    const following = () => ORDER.find((k, i) => i > ORDER.indexOf(current) && (k === LAST || !ready(k)));
    const TO = { delivery: 'delivery', billing: 'billing details', payment: 'payment' };
    const paint = () => {
      const g = gate(); const cur = ORDER.indexOf(current);
      ORDER.forEach((k, i) => {
        secOf(k).hidden = k !== current;
        const li = $(`[data-ck-ind="${k}"]`); const b = $('.hk-steps-ind__link', li); const done = k !== current && k !== LAST && ready(k);
        const broken = k !== current && reviewed && k !== LAST && !ready(k);
        b.disabled = i > g && i !== cur; li.classList.toggle('is-complete', done); li.classList.toggle('is-attention', broken);
        li.classList.toggle('is-linked', k !== LAST && ready(k)); 
        if (k === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : broken ? icon('priority_high') : String(i + 1);
        const fold = $(`[data-ck-fold="${k}"]`, form);
        if (fold) {
          const show = done && current === LAST; fold.hidden = !show; const name = k === 'billing' ? 'Billing and order details' : STEP_NAME[k];
          const html = show ? `<span class="hk-hex-icon hk-ckg-fold__mark" aria-hidden="true">${icon('check')}</span><div class="hk-ckg-fold__text"><h2 class="hk-ckg-fold__title">${i + 1}. ${name}</h2><p>${summary(k, true).filter(Boolean).map(esc).join(' · ')}</p></div><button type="button" class="hk-link hk-ckg-fold__edit" data-ck-edit="${k}"><span class="hk-link__text">Edit</span><span class="sr-only"> ${name.toLowerCase()}</span></button>` : '';
          if (fold.dataset.html !== html) { fold.innerHTML = html; fold.dataset.html = html; } 
        }
        $('[data-ck-ind-state]', li).textContent = done ? ', completed' : broken ? ', needs attention' : b.disabled ? ', not available yet' : '';
      });
      $('[data-ck-ind-status]').innerHTML = stepStatus(STEP_NAME[current], cur, ORDER.length, STEP_NAME[following()]);
      $('[data-ck-progress]').style.setProperty('--ckg-done', `${((cur + 1) / ORDER.length) * 100}%`);
      const label = $('[data-ck-next-label]', secOf(current));
      if (label) {
        const signIn = current === 'account' && val(form, 'customerType') === 'registered' && !A.signedIn;
        const html = signIn ? 'Sign in' : reviewed ? 'Save<span class="hk-ckg-foot__to"> and return to payment</span>' : `Continue<span class="hk-ckg-foot__to"> to ${TO[following()]}</span>`;
        if (label.innerHTML !== html) label.innerHTML = html; 
      }
    };

    const go = (k, o = {}) => {
      current = k; if (k === LAST) reviewed = true;
      refresh(); saveDraft();
      if (o.silent) return;
      const sec = secOf(k); $('[data-ck-msg]', sec).textContent = '';
      if (!reduce) { sec.classList.remove('is-entering'); void sec.offsetWidth; sec.classList.add('is-entering'); }
      if (!o.pop) history.pushState({ ck: k }, '');
      const top = $('[data-ck-progress]').getBoundingClientRect().top + window.scrollY - 16 - (getComputedStyle($('header')).position === 'sticky' || getComputedStyle($('header')).position === 'fixed' ? $('header').offsetHeight : 0);
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      $('.hk-ckg-head__title', sec).focus({ preventScroll: true });
    };
    const open = (k) => { const i = ORDER.indexOf(k); if (i > -1 && i <= gate()) go(k); };
    const next = () => {
      refresh(); const sec = secOf(current); const msg = $('[data-ck-msg]', sec);
      if (current === 'account' && val(form, 'customerType') === 'registered' && !A.signedIn) { saveDraft(); location.href = 'login.html?next=checkout.html'; return; }
      if (!valid(current)) {
        const bad = HK.checkFields(sec);
        msg.innerHTML = `${icon('error')}<span>${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} your attention before you continue.</span>`;
        if (bad[0]) bad[0].focus();
        return;
      }
      confirmed.add(current); notice(current, '');
      go(ORDER[gate()]); 
    };

    const clearMsg = () => { if (valid(current)) $('[data-ck-msg]', secOf(current)).textContent = ''; };
    form.addEventListener('change', (e) => {
      if (OPT[e.target.name]) { extras[OPT[e.target.name]] = e.target.checked; saveExtras(); }
      if (e.target.name === 'stickersPerCarton') { extras.stickersPerCarton = e.target.value; saveExtras(); }
      if (e.target.name === 'labelSize') { extras.labelSize = e.target.value; saveExtras(); }
      if (e.target.name === 'labelFile') labelFile(e.target);
      if (e.target.name === 'savedAddress') { editAddress = false; const a = saved.find((x) => x.id === e.target.value); if (a) useAddress(a); else ['recipient', 'recipientTel', 'emirate', 'addrArea', 'addrLine', 'landmark'].forEach((n) => setField(n, '')); }
      refresh(); saveDraft();
      if (e.target.matches('input[type="radio"], input[type="checkbox"], input[type="file"], select')) clearMsg();
      if (e.target.name === 'payment') notice('payment', '');
    });
    form.addEventListener('input', (e) => { if (e.target.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="file"]), textarea')) { refresh(); saveDraft(); clearMsg(); } });
    $$('.hk-steps-ind__link').forEach((b) => b.addEventListener('click', () => open(b.closest('[data-ck-ind]').dataset.ckInd)));
    form.addEventListener('click', (e) => {
      const d = e.target.closest('[data-cart-demo]'); if (d) { e.preventDefault(); HK.toast(d.dataset.cartDemo); return; }
      if (e.target.closest('[data-ck-file-remove]')) { const f = form.elements.labelFile; f.value = ''; labelFile(f); refresh(); saveDraft(); f.focus(); return; }
      if (e.target.closest('[data-ck-addr-edit]')) { editAddress = true; refresh(); form.elements.recipient.focus(); return; }
      if (e.target.closest('[data-ck-more]')) { more(true); form.elements.instructions.focus(); return; }
      if (e.target.closest('[data-ck-next]')) { next(); return; }
      if (e.target.closest('[data-ck-back]')) { open(ORDER[ORDER.indexOf(current) - 1]); return; }
      const ed = e.target.closest('[data-ck-edit]'); if (ed) open(ed.dataset.ckEdit);
    });
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && current !== LAST && e.target.matches('input') && e.target.type !== 'file') { e.preventDefault(); next(); } });
    form.addEventListener('submit', (e) => { if (current === LAST && gate() === ORDER.length - 1) return; e.preventDefault(); e.stopImmediatePropagation(); if (current === LAST) go(ORDER[gate()]); else next(); }, true);
    form.addEventListener('click', (e) => {
      const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
      const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-ck-step]'); if (sec && sec.dataset.ckStep !== current) go(sec.dataset.ckStep);
    }, true);
    const fromHash = () => { const sec = location.hash && document.getElementById(location.hash.slice(1)); return sec && sec.dataset.ckStep; };
    window.addEventListener('popstate', (e) => { const k = e.state && e.state.ck; if (k && ORDER.indexOf(k) <= gate()) go(k, { pop: true }); });

    const more = (open) => { $('[data-ck-more]').hidden = open; $('#ck-more').hidden = !open; };
    more(!!val(form, 'instructions'));

    refresh();
    { const want = fromHash() || current; go(ORDER[Math.min(ORDER.indexOf(want), gate())], { silent: true });
      history.replaceState({ ck: current }, '', location.pathname + location.search); 
      const last = CM && CM.lastTx();
      if (last && last.state === 'failed' && current === 'payment') notice('payment', 'Your last payment did not go through and nothing was charged. Try again, or choose another payment method.');
      else if (lostFiles) notice(current, 'We kept your details. Files can’t be kept when you leave the page, so please add them again.', 'info'); }

    let submitting = false;
    const keepAddress = (r) => {
      if (r.state === 'failed' || !A.signedIn || A.pendingApproval || several() || val(form, 'shipMethod') !== 'courier' || val(form, 'addressThisOrder')) return;
      const a = { label: val(form, 'addrArea'), text: [val(form, 'addrLine'), val(form, 'landmark'), val(form, 'addrArea')].filter(Boolean).join(', '), city: val(form, 'emirate'), phone: val(form, 'recipientTel') };
      if (!savedAddresses().some((x) => x.text === a.text && x.city === a.city && x.phone === a.phone)) CM.addAddress({ ...a, invoice: false, ship: false });
    };
    form.addEventListener('hk:valid', () => {
      if (submitting || !CM) return;
      const done = $('[data-ck-done]'); const ship = val(form, 'shipMethod'); const pay = val(form, 'payment'); const pend = pendingCharges(ship);
      if (blockedLines) { done.innerHTML = `${icon('error')}<span>${blockedMsg()}</span>`; done.focus(); return; }
      const noMsg = cart.lines.find((l) => hasCard(l) && !String(l.card.message || '').trim());
      if (noMsg) { done.innerHTML = `${icon('error')}<span><strong>The greeting card for ${esc(nameOf(noMsg))} has no message.</strong> <a class="hk-link" href="cart.html#line-${esc(noMsg.id)}"><span class="hk-link__text">Add it in your cart</span></a>, or remove the card.</span>`; done.focus(); return; }
      submitting = true; const btn = $('[data-ck-submit]'); HK.setLoading(btn, true); btn.disabled = true; form.setAttribute('aria-busy', 'true');
      $$('[data-ck-back], [data-ck-edit], .hk-steps-ind__link').forEach((b) => { b.disabled = true; });
      $('[data-ck-submit-label]').textContent = !pend && pay === 'card' ? 'Processing payment…' : 'Sending…';
      if (HK.loader) HK.loader(!pend && pay === 'card' ? 'Waiting for the payment provider…' : 'Your Giftmate is sending your order…');
      const ch = charges();
      const tx = {
        kind: 'order', pendingCharges: pend, payment: pay, paymentLabel: PAY[pay] || '',
        customer: val(form, 'createAccount') ? 'new' : val(form, 'customerType'), buyer: val(form, 'buyerType'), delivery: (SHIP[ship] || {}).label || '', reference: val(form, 'orderRef') || '',
        addons: ch.open, charged: ch.charged, shipCost: ch.ship != null ? ch.ship : null, cardMessage: cart.lines.filter(hasCard).map((l) => `${product(l.sku).name}: ${String(l.card.message || '').trim()}`).join(' · '),
        contact: { name: val(form, 'fullName'), company: val(form, 'buyerType') === 'personal' ? '' : val(form, 'company'), email: val(form, 'email'), mobile: val(form, 'mobile') },
        ship, address: address(), several: several(), neededBy: fmtDate(val(form, 'neededBy')),
        branding: (brandOf(form) || {}).text || '', cartonLabels: yes('cartonLabels') ? { size: extras.labelSize, per: extras.stickersPerCarton, file: fileName('labelFile'), notes: val(form, 'labelNotes') } : null, repack: yes('repack'), express: yes('express'), addonsOther: [],
        lines: cart.lines.map((l) => ({ ...l, ...(l.rs && l.rs.print ? { rs: { ...l.rs, print: { ...l.rs.print, each: printInfo(l).each, setup: printInfo(l).setup } } } : l.gs && l.gs.print ? { gs: { ...l.gs, print: { ...l.gs.print, each: printInfo(l).each, setup: printInfo(l).setup } } } : {}), unitNow: unitOf(l, product(l.sku)), printNow: (printInfo(l) || {}).each, packNow: packEach(l), cardNow: cardEach(l), vatIncl: CM.vatIncl() })), 
        totals: { ...ch.t }, 
        sample: sampleOnly, sampleLines: cart.lines.filter((l) => l.sample).length, 
      };
      setTimeout(() => {
        try { sessionStorage.setItem('hk-sim-last-order', JSON.stringify({ simulated: true, target: 'Odoo sale order', lines: tx.lines.map((l) => ({ sku: l.sku, variant: l.colour || null, size: l.size || null, qty: Number(l.qty), unitPrice: l.unitNow, sampleKit: !!l.sample, sampleLineId: l.sample ? l.id : null, branding: l.branding || null, variants: l.rs && Array.isArray(l.rs.variants) ? l.rs.variants : null, printAreas: l.rs && Array.isArray(l.rs.areas) ? l.rs.areas.map((a) => ({ ...a, art: a.art ? { ...a.art, files: undefined } : a.art })) : null, artwork: l.rs ? l.rs.artwork || l.rs.art : null, brandingNotes: l.rs ? l.rs.notes || '' : '', packaging: l.packaging || 'standard' })) })); } catch (e) {  }
        const rec2 = CM.submit(tx);
        keepAddress(rec2);
        if (rec2.state !== 'failed') { try { sessionStorage.removeItem(DRAFT); sessionStorage.removeItem(EXTRAS_KEY); } catch (e) {  } }
        location.href = 'order-confirmation.html';
      }, 1200);
    });
  }

  window.HKCart = {
    sampleUnits: (sku) => sampleUnits(sku),
    packLines: (packId) => cart.lines.filter((x) => x.sample && x.pack && x.pack.id === packId).map((x) => ({ ...x })), 
    sampleLine: (id) => { const l = cart.lines.find((x) => x.id === id && x.sample); return l ? { ...l } : null; },
    addSamples(items) {
      const replaced = new Set(items.map((i) => i.replaces).filter(Boolean));
      const others = (sku) => cart.lines.reduce((s, x) => s + (x.sample && x.sku === sku && !replaced.has(x.id) ? Number(x.qty) : 0), 0);
      const per = {};
      items.forEach((it) => { per[it.sku] = (per[it.sku] || 0) + it.qty; });
      const over = Object.keys(per).filter((sku) => { const it = items.find((i) => i.sku === sku) || {}; return it.maxScope !== 'variant' && per[sku] + others(sku) > it.max; });
      if (over.length) return { ok: false, over };
      cart.lines = cart.lines.filter((l) => !replaced.has(l.id));
      items.forEach((it) => {
        const keep = { max: it.max, variantMax: it.variantMax || null, maxScope: it.maxScope || 'product', unitPrice: it.unitPrice != null ? it.unitPrice : null, listPrice: it.listPrice != null ? it.listPrice : null, discount: it.discount || null, variantSku: it.variantSku || null, pack: it.pack || null };
        const same = cart.lines.find((l) => l.sample && ((l.pack || {}).id || '') === ((it.pack || {}).id || '') && l.sku === it.sku && (l.colour || '') === (it.colour || '') && (l.size || '') === (it.size || ''));
        if (same) { same.qty = Number(same.qty) + it.qty; Object.assign(same, keep); }
        else cart.lines.push({ id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, sku: it.sku, colour: it.colour || null, size: it.size || null, qty: it.qty, sample: true, branding: null, packaging: 'standard', ...keep });
      });
      save(); updateHeaderBadge();
      return { ok: true, lines: items.length };
    },
  };


  function initConfirmation() {
    const root = $('[data-confirm]'); if (!root) return;
    updateHeaderBadge();
    const tx = CM ? CM.lastTx() : null;
    if (!tx) { $('[data-confirm-none]').hidden = false; return; }
    $('[data-confirm-body]').hidden = false;
    const A = acct();
    const pay = tx.payment;
    const btn = (href, label, cls = '', ic = '') => `<a class="hk-btn${cls ? ` ${cls}` : ''}" href="${href}">${ic ? icon(ic) : ''}<span>${esc(label)}</span></a>`;
    const track = A.signedIn ? btn('order-history.html', 'View my orders', 'hk-btn--secondary', 'receipt_long') : btn(`track-order.html?no=${encodeURIComponent(tx.ref)}`, 'Track order', 'hk-btn--secondary', 'local_shipping');
    const team = `<a class="hk-btn hk-btn--secondary" href="${esc(HK.waHref(`Hello HAK Plus, I have a question about ${tx.ref}.`))}" target="_blank" rel="noopener">${icon('chat')}<span>Contact our team</span></a>`;
    const account = A.signedIn ? btn('reseller-account.html', 'Go to my account', 'hk-btn--secondary', 'person') : '';
    const shop = (cls) => btn('products.html', 'Continue shopping', cls);
    const S = {
      confirmed: {
        mark: ['success', 'check'], crumb: 'Order confirmation', mates: 'both',
        title: 'Thank you for choosing HAK Plus!', sub: 'Your order is confirmed.',
        lead: 'We will keep you updated by email at every step, from packing to delivery.',
        pay: pay === 'card' ? 'Payment successful.' : pay === 'credit' ? 'Your order is invoiced within your approved credit terms.' : pay === 'on-collection' ? 'You pay by cash or card when you collect your order from HAK Plus.' : pay === 'cod' ? 'You pay our driver in cash on delivery.' : pay === 'no-cash' ? 'Our driver hands over your order once the cash payment is received.' : pay === 'no-cheque' ? 'Our driver hands over your order once the cheque is received.' : '',
        next: ['We send the order confirmation to your email address.', 'Our team packs your order and prints it after artwork approval.', 'We let you know when it is dispatched or ready to collect.'],
        actions: [track.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')],
      },
      request: {
        mark: ['success', 'check'], crumb: 'Order request', mates: 'both',
        title: 'Thank you for choosing HAK Plus!', sub: 'Your order request has been received.',
        lead: 'Our team will be in touch to confirm the remaining charges and payment arrangements.',
        pay: 'No payment has been collected yet.',
        next: ['Your salesperson reviews the order request and your artwork.', 'We confirm the remaining charges, the delivery date and how you pay.', 'Production starts once you approve the order and the artwork.'],
        actions: [shop(''), A.signedIn ? track : team],
      },
      quote: {
        mark: ['success', 'check'], crumb: 'Quotation request', mates: 'both',
        title: 'Thank you for choosing HAK Plus!', sub: 'Your quotation request has been received.',
        lead: 'Your salesperson will reply with a quotation for you to review.',
        pay: 'Nothing has been ordered or charged.',
        next: ['Your salesperson checks availability, printing and delivery.', 'You receive a quotation, with a proof for printed items.', 'Accept the quotation to place the order.'],
        actions: [shop(''), cart.lines.length ? btn('cart.html', 'View cart', 'hk-btn--secondary', 'shopping_cart') : '', account],
      },
      pending: {
        mark: ['warning', 'schedule'], crumb: 'Order confirmation',
        title: 'Your order is waiting for payment',
        lead: pay === 'card' ? 'The payment provider has not confirmed your payment yet. You do not need to pay again.'
          : pay === 'link' ? 'We email a secure payment link. Your order is confirmed once the payment is received.'
          : pay === 'bank' ? 'Pay by bank transfer using the details on your proforma invoice. Bank transfers are processed after finance approval.'
          : pay === 'cheque' ? 'Send your cheque payable to the company named on the proforma invoice. Cheques are processed after finance approval.'
          : 'Your order is confirmed once the payment is received.',
        pay: 'Your order is saved while we wait for the payment.',
        next: pay === 'card' ? ['We check the payment with the provider.', 'You receive an email as soon as it is confirmed.', 'If the payment does not go through, we contact you.'] : ['Complete the payment using the method you chose.', 'Our finance team confirms the payment.', 'We confirm your order and start preparing it.'],
        actions: A.signedIn ? [track.replace(' hk-btn--secondary', ''), team] : [team.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')],
      },
      failed: {
        mark: ['error', 'priority_high'], crumb: 'Payment not completed',
        title: 'Your payment did not go through',
        lead: 'Your cart has been kept, so you can try again or choose another payment method.',
        pay: 'No order was placed and nothing was charged.',
        next: ['Check your card details or limit with your bank.', 'Try again, or choose a payment link or bank transfer.', 'Chat with our team if you need help.'],
        actions: [btn('checkout.html#ck-payment', 'Try payment again', 'hk-btn--accent', 'refresh'), btn('cart.html', 'Back to cart', 'hk-btn--secondary', 'shopping_cart'), team],
      },
    }[tx.state] || null;
    if (S && tx.sample) {
      if (tx.state === 'confirmed') Object.assign(S, { sub: 'Your sample order is confirmed.', lead: 'We will keep you updated on the delivery of your samples.',
        next: ['We send the order confirmation to your email address.', 'We pack your unbranded samples.', 'We let you know when they are dispatched or ready to collect.'],
        actions: [track.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')] });
      if (tx.state === 'request') Object.assign(S, { lead: 'Our team will be in touch to confirm the delivery charge and payment arrangements.',
        next: ['Your salesperson reviews the sample order.', 'We confirm the delivery charge, the delivery date and how you pay.', 'We pack and send your unbranded samples once you confirm.'] });
      if (tx.state === 'pending') S.pay = 'Your sample order is saved while we wait for the payment.';
    }
    const gsLines = (tx.lines || []).filter((l) => l.gs);
    if (S && gsLines.length) {
      const allGs = gsLines.length === (tx.lines || []).length;
      const gsBranded = gsLines.some((l) => l.gs.items && l.gs.items.some((i) => i.branded));
      if (tx.state === 'confirmed' && allGs) Object.assign(S, { sub: 'Your gift set order is confirmed.', lead: gsBranded ? 'We will keep you updated by email at every step, from artwork approval to delivery.' : 'We will keep you updated by email until your gift sets are delivered.',
        next: gsBranded ? ['We send the order confirmation to your email address.', 'Our team reviews the artwork for each printed item and sends a proof where needed.', 'Production starts after your approval; we let you know when the sets are dispatched or ready to collect.']
          : ['We send the order confirmation to your email address.', 'Our team assembles and packs your gift sets.', 'We let you know when the sets are dispatched or ready to collect.'],
        actions: [track.replace(' hk-btn--secondary', ''), shop('hk-btn--secondary')] });
      if (tx.state === 'request' && allGs) S.lead = 'Our team will be in touch to confirm the remaining charges, such as printing or packaging upgrades, and payment arrangements.';
      if (tx.state === 'quote') Object.assign(S, { lead: 'Your gift set configuration was sent with the request. Your salesperson will reply with a quotation.',
        next: ['Your salesperson reviews the gift set, each item’s printing and your artwork.', 'You receive a quotation with the confirmed price, printing charges and delivery date.', 'Accept the quotation to place the order.'] });
    }
    if (S && tx.kind !== 'quote' && (tx.customer === 'new' || A.pendingApproval)) S.next = [...S.next, tx.customer === 'new' ? 'HAK Plus checks and approves your new account, then emails you. Sign in with your email address and the password you chose. Your order does not wait for this.' : 'HAK Plus checks and approves your account, then emails you. Your order does not wait for this.'];
    if (!S) { $('[data-confirm-none]').hidden = false; $('[data-confirm-body]').hidden = true; return; }
    document.title = `${S.crumb} | HAK Plus corporate gifts and promotional merchandise`;
    $('[data-confirm-crumb]').textContent = S.crumb;
    const [tone, ic] = S.mark; const mark = $('[data-confirm-mark]'); mark.classList.add(`hk-ckg-done__mark--${tone}`); mark.innerHTML = icon(ic);
    $('[data-confirm-title]').textContent = S.title;
    $('[data-confirm-lead]').textContent = S.lead;
    for (const k of ['sub', 'pay']) { const el = $(`[data-confirm-${k}]`); el.textContent = S[k] || ''; el.hidden = !S[k]; }
    const good = S.mates === 'both';
    const spark = '<svg class="hk-ckg-done__spark" viewBox="0 0 64 96" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="is-blue" d="M44 6l8.7 5v10L44 26l-8.7-5V11z"/><path class="is-orange" d="M14 30v12M8 36h12"/><path class="is-blue" d="M46 48l6-5"/><path class="is-orange" d="M28 66l4.3 2.5v5L28 76l-4.3-2.5v-5z"/></svg>';
    const hero = $('[data-confirm-hero]'); hero.classList.add(`is-${tx.state}`, 'has-both');
    for (const x of ['mr', 'mrs']) $(`[data-confirm-${x}]`).innerHTML = (good ? spark : '') + HK.giftmateHTML(`${x}-standing`, 'story', { eager: true }); 
    const when = new Date(tx.at);
    $('[data-confirm-ref]').innerHTML = `<div><dt>${tx.kind === 'quote' ? 'Request reference' : tx.state === 'failed' ? 'Attempt reference' : 'Order reference'}</dt><dd data-demo><bdi dir="ltr">${esc(tx.ref)}</bdi></dd></div><div><dt>${tx.kind === 'quote' ? 'Submitted' : tx.state === 'failed' ? 'Date' : 'Order date'}</dt><dd><bdi dir="ltr">${esc(when.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</bdi></dd></div>`;
    $('[data-confirm-actions]').innerHTML = S.actions.filter(Boolean).join('');
    { const p = $('[data-confirm-print]'); p.hidden = tx.state === 'failed'; p.addEventListener('click', () => window.print()); }
    $('[data-confirm-next]').innerHTML = S.next.map((t) => `<li>${esc(t)}</li>`).join('');
    const lines = (tx.lines || []).filter((l) => product(l.sku));
    $('[data-confirm-items-title]').textContent = tx.kind === 'quote' ? 'Items in your quotation request' : 'Your items';
    if (tx.kind !== 'quote' && tx.totals) listIncl = tx.totals.incl !== false; 
    $('[data-confirm-lines]').innerHTML = inOrder(lines).map((l) => lineHTML(l, tx.kind === 'quote' ? { quote: true, static: true, prefix: 'cf', list: lines } : { static: true, prefix: 'cf', list: lines })).join('');
    const ct = tx.contact || {}; const open = !!tx.pendingCharges;
    const sl = lines.filter((l) => l.sample); const nS = new Set(sl.map((l) => l.sku)).size;
    const paid = { confirmed: pay === 'card' ? 'Paid' : pay === 'credit' ? 'Invoiced on your credit terms' : pay === 'on-collection' ? 'Due when you collect' : ON_DELIVERY.includes(pay) ? 'Due on delivery' : 'Received', request: 'Not charged. Due after we confirm your order', pending: 'Waiting for payment', failed: 'Not completed, nothing charged' }[tx.state];
    const facts = tx.kind === 'quote' ? [['Items', `${lines.length} ${lines.length === 1 ? 'product' : 'products'}`], ['Price', 'In your quotation'], ['Delivery branding', tx.branding], ['Add-ons', (tx.addons || []).join(', ')]]
      : [['Customer', [ct.name, ct.company].filter(Boolean).join(', ') || CUSTOMER[tx.customer] || ''], ['Contact', [ct.email, ct.mobile].filter(Boolean).join(', ')], ['Samples', sl.length ? `${nS} ${nS === 1 ? 'product' : 'products'} · ${sl.reduce((a, l) => a + Number(l.qty), 0)} samples` : ''],
        ['Delivery', [tx.delivery, tx.several ? 'several addresses' : tx.address].filter(Boolean).join(': ')], ['Needed by', tx.neededBy],
        ['Delivery branding', tx.branding], ['Outer carton labels', tx.cartonLabels ? [tx.cartonLabels.size, tx.cartonLabels.per ? `${tx.cartonLabels.per} per carton` : 'Yes', tx.cartonLabels.file].filter(Boolean).join(', ') : ''], ['Label comments', tx.cartonLabels ? tx.cartonLabels.notes : ''], ['Repacking', tx.repack ? 'Yes' : ''], ['Express production', tx.express ? 'Yes' : ''],
        ['Payment method', tx.paymentLabel], ['Payment status', paid], ['Add-ons', (tx.addonsOther || tx.addons || []).join(', ')], ['Card message', tx.cardMessage], ['Your reference', tx.reference]];
    $('[data-confirm-facts]').innerHTML = facts.filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    if (tx.kind !== 'quote' && tx.totals) {
      const collect = tx.delivery && /collect/i.test(tx.delivery); const own = tx.ship === 'own';
      const ship = tx.shipCost != null ? '' : collect ? row('Delivery', 'You collect', 'is-muted') : own ? row('Delivery', 'Arranged by you', 'is-muted') : row('Delivery', A.signedIn ? 'Confirmed with your order' : 'Confirmed by our team', 'is-muted');
      const total = open ? 'Confirmed so far' : tx.state === 'confirmed' && pay === 'card' ? 'Amount paid' : tx.state === 'failed' ? 'Order total' : 'Amount due';
      const note = open ? 'Incl. 5% VAT, before the open charges' : tx.state === 'failed' ? 'Not charged' : 'Incl. 5% VAT';
      $('[data-confirm-cost]').innerHTML = chargesHTML(tx.totals, { ship, shipOpen: tx.shipCost == null && !collect && !own, charged: tx.charged, addons: tx.addons, total, note });
    }
    if (tx.kind === 'quote' && tx.guest && !A.signedIn) $('[data-confirm-next]').insertAdjacentHTML('afterend', `<div class="hk-ckg-note hk-confirm__invite">${icon('person_add')}<span><strong>Keep your quotation in an account.</strong> We fill in the details you just gave us. <a class="hk-link" href="register.html?from=quote"><span class="hk-link__text">Create an account</span></a></span></div>`);
    $('[data-confirm-title]').focus({ preventScroll: true });
    if (CM) CM.protoPanel({});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { initCart(); initQuote(); initCheckout(); initConfirmation(); });
  else { initCart(); initQuote(); initCheckout(); initConfirmation(); }
})();
