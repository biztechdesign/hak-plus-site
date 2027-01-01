(function () {
  'use strict';
  if (!window.HK) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = HK.escapeHTML;
  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;

  function initLogin() {
    const form = $('#login-form'); if (!form) return;
    if (/^sample-kit\.html/.test(new URLSearchParams(location.search).get('next') || '')) { const g = $('.hk-auth__guest'); if (g) g.hidden = true; }
    if (/^saved-concepts\.html/.test(new URLSearchParams(location.search).get('next') || '')) {
      form.insertAdjacentHTML('beforebegin', `<div class="hk-alert hk-alert--info" role="status" style="margin-block-end:var(--hk-space-5)" data-login-why>${icon('bookmarks')}<div class="hk-alert__body"><p class="hk-alert__title">Sign in to see your drafts</p><p>Your saved products are in your account. We’ll take you there after you sign in.</p></div></div>`);
      const g = $('.hk-auth__guest'); if (g) g.hidden = true;
    }
    const help = document.createElement('details'); help.className = 'hk-proto'; help.open = false;
    help.innerHTML = `<summary class="hk-proto__toggle">${icon('science')}Prototype controls</summary><div class="hk-proto__body"><p class="hk-proto__note">Prototype only, not part of the website. Any email and any password works here.</p><fieldset class="hk-proto__group"><legend>Sign in with one click as</legend>${[['unapproved', 'Personal customer'], ['b2b', 'Corporate customer'], ['reseller', 'Reseller'], ['pending', 'Business account, approval pending']].map(([k, n]) => `<button type="button" class="hk-btn hk-btn--secondary hk-btn--sm" data-demo-signin="${k}">${n}</button>`).join('')}</fieldset></div>`;
    document.body.append(help);
    help.addEventListener('click', (e) => {
      const b = e.target.closest('[data-demo-signin]'); if (!b) return;
      try { sessionStorage.setItem('hk-proto-account', b.dataset.demoSignin); if (['b2b', 'reseller'].includes(b.dataset.demoSignin)) sessionStorage.setItem('hk-proto-signin-as', b.dataset.demoSignin); } catch (er) {  }
      const to = new URLSearchParams(location.search).get('next') || ''; location.href = /^[a-z0-9-]+\.html(\?[\w=&-]*)?$/i.test(to) ? to : 'reseller-account.html';
    });
    form.addEventListener('hk:valid', () => {
      const done = $('[data-login-done]');
      const next = new URLSearchParams(location.search).get('next') || 'reseller-account.html';
      if (/^[a-z0-9-]+\.html(\?[\w=&-]*)?$/i.test(next)) {
        try {
          const st = sessionStorage.getItem('hk-proto-account') || 'guest';
          if (st === 'guest' || st === 'expired') sessionStorage.setItem('hk-proto-account', sessionStorage.getItem('hk-proto-signin-as') || 'b2b');
        } catch (e) {  }
        done.innerHTML = `${icon('check_circle')}<span><strong>Signed in (prototype).</strong> Taking you back…</span>`;
        done.focus();
        setTimeout(() => { location.href = next; }, 600);
        return;
      }
      done.innerHTML = `${icon('info')}<span><strong>Demonstration only: you have not been signed in and nothing was sent.</strong> On the live site your account opens with your own price list, quotations, orders and saved addresses.</span>`;
      done.focus();
    });
    const fp = $('#forgot-form');
    if (fp) fp.addEventListener('hk:valid', () => {
      const s = $('[data-forgot-status]', fp);
      s.hidden = false;
      s.innerHTML = `${icon('info')}<div class="hk-alert__body"><p><strong>Demonstration only: no email was sent.</strong> On the live site, if the address belongs to an account, a link to set a new password arrives by email.</p></div>`;
    });
    const a = $('[data-login-assist]');
    if (a) a.innerHTML = HK.assistHTML({ pose: 'mrs-portrait', title: 'Trouble signing in?', message: 'Hello HAK Plus, I need help signing in to my account.' });
  }

  const ZONES = {
    Dubai: ['Deira / Bur Dubai', 'Business Bay / Downtown / DIFC', 'Jumeirah / Al Wasl / Umm Suqeim', 'Al Quoz / Ras Al Khor', 'Al Barsha / TECOM / JLT', 'Dubai Marina / JBR / Palm Jumeirah', 'Jebel Ali / DIP / Dubai South', 'International City / Al Warqa / Mirdif', 'Dubai Silicon Oasis / Academic City', 'Dubailand / Motor City / Sports City', 'Other Dubai'],
    'Abu Dhabi': ['Abu Dhabi Island / City', 'Mussafah / ICAD', 'Mohammed Bin Zayed City / Shakhbout', 'Khalifa City / Al Raha', 'Yas Island / Saadiyat Island', 'Al Shahama / Al Bahia', 'Al Ain City', 'Al Ain Industrial Areas', 'Al Dhafra / Ruwais / Liwa', 'Other Abu Dhabi'],
    Sharjah: ['Al Majaz / Al Khan / Al Qasimia', 'Rolla / Al Nabba / Central Sharjah', 'Industrial Areas 1–18', 'SAIF Zone / Airport', 'Muwaileh / University City', 'Al Nahda / Al Taawun', 'Al Saja’a / Emirates Industrial City', 'Al Hamriyah', 'Khor Fakkan / Kalba / Dibba Al Hisn', 'Other Sharjah'],
    Ajman: ['Ajman City / Corniche', 'Al Nuaimiya / Al Rashidiya', 'Al Jurf / Industrial Areas', 'Al Rawda / Al Mowaihat', 'Ajman Free Zone / Port', 'Masfout / Manama', 'Other Ajman'],
    'Umm Al Quwain': ['UAQ City / Corniche', 'Industrial Area / New Industrial Area', 'UAQ Free Trade Zone', 'Falaj Al Mualla', 'Other UAQ'],
    'Ras Al Khaimah': ['RAK City / Al Nakheel', 'Al Hamra / Al Marjan Island', 'RAKEZ / Industrial Zones', 'Al Dhait / Khuzam', 'Al Rams / Shaam', 'Other RAK'],
    Fujairah: ['Fujairah City', 'Fujairah Free Zone / Port', 'Sakamkam / Merashid', 'Dibba Al Fujairah', 'Qidfa / Mirbah', 'Other Fujairah'],
  };
  const TYPE = { personal: 'Personal account', reseller: 'Reseller or distributor', corporate: 'Corporate company' };

  function initRegister() {
    const form = $('#register-form'); if (!form) return;
    if (new URLSearchParams(location.search).get('from') === 'quote') { try { const c = (JSON.parse(sessionStorage.getItem('hk-sim-last-tx')) || {}).contact || {}; [['fullName', c.name], ['email', c.email], ['mobile', c.mobile], ['legalName', c.company], ['companyEmail', c.email], ['companyPhone', c.mobile]].forEach(([n, v]) => { const f = form.elements[n]; if (f && v && !f.value) f.value = v; }); } catch (e) {  } }

    const fieldVal = (f) => {
      if (!f) return '';
      if (f.type === 'checkbox') return f.checked ? 'on' : 'off';
      if (f.type === 'radio') { const c = form.querySelector(`input[name="${f.name}"]:checked`); return c ? c.value : ''; }
      return f.value.trim();
    };
    const lookup = (el, key) => {
      const scope = el.closest('[data-rg-scope]');
      const inScope = scope && $(`[data-rg-key="${key}"]`, scope);
      if (inScope) return fieldVal(inScope);
      const keyed = $$(`[data-rg-key="${key}"]`, form).filter((f) => !f.closest('[data-rg-scope]') && !f.closest('[hidden]'));
      if (keyed.length) return fieldVal(keyed[0]);
      const named = form.querySelector(`[name="${key}"]`);
      return fieldVal(named);
    };
    const test = (el, expr) => {
      let key = '';
      return expr.split('|').some((part) => {
        let v = part;
        if (part.includes('=')) [key, v] = part.split('=');
        return lookup(el, key) === v;
      });
    };
    const type = () => fieldVal(form.elements.accountType[0]) || 'none';

    let seq = 0;
    const relabel = (wrap) => {
      const title = wrap.dataset.rgItemTitle;
      $$('[data-rg-list] > li', wrap).forEach((li, i) => {
        const label = wrap.dataset.rgRepeat === 'contacts' && i === 0 ? 'Main contact' : `${title} ${i + 1}`;
        $$('[data-rg-item-label]', li).forEach((el) => { el.textContent = el.classList.contains('sr-only') ? ` ${label.toLowerCase()}` : label; });
      });
    };
    const addItem = (wrap, focus) => {
      const n = ++seq;
      const tpl = $('template', wrap).innerHTML.replace(/__n__/g, String(n));
      const list = $('[data-rg-list]', wrap);
      list.insertAdjacentHTML('beforeend', tpl);
      const li = list.lastElementChild;
      const def = $('[data-rg-default]', li); if (def && list.children.length === 1) def.checked = true;
      relabel(wrap);
      refresh();
      if (focus) { const f = $('input:not([type="radio"]):not([type="checkbox"]), select', li); if (f) f.focus(); }
    };
    const initRepeats = () => $$('[data-rg-repeat]', form).forEach((wrap) => {
      addItem(wrap, false);
      $('[data-rg-add]', wrap).addEventListener('click', () => addItem(wrap, true));
      wrap.addEventListener('click', (e) => {
        const rm = e.target.closest('[data-rg-remove]'); if (!rm) return;
        const li = rm.closest('li'); const list = li.parentElement;
        const wasDefault = $('[data-rg-default]', li)?.checked;
        li.remove();
        if (wasDefault && list.firstElementChild) { const d = $('[data-rg-default]', list.firstElementChild); if (d) d.checked = true; }
        relabel(wrap); refresh();
        $('[data-rg-add]', wrap).focus();
      });
    });

    form.addEventListener('change', (e) => {
      const em = e.target.closest('[data-rg-emirate]'); if (!em) return;
      const zone = $('[data-rg-zone]', em.closest('[data-rg-scope]') || form);
      if (!zone) return;
      const list = ZONES[em.value] || [];
      zone.innerHTML = `<option value="">${list.length ? 'Select a delivery zone' : 'Select the emirate first'}</option>${list.map((z) => `<option>${esc(z)}</option>`).join('')}`;
    });

    const END = 'review'; const confirmed = new Set(); let current = 'type'; let reviewed = false;
    const visibleSteps = () => $$('[data-rg-step]', form).filter((s) => !s.hidden);
    const stepKeys = () => visibleSteps().map((s) => s.dataset.rgStep);
    const secOf = (k) => $(`[data-rg-step="${k}"]`, form);
    const stepLabel = (k) => $(`[data-rg-ind="${k}"] .hk-ckg-steps__name`).textContent;
    const v = (name) => { const f = $$(`[name="${name}"]`, form).find((x) => !x.disabled); return f ? fieldVal(f) : ''; };
    const invoiceText = () => [v('invBuilding'), v('invCity'), v('invCountry') === 'United Arab Emirates' ? v('invEmirate') : v('invState'), v('invCountry')].filter(Boolean).join(', ');
    const valid = (k) => $$('input, select, textarea', secOf(k)).filter((f) => !f.disabled).every((f) => f.checkValidity());
    const ready = (k) => confirmed.has(k) && valid(k);
    const gate = () => { const s = stepKeys(); const i = s.findIndex((k) => k !== END && !ready(k)); return i < 0 ? s.length - 1 : i; }; 
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const syncSteps = () => {
      const keys = stepKeys(); const g = gate(); const cur = keys.indexOf(current); const chosen = type() !== 'none';
      $$('[data-rg-ind]').filter((li) => !li.hidden).forEach((li, i) => { 
        const k = li.dataset.rgInd; const at = keys.indexOf(k); const b = $('.hk-steps-ind__link', li);
        const ok = at > -1 && k !== END && ready(k); const done = ok && k !== current; const broken = at > -1 && reviewed && k !== current && k !== END && !ok;
        b.disabled = at < 0 || (at > g && at !== cur);
        li.classList.toggle('is-complete', done); li.classList.toggle('is-attention', broken); li.classList.toggle('is-linked', ok);
        if (k === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        $('.hk-steps-ind__mark', li).innerHTML = done ? icon('check') : broken ? icon('priority_high') : String(i + 1);
        $('[data-rg-ind-state]', li).textContent = done ? ', completed' : broken ? ', needs attention' : b.disabled ? ', not available yet' : '';
      });
      const nk = keys[cur + 1];
      $('[data-rg-ind-status]').innerHTML = `<strong>${stepLabel(current)}</strong>${chosen ? `<span>Step ${cur + 1} of ${keys.length}${nk ? `<span class="hk-ckg-steps__next"> · Next: ${stepLabel(nk).toLowerCase()}</span>` : ''}</span>` : ''}`;
      visibleSteps().forEach((sec, i) => {
        const k = sec.dataset.rgStep; sec.classList.toggle('is-off', k !== current);
        const num = $('[data-rg-num]', sec); if (num.textContent !== String(i + 1)) num.textContent = String(i + 1);
        const next = $('[data-rg-next]', sec); if (!next) return;
        const back = reviewed && keys.every((x) => x === END || x === k || ready(x)); 
        const html = back ? 'Save<span class="hk-ckg-foot__to"> and return to review</span>' : `Continue${chosen && keys[i + 1] ? `<span class="hk-ckg-foot__to"> to ${stepLabel(keys[i + 1]).toLowerCase()}</span>` : ''}`;
        if (next.innerHTML !== html) next.innerHTML = html;
      });
    };
    const openStep = (key, { silent = false, pop = false } = {}) => {
      current = key; if (key === END) reviewed = true;
      syncSteps();
      if (silent) return;
      const sec = secOf(key); $('[data-rg-msg]', sec).textContent = '';
      if (!reduce) { sec.classList.remove('is-entering'); void sec.offsetWidth; sec.classList.add('is-entering'); }
      if (!pop) history.pushState({ rg: key }, '');
      const head = $('header'); const pos = getComputedStyle(head).position;
      const top = $('[data-rg-progress]').getBoundingClientRect().top + window.scrollY - 16 - (pos === 'sticky' || pos === 'fixed' ? head.offsetHeight : 0);
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      $('.hk-ckg-head__title', sec).focus({ preventScroll: true });
    };
    const goTo = (key) => { const i = stepKeys().indexOf(key); if (i > -1 && i <= gate()) openStep(key); };
    const nextStep = () => {
      refresh();
      const sec = secOf(current);
      if (!valid(current)) {
        const bad = HK.checkFields(sec);
        $('[data-rg-msg]', sec).innerHTML = `${icon('error')}<span>${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} your attention before you continue.</span>`;
        if (bad[0]) bad[0].focus();
        return;
      }
      confirmed.add(current); const keys = stepKeys();
      openStep(reviewed ? keys[gate()] : keys[keys.indexOf(current) + 1]);
    };

    const contactNames = () => $$('[data-rg-contact-name]', form).map((f) => f.value.trim()).filter(Boolean);
    function refresh() {
      const t = type();
      $$('[data-rg-types]').forEach((el) => { el.hidden = !el.dataset.rgTypes.split(' ').includes(t); });
      $$('[data-rg-when]', form).forEach((el) => { el.hidden = !test(el, el.dataset.rgWhen); });
      $$('input, select, textarea', form).forEach((f) => { f.disabled = !!f.closest('[hidden]'); });
      if (!stepKeys().includes(current)) current = 'type';
      const names = contactNames();
      $$('[data-rg-contacts]', form).forEach((s) => {
        const cur = s.value; const add = s.hasAttribute('data-rg-contacts-new');
        s.innerHTML = `<option value="">${names.length ? 'Choose a contact' : add ? 'Choose or add a contact' : 'Add a contact first'}</option>${names.map((n) => `<option${n === cur ? ' selected' : ''}>${esc(n)}</option>`).join('')}${add ? `<option value="new"${cur === 'new' ? ' selected' : ''}>Add a new contact</option>` : ''}`;
      });
      $$('[data-rg-contact-checks]', form).forEach((fs) => {
        const list = $('[data-rg-checks-list]', fs); const k = names.join('\u0001');
        if (list.dataset.k !== k) {
          const on = new Set($$('input:checked', list).map((i) => i.value)); list.dataset.k = k;
          list.innerHTML = [...new Set(names)].map((n) => `<label class="hk-check"><input type="checkbox" name="marketingContacts" value="${esc(n)}"${on.has(n) ? ' checked' : ''}${fs.closest('[hidden]') ? ' disabled' : ''}><span>${esc(n)}</span></label>`).join('');
        }
        $('[data-rg-checks-empty]', fs).hidden = names.length > 0;
      });
      const firstContact = $('[data-rg-repeat="contacts"] [data-rg-list] > li');
      const cv = (sel) => (firstContact ? ($(sel, firstContact)?.value || '').trim() : '');
      const invoice = invoiceText();
      const delivCount = $$('[data-rg-repeat="delivery"] [data-rg-list] > li').length;
      const files = ['tradeLicence', 'vatCertificate', 'attachments'].map((n) => form.elements[n]).filter((f) => f && !f.disabled).reduce((a, f) => a + f.files.length, 0);
      const biz = t === 'reseller' || t === 'corporate';
      const rows = biz ? [
        ['Account type', TYPE[t], '#rg-type', false],
        ['Company', [v('legalName'), v('licenceNumber') && `Licence ${v('licenceNumber')}`].filter(Boolean).join(' · '), '#rg-company', !v('legalName')],
        ['Main contact', [cv('[data-rg-contact-name]'), cv('input[type="email"]'), cv('input[type="tel"]')].filter(Boolean).join(' · '), '#rg-contacts', !cv('[data-rg-contact-name]')],
        ['Invoice address', invoice, '#rg-address', !v('invBuilding')],
        ['Delivery', v('sameDelivery') === 'on' ? 'To the invoice address' : `${delivCount} delivery ${delivCount === 1 ? 'address' : 'addresses'}`, '#rg-address', false],
        ['Documents', files ? `${files} ${files === 1 ? 'file' : 'files'} attached` : '', '#rg-docs', !files],
      ] : [
        ['Account type', TYPE[t] || '', '#rg-type', t === 'none'],
        ['Name', [v('fullName'), v('designation')].filter(Boolean).join(', '), '#rg-you', !v('fullName')],
        ['Contact', [v('email'), v('mobile')].filter(Boolean).join(' · '), '#rg-you', !v('email')],
        ['Address', invoice, '#rg-address', !v('invBuilding')],
      ];
      $('[data-rg-review]').innerHTML = rows.map(([dt, dd, href]) => `<div><dt>${dt}</dt>${dd ? `<dd>${esc(dd)}</dd>` : `<dd class="is-missing">${icon('error')}Not completed</dd>`}<a href="${href}" data-rg-change>Edit<span class="sr-only"> ${dt.toLowerCase()}</span></a></div>`).join('');
      syncSteps();
    }

    const want = new URLSearchParams(location.search).get('type');
    if (want && TYPE[want]) { const r = form.querySelector(`input[name="accountType"][value="${want}"]`); if (r) r.checked = true; }

    form.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rg-locate]'); if (!btn) return;
      const scope = btn.closest('[data-rg-scope]'); const map = $('input[name^="deliveryMap"]', scope); const msg = $('[data-rg-locate-msg]', scope);
      if (!navigator.geolocation) { msg.textContent = 'Your browser can’t share a location. Paste a Google Maps link instead.'; return; }
      btn.disabled = true; msg.textContent = 'Finding your location…';
      navigator.geolocation.getCurrentPosition((p) => {
        map.value = `https://www.google.com/maps?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;
        map.dispatchEvent(new Event('input', { bubbles: true }));
        msg.textContent = 'Location pinned. The map link is filled in.'; btn.disabled = false;
      }, () => { msg.textContent = 'We couldn’t get your location. Paste a Google Maps link instead.'; btn.disabled = false; }, { timeout: 10000 });
    });

    initRepeats();
    const clearMsg = () => { if (valid(current)) $('[data-rg-msg]', secOf(current)).textContent = ''; };
    form.addEventListener('change', () => { refresh(); clearMsg(); });
    form.addEventListener('input', (e) => { if (e.target.matches('input:not([type="file"]), textarea')) { refresh(); clearMsg(); } });
    refresh();

    history.replaceState({ rg: 'type' }, '', location.pathname + location.search);
    if (want && TYPE[want]) { confirmed.add('type'); openStep(stepKeys()[1], { silent: true }); history.pushState({ rg: current }, ''); }

    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-rg-next]')) { nextStep(); return; }
      if (e.target.closest('[data-rg-back]')) { const s = stepKeys(); openStep(s[s.indexOf(current) - 1]); return; }
      const ch = e.target.closest('[data-rg-change]');
      if (ch) { const target = $(ch.getAttribute('href')); if (target) { e.preventDefault(); goTo(target.dataset.rgStep); } }
    });
    $$('[data-rg-ind] .hk-steps-ind__link').forEach((b) => b.addEventListener('click', () => goTo(b.closest('[data-rg-ind]').dataset.rgInd)));
    form.addEventListener('click', (e) => {
      const a = e.target.closest('[data-hk-form-summary] a[href^="#"]'); if (!a) return;
      const f = document.getElementById(a.getAttribute('href').slice(1)); const sec = f && f.closest('[data-rg-step]');
      if (sec && sec.dataset.rgStep !== current) openStep(sec.dataset.rgStep);
    }, true);
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && current !== END && e.target.matches('input') && e.target.type !== 'file') { e.preventDefault(); nextStep(); } });
    form.addEventListener('submit', (e) => { const s = stepKeys(); if (current === END && gate() === s.length - 1) return; e.preventDefault(); e.stopImmediatePropagation(); if (current === END) openStep(s[gate()]); else nextStep(); }, true);
    window.addEventListener('popstate', (e) => { if (form.hidden) return; const k = (e.state && e.state.rg) || 'type'; const i = stepKeys().indexOf(k); if (i > -1 && i <= gate()) openStep(k, { pop: true }); });

    const perks = $('[data-rg-perks]'); const wide = window.matchMedia('(min-width: 1024px)');
    const placePerks = () => (wide.matches ? $('[data-rg-perks-side]') : $('[data-rg-perks-here]')).append(perks);
    placePerks(); wide.addEventListener('change', placePerks);

    $('[data-rg-assist]').innerHTML = HK.assistHTML({ pose: 'mrs-portrait', title: 'Need help registering?', text: 'Our team can help with the documents and the right account type.', message: 'Hello HAK Plus, I have a question about registering an account.' });

    form.addEventListener('hk:valid', () => {
      const t = type();
      const done = $('[data-rg-done]');
      const box = document.createElement('div'); box.className = 'hk-empty'; box.style.marginBlockStart = 'var(--hk-space-6)'; box.setAttribute('role', 'status'); box.tabIndex = -1;
      box.innerHTML = `${HK.giftmateMotion('thumbs-up')}<h2 class="hk-empty__title">Application received</h2>
        <p class="hk-empty__text">Your ${t === 'personal' ? 'personal' : t} account is waiting for approval. ${t === 'personal' ? 'We email you as soon as it is approved. Then you sign in with your email address and the password you chose.' : `Our team checks your company details and documents. When your account is approved we email you and switch on your ${t} prices. Then you sign in with the main contact’s email address and the password you chose.`} You can keep shopping as a guest in the meantime.</p>
        <div class="hk-empty__actions"><a class="hk-btn" href="products.html">Browse products</a><a class="hk-btn hk-btn--secondary" href="contact.html">Contact us</a></div>`;
      const page = form.closest('.hk-flow') || form.parentElement;
      [...page.children].forEach((el) => { if (!el.matches('.hk-breadcrumb')) el.hidden = true; });
      page.append(box); box.focus(); window.scrollTo({ top: 0 });
      if (done) done.innerHTML = '';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { initLogin(); initRegister(); });
  else { initLogin(); initRegister(); }
})();
