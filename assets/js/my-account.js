(() => {
  'use strict';
  const C = window.HK_CATALOGUE;
  const HK = window.HK;
  if (!C || !HK) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n, cls = '') => `<span class="material-symbols-rounded${cls ? ` ${cls}` : ''}" aria-hidden="true">${n}</span>`;
  const money = (v) => HK.aed(v);
  const product = (sku) => C.products.find((p) => p.sku === sku);
  const imgOf = (p) => (p.img.startsWith('../') ? `assets/images/${p.img.slice(3)}` : C.imagePath + p.img);
  const num = (v) => Number(v).toLocaleString('en-US');
  const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const day = (iso) => DATE.format(new Date(`${iso}T12:00:00`));
  const today = () => new Date().toISOString().slice(0, 10);
  const params = new URLSearchParams(location.search);

  const KEY = 'hk-account-v1';
  const SAMPLE = {
    account: {
      name: 'Sara Ahmed', email: 'sara@alnoor-trading.example', company: 'Al Noor Trading LLC',
      type: 'Reseller', role: 'Company admin', priceList: 'Reseller price list',
      invoice: ['Office 12, Al Noor Building', 'Al Qusais Industrial Area 2', 'Dubai, United Arab Emirates'],
      shipping: ['Warehouse 4, Street 9', 'Al Qusais Industrial Area 2', 'Dubai, United Arab Emirates'],
      phone: '+971 50 000 0000',
    },
    orders: [
      { no: '55000024', date: '2026-12-03', by: 'Sara Ahmed', items: 3, total: 9675, status: 'production' },
      { no: '55000023', date: '2026-11-27', by: 'Omar Khalid', items: 1, total: 4050, status: 'shipped' },
      { no: '55000022', date: '2026-11-14', by: 'Sara Ahmed', items: 2, total: 5400, status: 'delivered' },
    ],
    concepts: [
      { id: 'C-0124', name: 'Quotation for DHH', updated: '2026-12-05', status: 'open', lines: [
        { id: 'a', sku: 'HK91', colour: 'black', qty: 250, branding: 'Laser engraving, front', design: 'DHH logo, 1 colour', sell: 39 },
        { id: 'b', sku: 'HK0107', colour: 'cork', qty: 200, branding: 'Laser engraving, cover', design: 'DHH logo, 1 colour', sell: 24 },
        { id: 'c', sku: 'HK317', colour: 'navy', qty: 300, branding: 'Embroidery, front panel', design: 'DHH logo, 2 colours', sell: 19 },
      ] },
      { id: 'C-0119', name: 'Ramadan kits for Gulf Air Services', updated: '2026-11-28', status: 'requested', requested: '2026-11-28', lines: [
        { id: 'a', sku: 'HK474', colour: 'cork', qty: 100, branding: 'Laser engraving, notebook and pen', design: 'Uploaded artwork', sell: 95 },
        { id: 'b', sku: 'HK296', colour: 'black', qty: 100, branding: 'Laser engraving, side', design: 'Uploaded artwork', sell: 36 },
      ] },
      { id: 'C-0112', name: 'Onboarding pack for a tech start-up', updated: '2026-11-19', status: 'open', lines: [
        { id: 'a', sku: 'HK0449', colour: 'black', qty: 50, branding: 'UV printing, front', design: 'Artwork to follow', sell: 82 },
        { id: 'b', sku: 'HK0422', colour: 'black', qty: 50, branding: 'Pad printing, side', design: 'Artwork to follow', sell: null, unavailable: true },
      ] },
    ],
    choices: [
      { id: 'Y-0207', sku: 'HK91', colour: 'navy', qty: 500, branding: '360° UV printing', saved: '2026-12-06', status: 'saved' },
      { id: 'Y-0203', sku: 'HK0432', colour: 'black', qty: 300, branding: 'Laser engraving, front', saved: '2026-12-01', status: 'saved' },
      { id: 'Y-0198', sku: 'HK317', colour: 'white', qty: 1000, branding: 'Embroidery, front panel', saved: '2026-11-22', status: 'ordered', order: '55000022' },
    ],
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const load = () => { try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : clone(SAMPLE); } catch (e) { return clone(SAMPLE); } };
  const store = load();
  const ACC = (HK.commerce && HK.commerce.account()) || {};
  const isReseller = ACC.type === 'reseller' || !ACC.signedIn;

  const logos = HK.commerce.logos; 
  const accountLogo = () => logos().find((l) => l.main && l.src);

  function share(opts) {
    let d = $('#share-dialog');
    if (!d) { d = document.createElement('dialog'); d.className = 'hk-dialog hk-dialog--lg hk-share'; d.id = 'share-dialog'; d.setAttribute('aria-labelledby', 'share-title'); document.body.append(d); }
    const mine = logos().filter((l) => l.src); const main = accountLogo();
    d.innerHTML = `<div class="hk-dialog__header"><h2 class="hk-dialog__title" id="share-title">Share or download</h2><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-dialog__close" data-hk-dialog-close aria-label="Close">${icon('close')}</button></div>
      <div class="hk-dialog__body hk-share__body">
        <form class="hk-share__form" novalidate>
          <fieldset class="hk-field"><legend class="hk-label">What to show</legend>
            <label class="hk-check"><input type="checkbox" checked disabled><span>Photo and specifications</span></label>
            <label class="hk-check"><input type="checkbox" name="qty" checked><span>Quantity</span></label>
            <label class="hk-check"><input type="checkbox" name="price"><span>${esc(opts.unitLabel || 'Price')}</span></label>
            ${opts.note ? `<p class="hk-help">${esc(opts.note)}</p>` : ''}</fieldset>
          <div class="hk-field"><label class="hk-label" for="share-logo">Logo and watermark</label><select class="hk-select" id="share-logo" name="logo">${mine.map((l, i) => `<option value="m${i}"${l === mine.find((x) => main && x.name === main.name) ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}<option value="hak"${main ? '' : ' selected'}>HAK Plus logo</option><option value="">No logo</option></select>
            <p class="hk-help"><a class="hk-link" href="account.html?section=logos">Add a logo in My logos</a></p></div>
        </form>
        <div class="hk-share__preview" role="region" aria-label="Preview" tabindex="0"><div class="hk-share-sheet" data-share-sheet></div></div>
      </div>
      <div class="hk-dialog__footer"><button type="button" class="hk-btn hk-btn--secondary" data-share-link>${icon('link')}Copy link</button><button type="button" class="hk-btn" data-share-pdf>${icon('download')}Download PDF</button></div>`;
    const f = $('form', d);
    const draw = () => {
      const qty = f.elements.qty.checked; const price = f.elements.price.checked; const v = f.elements.logo.value;
      const logo = v === 'hak' ? { src: 'assets/images/brand/hak-plus-logo.png', name: 'HAK Plus' } : v ? mine[Number(v.slice(1))] : null;
      const known = opts.lines.every((l) => l.unit != null); const total = opts.lines.reduce((s, l) => s + (l.unit || 0) * l.qty, 0);
      $('[data-share-sheet]', d).innerHTML = `${logo ? `<div class="hk-share-sheet__mark" aria-hidden="true">${`<img src="${esc(logo.src)}" alt="">`.repeat(3)}</div>` : ''}
        <div class="hk-share-sheet__head">${logo ? `<img src="${esc(logo.src)}" alt="${esc(logo.name)}">` : ''}<div><p class="hk-share-sheet__title">${esc(opts.title)}</p><p>${esc(opts.kind)} · ${day(today())}</p></div></div>
        <ul class="hk-share-sheet__items" role="list">${opts.lines.map((l) => `<li><img src="${imgOf(l.p)}" alt=""><div><p class="hk-share-sheet__name">${esc(l.p.name)}</p><p>${[colourLabel(l.colour), l.branding, l.p.material, l.p.size].filter((x) => typeof x === 'string' && x).map(esc).join(' · ')}</p>${qty || price ? `<p class="hk-share-sheet__nums">${[qty ? `${num(l.qty)} ${l.qty === 1 ? 'piece' : 'pieces'}` : '', price ? (l.unit != null ? `${money(l.unit)} per piece` : 'Price on request') : '', price && qty && l.unit != null ? `<strong>${money(l.unit * l.qty)}</strong>` : ''].filter(Boolean).join(' · ')}</p>` : ''}</div></li>`).join('')}</ul>
        ${price && qty ? `<p class="hk-share-sheet__total"><span>Total</span><strong>${known ? money(total) : 'On request'}</strong></p>` : ''}${price ? `<p class="hk-share-sheet__vat">${esc(opts.vat || HK.vatLabel())}</p>` : ''}`;
    };
    f.addEventListener('change', draw); draw();
    $('[data-share-link]', d).addEventListener('click', () => HK.toast('Prototype: on the live site a private link to this sheet is copied, showing only what you chose. No link was made.'));
    $('[data-share-pdf]', d).addEventListener('click', () => HK.printSheet($('[data-share-sheet]', d), d));
    HK.openDialog(d);
  }
  try {
    const add = JSON.parse(sessionStorage.getItem('hk-account-add-choices') || '[]');
    if (add.length) { add.forEach((y) => { store.choices = store.choices.filter((x) => x.id !== y.id); store.choices.unshift(y); }); sessionStorage.removeItem('hk-account-add-choices'); try { sessionStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {  } }
  } catch (e) {  }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {  } };
  try {
    const add = JSON.parse(sessionStorage.getItem('hk-account-add-concepts') || '[]');
    add.forEach((a) => {
      let c = store.concepts.find((x) => x.id === a.id);
      if (!c) { c = { id: a.id, name: a.name, updated: today(), status: 'open', lines: [] }; store.concepts.unshift(c); }
      c.lines.push(a.line); c.updated = today();
    });
    if (add.length) { sessionStorage.removeItem('hk-account-add-concepts'); save(); }
  } catch (e) {  }

  const ORDER_STATUS = {
    approval: ['Awaiting approval', 'hk-badge--warning', 'pending_actions'],
    received: ['Being confirmed', 'hk-badge--warning', 'schedule'],
    confirmed: ['Confirmed', '', 'task_alt'],
    production: ['In production', 'hk-badge--info', 'precision_manufacturing'],
    shipped: ['Shipped', 'hk-badge--brand', 'local_shipping'],
    delivered: ['Delivered', 'hk-badge--success', 'check_circle'],
    declined: ['Declined', 'hk-badge--error', 'block'],
  };
  const CONCEPT_STATUS = { open: ['Open', '', 'edit_note'], requested: ['Quote requested', 'hk-badge--info', 'send'] };
  const CHOICE_STATUS = { saved: ['Saved', '', 'bookmark'], ordered: ['Ordered', 'hk-badge--success', 'check_circle'] };
  const DEMO = params.get('demo');
  const view = () => (DEMO === 'empty' ? { concepts: [], choices: [] } : store);
  const demoGate = (root, render) => {
    if (DEMO === 'loading') return;
    if (DEMO === 'error') {
      const err = $('[data-acct-error]', root); err.hidden = false;
      $$('[data-concepts-table], [data-choices-table], [data-concepts-status], [data-choices-bar], [data-acct-note], [data-choices-summary]', root).forEach((el) => { el.hidden = true; });
      $('[data-acct-retry]', err).addEventListener('click', () => {
        err.hidden = true;
        $$('[data-concepts-table], [data-choices-table], [data-concepts-status], [data-choices-bar], [data-acct-note], [data-choices-summary]', root).forEach((el) => { el.hidden = false; });
        render();
      }, { once: true });
      return;
    }
    render();
  };
  const doneTable = (box) => { const t = $('table', box); if (t) t.removeAttribute('aria-busy'); };
  const badge = ([label, cls, ic]) => `<span class="hk-badge ${cls}">${icon(ic)}${esc(label)}</span>`;
  const colourLabel = (k) => (HK.colourOf(k) || {}).label || k;
  const thumb = (p, cls = '') => `<div class="hk-media hk-media--contain hk-acct-thumb${cls ? ` ${cls}` : ''}"><img src="${imgOf(p)}" alt="" width="64" height="64" loading="lazy" decoding="async"></div>`;
  const pieces = (c) => c.lines.reduce((s, l) => s + l.qty, 0);
  const productLink = (p) => `product.html?sku=${encodeURIComponent(p.sku)}`;

  function initNav() {
    const nav = $('[data-acct-nav]');
    if (!nav) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => { if (mq.matches) nav.open = true; };
    sync();
    mq.addEventListener('change', sync);
    const acc = HK.commerce && HK.commerce.account();
    if (acc && acc.type === 'reseller') $$('[data-acct-reseller]').forEach((li) => { li.hidden = false; });
    $$('[data-acct-signout]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      try { sessionStorage.setItem('hk-proto-account', 'guest'); } catch (er) {  }
      location.href = 'login.html';
    }));
  }

  function initOverview() {
    const root = $('[data-acct-overview]');
    if (!root) return;
    const who = ACC.contact || {};
    const a = isReseller ? store.account : { ...store.account, name: who.name, email: who.email, phone: who.phone, company: who.company, type: ACC.type === 'personal' ? 'Personal' : 'Corporate', role: ACC.type === 'personal' ? '' : 'Company admin', priceList: ACC.type === 'personal' ? 'Personal price list' : 'Corporate price list' };
    $('[data-acct-hello]').textContent = `Welcome back, ${a.name.split(' ')[0]}`;
    $('[data-acct-company]').textContent = a.company;
    const logo = accountLogo(); const mark = $('[data-acct-initials]');
    if (logo) { mark.classList.add('has-logo'); mark.removeAttribute('aria-hidden'); mark.innerHTML = `<img src="${esc(logo.src)}" alt="${esc(logo.name)}">`; } else mark.textContent = (a.company || a.name).split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
    const perks = $('[data-acct-benefits]'); if (perks) perks.hidden = !isReseller;
    $('[data-acct-meta]').innerHTML = `${badge([a.type, 'hk-badge--brand', a.type === 'Personal' ? 'person' : a.type === 'Corporate' ? 'apartment' : 'storefront'])}${badge(ACC.pendingApproval ? ['Waiting for approval', 'hk-badge--warning', 'schedule'] : ['Approved', 'hk-badge--eco', 'verified'])}<span class="hk-acct-hero__meta-text">${[a.priceList, a.role].filter(Boolean).map(esc).join(' · ')}</span>`;

    const recent = orders.filter((o) => o.status !== 'approval').sort((x, y) => (x.date < y.date ? 1 : -1)).slice(0, 3);
    $('[data-acct-orders]').innerHTML = recent.map((o) => `<tr>
      <th scope="row"><a class="hk-link" href="order-details.html?no=${encodeURIComponent(o.no)}">${esc(o.no)}</a></th>
      <td>${day(o.date)}</td><td>${esc(o.by)}</td><td>${o.lines.length}</td><td>${money(orderTotal(o))}</td>
      <td>${badge(ORDER_STATUS[o.status])}</td>
      <td class="hk-acct-table__act"><button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-acct-reorder="${esc(o.no)}">${icon('replay')}Reorder<span class="sr-only"> order ${esc(o.no)}</span></button></td>
    </tr>`).join('');
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-acct-reorder]');
      if (!b) return;
      reorder(orders.find((o) => o.no === b.dataset.acctReorder));
    });

    const open = store.concepts.filter((c) => c.status === 'open');
    const saved = store.choices.filter((c) => c.status === 'saved');
    $('[data-acct-concepts-count]').textContent = `${store.concepts.length} drafts · ${open.length} open`;
    $('[data-acct-concepts-list]').innerHTML = store.concepts.slice(0, 3).map((c) => `<li><a class="hk-acct-mini__link" href="saved-concepts.html?id=${encodeURIComponent(c.id)}"><span><strong>${esc(c.name)}</strong><small>${c.lines.length} products · ${num(pieces(c))} pieces</small></span>${badge(CONCEPT_STATUS[c.status])}</a></li>`).join('');
    $('[data-acct-choices-count]').textContent = `${store.choices.length} saved · ${saved.length} not ordered yet`;
    $('[data-acct-choices-list]').innerHTML = store.choices.slice(0, 3).map((y) => { const p = product(y.sku); return `<li><a class="hk-acct-mini__link" href="saved-concepts.html#${encodeURIComponent(y.id)}"><span><strong>${esc(p.name)}</strong><small>${esc(colourLabel(y.colour))} · ${num(y.qty)} pcs · ${esc(y.branding)}</small></span>${badge(CHOICE_STATUS[y.status])}</a></li>`; }).join('');

    const dl = (rows) => rows.map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`).join('');
    $('[data-acct-details]').innerHTML = dl([
      ['Name', esc(a.name)], ['Email', `<span dir="ltr">${esc(a.email)}</span>`], ...(a.company ? [['Company', esc(a.company)]] : []),
      ['Account type', [a.type, a.role].filter(Boolean).map(esc).join(' · ')],
    ]);
    $('[data-acct-invoice]').innerHTML = a.invoice.map(esc).join('<br>');
    $('[data-acct-shipping]').innerHTML = a.shipping.map(esc).join('<br>');
    const assist = $('[data-acct-assist]');
    if (assist) assist.innerHTML = HK.assistHTML({ variant: 'inline', pose: 'mr-portrait', title: 'Your account manager', text: 'Questions about prices, an order or more agents for your team? Your account manager can help.', cta: 'Chat with your account manager', message: `Hello, this is ${a.name}${a.company ? ` from ${a.company}` : ''} (${a.type.toLowerCase()} account).` });
  }

  const conceptTotals = (c) => {
    let cost = 0; let costKnown = true; let sell = 0; let sellKnown = true; let count = 0;
    c.lines.forEach((l) => {
      if (l.unavailable) return;
      const p = product(l.sku);
      count += 1;
      if (p.price == null) costKnown = false; else cost += p.price * l.qty;
      if (l.sell == null || l.sell === '') sellKnown = false; else sell += Number(l.sell) * l.qty;
    });
    return { cost, costKnown, sell, sellKnown, count };
  };

  function initConcepts() {
    const root = $('[data-concepts]');
    if (!root) return;
    const id = params.get('id');
    const c = id && store.concepts.find((x) => x.id === id);
    $('[data-drafts-list]').hidden = !!c;
    $('[data-concept-detail]').hidden = !c;
    if (c) renderConcept(c); else demoGate($('[data-concepts-list]'), renderConceptList);
    const tabs = $$('[data-drafts-view]', root); const mayGroup = window.HK_SETTINGS.can('whiteLabel');
    const show = (v) => { tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.draftsView === v))); $('[data-choices]').hidden = v !== 'products'; $('[data-concepts-list]').hidden = v !== 'customer'; };
    show(mayGroup && params.get('view') === 'customer' ? 'customer' : 'products');
    tabs.forEach((t) => t.addEventListener('click', () => { const v = t.dataset.draftsView; show(v); history.replaceState(null, '', v === 'customer' ? 'saved-concepts.html?view=customer' : 'saved-concepts.html'); }));
    initNewConcept();
  }

  function renderConceptList() {
    const box = $('[data-concepts-list]');
    const tabs = $$('[data-concepts-filter]', box);
    const search = $('[data-concepts-search]', box);
    let filter = 'all';
    const counts = () => {
      const n = { all: view().concepts.length, open: 0, requested: 0 };
      view().concepts.forEach((c) => { n[c.status] += 1; });
      tabs.forEach((t) => { $('[data-count]', t).textContent = `${n[t.dataset.conceptsFilter]}`;  });
    };
    const setFilter = (f) => { filter = f; tabs.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.conceptsFilter === f))); };
    const draw = () => {
      const list = view().concepts;
      const q = search.value.trim().toLowerCase();
      const rows = list.filter((c) => (filter === 'all' || c.status === filter)
        && (!q || `${c.name} ${c.id} ${c.lines.map((l) => (product(l.sku) || {}).name).join(' ')}`.toLowerCase().includes(q)));
      $('[data-concepts-rows]', box).innerHTML = rows.map((c) => {
        const first = product(c.lines[0].sku);
        const href = `saved-concepts.html?id=${encodeURIComponent(c.id)}`;
        return `<tr>
          <th scope="row"><a class="hk-acct-item" href="${href}">${thumb(first)}<span><strong>${esc(c.name)}</strong><small dir="ltr">${esc(c.id)}</small></span></a></th>
          <td class="is-num" data-label="Products">${c.lines.length}</td><td class="is-num" data-label="Pieces">${num(pieces(c))}</td><td class="is-date" data-label="Last updated">${day(c.updated)}</td><td data-label="Status">${badge(CONCEPT_STATUS[c.status])}</td>
          <td class="hk-acct-table__act"><div class="hk-acct-acts"><a class="hk-btn hk-btn--secondary hk-btn--sm" href="${href}">View<span class="sr-only"> ${esc(c.name)}</span></a><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__delete" data-concept-delete="${esc(c.id)}" aria-label="Delete ${esc(c.name)}">${icon('delete')}</button></div></td>
        </tr>`;
      }).join('');
      doneTable(box);
      const none = !rows.length;
      $('[data-concepts-table]', box).hidden = none;
      $('[data-concepts-none]', box).hidden = !none || !list.length;
      $('[data-concepts-empty]', box).hidden = !!list.length;
      $('.hk-acct-tools', box).hidden = !list.length;
      $('[data-concepts-status]', box).textContent = none ? '' : `Showing ${rows.length} of ${list.length} drafts`;
    };
    tabs.forEach((t) => t.addEventListener('click', () => { setFilter(t.dataset.conceptsFilter); draw(); }));
    search.addEventListener('input', draw);
    $('[data-concepts-reset]', box).addEventListener('click', () => { search.value = ''; setFilter('all'); draw(); search.focus(); });
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-concept-delete]');
      if (!b) return;
      const c = view().concepts.find((x) => x.id === b.dataset.conceptDelete);
      if (!c || !window.confirm(`Delete the draft “${c.name}” and its ${c.lines.length} products?`)) return;
      view().concepts = view().concepts.filter((x) => x !== c);
      if (DEMO !== 'empty') save();
      counts(); draw();
      HK.toast(`Draft “${c.name}” deleted. Prototype: kept in this browser tab only.`);
      search.focus();
    });
    counts(); draw();
  }

  function renderConcept(c) {
    const box = $('[data-concept-detail]');
    document.title = `${c.name} | Drafts | HAK Plus`;
    $('[data-concept-crumb]').textContent = c.name;
    const crumbItem = $('[data-concept-crumb-item]');
    if (crumbItem) crumbItem.hidden = false;
    $('[data-concept-name]').textContent = c.name;
    $('[data-concept-meta]').innerHTML = `<span dir="ltr">${esc(c.id)}</span> · Updated ${day(c.updated)} · ${badge(CONCEPT_STATUS[c.status])}`;
    const locked = c.status === 'requested';
    $('[data-concept-requested]').hidden = !locked;
    if (locked) $('[data-concept-requested-text]').textContent = `You asked for a quotation on ${day(c.requested || c.updated)}. Your salesperson replies with prices, a proof and the delivery date. The draft stays here, so you can use it again.`;

    const linesBox = $('[data-concept-lines]');
    const draw = () => {
      linesBox.innerHTML = c.lines.map((l) => {
        const p = product(l.sku);
        const cost = p.price != null ? `${money(p.price)} <small>per piece</small>` : '<span class="hk-badge hk-badge--brand">On request</span>';
        const lineSell = l.sell != null && l.sell !== '' ? money(Number(l.sell) * l.qty) : '–';
        return `<li class="hk-concept-line${l.unavailable ? ' is-unavailable' : ''}">
          ${thumb(p, 'hk-concept-line__media')}
          <div class="hk-concept-line__body">
            <p class="hk-concept-line__name"><a class="hk-link" href="${productLink(p)}">${esc(p.name)}</a> <small dir="ltr">${esc(p.sku)}</small></p>
            <p class="hk-concept-line__spec">${esc(colourLabel(l.colour))} · ${num(l.qty)} pieces · ${esc(l.branding)}</p>
            <p class="hk-concept-line__spec">${icon('draw')}Design: ${esc(l.design)}</p>
            ${l.unavailable ? `<p class="hk-field-msg hk-field-msg--error">${icon('error')}<span>No longer available. It is left out of the quotation and the quote request.</span></p>` : ''}
          </div>
          <dl class="hk-concept-line__prices">
            <div><dt>Your price</dt><dd>${l.unavailable ? '–' : cost}</dd></div>
            <div class="hk-concept-line__sell"><dt><label for="sell-${esc(l.id)}">Your selling price</label></dt><dd><span class="hk-input-group hk-concept-line__input"><span class="hk-input-group__icon" aria-hidden="true">AED</span><input class="hk-input" id="sell-${esc(l.id)}" type="number" inputmode="decimal" min="0" step="0.01" value="${l.sell != null ? esc(String(l.sell)) : ''}" data-concept-sell="${esc(l.id)}" ${l.unavailable || locked ? 'disabled' : ''} aria-describedby="sell-help-${esc(l.id)}"></span><small id="sell-help-${esc(l.id)}">per piece · <span data-concept-line-total="${esc(l.id)}">${l.unavailable ? '–' : lineSell}</span> for ${num(l.qty)}</small></dd></div>
          </dl>
          <div class="hk-concept-line__actions">
            ${l.unavailable || locked ? '' : `<a class="hk-btn hk-btn--ghost hk-btn--sm" href="${productLink(p)}">${icon('edit')}Edit<span class="sr-only"> ${esc(p.name)}</span></a>`}
            ${locked ? '' : `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-concept-remove="${esc(l.id)}">${icon('delete')}Remove<span class="sr-only"> ${esc(p.name)}</span></button>`}
          </div>
        </li>`;
      }).join('');
      $('[data-concept-count]').textContent = `${c.lines.length} products · ${num(pieces(c))} pieces`;
      drawSummary();
    };
    const drawSummary = () => {
      const t = conceptTotals(c);
      const row = (dt, dd, small = '') => `<div class="hk-cost__row"><dt>${dt}${small ? `<small>${small}</small>` : ''}</dt><dd>${dd}</dd></div>`;
      const margin = t.costKnown && t.sellKnown ? money(t.sell - t.cost) : '<span class="hk-badge hk-badge--brand">After the quotation</span>';
      $('[data-concept-cost]').innerHTML = `<dl class="hk-cost__rows">
        ${row('Products in the quotation', `${t.count} of ${c.lines.length}`)}
        ${row('Your cost', t.costKnown ? money(t.cost) : '<span class="hk-badge hk-badge--brand">On request</span>', 'Products at your price list today')}
        ${row('Printing', '<span class="hk-badge hk-badge--brand">On request</span>')}
        ${row('Your margin', margin, 'Before printing and delivery')}
      </dl>
      <dl class="hk-cost__total"><dt>Your customer's total<small>Excluding VAT, printing and delivery</small></dt><dd${t.sellKnown ? '' : ' class="is-request"'}>${t.sellKnown ? money(t.sell) : 'Add your prices'}</dd></dl>`;
    };
    linesBox.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-concept-sell]');
      if (!inp) return;
      const l = c.lines.find((x) => x.id === inp.dataset.conceptSell);
      l.sell = inp.value === '' ? null : Math.max(0, Number(inp.value));
      $(`[data-concept-line-total="${l.id}"]`).textContent = l.sell != null ? money(l.sell * l.qty) : '–';
      c.updated = today();
      save();
      drawSummary();
    });
    linesBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-concept-remove]');
      if (!b) return;
      const l = c.lines.find((x) => x.id === b.dataset.conceptRemove);
      if (c.lines.length === 1) { HK.toast('A draft needs at least one product. Delete the draft from the list instead.'); return; }
      c.lines = c.lines.filter((x) => x !== l);
      c.updated = today();
      save();
      draw();
      HK.toast(`${product(l.sku).name} removed from this draft.`);
      $('[data-concept-name]').focus();
    });
    $('[data-concept-share]').onclick = () => share({ title: c.name, kind: 'Quotation', unitLabel: 'Your selling price', vat: 'Excluding VAT. Printing and delivery are confirmed separately.', note: 'Your own cost is never shown.',
      lines: c.lines.filter((l) => !l.unavailable).map((l) => ({ p: product(l.sku), colour: l.colour, qty: l.qty, branding: l.branding, unit: l.sell != null && l.sell !== '' ? Number(l.sell) : null })) });
    const req = $('[data-concept-request]');
    req.hidden = locked;
    req.addEventListener('click', () => HK.openDialog($('#concept-request-dialog')));
    const form = $('#concept-request-form');
    form.addEventListener('hk:valid', (e) => {
      e.preventDefault();
      const ship = form.elements.delivery.value === 'own' ? 'your own courier' : 'HAK Plus delivery';
      c.status = 'requested'; c.requested = today(); c.updated = today();
      save();
      HK.closeDialog($('#concept-request-dialog'));
      renderConcept(c);
      const out = $('[data-concept-done]');
      out.innerHTML = `${icon('check_circle')}<div><p class="hk-alert__title">Quote request ready: ${esc(c.name)}</p><p>${conceptTotals(c).count} products with ${ship}. Prototype: nothing was sent to HAK Plus. In the live site your salesperson replies with a quotation at today's prices.</p></div>`;
      out.hidden = false;
      out.focus();
    });
    draw();
  }

  function initNewConcept() {
    const dlg = $('#concept-new-dialog');
    if (!dlg) return;
    $$('[data-concept-new]').forEach((b) => b.addEventListener('click', () => HK.openDialog(dlg)));
    if (params.get('new') === '1') HK.openDialog(dlg);
    const form = $('#concept-new-form');
    form.addEventListener('hk:valid', (e) => {
      e.preventDefault();
      const name = form.elements.conceptName.value.trim();
      HK.closeDialog(dlg);
      form.reset();
      HK.toast(`Draft “${name}” created. Add products from any product page. Prototype: nothing was saved.`);
    });
  }

  function initChoices() {
    const root = $('[data-choices]');
    if (!root) return;
    const rowsBox = $('[data-choices-rows]');
    const all = $('[data-choices-all]');
    const bar = $('[data-choices-bar]');
    const counts = () => {
      const list = view().choices;
      const s = list.filter((y) => y.status === 'saved').length;
      $('[data-choices-summary]').innerHTML = `<div><dt>Saved products</dt><dd>${list.length}</dd></div><div><dt>Not ordered yet</dt><dd>${s}</dd></div><div><dt>Ordered</dt><dd>${list.length - s}</dd></div>`;
    };
    const draw = () => {
      rowsBox.innerHTML = view().choices.map((y) => {
        const p = product(y.sku);
        const ordered = y.status === 'ordered';
        const why = ordered ? `<span class="sr-only" id="pick-why-${esc(y.id)}">Already ordered. Use Order again to order it again.</span>` : '';
        return `<tr id="${esc(y.id)}"${ordered ? ' class="is-ordered"' : ''}>
          <td class="hk-acct-table__pick"><label class="hk-check hk-acct-pick"><input type="checkbox" value="${esc(y.id)}" data-choice-pick ${ordered ? `disabled aria-describedby="pick-why-${esc(y.id)}"` : ''}><span class="sr-only">Select ${esc(p.name)}</span></label>${why}</td>
          <th scope="row"><a class="hk-acct-item" href="${productLink(p)}">${thumb(p)}<span><strong>${esc(p.name)}</strong><small dir="ltr">${esc(p.sku)} · ${esc(y.id)}</small></span></a></th>
          <td class="hk-acct-table__config" data-label="Configuration"><span><span>${esc(y.colours && y.colours.length > 1 ? y.colours.map(colourLabel).join(', ') : y.colour ? colourLabel(y.colour) : '')}</span><small>${esc(y.branding)}</small></span></td><td class="is-num" data-label="Quantity">${num(y.qty)}</td><td class="is-date" data-label="Saved">${day(y.saved)}</td>
          <td class="hk-acct-table__state" data-label="Status"><span>${badge(CHOICE_STATUS[y.status])}${ordered && y.order ? `<small dir="ltr">Order ${esc(y.order)}</small>` : ''}</span></td>
          <td class="hk-acct-table__act"><div class="hk-acct-acts">${ordered ? `<button type="button" class="hk-btn hk-btn--ghost hk-btn--sm" data-choice-order="${esc(y.id)}">${icon('replay')}Order again<span class="sr-only"> ${esc(p.name)}</span></button>` : `<a class="hk-btn hk-btn--ghost hk-btn--sm" href="${productLink(p)}">${icon('edit')}Edit<span class="sr-only"> ${esc(p.name)}</span></a>`}<button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__icon" data-choice-share="${esc(y.id)}" aria-label="Share ${esc(p.name)}">${icon('ios_share')}</button><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__delete" data-choice-delete="${esc(y.id)}" aria-label="Remove ${esc(p.name)}">${icon('delete')}</button></div></td>
        </tr>`;
      }).join('');
      doneTable(root);
      const empty = !view().choices.length;
      $('[data-choices-table]').hidden = empty;
      $('[data-choices-empty]').hidden = !empty;
      bar.hidden = empty;
      counts();
      sync();
    };
    const toCart = (ids) => {
      const CM = HK.commerce; const ys = view().choices.filter((y) => ids.includes(y.id)); const ok = (y) => { const p = product(y.sku); return y.line || (p.price != null && p.stock !== 'out' && !['custom', 'quote'].includes(p.type) && p.cat !== 'gift-sets' && !(p.sizes && p.sizes.length)); };
      const go = ys.filter(ok); if (!go.length) { location.href = `product.html?sku=${encodeURIComponent(ys[0].sku)}`; return; }
      const c = CM.cart.load(); const nid = {}; go.forEach((y, i) => { nid[(y.line || {}).id] = `d${Date.now().toString(36)}${i}`; });
      go.forEach((y, i) => { const id = `d${Date.now().toString(36)}${i}`; if (y.line) nid[y.line.id] = id; c.lines.push(y.line ? { ...clone(y.line), id, qty: Number(y.qty), addonOf: undefined } : { id, sku: y.sku, colour: y.colour, qty: Number(y.qty), branding: y.branding && !/^(none|no printing|without)/i.test(y.branding) ? { method: y.branding, position: '' } : null, packaging: 'standard', vatIncl: CM.vatIncl() }); });
      go.forEach((y) => { if (y.line && y.line.addonOf && nid[y.line.addonOf]) c.lines.find((l) => l.id === nid[y.line.id]).addonOf = nid[y.line.addonOf]; });
      CM.cart.save(c); location.href = 'cart.html';
    };
    const shareDrafts = (ids) => { const ys = view().choices.filter((y) => ids.includes(y.id)); share({ title: ys.length === 1 ? product(ys[0].sku).name : `${ys.length} products`, kind: 'Product selection', unitLabel: 'Your price today', note: 'Printing is priced separately.', lines: ys.map((y) => { const p = product(y.sku); return { p, colour: y.colour, qty: y.qty, branding: y.branding, unit: p.price == null ? null : HK.commerce.net(p.price) }; }) }); };
    $('[data-choices-share]').addEventListener('click', () => shareDrafts(picks()));
    const picks = () => $$('[data-choice-pick]:checked', rowsBox).map((i) => i.value);
    const sync = () => {
      const enabled = $$('[data-choice-pick]:not(:disabled)', rowsBox);
      const n = picks().length;
      all.checked = n > 0 && n === enabled.length;
      all.indeterminate = n > 0 && n < enabled.length;
      all.disabled = !enabled.length;
      $('[data-choices-selected]').textContent = n ? `${n} selected` : 'Select drafts to order or share them together';
      $('[data-choices-order]').disabled = !n; $('[data-choices-share]').disabled = !n;
    };
    all.addEventListener('change', () => { $$('[data-choice-pick]:not(:disabled)', rowsBox).forEach((i) => { i.checked = all.checked; }); sync(); });
    rowsBox.addEventListener('change', (e) => { if (e.target.matches('[data-choice-pick]')) sync(); });
    rowsBox.addEventListener('click', (e) => {
      const d = e.target.closest('[data-choice-delete]');
      const s = e.target.closest('[data-choice-share]'); if (s) { shareDrafts([s.dataset.choiceShare]); return; }
      const o = e.target.closest('[data-choice-order]');
      if (o) { toCart([o.dataset.choiceOrder]); return; }
      if (!d) return;
      const y = view().choices.find((x) => x.id === d.dataset.choiceDelete);
      if (!window.confirm(`Delete the draft “${product(y.sku).name}”?`)) return;
      view().choices = view().choices.filter((x) => x !== y);
      if (DEMO !== 'empty') save();
      draw();
      HK.toast('Draft deleted. Prototype: kept in this browser tab only.');
      $('[data-choices-title]').focus();
    });
    $('[data-choices-order]').addEventListener('click', () => {
      toCart(picks());
    });
    demoGate(root, draw);
    if (location.hash) { const row = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (row) row.classList.add('is-target'); }
  }

  function initConceptAssist() {
    const slot = $('[data-acct-assist-for]'); if (!slot || !HK.assistHTML || slot.dataset.acctAssistFor === 'orders') return;
    const choices = slot.dataset.acctAssistFor === 'choices';
    slot.innerHTML = choices
      ? HK.assistHTML({ pose: 'mr-portrait', title: 'Ordering several drafts?', text: 'Our team can check lead times and delivery before you order.', message: 'Hello HAK Plus, I have questions about ordering my saved drafts.' })
      : HK.assistHTML({ pose: 'mrs-portrait', title: 'Need ideas for a customer?', text: 'Our team can suggest products and branding for a concept.', message: 'Hello HAK Plus, I would like product ideas for a customer concept.' });
    const empty = $(choices ? '[data-choices-empty]' : '[data-concepts-empty]');
    if (!empty) return;
    const sync = () => { slot.hidden = !empty.hidden; };
    new MutationObserver(sync).observe(empty, { attributes: true, attributeFilter: ['hidden'] });
    sync();
  }

  const ORDERS_KEY = HK.commerce && HK.commerce.ordersKey ? HK.commerce.ordersKey() : 'hk-orders-v1'; 
  const ORDER_TYPE = { online: 'Online order', quote: 'From quotation', sample: 'Sample kit' };
  const ORDER_GROUP = { approval: 'approval', received: 'process', confirmed: 'process', production: 'process', shipped: 'process', delivered: 'previous', declined: 'previous' };
  const ORDERS_SAMPLE = HK.commerce ? (HK.commerce.ordersSample ? HK.commerce.ordersSample() : HK.commerce.ORDERS_SAMPLE) : []; 
  const orderTotal = (o) => (o.total != null ? o.total : Math.round(o.lines.reduce((s, l) => s + (l.unit != null ? l.unit : (product(l.sku) || {}).price || 0) * l.qty, 0) * 100) / 100); 
  const orderPieces = (o) => o.lines.reduce((s, l) => s + l.qty, 0);
  const loadOrders = () => { try { const v = sessionStorage.getItem(ORDERS_KEY); return v ? JSON.parse(v) : clone(ORDERS_SAMPLE); } catch (e) { return clone(ORDERS_SAMPLE); } };
  const orders = loadOrders();
  if (HK.commerce && HK.commerce.sentOrders) HK.commerce.sentOrders().slice().reverse().forEach((t) => {
    if (t.account !== HK.commerce.account().key || orders.some((o) => o.no === t.ref)) return;
    const x = t.totals || {}; const sum = x.subtotal || 0;
    orders.unshift({ no: t.ref, date: t.at.slice(0, 10), by: (t.contact || {}).name || '', type: t.sample ? 'sample' : 'online', po: t.reference || '', status: t.state === 'confirmed' ? 'confirmed' : 'received', total: x.incl === false ? Math.round(sum * 105) / 100 : sum,
      lines: t.lines.map((l) => ({ sku: l.sku, colour: l.colour, qty: Number(l.qty), raw: l, unit: l.unitNow, incl: l.vatIncl !== false, printing: l.branding ? [l.branding.method, l.branding.position] : null, packaging: l.packaging && l.packaging !== 'standard' ? HK.commerce.PACKAGING[l.packaging] : '', card: l.card && l.card.on ? l.card.message : '', proof: l.proof || null, addon: !!l.addonOf })) });
  });
  const saveOrders = () => { try { sessionStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (e) {  } };

  function reorder(o) {
    const CM = HK.commerce; if (!o || !CM) return; const c = CM.cart.load(); const left = []; let n = 0; let quote = 0; const nid = {};
    const make = (l) => { if (l.raw) { const { unitNow, printNow, packNow, cardNow, ...keep } = clone(l.raw); return keep; } return { sku: l.sku, colour: l.colour, qty: l.qty, branding: l.printing ? { method: l.printing[0], position: l.printing[1] } : null, packaging: { 'Gift wrap': 'gift-wrap', 'Special packaging': 'special' }[l.packaging] || 'standard', ...(l.card ? { card: { on: true, message: l.card } } : {}), ...(l.proof ? { proof: l.proof } : {}), ...(l.extra ? clone(l.extra) : {}), ...(o.type === 'sample' ? { sample: true, max: 1 } : {}) }; };
    o.lines.forEach((l, i) => {
      const p = product(l.sku); if (!p || p.stock === 'out') { left.push((p || {}).name || l.sku); return; }
      const line = make(l); const old = line.id; line.id = `r${Date.now().toString(36)}${i}`; if (old) nid[old] = line.id; line.again = true;
      if (line.addonOf) line.addonOf = nid[line.addonOf];
      const ask = p.price == null && !line.config;
      if (ask) { if (window.HK_SETTINGS.can('quote')) { c.quotes.push(line); quote += 1; } else left.push(p.name); } else { c.lines.push(line); n += 1; }
    });
    CM.cart.save(c); try { sessionStorage.setItem('hk-reorder-note', JSON.stringify({ no: o.no, n, left, quote })); } catch (e) {  }
    location.href = !n && quote ? 'quote.html' : 'cart.html';
  }

  function initOrders() {
    const root = $('[data-orders]');
    if (!root) return;
    const list = () => (DEMO === 'empty' ? [] : orders);
    const PER_PAGE = 10;
    const GROUPS = {
      all: ['No orders yet', `Orders placed by you${ACC.type === 'personal' ? '' : ' and your team'} appear here with their status, tracking and invoices.`], 
      approval: ['No orders waiting for your approval', 'When someone in your team places an order above the approval limit you set, it waits here for you before it reaches HAK Plus.'],
      process: ['No orders in process', 'Orders appear here while HAK Plus confirms, produces and ships them.'],
      previous: ['No previous orders yet', 'Delivered orders appear here with their invoices, ready to order again.'],
    };
    const tabs = $$('[data-orders-filter]', root);
    const search = $('[data-orders-search]', root);
    const from = $('[data-orders-from]', root);
    const to = $('[data-orders-to]', root);
    const dateErr = $('[data-orders-date-error]', root);
    const done = $('[data-orders-done]', root);
    let group = params.get('view');
    let page = 1;
    const inGroup = (g) => (g === 'all' ? list() : list().filter((o) => ORDER_GROUP[o.status] === g)); 
    if (!GROUPS[group]) group = 'all';

    const counts = () => tabs.forEach((t) => { $('[data-count]', t).textContent = `${inGroup(t.dataset.ordersFilter).length}`; });
    const markMenu = (g) => { const at = `order-history.html${['process', 'previous'].includes(g) ? `?view=${g}` : ''}`; $$('.hk-acct-nav__link[href^="order-history.html"]').forEach((a) => { if (a.getAttribute('href') === at) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); };
    const setGroup = (g) => { group = g; page = 1; tabs.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.ordersFilter === g))); markMenu(g); };
    const datesOk = () => {
      const bad = from.value && to.value && from.value > to.value;
      to.setAttribute('aria-invalid', String(!!bad));
      dateErr.hidden = !bad;
      return !bad;
    };
    const products = (o) => o.lines.map((l) => product(l.sku)).filter(Boolean);
    const statusCell = (o) => {
      const extra = { shipped: 'Tracking available', declined: 'Not sent to HAK Plus' }[o.status];
      return `<span>${badge(ORDER_STATUS[o.status])}${extra ? `<small>${extra}</small>` : ''}</span>`;
    };
    const actions = (o) => {
      const n = esc(o.no);
      if (o.status === 'approval') return `<button type="button" class="hk-btn hk-btn--sm" data-order-approve="${n}">${icon('check')}Approve<span class="sr-only"> order ${n}</span></button><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__delete" data-order-decline="${n}" aria-label="Decline order ${n}">${icon('block')}</button>`;
      if (o.status === 'delivered') return `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-order-again="${n}">${icon('replay')}Reorder<span class="sr-only"> order ${n}</span></button><button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__icon" data-order-invoice="${n}" aria-label="Download the invoice for order ${n}">${icon('receipt_long')}</button>`;
      const track = o.status === 'shipped' ? `<button type="button" class="hk-btn hk-btn--icon hk-btn--ghost hk-acct-acts__icon" data-order-track="${n}" aria-label="Track order ${n}">${icon('local_shipping')}</button>` : '';
      return `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-order-view="${n}">View details<span class="sr-only"> of order ${n}</span></button>${track}`;
    };
    const rowHTML = (o) => {
      const ps = products(o);
      const first = ps[0];
      const more = ps.length > 1 ? ` + ${ps.length - 1} more` : '';
      return `<tr>
        <th scope="row"><span class="hk-acct-order"><a class="hk-link" href="#" data-order-view="${esc(o.no)}" dir="ltr">${esc(o.no)}</a><small>${esc(ORDER_TYPE[o.type])}${o.po ? ` · <span dir="ltr">${esc(o.po)}</span>` : ''}</small>${o.by ? `<small>By ${esc(o.by)}</small>` : ''}</span></th>
        <td class="hk-acct-table__config" data-label="Products"><span class="hk-acct-item">${first ? thumb(first) : ''}<span><span>${first ? esc(first.name) : ''}${more}</span><small>${num(orderPieces(o))} ${orderPieces(o) === 1 ? 'piece' : 'pieces'}</small></span></span></td>
        <td class="is-date" data-label="Order date">${day(o.date)}</td>
        <td class="is-num" data-label="Total">${money(orderTotal(o))}</td>
        <td class="hk-acct-table__state" data-label="Status">${statusCell(o)}</td>
        <td class="hk-acct-table__act"><div class="hk-acct-acts">${actions(o)}</div></td>
      </tr>`;
    };
    const pagesHTML = (pages) => {
      if (pages < 2) return '';
      const btn = (n, label, extra = '') => `<button type="button" class="hk-pagination__link${extra}" data-orders-page="${n}"${n === page ? ' aria-current="page"' : ''} aria-label="${typeof label === 'number' ? `Page ${n}` : label}">${typeof label === 'number' ? label : ''}${typeof label === 'number' ? '' : icon(label === 'Previous page' ? 'chevron_left' : 'chevron_right', 'icon-20 icon-dir')}</button>`;
      const off = (name) => `<span class="hk-pagination__link hk-pagination__link--dir" aria-disabled="true">${icon(name, 'icon-20 icon-dir')}</span>`;
      const nums = Array.from({ length: pages }, (_, i) => `<li>${btn(i + 1, i + 1)}</li>`).join('');
      return `<li>${page > 1 ? btn(page - 1, 'Previous page', ' hk-pagination__link--dir') : off('chevron_left')}</li>${nums}<li>${page < pages ? btn(page + 1, 'Next page', ' hk-pagination__link--dir') : off('chevron_right')}</li>`;
    };
    const filtered = () => {
      const q = search.value.trim().toLowerCase();
      const ok = datesOk();
      return inGroup(group).filter((o) => (!q || `${o.no} ${o.po} ${o.by} ${products(o).map((p) => `${p.name} ${p.sku}`).join(' ')}`.toLowerCase().includes(q))
        && (!ok || ((!from.value || o.date >= from.value) && (!to.value || o.date <= to.value))))
        .sort((a, b) => (a.date < b.date ? 1 : -1));
    };
    const draw = () => {
      const all = list();
      const rows = filtered();
      const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
      if (page > pages) page = pages;
      const start = (page - 1) * PER_PAGE;
      $('[data-orders-rows]', root).innerHTML = rows.slice(start, start + PER_PAGE).map(rowHTML).join('');
      doneTable(root);
      const filtering = !!(search.value.trim() || from.value || to.value);
      const none = !rows.length;
      $('[data-orders-table]', root).hidden = none;
      $('.hk-acct-tools', root).hidden = !all.length;
      $('[data-orders-filters]', root).hidden = !all.length;
      $('[data-orders-empty]', root).hidden = !!all.length;
      const noneBox = $('[data-orders-none]', root);
      noneBox.hidden = !none || !all.length;
      if (none && all.length) {
        const [title, text] = filtering ? ['No orders match', 'Try another order number, product or PO reference, or clear the dates.'] : GROUPS[group];
        $('[data-orders-none-title]', noneBox).textContent = title;
        $('[data-orders-none-text]', noneBox).textContent = text;
        $('[data-orders-reset]', noneBox).hidden = !filtering;
      }
      $('[data-orders-status]', root).textContent = none ? '' : `Showing ${start + 1}–${Math.min(start + PER_PAGE, rows.length)} of ${rows.length} ${rows.length === 1 ? 'order' : 'orders'}`;
      const nav = $('[data-orders-pages]', root);
      nav.hidden = pages < 2 || none;
      $('ul', nav).innerHTML = pagesHTML(pages);
    };
    const announce = (html) => { done.innerHTML = `${icon('check_circle')}<div class="hk-alert__body"><p>${html}</p></div>`; done.hidden = false; done.focus(); };

    const run = () => {
      tabs.forEach((t) => t.addEventListener('click', () => { setGroup(t.dataset.ordersFilter); done.hidden = true; draw(); }));
      search.addEventListener('input', () => { page = 1; draw(); });
      [from, to].forEach((el) => el.addEventListener('change', () => { page = 1; draw(); }));
      $('[data-orders-reset]', root).addEventListener('click', () => { search.value = ''; from.value = ''; to.value = ''; page = 1; draw(); search.focus(); });
      root.addEventListener('click', (e) => {
        const t = e.target.closest('[data-orders-page], [data-order-view], [data-order-approve], [data-order-decline], [data-order-again], [data-order-invoice], [data-order-track]');
        if (!t) return;
        if (t.dataset.ordersPage) { page = Number(t.dataset.ordersPage); draw(); $('#orders-title').scrollIntoView({ block: 'start' }); return; }
        e.preventDefault();
        const no = t.dataset.orderView || t.dataset.orderApprove || t.dataset.orderDecline || t.dataset.orderAgain || t.dataset.orderInvoice || t.dataset.orderTrack;
        const o = orders.find((x) => x.no === no);
        if (!o) return;
        if (t.dataset.orderView) { location.href = `order-details.html?no=${encodeURIComponent(no)}`; return; }
        if (t.dataset.orderInvoice) { HK.toast(`Prototype: the tax invoice for order ${no} would download as a PDF.`); return; }
        if (t.dataset.orderTrack) { location.href = `order-details.html?no=${encodeURIComponent(no)}#shipments`; return; }
        if (t.dataset.orderAgain) { reorder(o); return; }
        if (t.dataset.orderApprove) {
          o.status = 'confirmed'; saveOrders(); counts(); draw();
          announce(`Order <span dir="ltr">${esc(no)}</span> approved. It goes to HAK Plus to confirm and now shows under Orders in process. Prototype: nothing was sent.`);
          return;
        }
        if (t.dataset.orderDecline) {
          if (!window.confirm(`Decline order ${no} placed by ${o.by}? It is not sent to HAK Plus, and ${o.by.split(' ')[0]} is told it was declined.`)) return;
          o.status = 'declined'; saveOrders(); counts(); draw();
          announce(`Order <span dir="ltr">${esc(no)}</span> declined. It now shows under Previous orders. Prototype: nothing was sent.`);
        }
      });
      setGroup(group); counts(); draw();
    };
    if (DEMO === 'loading') return;
    if (DEMO === 'error') {
      const err = $('[data-acct-error]', root); err.hidden = false;
      const parts = $$('[data-orders-table], [data-orders-filters], .hk-acct-tools, [data-acct-note]', root);
      parts.forEach((el) => { el.hidden = true; });
      $('[data-acct-retry]', err).addEventListener('click', () => { err.hidden = true; parts.forEach((el) => { el.hidden = false; }); run(); }, { once: true });
      return;
    }
    run();
    const assist = $('[data-acct-assist-for="orders"]');
    if (assist && HK.assistHTML) assist.innerHTML = HK.assistHTML({ pose: 'mr-portrait', title: 'Questions about an order?', text: 'Your account manager can check production, delivery or an invoice for you.', message: `Hello HAK Plus, I have a question about an order for ${store.account.company}.` });
  }

  HK.account = { share, logos, isReseller, store, save, orders, reorder, product, imgOf, thumb, badge, icon, money, num, day, today, colourLabel, orderTotal, orderPieces, ORDER_STATUS, ORDER_TYPE };

  const start = () => { initNav(); initOverview(); initConcepts(); initChoices(); initConceptAssist(); initOrders(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
