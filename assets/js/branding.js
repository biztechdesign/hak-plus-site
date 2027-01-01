(function () {
  'use strict';
  const HK = window.HK; const C = window.HK_CATALOGUE; const D = window.HK_PRODUCTS;
  if (!HK || !C || !D) return;
  const CM = HK.commerce || null;
  const R = D.rules;
  const A = R.artwork;
  const P = R.personalisation || { modes: ['same', 'multiple', 'colour', 'piece'], default: 'same', maxFiles: null };
  const esc = HK.escapeHTML;
  const params = new URLSearchParams(location.search);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const num = (v) => Number(v).toLocaleString('en-US');
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
  const money = (v) => `AED ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const session = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } },
  };
  const fileSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

  const PROOFS = (HK.commerce && HK.commerce.PROOF) || null;
  const proofOf = (s) => ({ type: PROOFS && s && PROOFS[s.type] && (s.type !== 'match' || canMatch()) ? s.type : 'mockup', ref: s && typeof s.ref === 'string' ? s.ref : '' });
  const proofHTML = (p) => (!PROOFS ? '' : `<fieldset class="hk-bwd-rv__card hk-bw-proof"><legend class="hk-bwd-rv__cname">Approval before production</legend>
      ${Object.entries(PROOFS).map(([k, o]) => `<label class="hk-bw-proof__opt"><input type="radio" name="bw-proof" value="${k}"${p.type === k ? ' checked' : ''}><span><span class="hk-bw-proof__label">${esc(o.label)}</span><span class="hk-bw-proof__text">${esc(o.text)}</span></span></label>`).join('')}
      <div class="hk-field hk-bw-proof__ref" data-proof-refbox${p.type === 'match' ? '' : ' hidden'}><label class="hk-label" for="bw-proof-ref">Previous order number</label><input class="hk-input" id="bw-proof-ref" type="text" autocomplete="off" maxlength="40" value="${esc(p.ref)}" data-proof-ref></div>
    </fieldset>`);
  const PROOF_ICON = { mockup: 'approval', photo: 'photo_camera', sample: 'package_2', match: 'history' };
  const canMatch = () => !!(HK.commerce && HK.commerce.previousOrders && window.HK_SETTINGS && window.HK_SETTINGS.can('matchOrder') && HK.commerce.account().signedIn); 
  const orderDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const prevRow = (o, p) => {
    const names = o.lines.map((l) => { const x = (C.products || []).find((y) => y.sku === l.sku); return `${x ? x.name : l.sku}, ${plural(l.qty, 'piece', 'pieces')}${l.printing ? ` (${l.printing.filter(Boolean).join(', ')})` : ''}`; });
    return `<label class="hk-prev__row" data-prev-ids="${esc([o.no, o.invoice].filter(Boolean).join(' ').toLowerCase())}" data-prev-row="${esc([o.no, o.invoice, o.po, ...names, ...o.lines.map((l) => l.sku)].join(' ').toLowerCase())}"><input type="radio" name="bw-prev" value="${esc(o.no)}"${p.ref === o.no ? ' checked' : ''}><span><span class="hk-prev__no">Order ${esc(o.no)}</span><span class="hk-prev__meta">${orderDate(o.date)}${o.invoice ? ` · Invoice ${esc(o.invoice)}` : ''}</span><span class="hk-prev__items">${names.map(esc).join('<br>')}</span></span></label>`;
  };
  const months = () => (HK.commerce && HK.commerce.matchMonths ? HK.commerce.matchMonths() : 12); 
  const proofCards = (p) => {
    if (!PROOFS) return '';
    const match = canMatch(); const list = match && HK.commerce.account().signedIn ? HK.commerce.previousOrders() : []; const typed = p.ref && !list.some((o) => o.no === p.ref) ? p.ref : '';
    return `<fieldset class="hk-bwd-rv__card hk-bw-proof"><legend class="hk-bwd-rv__cname">Approval before production</legend>
      <div class="hk-pers hk-bw-proofs">${Object.entries(PROOFS).filter(([k]) => k !== 'match' || match).map(([k, o]) => `<label class="hk-pers__card"><input type="radio" name="bw-proof" value="${k}"${p.type === k ? ' checked' : ''}><span class="hk-pers__icon" aria-hidden="true">${icon(PROOF_ICON[k])}</span><span class="hk-pers__title">${esc(o.label)}</span><span class="hk-pers__text">${esc(o.text)}</span></label>`).join('')}</div>
      ${match ? `<div class="hk-prev" data-proof-refbox${p.type === 'match' ? '' : ' hidden'}>${list.length ? `<label class="hk-label" for="bw-proof-ref">Invoice number of your old order</label><input class="hk-input" id="bw-proof-ref" type="text" autocomplete="off" maxlength="40" value="${esc(typed)}" data-prev-q>
        <p class="hk-prev__or">Or choose from your orders of the last ${months()} months</p>
        <div class="hk-prev__list" role="radiogroup" aria-label="Your orders of the last ${months()} months" data-demo>${list.map((o) => prevRow(o, p)).join('')}</div><p class="hk-prev__none" role="status" data-prev-none hidden></p>` : `<label class="hk-label" for="bw-proof-ref">Invoice number of your old order</label><input class="hk-input hk-prev__only" id="bw-proof-ref" type="text" autocomplete="off" maxlength="40" value="${esc(p.ref)}" data-proof-ref>`}</div>` : ''}
    </fieldset>`;
  };
  const proofProblem = (p, cards) => (p.type === 'match' && !p.ref.trim() ? [{ key: 'proof', msg: cards ? 'Enter the invoice number of your old order, or choose another approval.' : 'Enter the number of the order to match, or choose another approval.' }] : []);
  const proofEvent = (e, p, root) => {
    if (e.type === 'change' && e.target.name === 'bw-proof') { p.type = e.target.value; const b = root.querySelector('[data-proof-refbox]'); if (b) b.hidden = p.type !== 'match'; return true; }
    if (e.type === 'change' && e.target.name === 'bw-prev') { p.ref = e.target.value; return true; }
    if (e.type === 'input' && e.target.matches('[data-prev-q]')) {
      const words = e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      root.querySelectorAll('[data-prev-row]').forEach((r) => { const on = words.every((w) => r.dataset.prevRow.includes(w)); r.hidden = !on; if (on) n += 1; });
      const v = e.target.value.trim(); const rows = [...root.querySelectorAll('[data-prev-row]')]; const hit = rows.find((r) => v && r.dataset.prevIds.split(' ').includes(v.toLowerCase()));
      rows.forEach((r) => { const i = r.querySelector('input'); if (hit) i.checked = r === hit; else if (r.hidden) i.checked = false; });
      const on = rows.find((r) => r.querySelector('input').checked); const own = !n && /\d/.test(v);
      p.ref = on ? on.querySelector('input').value : own ? v : '';
      const no = root.querySelector('[data-prev-none]'); no.hidden = n > 0; root.querySelector('.hk-prev__or').hidden = !n; root.querySelector('.hk-prev__list').hidden = !n; no.textContent = own ? `This number is not in your orders of the last ${months()} months. We keep it as you typed it and our team checks it.` : 'No order found. Check the number.'; return true;
    }
    if (e.type === 'input' && e.target.matches('[data-proof-ref]')) { p.ref = e.target.value; return true; }
    return false;
  };

  const BOTTLE = 'M20 4 H28 V9 H20 Z M19 9 H29 L31 13 V42 Q31 44 29 44 H19 Q17 44 17 42 V13 Z';
  const TEE = (neck) => `M17 8 L8 12 L4 20 L10 24 L13 21 V42 H35 V21 L38 24 L44 20 L40 12 L31 8 ${neck} Z`;
  const pic = (outline, zone) => `<svg viewBox="0 0 48 48" width="40" height="40" focusable="false"><path class="hk-opt__zone" d="${zone}"/><path class="hk-opt__line" d="${outline}"/></svg>`;
  const LANYARD = 'M14 4 L20 30 L24 36 L28 30 L34 4 M24 36 V40 M20 40 H28 V46 H20 Z';
  const AREA_PIC = {
    'lanyard-strap': pic(LANYARD, 'M12 4 H16 L21.5 28 H19.5 Z M32 4 H36 L28.5 28 H26.5 Z'),
    'lanyard-patch': pic(LANYARD, 'M14 13 H21 V20 H16 Z'),
    'bottle-front': pic(BOTTLE, 'M20 20 H28 V32 H20 Z'),
    'bottle-back': pic(`${BOTTLE} M35 14 A6 6 0 1 1 35 26 M35 26 L33 23 M35 26 L38 24.5`, 'M20 20 H28 V32 H20 Z'),
    'bottle-wrap': pic(BOTTLE, 'M17 18 H31 V36 H17 Z'),
    'tee-front': pic(TEE('Q24 14 17 8'), 'M18 19 H30 V30 H18 Z'),
    'tee-back': pic(TEE('Q24 10.5 17 8'), 'M17 14 H31 V25 H17 Z'),
    'tee-chest': pic(TEE('Q24 14 17 8'), 'M27 15.5 H32 V20.5 H27 Z'),
    'tee-sleeve': pic(TEE('Q24 14 17 8'), 'M35 14.5 L40 12 L44 20 L38 24 L35 21 Z'),
  };
  const picOf = (a) => String(a.picSvg || AREA_PIC[a.pic] || '').replace(/(<svg[^>]*>)([\s\S]*?)<path class="hk-opt__line" d="([^"]+)"/, (all, open, mid, d) => `${open}<path class="hk-opt__body" d="${d}"/>${mid}<path class="hk-opt__line" d="${d}"`);
  function mount(root, opts) {
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));
  const [U1, U2] = opts.units || ['piece', 'pieces']; 
  const embed = !!opts.embed; const headless = !!opts.headless;
  const onChange = typeof opts.onChange === 'function' ? opts.onChange : () => {};
  const maxAreas = Number(opts.maxAreas) || 0;
  const m = { ...opts.m };
  const sku = m.sku;
  const variants = opts.variants;
  const editLine = opts.editLine || null;
  const draft = { sku, packaging: opts.packaging || 'standard' };
  const onBack = typeof opts.onBack === 'function' ? opts.onBack : () => {};
  const ac = new AbortController(); 
  const onClose = typeof opts.onClose === 'function' ? opts.onClose : onBack;
  m.colours = arr(m.colours); m.method = arr(m.method);
  const B = m.branding || {};
  const AREAS = (Array.isArray(B.areas) && B.areas.length
    ? B.areas.map((a) => ({ ...a, methods: arr(a.methods).filter((x) => m.method.includes(x)) })).filter((a) => a.methods.length)
    : [{ id: 'logo', label: 'Logo', methods: m.method.slice(), pricing: 'quoted' }]);
  const areaById = (id) => AREAS.find((a) => a.id === id);
  const multiArea = AREAS.length > 1;
  const methodName = (id) => (D.methods[id] || { label: (C.labels.method || {})[id] || id }).label;
  const cLabel = (c) => (c && C.colours[c] ? C.colours[c].label : '');
  const sizeLabel = (z) => (C.labels.sizes || {})[z] || String(z || '').toUpperCase();
  const vLabel = (v) => [cLabel(v.colour), v.size ? sizeLabel(v.size) : ''].filter(Boolean).join(', ');
  const total = variants.reduce((s, v) => s + Number(v.qty), 0);
  const colours = [...new Set(variants.map((v) => v.colour).filter(Boolean))];
  const colourQty = (c) => variants.filter((v) => v.colour === c).reduce((s, v) => s + Number(v.qty), 0);
  const allow = CM ? CM.permissions(m) : { cart: true, quote: true };
  const pr = CM ? CM.priceFor(m) : { value: m.price, list: 'public', label: 'List price' };
  const moqBrand = (window.HK && HK.commerce && m.moq && m.moq.unbranded ? HK.commerce.minQty(m) : (m.moq && m.moq.branded)) || 1; 
  const help = arr((B.artwork && B.artwork.routes) || ['upload']).includes('designer');
  const designFee = B.artwork ? B.artwork.designFee : null;
  const MODES = {
    same: { title: `Same artwork on all ${U2}`, text: `One artwork printed on every ${U1}`, icon: 'content_copy' },
    multiple: { title: 'Multiple artworks', text: 'Several artworks together on every piece', icon: 'layers' },
    colour: { title: 'Different artwork for each colour', text: 'A separate artwork for each colour', icon: 'palette' },
    piece: { title: `Different artwork on each ${U1}`, text: 'Artworks for individual pieces or groups', icon: 'fingerprint' },
  };
  const modeIds = arr(P.modes).filter((k) => MODES[k] && !arr(opts.hideModes).includes(k)); 
  const modeBlock = (k) => (k === 'colour' && colours.length < 2 ? 'Add a second colour to use this option' : stage && k === 'piece' && total > UNIQUE_MAX ? `Arranged with our team above ${num(UNIQUE_MAX)} pieces` : stage && k === 'piece' && perArt() ? `Not available with ${perArt()}` : '');
  const perArt = () => { const b = CM ? CM.print.book(opts.m) : null; const a = b && AREAS.find((y) => !ws.areas[y.id].all && CM.print.perArtwork(b, ws.areas[y.id].method)); return a ? methodName(ws.areas[a.id].method).toLowerCase() : ''; };
  const fn = (f) => (typeof f === 'function' ? f : null);
  const methodBlock = fn(opts.methodBlock) || (() => '');
  const extraProblems = fn(opts.extraProblems) || (() => []);
  const areaPriceFn = fn(opts.areaPrice); const chargesFn = fn(opts.charges); const actionsFn = fn(opts.actions);
  const stage = opts.stage === 'art';
  const PERS = {
    same: { title: MODES.same.title, text: 'One design for the whole order' },
    multiple: { title: MODES.multiple.title, text: `Some ${U2} get artwork A, others artwork B` },
    colour: { title: MODES.colour.title, text: 'Each product colour gets its own design' },
    piece: { title: MODES.piece.title, text: `Every ${U1} is unique, for example with a name` },
  };
  const letter = (i) => String.fromCharCode(65 + i);
  const artOptional = !!opts.artOptional;
  const onAction = fn(opts.onAction); const reviewExtra = fn(opts.reviewExtra) || (() => '');
  const sideExtra = fn(opts.sideExtra) || (() => '');
  const UNIQUE_MAX = 5000; 

  const blankArea = (a) => ({ on: false, method: '', w: '', h: '', size: a.sizes && a.sizes[0] ? a.sizes[0].id : '', mode: P.default || 'same', all: false, alloc: 'group', opt: Object.fromEntries(arr(a.options).map((o) => [o.id, String(o.def != null ? o.def : o.values[0].id)])), files: { same: [], multiple: [], colour: {}, piece: [], groups: [] } });
  const storeKey = opts.storeKey || `hk-brand-${sku}`;
  const saved = session.get(storeKey, null) || opts.ws || (editLine && editLine.rs && editLine.rs.ws) || null;
  const ws = { active: AREAS[0].id, notes: '', help: false, proof: proofOf(saved && saved.proof), areas: {} };
  AREAS.forEach((a) => { ws.areas[a.id] = blankArea(a); });
  if (saved && typeof saved === 'object') {
    ws.notes = typeof saved.notes === 'string' ? saved.notes : '';
    ws.help = !!saved.help;
    if (areaById(saved.active)) ws.active = saved.active;
    Object.entries(saved.areas || {}).forEach(([id, x]) => {
      const a = areaById(id); if (!a || !x) return;
      const t = ws.areas[id];
      t.on = !!x.on; t.method = a.methods.includes(x.method) ? x.method : '';
      if (x.size && (a.sizes || []).some((z) => z.id === x.size)) t.size = x.size;
      t.w = Number(x.w) || ''; t.h = Number(x.h) || ''; 
      if (MODES[x.mode]) t.mode = x.mode;
      t.all = !!x.all;
      const f = x.files || {};
      t.files = { same: arr(f.same).slice(0, 1), multiple: arr(f.multiple), colour: f.colour && typeof f.colour === 'object' ? f.colour : {}, piece: arr(f.piece), groups: arr(f.groups).filter((g) => g && (stage || g.name || g.qty)).map((g) => ({ name: g.name || '', qty: Math.max(0, Math.floor(Number(g.qty)) || 0) })) };
      t.alloc = x.alloc === 'unique' ? 'unique' : 'group';
      arr(a.options).forEach((o) => { const v = x.opt && x.opt[o.id]; if (v != null && o.values.some((w) => String(w.id) === String(v))) t.opt[o.id] = String(v); });
    });
  }
  if (stage && saved) Object.entries(saved.areas || {}).forEach(([id, x]) => { if (!areaById(id)) ws.areas[id] = x; });
  if (!embed && !AREAS.some((a) => ws.areas[a.id].on)) { const a0 = AREAS[0]; if (!saved) { ws.areas[a0.id].on = true; ws.areas[a0.id].method = a0.methods.length === 1 ? a0.methods[0] : ''; } }
  if (saved && saved.pers && PERS[saved.pers.mode]) ws.pers = { mode: saved.pers.mode, sets: arr(saved.pers.sets).map((x) => ({ qty: Math.max(0, Math.floor(Number(x && x.qty)) || 0) })) };
  if (saved && saved.pers && saved.pers.auto && ws.pers) { ws.pers.auto = true; if (ws.pers.mode === 'multiple') ws.pers.sets = CM.print.split(total, ws.pers.sets.length); }
  const sizeText = (a) => { const x = ws.areas[a.id]; return x.w && x.h ? CM.print.size(x) : x.size && a.sizes ? (a.sizes.find((z) => z.id === x.size) || {}).label || '' : ''; };
  function syncStage() {
    if (!stage) return;
    const xs = AREAS.map((a) => ws.areas[a.id]);
    if (!ws.pers) { 
      const d = xs.find((x) => x.mode !== 'same');
      ws.pers = { mode: !d ? 'same' : d.mode === 'piece' ? (d.alloc === 'unique' ? 'piece' : 'multiple') : d.mode, sets: d && d.mode === 'piece' ? d.files.groups.map((g) => ({ qty: g.qty })) : [] };
      if (d) xs.forEach((x) => { x.all = x.mode === 'same'; });
    }
    const p = ws.pers;
    if (p.mode === 'multiple') while (p.sets.length < 2) p.sets.push({ qty: 0 });
    if (xs.every((x) => x.all)) xs[xs.length - 1].all = false; 
    xs.forEach((x) => {
      x.mode = p.mode === 'same' || x.all ? 'same' : p.mode === 'colour' ? 'colour' : 'piece'; x.alloc = p.mode === 'piece' ? 'unique' : 'group';
      if (p.mode === 'multiple' && !x.all) x.files.groups = p.sets.map((q, i) => ({ name: (x.files.groups[i] || {}).name || '', qty: q.qty }));
    });
  }
  syncStage();
  const modeTitle = (x) => (!stage ? MODES[x.mode].title : x.mode === 'same' && ws.pers.mode !== 'same' ? `Same file on every ${U1}` : PERS[ws.pers.mode].title);
  const save = () => session.set(storeKey, ws);
  const on = () => AREAS.filter((a) => ws.areas[a.id].on);
  const optOn = (a, o) => !(o.when && o.when.method) || o.when.method.includes(ws.areas[a.id].method);
  const optText = (a) => arr(a.options).filter((o) => optOn(a, o)).map((o) => (o.values.find((v) => String(v.id) === String(ws.areas[a.id].opt[o.id])) || {}).label).filter(Boolean);
  function ctx() { return { areas: on().map((a) => { const x = ws.areas[a.id]; return { id: a.id, label: a.label, method: x.method, methodLabel: x.method ? methodName(x.method) : '', options: optText(a), opt: { ...x.opt }, mode: x.mode, complete: !!x.method && artState(a).ok }; }), help: ws.help, notes: ws.notes, total, variants }; }
  function turnOn(a) {
    const x = ws.areas[a.id]; x.on = true;
    const off = a.exclusive ? AREAS.filter((o) => o.id !== a.id && ws.areas[o.id].on) : AREAS.filter((o) => o.exclusive && ws.areas[o.id].on);
    off.forEach((o) => { ws.areas[o.id].on = false; });
    if (!off.length && maxAreas) { const still = AREAS.filter((o) => o.id !== a.id && ws.areas[o.id].on); if (still.length >= maxAreas) { const o = still[still.length - 1]; ws.areas[o.id].on = false; HK.toast(`Up to ${plural(maxAreas, 'print area', 'print areas')} on this product, so the ${o.label.toLowerCase()} is now not printed. Its settings are kept.`); } }
    if (off.length) HK.toast(`${a.exclusive ? `A ${a.label.toLowerCase()} print covers the whole product, so` : `${off[0].label} covers the whole product, so`} ${off.map((o) => o.label.toLowerCase()).join(' and ')} ${off.length > 1 ? 'are' : 'is'} now not printed. ${off.length > 1 ? 'Their' : 'Its'} settings are kept.`);
  }
  const clashNote = (a) => {
    const others = a.exclusive ? AREAS.filter((o) => o.id !== a.id && ws.areas[o.id].on) : AREAS.filter((o) => o.exclusive && ws.areas[o.id].on);
    if (!others.length || ws.areas[a.id].on) return '';
    return a.exclusive ? `A ${a.label.toLowerCase()} print covers the whole product: printing here turns off the ${others.map((o) => o.label.toLowerCase()).join(' and ')}.` : `Printing here turns off the ${others[0].label.toLowerCase()} print, which covers the whole product.`;
  };
  const pieces = (() => { const out = []; variants.forEach((v) => { for (let i = 0; i < Number(v.qty); i += 1) out.push({ n: out.length + 1, v }); }); return out; })();

  function artState(a) {
    const x = ws.areas[a.id];
    const f = x.files;
    if (x.mode === 'same') return f.same.length ? { ok: true, text: 'Artwork uploaded', short: 'Artwork uploaded' } : { ok: false, text: 'Artwork required', short: 'Artwork required', msg: `${a.label}: upload your artwork.` };
    if (x.mode === 'multiple') {
      const n = f.multiple.length;
      return n >= 2 ? { ok: true, text: `${n} artworks on every piece`, short: `${n} artworks on every piece` } : { ok: false, text: n ? '1 artwork uploaded, at least 2 required' : 'At least 2 artworks required', short: n ? '1 of 2 artworks uploaded' : 'Artworks required', msg: `${a.label}: multiple artworks need at least two files${n ? '; add another' : ''}.` };
    }
    if (x.mode === 'colour') {
      const miss = colours.filter((c) => !f.colour[c]);
      return !miss.length ? { ok: true, text: `Artwork for ${plural(colours.length, 'colour', 'colours')}`, short: `${colours.length} colour artworks` }
        : { ok: false, text: `${colours.length - miss.length} of ${colours.length} colour artworks assigned`, short: `${colours.length - miss.length} of ${colours.length} colours assigned`, msg: `${a.label}: add artwork for ${miss.map((c) => cLabel(c).toLowerCase()).join(', ')}.` };
    }
    if (x.alloc !== 'unique') {
      const rows = f.groups;
      const valid = rows.filter((r) => r.name && r.qty > 0);
      const alloc = valid.reduce((n, r) => n + r.qty, 0);
      const noQty = rows.some((r) => r.name && !(r.qty > 0)); const noFile = rows.some((r) => !r.name && r.qty > 0);
      const base = { alloc, valid, over: alloc > total };
      if (!rows.some((r) => r.name)) return { ...base, ok: false, text: 'Artworks required', short: `0 of ${num(total)} ${U2} assigned`, msg: `${a.label}: upload your artworks and give each one a quantity.` };
      if (alloc > total) return { ...base, ok: false, text: `${num(alloc)} of ${num(total)} ${U2} assigned`, short: `${num(alloc - total)} ${U2} over`, msg: `${a.label}: ${num(alloc)} ${U2} are assigned but the order has ${num(total)}. Reduce the quantities by ${num(alloc - total)}.` };
      if (alloc === total && !noQty && !noFile) return { ...base, ok: true, text: `${plural(valid.length, 'artwork', 'artworks')}: ${valid.map((r) => num(r.qty)).join(' + ')} ${U2}`, short: `All ${num(total)} ${U2} assigned` };
      return { ...base, ok: false, text: `${num(alloc)} of ${num(total)} ${U2} assigned`, short: `${num(alloc)} of ${num(total)} ${U2} assigned`, msg: noFile ? `${a.label}: add the artwork for every quantity you entered.` : noQty ? `${a.label}: give every artwork a quantity.` : `${a.label}: ${num(total - alloc)} of ${num(total)} ${U2} still need an artwork.` };
    }
    if (total > UNIQUE_MAX) return { ok: false, text: 'Too many pieces for unique artworks', short: 'Contact our team', msg: `${a.label}: unique artwork for more than ${num(UNIQUE_MAX)} pieces is arranged with our team. Assign artwork to groups instead, or contact us.` };
    const have = f.piece.slice(0, total).filter(Boolean).length;
    return have >= total ? { ok: true, text: `All ${num(total)} artworks assigned`, short: `All ${num(total)} artworks assigned` }
      : { ok: false, text: `${num(have)} of ${num(total)} artworks assigned`, short: `${num(have)} of ${num(total)} artworks assigned`, msg: `${a.label}: ${num(total - have)} of ${num(total)} ${U2} still need artwork.` };
  }
  const upSel = (id, mode, k) => `[data-up="${mode}:${k}"][data-up-area="${id}"] :is(input[type=file], button)`;
  function stageProblems() {
    const p = ws.pers; const out = [];
    if (modeBlock(p.mode)) return [{ key: 'mode', sel: '[name="bw-mode"]:not([disabled])', msg: `${PERS[p.mode].title} is not available. ${modeBlock(p.mode)}.` }];
    if (ws.help) return out;
    if (p.mode === 'multiple') {
      const sum = p.sets.reduce((n, x) => n + x.qty, 0); const none = p.sets.findIndex((x) => !(x.qty > 0));
      if (none >= 0) out.push({ key: 'sets', sel: `[data-bw-sq="${none}"]`, msg: `Enter how many ${U2} get artwork ${letter(none)}.` });
      else if (sum !== total) out.push({ key: 'sets', sel: '[data-bw-sq="0"]', msg: sum < total ? `${num(total - sum)} of ${plural(total, U1, U2)} have no artwork yet. Change the quantities or add an artwork.` : `Your artworks cover ${num(sum)} ${U2}, but you ordered ${num(total)}. Lower the quantities by ${num(sum - total)}.` });
    }
    AREAS.forEach((a) => {
      const x = ws.areas[a.id]; const f = x.files;
      if (x.mode === 'same') { if (!f.same.length) out.push({ area: a.id, key: 'art', sel: upSel(a.id, 'same', 0), msg: `${a.label}: upload your artwork.` }); return; }
      if (p.mode === 'colour') { const miss = colours.filter((c) => !f.colour[c]); if (miss.length) out.push({ area: a.id, key: 'art', sel: upSel(a.id, 'colour', miss[0]), msg: `${a.label}: upload the artwork for ${miss.map((c) => cLabel(c).toLowerCase()).join(', ')}.` }); return; }
      if (p.mode === 'multiple') { const miss = p.sets.map((q, i) => i).filter((i) => !(f.groups[i] || {}).name); if (miss.length) out.push({ area: a.id, key: 'art', sel: upSel(a.id, 'set', miss[0]), msg: `${a.label}: upload artwork ${miss.map(letter).join(', ')}.` }); return; }
      const q = artState(a); if (!q.ok) out.push({ area: a.id, key: 'art', sel: `[data-bw-area="${a.id}"] input[type=file]`, msg: q.msg });
    });
    return out;
  }
  function problems(action) {
    const out = [];
    const list = on();
    if (!list.length && embed) return out;
    if (!list.length) { out.push({ area: AREAS[0].id, msg: multiArea ? 'Turn on printing for at least one print area.' : 'Turn on printing.' }); return out; }
    list.forEach((a) => {
      const x = ws.areas[a.id];
      if (!x.method) out.push({ area: a.id, key: 'method', msg: `${a.label}: choose a printing method.` });
      else if (methodBlock(a.id, x.method)) out.push({ area: a.id, key: 'method', msg: `${a.label}: ${methodName(x.method)} is not available. ${methodBlock(a.id, x.method)}` });
      if (action === 'quote' || action === 'review' || stage) return;
      if (modeBlock(x.mode)) out.push({ area: a.id, key: 'mode', msg: `${a.label}: ${MODES[x.mode].title.toLowerCase()} is not available. ${modeBlock(x.mode)}` });
      else if (!ws.help) { const s = artState(a); if (!s.ok) out.push({ area: a.id, key: 'art', msg: s.msg }); }
    });
    if (stage && action !== 'quote' && action !== 'review') stageProblems().forEach((p) => out.push(p));
    extraProblems(action, ctx()).forEach((p) => out.push(p));
    if (action !== 'quote' && action !== 'review' && total < moqBrand) out.push({ key: 'moq', msg: `Orders need at least ${plural(moqBrand, U1, U2)}. Change your quantities on the product page.` });
    return out;
  }

  const own = (m.gallery || []).find((g) => g.colour && g.colour === colours[0]);
  const img = (own && own.src) || (m.gallery && m.gallery[0] && m.gallery[0].src) || (C.imagePath + m.img);
  const sizeBits = (c) => variants.filter((v) => v.colour === c && v.size).map((v) => `${sizeLabel(v.size)} ${num(v.qty)}`);
  const hasSizes = variants.some((v) => v.size);
  const selShort = colours.length ? colours.slice(0, 3).map((c) => `${cLabel(c)} ${num(colourQty(c))}`).join(' · ') + (colours.length > 3 ? ` · +${colours.length - 3} more` : '') : '';
  const selMore = hasSizes || colours.length > 3 ? `<details class="hk-bwd__more"><summary>${hasSizes ? 'Sizes' : 'All colours'}${icon('expand_more')}</summary><ul role="list">${colours.map((c) => `<li>${HK.swatchDot(c)}<span><strong>${esc(cLabel(c))} ${num(colourQty(c))}</strong>${hasSizes ? ` <span class="hk-text-muted">${esc(sizeBits(c).join(' · '))}</span>` : ''}</span></li>`).join('')}</ul></details>` : '';
  const selChips = colours.slice(0, 4).map((c) => `<span class="hk-bwd__chip">${HK.swatchDot(c)}<span>${esc(cLabel(c))} <strong>${num(colourQty(c))}</strong></span></span>`).join('') + (colours.length > 4 ? `<span class="hk-bwd__chip">+${colours.length - 4} more</span>` : '');
  root.innerHTML = `<header class="hk-bwd__head">
      <span class="hk-bwd__media"><img src="${esc(img)}" alt="" width="56" height="56"></span>
      <div class="hk-bwd__id">
        <h2 class="hk-bwd__title" id="bwd-title">${stage ? 'Your artwork' : 'Customise your product'}</h2>
        <p class="hk-bwd__name">${esc(m.name)}</p>
        <div class="hk-bwd__sel"><strong class="hk-bwd__qty">${plural(total, U1, U2)}</strong>${selChips}${selMore}</div>
      </div>
      <div class="hk-bwd__hacts">
        <button type="button" class="hk-btn hk-btn--secondary hk-btn--sm hk-bwd__edit" data-bw-back>${icon('edit')}<span>Edit selection</span></button>
        <button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-bw-close aria-label="Close. Your printing is kept">${icon('close')}</button>
      </div>
      ${stage ? '<ol class="hk-bwd__steps" data-bw-steps aria-label="Steps"></ol>' : ''}
    </header>
    <div class="hk-bwd__body" data-bw-body>
      <div class="hk-bwd__view" data-bw-view="config">
        <div data-bw-areas></div>
        <section class="hk-bwd__extra" aria-label="Instructions and artwork help">
          <div class="hk-bwd__notes" data-bw-notes><label class="hk-areas__label" for="bw-notes">Printing instructions <span class="hk-label__opt">(optional)</span></label>
            <textarea class="hk-textarea hk-textarea--grow" id="bw-notes" rows="2" maxlength="800" placeholder="Logo placement, print colours or special instructions.">${esc(ws.notes)}</textarea></div>
          <div class="hk-bwd__extra-row">${help ? `<div class="hk-bwd__help"><label class="hk-check"><input type="checkbox" data-bw-help data-hk-bound="1"${ws.help ? ' checked' : ''}><span>I need help with my artwork</span></label><p class="hk-opt-group__help" data-bw-helpnote${ws.help ? '' : ' hidden'}${designFee == null ? ' data-demo' : ''}>Our designers prepare your artwork. Design charge ${designFee != null ? money(designFee) : 'confirmed by our team'}.</p></div>` : ''}
          ${stage && !opts.noDesign ? `<p class="hk-bwd__contact" data-demo>${icon('draw')}<span>No file yet? <button type="button" class="hk-link hk-link--btn" data-bw-design><span class="hk-link__text">Design it online</span></button></span></p>` : ''}
          <p class="hk-bwd__contact">${icon('support_agent')}<span>Need a combination not offered here? <a class="hk-link" href="${esc(HK.waHref ? HK.waHref(`Hello HAK Plus, I need help with the printing of ${m.name} (${m.sku}).`) : 'contact.html')}" target="_blank" rel="noopener"><span class="hk-link__text">Ask our team</span><span class="sr-only"> on WhatsApp (opens in a new tab)</span></a></span></p></div>
        </section>
      </div>
      <div class="hk-bwd__view" data-bw-view="review" hidden tabindex="-1" aria-labelledby="bw-review-title"></div>
    </div>
    <footer class="hk-bwd__foot">
      <div class="hk-alert hk-alert--warning hk-bwd__alert" role="alert" data-bw-alert hidden></div>
      <div class="hk-bwd__bar">
        <dl class="hk-bwd__price" data-bw-price></dl>
        <div class="hk-bwd__acts" data-bw-actions></div>
      </div>
    </footer>
    <p class="sr-only" role="status" aria-live="polite" data-bw-live></p>`;
  if (embed) { const cv = $('[data-bw-view="config"]'); root.innerHTML = `<div class="hk-bwd__view hk-bwd__view--embed" data-bw-view="config">${cv.innerHTML}</div><p class="sr-only" role="status" aria-live="polite" data-bw-live></p>`; }
  let view = 'config';
  const live = (t) => { const l = $('[data-bw-live]'); if (l) l.textContent = t; };

  const uploaders = [];
  function areaTabs() {
    return `<div class="hk-areas__nav" role="tablist" aria-label="Print areas" aria-orientation="vertical">${AREAS.map((o) => {
      const sel = o.id === ws.active; const x = ws.areas[o.id]; const oOn = x.on;
      const s = oOn ? artState(o) : null;
      const state = !oOn ? 'Not printed' : !x.method ? 'Printing method required' : [methodName(x.method), ...optText(o)].join(' · ');
      return `<button type="button" class="hk-areas__tab${oOn ? ' is-on' : ' is-off'}${oOn && x.method && (s.ok || ws.help || artOptional) ? ' is-done' : oOn ? ' is-todo' : ''}" role="tab" id="bw-tab-${o.id}" aria-controls="bw-panel" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-bw-tab="${o.id}"><span class="hk-areas__pic" aria-hidden="true">${(o.pic && AREA_PIC[o.pic]) || o.picSvg || icon('crop_free')}</span><span class="hk-areas__text"><span class="hk-areas__name">${esc(o.label)}</span><span class="hk-areas__state">${esc(state)}${oOn && x.method ? `<span class="hk-bw__tabart${s.ok ? ' is-ok' : artOptional ? ' is-later' : ''}">${esc(!s.ok && artOptional ? 'Artwork can follow' : s.short)}</span>` : ''}</span></span><span class="hk-areas__mark" aria-hidden="true">${oOn && x.method && (s.ok || ws.help || artOptional) ? icon('check_circle') : ''}</span></button>`;
    }).join('')}</div>`;
  }
  function modeCards(a) {
    const x = ws.areas[a.id];
    return `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Personalisation</legend>
      <div class="hk-pers" role="presentation">${modeIds.map((k) => {
        const why = modeBlock(k);
        return `<label class="hk-pers__card${why ? ' is-disabled' : ''}"><input type="radio" name="bw-mode" value="${k}"${x.mode === k ? ' checked' : ''}${why ? ' disabled' : ''} data-hk-bound="1" aria-describedby="bw-mode-${k}-d"><span class="hk-pers__icon" aria-hidden="true">${icon(MODES[k].icon)}</span><span class="hk-pers__title">${esc(MODES[k].title)}</span><span class="hk-pers__text" id="bw-mode-${k}-d">${esc(why || MODES[k].text)}</span></label>`;
      }).join('')}</div></fieldset>`;
  }
  function artBlock(a) {
    const x = ws.areas[a.id];
    const head = (t, aside = '') => `<div class="hk-bw-art__head"><p class="hk-areas__label" id="bw-art-${a.id}">${t}</p>${aside}</div>`;
    const fmt = `<span class="hk-bw-art__fmt">${esc(A.label)}, up to ${A.maxMB} MB each</span>`;
    const fmtShort = '';
    if (x.mode === 'same') return `<div class="hk-bw-art">${head('Artwork upload', fmtShort)}<div data-up="same:0"></div></div>`;
    if (x.mode === 'multiple') {
      const n = x.files.multiple.length; const max = P.maxFiles;
      return `<div class="hk-bw-art">${head('Artwork upload', `<span class="hk-bw-art__count">${plural(n, 'artwork', 'artworks')} uploaded</span>`)}
        <p class="hk-bw-art__note">${icon('layers')}<span>Every one of the ${plural(total, U1, U2)} gets <strong>all</strong> the artworks below in the ${esc(a.label.toLowerCase())} area.</span></p>
        <div class="hk-bw-art__list">${x.files.multiple.map((f, i) => `<div data-up="multiple:${i}"></div>`).join('')}${n < 2 || x.adding ? `<div data-up="multiple:${n}"></div>` : ''}</div>
        ${n >= 1 && !x.adding && (max == null || n < max) ? `<p><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bw-add-file>${icon('add')}<span>Add another artwork</span></button></p>` : ''}
        <p class="hk-help" style="margin:0">Placement of each artwork can go in your printing instructions.</p></div>`;
    }
    if (x.mode === 'colour') {
      const extra = Object.keys(x.files.colour).filter((c) => !colours.includes(c));
      return `<div class="hk-bw-art">${head('Artwork upload')}
        <div class="hk-bw-art__list">${colours.map((c) => `<div class="hk-bw-art__colour"><p class="hk-bw-art__cname">${HK.swatchDot(c)}<span>${esc(cLabel(c))}</span><span class="hk-text-muted">${plural(colourQty(c), 'piece', 'pieces')}</span></p><div data-up="colour:${c}"></div></div>`).join('')}</div>
        ${extra.length ? `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>Artwork for ${extra.map((c) => cLabel(c).toLowerCase()).join(', ')} is kept but not used: ${extra.length === 1 ? 'that colour is' : 'those colours are'} no longer in your selection.</span></p>` : ''}</div>`;
    }
    const uniqueOff = total > UNIQUE_MAX;
    const how = `<div class="hk-bw-art__head"><p class="hk-areas__label" id="bw-art-${a.id}">Artwork upload</p><div class="hk-segmented hk-bw-seg" role="radiogroup" aria-label="Assign artwork">${[['group', 'By quantity'], ['unique', 'Per piece']].map(([k, t]) => `<label class="hk-segmented__btn"><input type="radio" name="bw-alloc" value="${k}"${(x.alloc || 'group') === k ? ' checked' : ''}${k === 'unique' && uniqueOff ? ' disabled' : ''} data-hk-bound="1"><span>${t}</span></label>`).join('')}</div></div><p class="hk-opt-group__help hk-bw-how__help">${x.alloc === 'unique' ? 'Upload one artwork for every piece. Files are assigned in order.' : 'Upload each artwork and enter how many pieces get it.'}${uniqueOff ? ` Per piece is arranged with our team above ${num(UNIQUE_MAX)} pieces.` : ''}</p>`;
    if (x.alloc === 'unique') return `<div class="hk-bw-art">${how}<div data-bw-pieces></div></div>`;
    const rows = x.files.groups.length ? x.files.groups : [{ name: '', qty: 0 }];
    return `<div class="hk-bw-art">${how}
      <div class="hk-bw-alloc" data-bw-gsum>${groupSum(a)}</div>
      <ul class="hk-bw-grows" role="list" aria-label="Artworks and quantities">${rows.map((r, i) => `<li class="hk-bw-grow"><div class="hk-bw-grow__file" data-up="group:${i}"></div>
        <div class="hk-bw-grow__qty"><label class="hk-label" for="bw-gq-${a.id}-${i}">Pieces</label><input class="hk-input hk-input--sm" type="number" inputmode="numeric" min="1" max="${total}" step="1" id="bw-gq-${a.id}-${i}" value="${r.qty || ''}" placeholder="0" data-bw-gq="${i}">${!r.name && x.files.groups.length > 1 ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--icon hk-btn--sm" data-bw-grm="${i}" aria-label="Remove this row">${icon('delete_outline')}</button>` : ''}</div></li>`).join('')}</ul>
      ${x.files.groups.some((r) => r.name) && !x.files.groups.some((r) => !r.name) ? `<p style="margin:0"><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bw-gadd>${icon('add')}<span>Add another artwork</span></button></p>` : ''}
      </div>`;
  }
  function groupSum(a) {
    const st = artState(a); const al = st.alloc || 0; const rem = total - al;
    const cls = st.over ? ' is-over' : al === total && st.ok ? ' is-done' : '';
    return `<p class="hk-bw-alloc__text${cls}"><span><strong>${num(al)}</strong> of ${plural(total, U1, U2)} assigned</span><span class="hk-bw-alloc__rem">${rem > 0 ? `${num(rem)} remaining` : rem < 0 ? `${num(-rem)} too many` : st.ok ? `${icon('check_circle')}Complete` : ''}</span></p>
      <div class="hk-bw-pieces__bar${cls}" role="progressbar" aria-label="Pieces allocated" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${Math.min(al, total)}"><span style="inline-size:${total ? Math.min(100, (al / total) * 100) : 0}%"></span></div>`;
  }
  const SHAPE = { strap: 'M16 3 H32 V37 H26.5 V40 A4 4 0 1 1 21.5 40 V37 H16 Z', bottle: BOTTLE, box: 'M12 6 H36 Q38 6 38 8 V40 Q38 42 36 42 H12 Q10 42 10 40 V8 Q10 6 12 6 Z' }[opts.shape] || TEE('Q24 14 17 8');
  const tee = (n, cls, t, i) => `<g transform="translate(${i * 46} 0)"><path class="hk-pers__tee${cls ? ` ${cls}` : ''}" d="${SHAPE}"/><text class="hk-pers__mark ${n}" x="24" y="${{ strap: 26, bottle: 32, box: 30 }[opts.shape] || 34}" text-anchor="middle">${t}</text></g>`;
  const scene = (list) => `<svg viewBox="0 0 ${list.length * 46 + 2} 48" focusable="false">${list.map((x, i) => tee(x[0], x[1], x[2], i)).join('')}</svg>`;
  const SCENE = {
    same: scene([['is-a', '', 'A'], ['is-a', '', 'A']]), multiple: scene([['is-a', '', 'A'], ['is-b', '', 'B']]),
    colour: scene([['is-inv', 'is-dark', 'A'], ['is-inv', 'is-warm', 'B']]), piece: scene([['is-a', '', '1'], ['is-a', '', '2'], ['is-a', '', '3']]),
  };
  const areaId = (a, more = '') => `<p class="hk-bw-slot__id">${picOf(a) ? `<span class="hk-bw-slot__pic" aria-hidden="true">${picOf(a)}</span>` : ''}<span><strong>${esc(a.label)}</strong><small>${esc([methodName(ws.areas[a.id].method), sizeText(a)].filter(Boolean).join(' · '))}${more}</small></span></p>`;
  const slot = (a, mode, k) => `<div class="hk-bw-slot" data-bw-area="${a.id}">${areaId(a)}<div data-up="${mode}:${k}" data-up-area="${a.id}"></div></div>`;
  function setSum() {
    const al = ws.pers.sets.reduce((n, x) => n + x.qty, 0); const rem = total - al; const done = !rem && ws.pers.sets.every((x) => x.qty > 0); const cls = rem < 0 ? ' is-over' : done ? ' is-done' : '';
    return `<p class="hk-bw-alloc__text${cls}"><span><strong>${num(al)}</strong> of ${plural(total, U1, U2)} assigned</span><span class="hk-bw-alloc__rem">${rem > 0 ? `${num(rem)} remaining` : rem < 0 ? `${num(-rem)} too many` : done ? `${icon('check_circle')}Complete` : ''}</span></p>`;
  }
  function renderStage() {
    uploaders.length = 0;
    const box = $('[data-bw-areas]'); const p = ws.pers; const act = document.activeElement;
    const focusSel = act && box.contains(act) ? (act.name && act.name.startsWith('bw-') ? `[name="${act.name}"][value="${act.value}"]` : act.dataset.bwSq != null ? `[data-bw-sq="${act.dataset.bwSq}"]` : '') : '';
    const vary = AREAS.filter((a) => !ws.areas[a.id].all); const fixed = p.mode === 'same' ? [] : AREAS.filter((a) => ws.areas[a.id].all);
    const cards = `<fieldset class="hk-areas__group"><legend class="hk-areas__label">How would you like to personalise this product?</legend><div class="hk-pers hk-pers--pic" role="presentation">${modeIds.map((k) => { const why = modeBlock(k);
      return `<label class="hk-pers__card${why ? ' is-disabled' : ''}"><input type="radio" name="bw-mode" value="${k}"${p.mode === k ? ' checked' : ''}${why ? ' disabled' : ''} data-hk-bound="1" aria-describedby="bw-mode-${k}-d"><span class="hk-pers__pic" aria-hidden="true">${SCENE[k]}</span><span class="hk-pers__title">${esc(PERS[k].title)}</span><span class="hk-pers__text" id="bw-mode-${k}-d">${esc(why || PERS[k].text)}</span></label>`; }).join('')}</div></fieldset>`;
    const opt = p.mode !== 'same' && AREAS.length > 1 ? `<fieldset class="hk-bw-fixed"><legend>Same file on every ${U1} <span class="hk-label__opt">(optional)</span></legend><div class="hk-bw-fixed__opts">${AREAS.map((a) => `<label class="hk-check"><input type="checkbox" name="bw-all-${a.id}" value="1" data-bw-all="${a.id}" data-hk-bound="1"${ws.areas[a.id].all ? ' checked' : vary.length === 1 ? ' disabled' : ''}><span>${esc(a.label)}</span></label>`).join('')}</div><p class="hk-opt-group__help">Tick a position that stays the same, such as your logo.</p></fieldset>` : '';
    const group = (head, body) => `<section class="hk-bw-set"><div class="hk-bw-set__head">${head}</div><div class="hk-bw-set__body">${body}</div></section>`;
    const extra = p.mode === 'colour' ? [...new Set(vary.flatMap((a) => Object.keys(ws.areas[a.id].files.colour)))].filter((c) => !colours.includes(c)) : [];
    const files = p.mode === 'same' ? `<div class="hk-bw-set hk-bw-set--plain"><div class="hk-bw-set__body">${AREAS.map((a) => slot(a, 'same', 0)).join('')}</div></div>`
      : p.mode === 'colour' ? colours.map((c) => group(`<p class="hk-bw-set__name">${HK.swatchDot(c)}<span>${esc(cLabel(c))}</span></p><span class="hk-bw-set__meta">${plural(colourQty(c), 'piece', 'pieces')}</span>`, vary.map((a) => slot(a, 'colour', c)).join(''))).join('') + (extra.length ? `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>Artwork for ${extra.map((c) => cLabel(c).toLowerCase()).join(', ')} is kept but not used.</span></p>` : '')
      : p.mode === 'multiple' ? `<div class="hk-bw-alloc" data-bw-gsum>${setSum()}</div>${p.sets.map((q, i) => group(`<p class="hk-bw-set__name"><span class="hk-steps-ind__mark hk-bwd__stepn" aria-hidden="true">${letter(i)}</span><span>Artwork ${letter(i)}</span></p><div class="hk-bw-set__qty"><label class="hk-label" for="bw-sq-${i}">${U2[0].toUpperCase()}${U2.slice(1)}<span class="sr-only"> with artwork ${letter(i)}</span></label><input class="hk-input hk-input--sm" type="number" inputmode="numeric" min="1" max="${total}" step="1" id="bw-sq-${i}" value="${q.qty || ''}" placeholder="0" data-bw-sq="${i}">${p.sets.length > 2 ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--icon hk-btn--sm" data-bw-srm="${i}" aria-label="Remove artwork ${letter(i)}">${icon('delete_outline')}</button>` : ''}</div>`, vary.map((a) => slot(a, 'set', i)).join(''))).join('')}${p.sets.length < Math.min(26, total) ? `<p style="margin:0"><button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-bw-sadd>${icon('add')}<span>Add another artwork</span></button></p>` : ''}`
      : vary.map((a) => `<section class="hk-bw-set" data-bw-area="${a.id}"><div class="hk-bw-set__head">${areaId(a)}</div><div class="hk-bw-set__body"><div data-bw-pieces="${a.id}"></div></div></section>`).join('');
    const same = fixed.length ? group(`<p class="hk-bw-set__name"><span>Same file on every ${U1}</span></p>`, fixed.map((a) => slot(a, 'same', 0)).join('')) : '';
    box.innerHTML = `<div class="hk-pa hk-pa--single hk-bw-pa"><div class="hk-pa__panel"><div class="hk-bwd-grp">${cards}${opt}<div class="hk-bw-files"><div class="hk-bw-files__head"><h3 class="hk-areas__label">Upload your artwork</h3>${p.mode === 'piece' ? '' : `<p class="hk-bw-files__meta">${esc(A.label)}, up to ${A.maxMB} MB</p>`}</div>${files}${same}</div></div></div></div>`;
    $$('[data-up]', box).forEach((el) => bindUpload(el, areaById(el.dataset.upArea)));
    if (p.mode === 'piece') vary.forEach((a) => renderPieces(a));
    if (focusSel) { const el = $(focusSel, box); if (el) el.focus({ preventScroll: true }); }
  }
  function renderAreas() {
    if (stage) { renderStage(); return; }
    uploaders.length = 0;
    const box = $('[data-bw-areas]');
    const focusSel = document.activeElement && box.contains(document.activeElement) ? (document.activeElement.name ? `[name="${document.activeElement.name}"][value="${document.activeElement.value}"]` : document.activeElement.dataset.bwTab ? `[data-bw-tab="${document.activeElement.dataset.bwTab}"]` : document.activeElement.matches('[data-bw-on]') ? '[data-bw-on]' : '') : '';
    const a = areaById(ws.active); const x = ws.areas[a.id];
    const methods = `<fieldset class="hk-areas__group"><legend class="hk-areas__label">${esc(a.methodTitle || 'Printing method')}</legend>
        <div class="hk-opts hk-bw-methods">${a.methods.map((id) => `<label class="hk-opt hk-opt--method"><input type="radio" name="bw-method" value="${id}"${x.method === id ? ' checked' : ''}${methodBlock(a.id, id) ? ' disabled' : ''} data-hk-bound="1"><span class="hk-opt__pic" aria-hidden="true">${icon((D.methods[id] || {}).icon || 'approval')}</span><span class="hk-opt__label">${esc(methodName(id))}</span><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check_circle</span></label>`).join('')}</div>
        ${x.method && (D.methods[x.method] || {}).note ? `<p class="hk-opt-group__help">${esc(D.methods[x.method].note)}</p>` : ''}${a.methods.filter((id) => methodBlock(a.id, id)).map((id) => `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>${esc(methodName(id))} is not available: ${esc(methodBlock(a.id, id))}</span></p>`).join('')}</fieldset>`;
    const sizes = a.sizes && a.sizes.length ? `<fieldset class="hk-areas__group"><legend class="hk-areas__label">Print size</legend><div class="hk-opts">${a.sizes.map((z) => `<label class="hk-opt"><input type="radio" name="bw-size" value="${z.id}"${x.size === z.id ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span><span class="hk-opt__label">${esc(z.label)}</span></label>`).join('')}</div></fieldset>` : '';
    const aopts = arr(a.options).filter((o) => optOn(a, o)).map((o) => `<fieldset class="hk-areas__group"><legend class="hk-areas__label">${esc(o.label)}</legend><div class="hk-opts">${o.values.map((v) => `<label class="hk-opt"><input type="radio" name="bw-aopt-${o.id}" value="${esc(String(v.id))}"${String(x.opt[o.id]) === String(v.id) ? ' checked' : ''} data-hk-bound="1"><span class="hk-opt__check material-symbols-rounded" aria-hidden="true">check</span><span class="hk-opt__label">${esc(v.label)}</span></label>`).join('')}</div>${(() => { const cur = o.values.find((v) => String(v.id) === String(x.opt[o.id])); return cur && cur.hint ? `<p class="hk-opt-group__help">${esc(cur.hint)}</p>` : ''; })()}</fieldset>`).join('');
    const i = AREAS.indexOf(a); const nextA = AREAS[i + 1];
    const ap = areaPriceFn ? areaPriceFn(a, ctx()) : null;
    const pricing = stage ? [methodName(x.method), x.size && arr(a.sizes).some((z) => z.id === x.size) ? `${a.sizes.find((z) => z.id === x.size).label} print` : '', ...optText(a)].filter(Boolean).join(' · ') : ap ? ap.text : a.pricing === 'included' ? 'Included in the unit price' : 'Priced after artwork review';
    const pricingCls = stage ? '' : ap ? ap.cls || 'is-quoted' : a.pricing === 'included' ? 'is-included' : 'is-quoted';
    const toggle = stage ? '' : multiArea || embed ? `<button type="button" class="hk-switch hk-bwd__switch" role="switch" aria-checked="${x.on}" data-bw-on><span class="hk-switch__track" aria-hidden="true"></span><span>${esc(a.switchLabel || `Print on the ${a.label.toLowerCase()}`)}</span></button>` : '';
    const body = stage ? `<div class="hk-bwd-grp">${modeCards(a)}${artBlock(a)}</div>` : x.on ? `<div class="hk-bwd-grp">${methods}${x.method ? `${sizes}${aopts}${modeCards(a)}${artBlock(a)}` : ''}</div>`
      : embed ? (x.method || clashNote(a) ? `<div class="hk-bw__off">${icon('info')}<p>${x.method ? 'Your earlier settings for this area are kept.' : ''}${clashNote(a) ? `${x.method ? '<br>' : ''}<span class="hk-bw__clash">${esc(clashNote(a))}</span>` : ''}</p></div>` : '') 
      : `<div class="hk-bw__off">${icon('format_paint')}<p>The ${esc(a.label.toLowerCase())} is not printed. Turn on <strong>${esc(a.switchLabel || `Print on the ${a.label.toLowerCase()}`)}</strong> to set it up.${x.method ? ' Your earlier settings for this area are kept.' : ''}${clashNote(a) ? `<br><span class="hk-bw__clash">${esc(clashNote(a))}</span>` : ''}</p></div>`;
    const panel = `<div class="hk-areas__head hk-bwd__ahead"><div class="hk-bwd__aname"><p class="hk-areas__title">${!multiArea && picOf(a) ? `<span class="hk-bwd__apic" aria-hidden="true">${picOf(a)}</span>` : ''}<strong>${esc(a.label)}</strong></p><span class="hk-areas__price ${pricingCls}"${a.src === 'proto' && !stage ? ' data-demo' : ''}>${esc(pricing)}</span></div>${toggle}</div>
      ${body}
      ${nextA ? `<div class="hk-areas__foot hk-pa__foot hk-bwd__afoot"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-next="${nextA.id}">Next area: ${esc(nextA.label)}${icon('arrow_forward', 'icon-dir')}</button></div>` : ''}`;
    box.innerHTML = multiArea
      ? `<div class="hk-pa hk-bw-pa">${areaTabs()}<div class="hk-pa__panel" role="tabpanel" id="bw-panel" aria-labelledby="bw-tab-${a.id}">${panel}</div></div>`
      : `<div class="hk-pa hk-pa--single hk-bw-pa"><div class="hk-pa__panel">${panel}</div></div>`;
    $$('[data-up]', box).forEach((el) => bindUpload(el, a));
    if (x.on && x.method && x.mode === 'piece' && x.alloc === 'unique') renderPieces(a);
    if (focusSel) { const el = $(focusSel, box); if (el) el.focus({ preventScroll: true }); }
  }
  function bindUpload(el, a) {
      const x = ws.areas[a.id];
      const [mode, k] = el.dataset.up.split(':');
      const id = `bw-up-${a.id}-${mode}-${k}`;
      const label = mode === 'colour' ? `Artwork for ${cLabel(k)}, ${a.label}` : mode === 'set' ? `Artwork ${letter(Number(k))}, ${a.label}` : mode === 'multiple' || mode === 'group' ? `Artwork ${Number(k) + 1}, ${a.label}` : `Artwork, ${a.label}`;
      let init = true;
      const u = HK.ArtworkUpload(el, { id, compact: true, row: stage, dropArea: stage ? el.closest('.hk-bw-slot') : null, label, onChange: (status, f) => {
        if (init) return;
        const files = ws.areas[a.id].files;
        if (status === 'uploading') return;
        const rec = f ? { name: f.name } : null;
        if (mode === 'same') files.same = rec ? [rec] : [];
        else if (mode === 'set') { if (files.groups[Number(k)]) files.groups[Number(k)].name = rec ? rec.name : ''; }
        else if (mode === 'colour') { if (rec) files.colour[k] = rec; else delete files.colour[k]; }
        else if (mode === 'multiple') { const idx = Number(k); if (rec) { files.multiple[idx] = rec; ws.areas[a.id].adding = false; } else files.multiple.splice(idx, 1); files.multiple = files.multiple.filter(Boolean); }
        else if (mode === 'group') {
          const idx = Number(k); const g = files.groups;
          if (rec) { const rem = Math.max(0, total - g.filter((r, j) => j !== idx && r.name && r.qty > 0).reduce((n, r) => n + r.qty, 0)); if (g[idx]) g[idx].name = rec.name; else g[idx] = { name: rec.name, qty: rem }; if (!g[idx].qty) g[idx].qty = rem; }
          else g.splice(idx, 1);
        }
        save(); refresh(!stage && (mode === 'multiple' || mode === 'group' || status === 'empty'));
      } });
      const cur = mode === 'same' ? x.files.same[0] : mode === 'colour' ? x.files.colour[k] : mode === 'group' || mode === 'set' ? (x.files.groups[Number(k)] && x.files.groups[Number(k)].name ? x.files.groups[Number(k)] : null) : x.files.multiple[Number(k)];
      if (cur) u.assign({ name: cur.name, note: 'Uploaded · not reviewed yet' });
      init = false;
      uploaders.push(u);
  }

  const newPv = () => ({ page: 0, q: '', missing: false, open: null });
  let pv = newPv(); const pvs = {};
  const usePv = (id) => { if (stage) pv = pvs[id] || (pvs[id] = newPv()); };
  const inPieces = (sel) => $(stage ? `[data-bw-pieces="${ws.active}"] ${sel}` : sel);
  const PAGE = 10;
  const validate = (f) => {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!A.formats.includes(ext)) return `${f.name}: not a supported file type.`;
    if (f.size > A.maxMB * 1024 * 1024) return `${f.name}: ${fileSize(f.size)} is over ${A.maxMB} MB.`;
    if (!f.size) return `${f.name}: the file is empty.`;
    return '';
  };
  function renderPieces(a) {
    const box = $(stage ? `[data-bw-pieces="${a.id}"]` : '[data-bw-pieces]'); if (!box) return;
    usePv(a.id); const mine = pv;
    const list = ws.areas[a.id].files.piece;
    const have = list.slice(0, total).filter(Boolean).length;
    const extra = list.slice(total).filter(Boolean).length;
    if (pv.open == null) pv.open = total <= 10;
    const rows = pieces.filter((p) => {
      const f = list[p.n - 1];
      if (pv.missing && f) return false;
      if (!pv.q) return true;
      const q = pv.q.toLowerCase();
      return String(p.n) === q || `piece ${p.n}`.includes(q) || vLabel(p.v).toLowerCase().includes(q) || (f && f.name.toLowerCase().includes(q));
    });
    const pages = Math.max(1, Math.ceil(rows.length / PAGE)); if (pv.page >= pages) pv.page = pages - 1;
    const slice = rows.slice(pv.page * PAGE, pv.page * PAGE + PAGE);
    const accept = A.formats.map((x) => `.${x}`).join(',');
    const flag = tried && tried !== 'review' && tried !== 'quote';
    box.innerHTML = `<div class="hk-bw-pieces">
        <div class="hk-bw-alloc"><p class="hk-bw-alloc__text${have >= total ? ' is-done' : ''}"><span><strong>${num(have)}</strong> of ${plural(total, U1, U2)} assigned</span><span class="hk-bw-alloc__rem">${have >= total ? `${icon('check_circle')}Complete` : `${num(total - have)} remaining`}</span></p><div class="hk-bw-pieces__bar${have >= total ? ' is-done' : ''}" role="progressbar" aria-label="Artworks assigned" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${have}"><span style="inline-size:${total ? (have / total) * 100 : 0}%"></span></div></div>
        ${have < total ? `<label class="hk-upload__zone hk-bw-bulk" data-bw-drop><span class="hk-upload__icon" aria-hidden="true">${icon('upload')}</span><span class="hk-upload__title">Drag and drop up to ${plural(total - have, 'file', 'files')}, or <span class="hk-link">browse files</span></span><span class="hk-upload__meta">${esc(A.label)}, up to ${A.maxMB} MB each. Each file is assigned to the next piece without artwork${colours.length > 1 || variants.some((v) => v.size) ? ', in the colour and size order listed' : ''}.</span><input type="file" multiple accept="${accept}" data-bw-bulk class="sr-only"></label>` : ''}
        <div class="hk-alert hk-alert--error" role="alert" data-bw-bulk-err hidden></div>
        ${extra ? `<p class="hk-opt-group__note hk-opt-group__note--warning">${icon('info')}<span>${plural(extra, 'file is', 'files are')} kept but not assigned to a piece, because your quantity is now ${num(total)}.</span></p>` : ''}
        <details class="hk-bw-manage"${pv.open ? ' open' : ''}><summary>${icon('expand_more')}<span>Manage artwork allocation</span><span class="hk-bw-manage__hint">Check or change the artwork of each piece</span></summary>
        <div class="hk-bw-manage__body">
        <div class="hk-bw-pieces__tools">
          <div class="hk-field" style="margin:0"><label class="hk-label sr-only" for="bw-pq-${a.id}">Find a piece or file</label><input class="hk-input hk-input--sm" id="bw-pq-${a.id}" type="search" placeholder="Find a piece, colour or file" value="${esc(pv.q)}" data-bw-pq></div>
          <label class="hk-check"><input type="checkbox" data-bw-pmiss data-hk-bound="1"${pv.missing ? ' checked' : ''}><span>Not assigned only</span></label>
        </div>
        <ul class="hk-bw-pieces__list" role="list" aria-label="Artwork for each piece">${slice.map((p) => {
          const f = list[p.n - 1];
          return `<li class="hk-bw-piece${f ? ' has-file' : flag ? ' is-error' : ''}"><span class="hk-bw-piece__n">Piece ${num(p.n)}</span><span class="hk-bw-piece__v">${p.v.colour ? HK.swatchDot(p.v.colour) : ''}${esc(vLabel(p.v))}</span>
            <span class="hk-bw-piece__file">${f ? `${icon('check_circle')}<span>${esc(f.name)}</span>` : `${icon(flag ? 'error_outline' : 'radio_button_unchecked')}<span>Not assigned</span>`}</span>
            <span class="hk-bw-piece__acts"><label class="hk-btn hk-btn--ghost hk-btn--sm">${icon(f ? 'published_with_changes' : 'upload')}<span class="hk-upload__act-label">${f ? 'Replace' : 'Upload'}</span><input type="file" class="sr-only" accept="${accept}" data-bw-piece="${p.n}" aria-label="${f ? 'Replace' : 'Upload'} artwork for piece ${p.n}"></label>${f ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-piece-rm="${p.n}" aria-label="Remove artwork from piece ${p.n}">${icon('delete_outline')}<span class="hk-upload__act-label">Remove</span></button>` : ''}</span></li>`;
        }).join('') || `<li class="hk-bw-piece hk-bw-piece--none">${pv.missing ? 'Every piece has artwork.' : 'No piece or file matches your search.'}</li>`}</ul>
        ${pages > 1 ? `<nav class="hk-bw-pieces__pager" aria-label="Pieces pages"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-pg="-1"${pv.page === 0 ? ' disabled' : ''}>${icon('chevron_left', 'icon-dir')}<span>Previous</span></button><span>Page ${pv.page + 1} of ${pages}</span><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-bw-pg="1"${pv.page >= pages - 1 ? ' disabled' : ''}><span>Next</span>${icon('chevron_right', 'icon-dir')}</button></nav>` : ''}
        </div></details>
      </div>`;
    const dz = $('[data-bw-drop]', box);
    if (dz) {
      ['dragenter', 'dragover'].forEach((t) => dz.addEventListener(t, (e) => { e.preventDefault(); dz.classList.add('is-drag'); }));
      ['dragleave', 'drop'].forEach((t) => dz.addEventListener(t, () => dz.classList.remove('is-drag')));
      dz.addEventListener('drop', (e) => { e.preventDefault(); addPieceFiles(a, Array.from((e.dataTransfer && e.dataTransfer.files) || [])); });
    }
    const md = $('.hk-bw-manage', box); if (md) md.addEventListener('toggle', () => { mine.open = md.open; });
  }
  function addPieceFiles(a, files, at) {
    const list = ws.areas[a.id].files.piece;
    const errs = []; let placed = 0;
    files.forEach((f) => {
      const e = validate(f); if (e) { errs.push(e); return; }
      let i = at != null ? at - 1 : -1;
      if (i < 0) { i = list.slice(0, total).findIndex((x) => !x); if (i < 0 && list.length < total) i = list.length; }
      if (i < 0 || i >= total) { errs.push(`${f.name}: every piece already has artwork.`); return; }
      list[i] = { name: f.name, size: f.size }; placed += 1; at = null;
    });
    for (let j = 0; j < list.length; j += 1) if (list[j] === undefined) list[j] = null;
    save(); refresh(true);
    const eb = inPieces('[data-bw-bulk-err]');
    if (eb) { eb.hidden = !errs.length; eb.innerHTML = errs.length ? `${icon('error')}<div><p style="margin:0">${plural(errs.length, 'file was', 'files were')} not added:</p><ul style="margin:0;padding-inline-start:var(--hk-space-5)">${errs.slice(0, 6).map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''; }
    live(`${plural(placed, 'file', 'files')} added. ${errs.length ? `${errs.length} not added.` : ''}`);
  }

  function charges() {
    if (chargesFn) { const c = chargesFn(ctx()) || {}; return { sub: c.sub != null ? c.sub : null, rows: c.rows || [], pending: !!c.pending, quotedBranding: !!c.quotedBranding, foot: c.foot, totalLabel: c.totalLabel, totalValue: c.totalValue, totalNote: c.totalNote }; }
    const list = on();
    const unit = CM ? CM.unitAt(m, total) : pr.value; const sub = unit != null ? unit * total : null;
    const pack = draft && draft.packaging && draft.packaging !== 'standard' ? draft.packaging : (editLine && editLine.packaging) || 'standard';
    const rows = [
      ['Product subtotal', sub != null ? money(sub) : 'On request', unit != null ? `${plural(total, U1, U2)} × ${money(unit)}` : '', sub != null ? '' : 'is-pending'],
      ...list.filter((a) => ws.areas[a.id].method).map((a) => [`Printing: ${esc(a.label.toLowerCase())}`, a.pricing === 'included' ? 'Included' : 'On request', esc(methodName(ws.areas[a.id].method)), a.pricing === 'included' ? 'is-muted' : 'is-pending']),
      ...(list.some((a) => ws.areas[a.id].mode !== 'same') ? [['Personalisation', 'On request', 'Confirmed with your artwork', 'is-pending']] : []),
      ...(pack !== 'standard' ? [['Packaging', 'On request', esc((CM && CM.PACKAGING[pack]) || pack), 'is-pending']] : []),
      ...(ws.help ? [['Design service', designFee != null ? money(designFee) : 'To be confirmed', 'Fixed charge', designFee != null ? '' : 'is-pending']] : []),
    ];
    return { sub, rows, pending: rows.some((r) => r[3] === 'is-pending'), quotedBranding: list.some((a) => ws.areas[a.id].method && a.pricing !== 'included') };
  }
  function renderFoot() {
    if (embed) { onChange(); return; }
    const c = charges();
    $('[data-bw-price]').innerHTML = c.foot ? c.foot.map((f) => `<div${f[2] ? ` class="${f[2]}"` : ''}><dt>${f[0]}</dt><dd${f[3] ? ` class="${f[3]}"` : ''}>${f[1]}</dd></div>`).join('') : `<div><dt>Quantity</dt><dd>${plural(total, U1, U2)}</dd></div>
      <div class="hk-bwd__sub"><dt>${c.pending ? 'Product subtotal' : 'Estimated total'}</dt><dd${c.sub != null && C.demoPrices ? ' data-demo' : ''}>${c.sub != null ? money(c.sub) : 'On request'}</dd></div>
      <div><dt>Printing</dt><dd class="is-muted">${!on().some((a) => ws.areas[a.id].method) ? 'Not set up yet' : c.quotedBranding ? 'Priced after artwork review' : 'Included'}</dd></div>`;
    const acts = [];
    if (stage) paintSteps();
    if (view === 'config') acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-bw-next="review">${icon(stage ? 'arrow_forward' : 'fact_check', stage ? 'icon-dir' : '')}<span>${stage ? 'Continue to approval' : 'Review printing'}</span></button>`);
    else if (!doneMsg) {
      acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--ghost" data-bw-view-go="config">${icon('arrow_back', 'icon-dir')}<span>${stage ? 'Back to artwork' : 'Back to printing'}</span></button>`);
      if (actionsFn) actionsFn(ctx()).filter((b) => !b.inline).forEach((b) => acts.push(`<button type="button" class="hk-btn hk-btn--lg${b.variant ? ` hk-btn--${b.variant}` : ''}" data-bw-act="${esc(b.id)}">${icon(b.icon || 'arrow_forward')}<span data-label>${esc(b.label)}</span></button>`));
      else if (allow.quote && !editLine) acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-bw-quote>${icon('request_quote')}<span data-label>Request a quote</span></button>`);
      if (!actionsFn && allow.cart && pr.value != null) acts.push(`<button type="button" class="hk-btn hk-btn--lg" data-bw-cart>${icon(editLine ? 'sync' : 'add_shopping_cart')}<span data-label>${editLine ? 'Update cart item' : 'Add to cart'}</span></button>`);
    } else acts.push(`<button type="button" class="hk-btn hk-btn--lg hk-btn--secondary" data-bw-close>Close</button>`);
    $('[data-bw-actions]').innerHTML = acts.join('');
    const al = $('[data-bw-alert]');
    if (!al.hidden && tried) { const still = allProblems(tried); if (!still.length) al.hidden = true; else al.querySelector('ul').innerHTML = probItems(still); }
  }
  let doneMsg = '';
  const STEPS = opts.steps || ['Artwork', 'Approval']; 
  function paintSteps() {
    const box = $('[data-bw-steps]'); if (!box) return; const at = view === 'config' ? 0 : 1;
    box.innerHTML = STEPS.map((t, i) => `<li${i === at ? ' aria-current="step"' : ''}${i < at ? ' class="is-done"' : ''}><span class="hk-steps-ind__mark hk-bwd__stepn" aria-hidden="true">${i < at ? icon('check') : i + 1}</span><span>${t}${i < at ? '<span class="sr-only">, done</span>' : ''}</span></li>`).join('');
  }
  const probItems = (ps) => ps.map((p) => `<li>${esc(p.msg)}${p.area && view === 'review' ? ` <button type="button" class="hk-link hk-link--btn" data-bw-edit="${p.area}"><span class="hk-link__text">Go to ${esc((areaById(p.area) || {}).label || 'area').toLowerCase()}</span></button>` : ''}</li>`).join('');
  function artDetails(a) {
    const x = ws.areas[a.id];
    if (stage && x.mode === 'same') return x.files.same.length ? `<ul class="hk-bwd-rv__files" role="list"><li>${icon('draft')}<span>${esc(x.files.same[0].name)}</span></li></ul>` : '';
    if (stage && x.mode === 'piece' && x.alloc !== 'unique') { const g = x.files.groups.map((r, i) => ({ ...r, l: letter(i) })).filter((r) => r.name); return g.length ? `<ul class="hk-bwd-rv__files" role="list">${g.map((r) => `<li>${icon('draft')}<span>${r.l}: ${esc(r.name)}</span><strong>${plural(r.qty || 0, U1, U2)}</strong></li>`).join('')}</ul>` : ''; }
    if (x.mode === 'piece' && x.alloc !== 'unique') { const g = x.files.groups.filter((r) => r.name); return g.length ? `<ul class="hk-bwd-rv__files" role="list">${g.map((r) => `<li>${icon('draft')}<span>${esc(r.name)}</span><strong>${plural(r.qty || 0, U1, U2)}</strong></li>`).join('')}</ul>` : ''; }
    if (x.mode === 'piece') { const f = x.files.piece.slice(0, total).map((v, i) => (v ? { n: i + 1, name: v.name } : null)).filter(Boolean); return f.length ? `<details class="hk-bwd__more"><summary>Show the artwork of each piece${icon('expand_more')}</summary><ul role="list" class="hk-bwd-rv__files">${f.slice(0, 20).map((v) => `<li><span>Piece ${num(v.n)}</span><span>${esc(v.name)}</span></li>`).join('')}${f.length > 20 ? `<li class="hk-text-muted">and ${num(f.length - 20)} more</li>` : ''}</ul></details>` : ''; }
    if (x.mode === 'multiple' && x.files.multiple.length) return `<ul class="hk-bwd-rv__files" role="list">${x.files.multiple.map((r) => `<li>${icon('draft')}<span>${esc(r.name)}</span></li>`).join('')}</ul>`;
    if (x.mode === 'colour') { const c = colours.filter((k) => x.files.colour[k]); return c.length ? `<ul class="hk-bwd-rv__files" role="list">${c.map((k) => `<li>${HK.swatchDot(k)}<span>${esc(x.files.colour[k].name)}</span><strong>${esc(cLabel(k))} · ${plural(colourQty(k), 'piece', 'pieces')}</strong></li>`).join('')}</ul>` : ''; }
    return '';
  }
  function reviewRow(a) {
    const x = ws.areas[a.id]; const st = artState(a); const files = artDetails(a); const plain = st.ok && files && !(x.mode === 'piece' && x.alloc === 'unique');
    return `<div class="hk-bw-slot">${areaId(a, optText(a).map((t) => ` · ${esc(t)}`).join(''))}<div class="hk-bwd-rv__art">${plain ? '' : `<p class="${st.ok ? 'is-ok' : ws.help ? '' : 'is-missing'}">${esc(st.ok || !ws.help ? st.text : 'Design help requested')}</p>`}${files}</div></div>`;
  }
  function renderReviewView() {
    const box = $('[data-bw-view="review"]');
    const list = on(); const c = charges();
    const row = (r) => `<div class="hk-cost__row"><dt>${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</dt><dd${r[3] ? ` class="${r[3]}"` : ''}${r[4] || ''}>${r[1]}</dd></div>${(r[5] || []).map((s) => `<div class="hk-cost__row hk-cost__row--sub"><dt>${s[0]}</dt><dd${r[4] || ''}>${s[1]}</dd></div>`).join('')}`;
    box.innerHTML = `${doneMsg}<div class="hk-bwd-rv">
      <div class="hk-bwd-rv__main">
        <h3 class="hk-bwd-rv__title" id="bw-review-title">${stage ? 'Check and approve' : 'Review your printing'}</h3>
        ${stage ? `${proofCards(ws.proof)}<section class="hk-bwd-rv__card" aria-label="Personalisation"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Personalisation</p><button type="button" class="hk-link hk-link--btn" data-bw-edit="mode">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> personalisation</span></button></div><p class="hk-bwd-rv__meta">${esc(PERS[ws.pers.mode].title)}${ws.pers.mode === 'multiple' ? `: ${ws.pers.sets.map((q, i) => `${letter(i)} ${plural(q.qty, U1, U2)}`).join(' · ')}` : ''}</p></section>` : `<section class="hk-bwd-rv__card" aria-label="Product selection"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">${esc(m.name)}</p><button type="button" class="hk-link hk-link--btn" data-bw-back>${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> quantities</span></button></div>
          <p class="hk-bwd-rv__meta">${plural(total, U1, U2)}${colours.length ? ` · ${esc(colours.map((x) => `${cLabel(x)} ${num(colourQty(x))}`).join(' · '))}` : ''}</p>
          ${hasSizes ? `<details class="hk-bwd__more"><summary>Sizes${icon('expand_more')}</summary><ul role="list">${colours.map((x) => `<li>${HK.swatchDot(x)}<span><strong>${esc(cLabel(x))}</strong> <span class="hk-text-muted">${esc(sizeBits(x).join(' · '))}</span></span></li>`).join('')}</ul></details>` : ''}</section>
        ${reviewExtra(ctx())}`}
        ${stage && list.length ? `<section class="hk-bwd-rv__card" aria-label="Printing and artwork"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Printing and artwork</p><button type="button" class="hk-link hk-link--btn" data-bw-edit="${list[0].id}">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> artwork</span></button></div><div>${list.map(reviewRow).join('')}</div></section>` : list.length ? list.map((a) => {
          const x = ws.areas[a.id]; const st = artState(a);
          const size = sizeText(a);
          return `<section class="hk-bwd-rv__card" aria-label="${esc(a.label)}"><div class="hk-bwd-rv__chead">${picOf(a) ? `<span class="hk-bwd-rv__pic" aria-hidden="true">${picOf(a)}</span>` : ''}<p class="hk-bwd-rv__cname">${esc(a.label)}</p><button type="button" class="hk-link hk-link--btn" data-bw-edit="${a.id}">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> ${esc(a.label)}</span></button></div>
            <dl class="hk-bwd-rv__spec"><div><dt>Printing</dt><dd>${x.method ? esc(methodName(x.method)) + (size ? ` · ${esc(size)}` : '') + optText(a).map((t) => ` · ${esc(t)}`).join('') : '<span class="is-missing">Not chosen</span>'}</dd></div>
            ${x.method ? `<div><dt>Personalisation</dt><dd>${esc(modeTitle(x))}${x.mode === 'piece' ? `<small class="hk-bwd-rv__sub">${x.alloc === 'unique' ? 'Unique artwork for each piece' : 'Artwork for groups of pieces'}</small>` : ''}</dd></div><div><dt>Artwork</dt><dd class="${st.ok ? 'is-ok' : ws.help ? '' : 'is-missing'}">${esc(st.ok ? st.text : ws.help ? 'Design help requested' : st.text)}</dd></div>` : ''}</dl>${x.method ? artDetails(a) : ''}</section>`;
        }).join('') : '<p class="hk-bwd-rv__none">No print area is turned on yet.</p>'}
        ${ws.notes ? `<section class="hk-bwd-rv__card" aria-label="Printing instructions"><div class="hk-bwd-rv__chead"><p class="hk-bwd-rv__cname">Printing instructions</p><button type="button" class="hk-link hk-link--btn" data-bw-edit="notes">${icon('edit')}<span class="hk-link__text">Edit</span><span class="sr-only"> instructions</span></button></div><p class="hk-bwd-rv__notes">${esc(ws.notes)}</p></section>` : ''}
        ${list.length && !doneMsg && !stage ? proofHTML(ws.proof, on().map((a) => ws.areas[a.id].method)) : ''}
      </div>
      <aside class="hk-bwd-rv__side"><section class="hk-order-sum hk-order-sum--estimate" aria-labelledby="bw-cost-title"><h3 class="hk-cost__title" id="bw-cost-title">Your estimate</h3>
        <div class="hk-cost hk-cost--flat"><dl class="hk-cost__rows" style="margin:0">${c.rows.map(row).join('')}</dl><dl style="margin:0"><div class="hk-cost__total">${c.totalLabel ? `<dt>${c.totalLabel}<small>${c.totalNote || ''}</small></dt><dd${c.sub != null ? '' : ' class="is-request"'}>${c.totalValue}</dd>` : `<dt>${c.pending ? 'Product subtotal' : 'Estimated total'}<small>${c.sub != null ? `${HK.vatLabel()}. ` : ''}${c.pending ? 'Not the final total: open charges are confirmed by our team after artwork review, plus shipping.' : 'Excludes shipping.'}</small></dt><dd${c.sub != null ? (C.demoPrices ? ' data-demo' : '') : ' class="is-request"'}>${c.sub != null ? money(c.sub) : 'On request'}</dd>`}</div></dl></div></section>${sideExtra(ctx())}</aside>
    </div>`;
  }
  function renderReview() { renderFoot(); if (view === 'review') renderReviewView(); }
  function setView(v, focus = true) {
    view = v; doneMsg = v === 'review' ? doneMsg : '';
    $('[data-bw-view="config"]').hidden = v !== 'config'; $('[data-bw-view="review"]').hidden = v !== 'review';
    $('[data-bw-alert]').hidden = true; tried = '';
    renderReview();
    $('[data-bw-body]').scrollTop = 0;
    if (focus) { if (v === 'review') $('#bw-review-title').setAttribute('tabindex', '-1'), $('#bw-review-title').focus(); else { const t = $(`[data-bw-tab="${ws.active}"]`) || $('[name="bw-method"]') || $('[data-bw-on]') || $('[name="bw-mode"]:checked'); if (t) t.focus(); } }
    live(stage ? (v === 'review' ? `Step 2 of ${STEPS.length}: Approval.` : `Step 1 of ${STEPS.length}: Artwork.`) : v === 'review' ? 'Review your printing.' : 'Printing settings.');
  }
  let tried = '';
  const allProblems = (action) => [...problems(action), ...(view === 'review' && on().length ? proofProblem(ws.proof, stage) : [])];
  function refresh(full) {
    if (full) renderAreas();
    else if (stage) {
      const gs = $('[data-bw-gsum]'); if (gs) gs.innerHTML = setSum();
      if (ws.pers.mode === 'piece') renderPieces(areaById(ws.active));
    } else {
      const nav = $('.hk-areas__nav'); if (nav) { const f = document.activeElement && nav.contains(document.activeElement) ? document.activeElement.dataset.bwTab : null; nav.outerHTML = areaTabs(); if (f) $(`[data-bw-tab="${f}"]`).focus(); }
      const xa = ws.areas[ws.active];
      if (xa.mode === 'piece' && xa.alloc === 'unique') renderPieces(areaById(ws.active));
      const gs = $('[data-bw-gsum]'); if (gs && xa.mode === 'piece') gs.innerHTML = groupSum(areaById(ws.active));
    }
    renderReview();
  }
  function showErrors(action) {
    tried = action;
    const probs = allProblems(action);
    const al = $('[data-bw-alert]');
    renderReview();
    if (embed) { if (probs.length) goTo(probs[0]); return !probs.length; }
    if (!probs.length) { al.hidden = true; return true; }
    al.hidden = false;
    al.innerHTML = `${icon('warning')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Before you continue</p><ul style="margin:var(--hk-space-1) 0 0;padding-inline-start:var(--hk-space-5)">${probItems(probs)}</ul></div>`;
    const p0 = probs[0];
    if (view === 'review') { al.setAttribute('tabindex', '-1'); al.focus(); return false; }
    if (!goTo(p0)) al.focus && al.scrollIntoView({ block: 'center' });
    return false;
  }
  function goTo(p0) {
    if (stage) { const el = p0.sel && $(p0.sel); if (!el) return false; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); return true; }
    if (p0.area && p0.area !== ws.active) { ws.active = p0.area; save(); renderAreas(); }
    const t = p0.key === 'method' ? $('[name="bw-method"]') : p0.key === 'art' ? $('.hk-bw-art input[type=file], .hk-bw-art button') : p0.area ? $('[data-bw-on]') : null;
    if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); return true; }
    return false;
  }
  function areasData() {
    const list = on().filter((a) => ws.areas[a.id].method);
    return list.map((a) => {
      const x = ws.areas[a.id]; const s = artState(a);
      const names = x.mode === 'same' ? x.files.same.map((f) => f.name) : x.mode === 'multiple' ? x.files.multiple.map((f) => f.name) : x.mode === 'colour' ? colours.map((c) => (x.files.colour[c] || {}).name).filter(Boolean) : x.alloc !== 'unique' ? x.files.groups.filter((r) => r.name).map((r) => r.name) : x.files.piece.slice(0, total).filter(Boolean).map((f) => f.name);
      return { alloc: x.mode === 'piece' ? (x.alloc === 'unique' ? 'unique' : 'group') : undefined, groups: x.mode === 'piece' && x.alloc !== 'unique' ? x.files.groups.filter((r) => r.name).map((r) => ({ name: r.name, qty: r.qty })) : undefined, id: a.id, label: a.label, method: x.method, methodLabel: methodName(x.method), size: x.size || '', w: x.w || null, h: x.h || null, sizeLabel: sizeText(a), options: optText(a), mode: x.mode, modeLabel: modeTitle(x), pricing: a.pricing || 'quoted', art: { complete: s.ok, text: s.text, count: names.length, files: names.slice(0, 50) } };
    });
  }
  function lineData() {
    const areas = areasData();
    const complete = areas.every((a) => a.art.complete);
    const artwork = { route: ws.help ? 'designer' : 'upload', file: complete ? 'Artwork for every print area' : '', help: ws.help, label: 'Artwork', status: complete ? 'Uploaded, not reviewed yet' : ws.help ? 'Design help requested' : 'Artwork needed' };
    const v0 = variants[0] || {};
    const pack = (draft && draft.sku === sku && draft.packaging) || (editLine && editLine.packaging) || 'standard';
    return {
      sku: m.sku, colour: v0.colour || null, size: variants.length === 1 ? v0.size || null : null, qty: total, packaging: pack, proof: { ...ws.proof },
      branding: { method: areas.map((a) => `${a.label}: ${a.methodLabel}`).join(', '), position: plural(areas.length, 'print area', 'print areas') },
      rs: { v: 4, variants: variants.map((v) => ({ ...v })), areas, artwork, art: { artwork }, notes: ws.notes, designFee: ws.help ? { amount: designFee } : null, ws: JSON.parse(JSON.stringify(ws)), unit: CM ? CM.unitAt(m, total) : pr.value, priceList: pr.list, at: new Date().toISOString() },
    };
  }
  const added = (html) => { doneMsg = `<div class="hk-alert hk-alert--success hk-buy__added hk-bwd__done" role="status" tabindex="-1" data-bw-added>${html}</div>`; renderReviewView(); renderFoot(); const b = $('[data-bw-added]'); b.focus(); $('[data-bw-body]').scrollTop = 0; };
  let busy = false;

  const setActive = (e) => { const w = stage && e.target.closest && e.target.closest('[data-bw-area]'); if (w) { ws.active = w.dataset.bwArea; usePv(ws.active); } };
  root.addEventListener('click', (e) => {
    setActive(e);
    if (e.target.closest('[data-bw-sadd]')) {
      if (ws.pers.auto) ws.pers.sets = CM.print.split(total, ws.pers.sets.length + 1); else ws.pers.sets.push({ qty: Math.max(0, total - ws.pers.sets.reduce((n, x) => n + x.qty, 0)) }); syncStage(); save(); refresh(true);
      const i = $(`[data-bw-sq="${ws.pers.sets.length - 1}"]`); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); live(`Artwork ${letter(ws.pers.sets.length - 1)} added.`); return;
    }
    const srm = e.target.closest('[data-bw-srm]');
    if (srm) { const i = Number(srm.dataset.bwSrm); ws.pers.sets.splice(i, 1); if (ws.pers.auto) ws.pers.sets = CM.print.split(total, ws.pers.sets.length); AREAS.forEach((a) => ws.areas[a.id].files.groups.splice(i, 1)); syncStage(); save(); refresh(true); $('[data-bw-sadd]').focus(); live(`Artwork ${letter(i)} removed.`); return; }
    if (e.target.closest('[data-bw-back]')) { onBack(); return; }
    if (e.target.closest('[data-bw-close]')) { onClose(); return; }
    if (e.target.closest('[data-bw-design]')) { HK.toast('Prototype: the design tool is not connected yet. Upload your artwork for now.'); return; }
    const vg = e.target.closest('[data-bw-view-go]'); if (vg) { setView(vg.dataset.bwViewGo); return; }
    const sw = e.target.closest('[data-bw-on]');
    if (sw) {
      const a = areaById(ws.active); const x = ws.areas[a.id];
      if (!x.on) turnOn(a); else { x.on = false; HK.toast(`The ${a.label.toLowerCase()} is not printed. Its settings and files are kept.`); }
      if (x.on && !x.method && a.methods.length === 1) x.method = a.methods[0];
      save(); refresh(true); return;
    }
    const tab = e.target.closest('[data-bw-tab]');
    if (tab) { ws.active = tab.dataset.bwTab; pv.page = 0; save(); renderAreas(); $(`[data-bw-tab="${ws.active}"]`).focus(); return; }
    const nx = e.target.closest('[data-bw-next]');
    if (nx) {
      if (nx.dataset.bwNext === 'review') { if (showErrors(stage ? 'cart' : 'review')) setView('review'); return; }
      ws.active = nx.dataset.bwNext; pv.page = 0; save(); renderAreas(); const t = $(`[data-bw-tab="${ws.active}"]`); if (t) { t.focus(); t.scrollIntoView({ block: 'nearest' }); } return;
    }
    const ed = e.target.closest('[data-bw-edit]');
    if (ed) {
      setView('config', false);
      if (stage && ed.dataset.bwEdit !== 'notes') { const t = ed.dataset.bwEdit === 'mode' ? $('[name="bw-mode"]:checked') : $$(`[data-bw-area="${ed.dataset.bwEdit}"] :is(input, button)`).find((n) => n.getClientRects().length && !n.closest('[hidden]')); if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); } return; }
      if (ed.dataset.bwEdit === 'notes') { const t = $('#bw-notes'); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); return; }
      ws.active = ed.dataset.bwEdit; save(); renderAreas(); const t = $(`[data-bw-tab="${ws.active}"]`) || $('[name="bw-method"]') || $('[name="bw-mode"]:checked'); if (t) t.focus(); return;
    }
    if (e.target.closest('[data-bw-gadd]')) {
      const g = ws.areas[ws.active].files.groups; const al = g.filter((r) => r.name && r.qty > 0).reduce((n, r) => n + r.qty, 0);
      g.push({ name: '', qty: Math.max(0, total - al) }); save(); renderAreas(); renderReview();
      const u = uploaders[uploaders.length - 1]; if (u) u.focus(); return;
    }
    const grm = e.target.closest('[data-bw-grm]');
    if (grm) { ws.areas[ws.active].files.groups.splice(Number(grm.dataset.bwGrm), 1); save(); refresh(true); live('Row removed.'); return; }
    if (e.target.closest('[data-bw-add-file]')) { ws.areas[ws.active].adding = true; renderAreas(); const u = uploaders[uploaders.length - 1]; if (u) u.focus(); return; }
    const pg = e.target.closest('[data-bw-pg]');
    if (pg) { pv.page += Number(pg.dataset.bwPg); renderPieces(areaById(ws.active)); const l = inPieces('.hk-bw-pieces__list'); if (l) l.scrollIntoView({ block: 'nearest' }); return; }
    const prm = e.target.closest('[data-bw-piece-rm]');
    if (prm) { const n = Number(prm.dataset.bwPieceRm); ws.areas[ws.active].files.piece[n - 1] = null; save(); refresh(false); live(`Artwork removed from piece ${n}.`); return; }
    const actBtn = e.target.closest('[data-bw-act]');
    if (actBtn && actionsFn && onAction) {
      const id = actBtn.dataset.bwAct; const b = actionsFn(ctx()).find((x) => x.id === id) || {};
      if (busy || !showErrors(b.check || 'quote')) return;
      busy = true; HK.setLoading(actBtn, true);
      setTimeout(() => { busy = false; HK.setLoading(actBtn, false); const r = onAction(id, { ...ctx(), line: lineData(), areasData: areasData() }) || {}; if (r.html) added(r.html); }, 400);
      return;
    }
    const cartBtn = e.target.closest('[data-bw-cart]');
    if (cartBtn) {
      if (busy || !showErrors('cart')) return;
      busy = true; HK.setLoading(cartBtn, true);
      setTimeout(() => {
        busy = false; HK.setLoading(cartBtn, false);
        if (CM) { if (editLine) CM.cart.update(editLine.id, lineData()); else CM.cart.add(lineData()); CM.syncBadge(); }
        added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">${editLine ? 'Cart item updated' : 'Added to your cart'}</p><p style="margin:0">${esc(`${m.name}, ${plural(total, U1, U2)}, ${plural(on().length, 'print area', 'print areas')}`)}. Printing is quoted, so it shows as pending in your cart.</p>
          <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="cart.html">${icon('shopping_cart')}<span>View cart</span></a><a class="hk-btn hk-btn--secondary hk-btn--sm" href="products.html?category=${encodeURIComponent(m.cat || '')}"><span>Continue shopping</span></a></p></div>`);
      }, 600);
      return;
    }
    if (e.target.closest('[data-bw-quote]')) {
      if (!showErrors('quote')) return;
      if (CM) { CM.cart.addQuote(lineData()); CM.syncBadge(); }
      added(`${icon('check_circle')}<div><p style="margin:0;font-weight:var(--hk-weight-semibold)">Added to your quote basket</p><p style="margin:0">${esc(`${m.name}, ${plural(total, U1, U2)}`)} with your printing. Your quote basket is separate from your cart.</p>
        <p class="hk-buy__added-actions"><a class="hk-btn hk-btn--sm" href="quote.html">${icon('request_quote')}<span>View quote basket</span></a></p></div>`);
    }
  }, { signal: ac.signal });
  root.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('[data-bw-tab]'); if (!t) return;
    const ids = AREAS.map((a) => a.id); const i = ids.indexOf(t.dataset.bwTab);
    const rtl = document.dir === 'rtl';
    const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : d != null ? (i + d + ids.length) % ids.length : null;
    if (j == null) return;
    e.preventDefault(); ws.active = ids[j]; save(); renderAreas(); $(`[data-bw-tab="${ws.active}"]`).focus();
  }, { signal: ac.signal });
  root.addEventListener('change', (e) => {
    if (!embed && proofEvent(e, ws.proof, root)) { save(); renderFoot(); return; }
    setActive(e);
    if (stage && e.target.name === 'bw-mode') { ws.pers.mode = e.target.value; syncStage(); save(); refresh(true); live(`${PERS[ws.pers.mode].title}. Files for your other choices are kept.`); return; }
    if (e.target.matches('[data-bw-all]')) { ws.areas[e.target.dataset.bwAll].all = e.target.checked; syncStage(); save(); refresh(true); return; }
    const x = ws.areas[ws.active]; const a = areaById(ws.active);
    if (e.target.name === 'bw-method') { x.method = e.target.value; if (!x.on) turnOn(a); save(); refresh(true); return; }
    if (e.target.name && e.target.name.startsWith('bw-aopt-')) { x.opt[e.target.name.slice(8)] = e.target.value; save(); refresh(true); return; }
    if (e.target.name === 'bw-size') { x.size = e.target.value; save(); refresh(false); return; }
    if (e.target.name === 'bw-alloc') { x.alloc = e.target.value; pv.page = 0; save(); refresh(true); live(x.alloc === 'unique' ? 'Unique artwork for each piece. Your groups are kept.' : 'Artwork for groups of pieces. Your unique artworks are kept.'); return; }
    if (e.target.name === 'bw-mode') {
      const had = artState(a).ok; x.mode = e.target.value; pv.page = 0; save(); refresh(true);
      if (had && !artState(a).ok) live(`${MODES[x.mode].title}: this mode needs its own artwork. Your files for the other mode are kept.`);
      return;
    }
    if (e.target.matches('[data-bw-help]')) { ws.help = e.target.checked; const hn = $('[data-bw-helpnote]'); if (hn) hn.hidden = !ws.help; save(); refresh(false); return; }
    if (e.target.matches('[data-bw-bulk]')) { addPieceFiles(a, Array.from(e.target.files || [])); return; }
    if (e.target.matches('[data-bw-piece]')) { const f = e.target.files && e.target.files[0]; if (f) addPieceFiles(a, [f], Number(e.target.dataset.bwPiece)); return; }
    if (e.target.matches('[data-bw-pmiss]')) { pv.missing = e.target.checked; pv.page = 0; renderPieces(a); inPieces('[data-bw-pmiss]').focus(); }
  }, { signal: ac.signal });
  root.addEventListener('input', (e) => {
    if (!embed && proofEvent(e, ws.proof, root)) { save(); renderFoot(); return; }
    setActive(e);
    if (e.target.matches('[data-bw-sq]')) { ws.pers.auto = false; ws.pers.sets[Number(e.target.dataset.bwSq)].qty = Math.max(0, Math.floor(Number(e.target.value)) || 0); syncStage(); save(); refresh(false); return; }
    if (e.target.id === 'bw-notes') { ws.notes = e.target.value; save(); renderReview(); }
    if (e.target.matches('[data-bw-gq]')) {
      const g = ws.areas[ws.active].files.groups; const i = Number(e.target.dataset.bwGq);
      if (!g[i]) g[i] = { name: '', qty: 0 };
      g[i].qty = Math.max(0, Math.floor(Number(e.target.value)) || 0);
      save(); refresh(false);
    }
    if (e.target.matches('[data-bw-pq]')) { pv.q = e.target.value.trim(); pv.page = 0; const pos = e.target.selectionStart; renderPieces(areaById(ws.active)); const i = inPieces('[data-bw-pq]'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (err) {  } }
  }, { signal: ac.signal });
  const sig = JSON.stringify(variants.map((v) => [v.colour, v.size || '', Number(v.qty)]));
  if (ws.sig && ws.sig !== sig && !headless) {
    const hit = on().filter((a) => ['colour', 'piece'].includes(ws.areas[a.id].mode));
    if (hit.length) HK.toast(`Your quantities changed. Check the artwork for the ${hit.map((a) => a.label.toLowerCase()).join(' and ')}: it is matched to colours or pieces.`);
  }
  ws.sig = sig;
  renderAreas();
  renderReview();
  save();
  const summary = () => {
    const list = on(); const areas = areasData(); const probs = problems('cart');
    const firstArt = list.find((a) => ws.areas[a.id].method && !artState(a).ok);
    return { branded: list.length > 0, areas, problems: probs, reviewProblems: problems('review'), notes: ws.notes, help: ws.help, modes: list.map((a) => ws.areas[a.id].mode),
      status: !list.length ? { key: 'none', text: 'Not printed' } : probs.some((p) => p.key === 'method') ? { key: 'todo', text: 'Printing method required' }
        : !probs.length ? { key: 'done', text: 'Complete' } : { key: 'todo', text: `${areas.map((x) => x.methodLabel).filter((v, i, s) => s.indexOf(v) === i).join(', ')} · ${firstArt && !ws.help ? artState(firstArt).short : 'Check settings'}` } };
  };
  if (embed) return { destroy() { ac.abort(); root.innerHTML = ''; }, summary, problems, goTo, areas: AREAS, ws: () => JSON.parse(JSON.stringify(ws)), check(action) { tried = action; renderAreas(); return showErrors(action); }, edit(areaId) { if (areaById(areaId)) { ws.active = areaId; save(); renderAreas(); } const t = $(`[data-bw-tab="${ws.active}"]`) || $('[data-bw-on]'); if (t) t.focus(); }, focus() { const t = $(`[data-bw-tab="${ws.active}"]`) || $('[data-bw-on]'); if (t) t.focus({ preventScroll: true }); } };
  return { destroy() { ac.abort(); root.innerHTML = ''; }, setView(v) { setView(v); }, focus() { const t = $('#bwd-title', root); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } } };
  }

  HK.BrandingWorkspace = { mount, areaPic: (id) => AREA_PIC[id] || '' };
})();
