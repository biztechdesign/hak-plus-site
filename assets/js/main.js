(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const isRTL = (el) => (el.closest('[dir]')?.getAttribute('dir') || document.documentElement.dir) === 'rtl';
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let uid = 0;
  const id = (prefix) => `${prefix}-${++uid}`;
  const store = {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } },
  };
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toastRegion() {
    let region = $('.hk-toast-region');
    if (!region) {
      region = document.createElement('div');
      region.className = 'hk-toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    return region;
  }
  function toast(message, opts = {}) {
    const type = opts.type || 'info';
    const icon = { success: 'check_circle', error: 'error', warning: 'warning', info: 'info' }[type];
    const el = document.createElement('div');
    el.className = `hk-toast hk-toast--${type}`;
    el.innerHTML = `<span class="material-symbols-rounded" aria-hidden="true">${icon}</span>
      <p class="hk-toast__msg">${escapeHTML(message)}</p>
      <button type="button" class="hk-toast__close" aria-label="Dismiss notification"><span class="material-symbols-rounded icon-20" aria-hidden="true">close</span></button>`;
    const remove = () => {
      if (reduceMotion()) return el.remove();
      el.classList.add('is-leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    };
    el.querySelector('.hk-toast__close').addEventListener('click', remove);
    toastRegion().appendChild(el);
    const timer = setTimeout(remove, opts.duration || 5000);
    el.addEventListener('mouseenter', () => clearTimeout(timer), { once: true });
    el.addEventListener('focusin', () => clearTimeout(timer), { once: true });
    return el;
  }

  function initAnnouncements(root) {
    $$('[data-hk-announce-close]', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      btn.addEventListener('click', () => {
        const bar = btn.closest('[data-hk-announce]');
        bar.hidden = true;
        bar.dispatchEvent(new CustomEvent('hk:announce-dismissed', { bubbles: true }));
      });
    });
  }

  function initTabs(root) {
    $$('[role="tablist"]', root).forEach((list) => {
      if (list.dataset.hkBound) return; list.dataset.hkBound = '1';
      const tabs = () => $$('[role="tab"]', list).filter((t) => !t.disabled);
      const select = (tab, focus = true) => {
        $$('[role="tab"]', list).forEach((t) => {
          const on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
        list.dispatchEvent(new CustomEvent('hk:tab-change', { bubbles: true, detail: { tab } }));
      };
      $$('[role="tab"]', list).forEach((t) => {
        t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
        t.addEventListener('click', () => select(t, false));
      });
      list.addEventListener('keydown', (e) => {
        const all = tabs();
        const i = all.indexOf(document.activeElement);
        if (i < 0) return;
        const rtl = isRTL(list);
        const vertical = list.getAttribute('aria-orientation') === 'vertical';
        const next = vertical ? 'ArrowDown' : (rtl ? 'ArrowLeft' : 'ArrowRight');
        const prev = vertical ? 'ArrowUp' : (rtl ? 'ArrowRight' : 'ArrowLeft');
        let target;
        if (e.key === next) target = all[(i + 1) % all.length];
        else if (e.key === prev) target = all[(i - 1 + all.length) % all.length];
        else if (e.key === 'Home') target = all[0];
        else if (e.key === 'End') target = all[all.length - 1];
        if (target) { e.preventDefault(); select(target); }
      });
    });
  }

  function setDisclosure(trigger, open) {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(open));
    if (!panel) return;
    panel.dataset.open = String(open);
    if (open) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
  }
  function initAccordions(root) {
    $$('.hk-accordion__trigger, [data-hk-disclosure]', root).forEach((trigger) => {
      if (trigger.dataset.hkBound) return; trigger.dataset.hkBound = '1';
      setDisclosure(trigger, trigger.getAttribute('aria-expanded') === 'true');
      trigger.addEventListener('click', () => {
        const open = trigger.getAttribute('aria-expanded') !== 'true';
        const group = trigger.closest('[data-hk-accordion-single]');
        if (open && group) $$('.hk-accordion__trigger[aria-expanded="true"]', group).forEach((t) => t !== trigger && setDisclosure(t, false));
        setDisclosure(trigger, open);
      });
    });
    $$('.hk-footer__acc-trigger', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      btn.addEventListener('click', () => {
        const col = btn.closest('.hk-footer__col');
        const open = !col.classList.contains('is-open');
        col.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  function initDropdowns(root) {
    $$('[data-hk-dropdown]', root).forEach((wrap) => {
      if (wrap.dataset.hkBound) return; wrap.dataset.hkBound = '1';
      const trigger = $('[aria-haspopup], [aria-expanded]', wrap);
      const surface = $('.hk-menu, .hk-popover', wrap);
      const isMenu = surface.classList.contains('hk-menu');
      const items = () => $$('[role^="menuitem"]', surface);
      const open = (focusFirst) => {
        surface.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        if (isMenu && focusFirst) (items().find((i) => i.getAttribute('aria-checked') === 'true') || items()[0])?.focus();
        if (!isMenu && focusFirst) (surface.querySelector('a, button, input, [tabindex]') || surface).focus();
      };
      const close = (returnFocus) => {
        if (!surface.classList.contains('is-open')) return;
        surface.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        if (returnFocus) trigger.focus();
      };
      trigger.addEventListener('click', () => (surface.classList.contains('is-open') ? close(false) : open(false)));
      trigger.addEventListener('keydown', (e) => {
        if (isMenu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); open(true); }
      });
      surface.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
        if (!isMenu) return;
        const all = items(); const i = all.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
        if (e.key === 'Home') { e.preventDefault(); all[0].focus(); }
        if (e.key === 'End') { e.preventDefault(); all[all.length - 1].focus(); }
        if (e.key === 'Tab') close(false);
      });
      if (isMenu) {
        items().forEach((item) => {
          item.tabIndex = -1;
          item.addEventListener('click', () => {
            if (item.getAttribute('role') === 'menuitemradio') {
              items().forEach((o) => o.getAttribute('role') === 'menuitemradio' && o.setAttribute('aria-checked', 'false'));
              item.setAttribute('aria-checked', 'true');
              const label = $('[data-hk-dropdown-value]', wrap);
              if (label) label.textContent = item.textContent.trim();
              wrap.dispatchEvent(new CustomEvent('hk:select', { bubbles: true, detail: { value: item.dataset.value, label: item.textContent.trim() } }));
            }
            close(true);
          });
        });
      }
      document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close(false); });
    });

    $$('.hk-tooltip-wrap', root).forEach((wrap) => {
      if (wrap.dataset.hkBound) return; wrap.dataset.hkBound = '1';
      wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') wrap.classList.add('is-dismissed'); });
      wrap.addEventListener('mouseleave', () => wrap.classList.remove('is-dismissed'));
      wrap.addEventListener('focusout', () => wrap.classList.remove('is-dismissed'));
    });
  }

  const openers = new WeakMap();
  function openDialog(dialog, opener) {
    if (typeof dialog === 'string') dialog = document.getElementById(dialog);
    if (!dialog || dialog.open) return;
    openers.set(dialog, opener || document.activeElement);
    dialog.showModal();
    document.body.classList.add('hk-scroll-locked');
    const auto = dialog.querySelector('[autofocus]') || dialog.querySelector('.hk-dialog__close') || dialog;
    auto.focus();
    dialog.dispatchEvent(new CustomEvent('hk:dialog-open', { bubbles: true }));
  }
  function closeDialog(dialog) {
    if (typeof dialog === 'string') dialog = document.getElementById(dialog);
    if (dialog && dialog.open) dialog.close();
  }
  function initDialogs(root) {
    $$('[data-hk-dialog-open]', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.addEventListener('click', () => openDialog(btn.dataset.hkDialogOpen, btn));
    });
    $$('dialog.hk-dialog', root).forEach((dialog) => {
      if (dialog.dataset.hkBound) return; dialog.dataset.hkBound = '1';
      new MutationObserver(() => {
        if (dialog.open) return;
        if (!$('dialog[open]')) document.body.classList.remove('hk-scroll-locked');
        const opener = openers.get(dialog);
        openers.delete(dialog);
        if (opener && typeof opener.focus === 'function' && opener.isConnected) opener.focus();
      }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
      dialog.addEventListener('click', (e) => {
        if (e.target !== dialog || dialog.hasAttribute('data-hk-no-backdrop-close')) return;
        const r = dialog.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) dialog.close();
      });
      $$('[data-hk-dialog-close]', dialog).forEach((b) => b.addEventListener('click', () => dialog.close(b.value || '')));
    });
  }

  function initMobileNav(root) {
    $$('.hk-mnav', root).forEach((nav) => {
      if (nav.dataset.hkBound) return; nav.dataset.hkBound = '1';
      const history = [];
      const show = (panel, from, back) => {
        $$('.hk-mnav__panel', nav).forEach((p) => p.classList.remove('is-active', 'is-behind'));
        panel.classList.add('is-active');
        if (from && !back) from.classList.add('is-behind');
        const focusTarget = panel.querySelector('.hk-mnav__back, .hk-mnav__item');
        setTimeout(() => focusTarget && focusTarget.focus({ preventScroll: true }), reduceMotion() ? 0 : 60); 
      };
      const made = {};
      const nameOf = (el) => el.firstChild.textContent.trim(); 
      const makePanel = (path) => {
        const at = path.split('.').map(Number); const mega = document.getElementById('mega-categories');
        const cat = mega && mega.querySelector(`#mg-p${at[0] + 1}`); if (!cat) return null;
        const catName = $(`#mg-t${at[0] + 1} .hk-mega__parent-name`, mega).textContent;
        const groups = $$('.hk-mega__group', cat); const head = (g) => $('.hk-mega__group-name', g);
        const row = (label, i) => `<li><button type="button" class="hk-mnav__item" data-hk-mnav-path="${path}.${i}">${escapeHTML(label)}<span class="material-symbols-rounded icon-dir" aria-hidden="true">chevron_right</span></button></li>`;
        const go = (a, label, cls = '') => `<li><a class="hk-mnav__item${cls}" href="${escapeHTML(a.getAttribute('href'))}">${escapeHTML(label)}</a></li>`;
        let title; let back; let rows; let all; let allText;
        if (at.length === 1) { title = catName; back = 'products'; rows = groups.map((g, i) => row(head(g).textContent, i)); all = $('.hk-mega__all', cat); allText = nameOf(all); } else {
          const g = groups[at[1]]; all = head(g); title = all.textContent; back = catName; allText = `View all: ${title}`;
          rows = $$('.hk-mega__types a', g).filter((a) => !('menuOther' in a.dataset)).map((a) => go(a, a.textContent));
        }
        const panel = document.createElement('div'); panel.className = 'hk-mnav__panel';
        panel.innerHTML = `<button type="button" class="hk-mnav__back" data-hk-mnav-back><span class="material-symbols-rounded icon-20 icon-dir" aria-hidden="true">arrow_back</span>Back to ${escapeHTML(back)}</button><p class="hk-mnav__title">${escapeHTML(title)}</p><ul class="hk-mnav__list" role="list">${rows.join('')}${go(all, allText, ' hk-mnav__item--sub hk-mnav__item--external')}</ul>`;
        $('.hk-mnav__viewport', nav).append(panel);
        void panel.offsetWidth; 
        return panel;
      };
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-hk-mnav-target], [data-hk-mnav-path]'); if (!btn) return;
        const path = btn.dataset.hkMnavPath;
        const panel = path ? (made[path] = made[path] || makePanel(path)) : document.getElementById(btn.dataset.hkMnavTarget);
        if (!panel) return;
        const current = btn.closest('.hk-mnav__panel');
        history.push({ panel: current, trigger: btn });
        show(panel, current, false);
      });
      nav.addEventListener('click', (e) => {
        if (!e.target.closest('[data-hk-mnav-back]')) return;
        const prev = history.pop();
        if (!prev) return;
        show(prev.panel, null, true);
        setTimeout(() => prev.trigger.focus({ preventScroll: true }), reduceMotion() ? 0 : 70);
      });
      const dialog = nav.closest('dialog');
      if (dialog) dialog.addEventListener('close', () => {
        history.length = 0;
        const first = $('.hk-mnav__panel', nav);
        $$('.hk-mnav__panel', nav).forEach((p) => p.classList.remove('is-active', 'is-behind'));
        first.classList.add('is-active');
      });
    });
  }

  function initMegaMenus(root) {
    $$('[data-hk-mega-trigger]', root).forEach((trigger) => {
      if (trigger.dataset.hkBound) return; trigger.dataset.hkBound = '1';
      const mega = document.getElementById(trigger.getAttribute('aria-controls'));
      const container = trigger.closest('[data-hk-mega-scope]') || trigger.closest('header') || document.body;
      let hoverTimer;
      const open = () => { $$('img[loading="lazy"]', mega).forEach((i) => { i.loading = 'eager'; }); mega.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); mega.removeAttribute('inert'); };
      const close = (returnFocus) => {
        mega.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); mega.setAttribute('inert', '');
        if (returnFocus) trigger.focus();
      };
      close(false);
      trigger.addEventListener('click', () => (mega.classList.contains('is-open') ? close(false) : open()));
      trigger.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); (mega.querySelector('[role="tab"][aria-selected="true"]') || mega.querySelector('a, button')).focus(); } });
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const zone = [trigger, mega];
        zone.forEach((el) => {
          el.addEventListener('mouseenter', () => { clearTimeout(hoverTimer); hoverTimer = setTimeout(open, 120); });
          el.addEventListener('mouseleave', () => { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => close(false), 220); });
        });
        let tabTimer;
        $$('[role="tab"]', mega).forEach((t) => {
          t.addEventListener('mouseenter', () => { clearTimeout(tabTimer); tabTimer = setTimeout(() => { if (t.getAttribute('aria-selected') !== 'true') t.click(); }, 110); });
          t.addEventListener('mouseleave', () => clearTimeout(tabTimer));
        });
      }
      container.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mega.classList.contains('is-open')) { e.preventDefault(); close(true); } });
      container.addEventListener('focusout', (e) => {
        const next = e.relatedTarget;
        if (!mega.classList.contains('is-open') || !next) return;
        if (!mega.contains(next) && next !== trigger) close(false);
      });
      document.addEventListener('click', (e) => { if (!e.isTrusted) return;  if (!mega.contains(e.target) && e.target !== trigger && !trigger.contains(e.target)) close(false); });
    });
  }

  function initSwatches(root) {
    $$('.hk-swatches[role="radiogroup"]', root).forEach((group) => {
      if (group.dataset.hkBound) return; group.dataset.hkBound = '1';
      const swatches = () => $$('[role="radio"]', group);
      const enabled = () => swatches().filter((s) => s.getAttribute('aria-disabled') !== 'true');
      const label = group.parentElement.querySelector('[data-hk-swatch-label]');
      const select = (s, focus) => {
        if (s.getAttribute('aria-disabled') === 'true') {
          toast(`${s.getAttribute('aria-label')} is not currently available.`, { type: 'warning' });
          return;
        }
        swatches().forEach((o) => { const on = o === s; o.setAttribute('aria-checked', String(on)); o.tabIndex = on ? 0 : -1; });
        if (label) label.textContent = `Colour: ${s.getAttribute('aria-label').replace(/\s*\(.*\)$/, '')}`;
        if (focus) s.focus();
      };
      const current = swatches().find((s) => s.getAttribute('aria-checked') === 'true') || enabled()[0];
      swatches().forEach((s) => { s.tabIndex = s === current ? 0 : -1; s.addEventListener('click', () => select(s, false)); });
      group.addEventListener('keydown', (e) => {
        const all = enabled(); const i = all.indexOf(document.activeElement);
        if (i < 0) return;
        const rtl = isRTL(group);
        const fwd = ['ArrowDown', rtl ? 'ArrowLeft' : 'ArrowRight'];
        const back = ['ArrowUp', rtl ? 'ArrowRight' : 'ArrowLeft'];
        if (fwd.includes(e.key)) { e.preventDefault(); select(all[(i + 1) % all.length], true); }
        if (back.includes(e.key)) { e.preventDefault(); select(all[(i - 1 + all.length) % all.length], true); }
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); select(document.activeElement, true); }
      });
    });
  }

  const savedList = (key) => {
    const keep = () => (key === 'hk-plp-wishlist' ? localStorage : sessionStorage);
    const read = () => { try { const v = JSON.parse(keep().getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
    return { all: read, has: (sku) => read().includes(sku),
      set(sku, on) { const l = read().filter((x) => x !== sku); if (on) l.push(sku); try { keep().setItem(key, JSON.stringify(l)); } catch (e) {  } } };
  };
  function initWishlist(root) {
    $$('[data-hk-wishlist]', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      const name = btn.dataset.name || 'product';
      const inCard = btn.closest('[data-sku]'); if (inCard && savedList('hk-plp-wishlist').has(inCard.dataset.sku)) btn.setAttribute('aria-pressed', 'true');
      const sync = () => {
        const on = btn.getAttribute('aria-pressed') === 'true';
        btn.setAttribute('aria-label', on ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`);
      };
      sync();
      btn.addEventListener('click', () => {
        const on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(on));
        sync();
        const card = btn.closest('[data-sku]'); if (card) savedList('hk-plp-wishlist').set(card.dataset.sku, on);
        toast(on ? `${name} saved to your wishlist.` : `${name} removed from your wishlist.`, { type: on ? 'success' : 'info' });
      });
    });
  }

  function initSteppers(root) {
    $$('[data-hk-stepper]', root).forEach((wrap) => {
      if (wrap.dataset.hkBound) return; wrap.dataset.hkBound = '1';
      const input = $('input', wrap);
      const dec = $('[data-hk-step="down"]', wrap);
      const inc = $('[data-hk-step="up"]', wrap);
      const msg = document.getElementById(wrap.dataset.hkStepperMsg);
      const min = Number(input.min) || 1; const max = Number(input.max) || Infinity; const step = Number(input.step) || 1;
      const unit = wrap.dataset.unit || 'pieces';
      const update = (val, announce) => {
        let v = Math.round(Number(val));
        if (!Number.isFinite(v)) v = min;
        const below = v < min;
        v = Math.min(Math.max(v, min), max);
        input.value = v;
        dec.disabled = v <= min; inc.disabled = v >= max;
        if (msg && announce) {
          msg.textContent = below ? `Minimum order quantity is ${min.toLocaleString('en-AE')} ${unit}. Quantity set to the minimum.` : '';
          msg.classList.toggle('hk-field-msg--error', below);
        }
      };
      dec.addEventListener('click', () => update(Number(input.value) - step, true));
      inc.addEventListener('click', () => update(Number(input.value) + step, true));
      input.addEventListener('change', () => update(input.value, true));
      update(input.value, false);
    });
  }

  function initControls(root) {
    $$('[role="switch"]', root).forEach((sw) => {
      if (sw.dataset.hkBound) return; sw.dataset.hkBound = '1';
      sw.addEventListener('click', () => sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true')));
    });
    $$('[data-hk-password-toggle]', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      const input = document.getElementById(btn.getAttribute('aria-controls'));
      btn.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(show));
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        $('.material-symbols-rounded', btn).textContent = show ? 'visibility_off' : 'visibility';
      });
    });
    $$('.hk-file input[type="file"]', root).forEach((input) => {
      if (input.dataset.hkBound) return; input.dataset.hkBound = '1';
      const zone = input.closest('.hk-file');
      const list = document.getElementById(input.dataset.hkFileList);
      const err = document.getElementById(input.dataset.hkFileError);
      const maxMB = Number(input.dataset.maxMb) || 10;
      const render = () => {
        if (!list) return;
        list.innerHTML = '';
        const errors = [];
        Array.from(input.files).forEach((f) => {
          const tooBig = f.size > maxMB * 1024 * 1024;
          if (tooBig) errors.push(`${f.name} is larger than ${maxMB} MB.`);
          const li = document.createElement('li');
          li.className = 'hk-file__item';
          li.innerHTML = `<span class="material-symbols-rounded icon-20" aria-hidden="true">${tooBig ? 'error' : 'draft'}</span><span>${escapeHTML(f.name)}</span><span class="hk-caption hk-text-muted hk-num">${(f.size / 1024 / 1024).toFixed(1)} MB</span>`;
          list.appendChild(li);
        });
        if (err) { err.hidden = !errors.length; err.querySelector('span:last-child').textContent = errors.join(' '); }
        input.setAttribute('aria-invalid', String(errors.length > 0));
        const title = zone.querySelector('.hk-file__title');
        if (title && !title.dataset.label) title.dataset.label = title.textContent;
        zone.classList.toggle('has-file', input.files.length > 0);
        if (title) title.textContent = input.files.length ? (input.multiple ? 'Replace files' : 'Replace file') : title.dataset.label;
      };
      input.addEventListener('change', render);
      ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.add('is-dragover')));
      ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-dragover')));
    });
  }

  const messages = {
    valueMissing: (f) => `${f.type === 'file' ? 'Add' : f.type === 'radio' || f.tagName === 'SELECT' ? 'Choose' : 'Enter'} ${f.dataset.hkName || 'this field'}.`,
    typeMismatch: (f) => (f.type === 'email' ? 'Enter an email address in the format name@company.com.' : `Enter a valid ${f.dataset.hkName || 'value'}.`),
    patternMismatch: (f) => f.dataset.hkPatternMsg || 'Check the format of this field.',
    rangeUnderflow: (f) => `Enter ${f.min} or more.`,
    rangeOverflow: (f) => `Enter ${f.max} or less.`,
    tooShort: (f) => `Use at least ${f.minLength} characters.`,
  };
  function fieldError(field) {
    if (field.type === 'checkbox' && field.required && !field.checked) return field.dataset.hkRequiredMsg || 'Tick this box to continue.';
    if (field.type === 'file' && field.getAttribute('aria-invalid') === 'true') return 'Remove files that are too large.';
    const v = field.validity;
    for (const key of Object.keys(messages)) if (v[key]) return messages[key](field);
    return '';
  }
  function showFieldError(field, text) {
    const errId = field.getAttribute('aria-errormessage') || `${field.id || `hk-${field.name}`}-error`;
    let err = document.getElementById(errId);
    const group = field.closest('.hk-input-group');
    if (!err) {
      err = document.createElement('p');
      err.id = errId; err.className = 'hk-field-msg hk-field-msg--error';
      const radioGroup = field.type === 'radio' && field.closest('.hk-rcards, [role="radiogroup"], fieldset');
      (radioGroup || group || field.closest('.hk-check') || field).insertAdjacentElement('afterend', err);
    }
    if (text) {
      err.innerHTML = `<span class="material-symbols-rounded" aria-hidden="true">error</span><span>${escapeHTML(text)}</span>`;
      err.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
      describedBy.add(errId);
      field.setAttribute('aria-describedby', Array.from(describedBy).join(' '));
      group && group.classList.add('is-invalid');
    } else {
      err.hidden = true;
      field.removeAttribute('aria-invalid');
      group && group.classList.remove('is-invalid');
    }
  }
  function checkFields(container) {
    const seen = new Set();
    const list = $$('input, select, textarea', container).filter((f) => f.type !== 'hidden' && !f.disabled && f.type !== 'search')
      .filter((f) => f.type !== 'radio' || (!seen.has(f.name) && !!seen.add(f.name)));
    return list.filter((f) => { const msg = fieldError(f); showFieldError(f, msg); return !!msg; });
  }
  function initForms(root) {
    $$('.hk-field--float input[type="date"]', root).forEach((f) => {
      const sync = () => f.classList.toggle('is-empty', !f.value);
      sync();
      if (f.dataset.hkEmptyBound) return; f.dataset.hkEmptyBound = '1';
      ['input', 'change', 'blur'].forEach((ev) => f.addEventListener(ev, sync));
      if (f.form) f.form.addEventListener('reset', () => setTimeout(sync));
    });
    $$('form[data-hk-validate]', root).forEach((form) => {
      if (form.dataset.hkBound) return; form.dataset.hkBound = '1';
      form.noValidate = true;
      const fields = () => { const seen = new Set(); return $$('input, select, textarea', form).filter((f) => f.type !== 'hidden' && !f.disabled && f.type !== 'search')
        .filter((f) => f.type !== 'radio' || (!seen.has(f.name) && !!seen.add(f.name))); };
      const summary = $('[data-hk-form-summary]', form);
      let attempted = false;
      fields().forEach((f) => {
        f.addEventListener('blur', () => { if (attempted || f.value) showFieldError(f, fieldError(f)); });
        f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') showFieldError(f, fieldError(f)); });
        f.addEventListener('change', () => { if (attempted) showFieldError(f, fieldError(f)); });
      });
      form.addEventListener('change', (e) => {
        if (e.target.type !== 'radio') return; const f = $$(`input[type="radio"][name="${e.target.name}"]`, form).find((r) => !r.disabled);
        if (f && (attempted || f.getAttribute('aria-invalid') === 'true')) showFieldError(f, fieldError(f));
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        attempted = true;
        const invalid = fields().filter((f) => { const msg = fieldError(f); showFieldError(f, msg); return !!msg; });
        if (!invalid.length && form.hasAttribute('data-hk-custom-success')) {
          if (summary) summary.hidden = true;
          form.dispatchEvent(new CustomEvent('hk:valid', { bubbles: true }));
          return;
        }
        if (summary) {
          summary.hidden = false;
          if (invalid.length) {
            summary.className = 'hk-alert hk-alert--error';
            summary.innerHTML = `<span class="material-symbols-rounded" aria-hidden="true">error</span><div class="hk-alert__body"><p class="hk-alert__title">${invalid.length} ${invalid.length === 1 ? 'field needs' : 'fields need'} attention</p><ul style="padding-inline-start:1.1rem;margin-block-start:4px">${invalid.map((f) => `<li><a class="hk-link" href="#${f.id}">${escapeHTML(f.dataset.hkName ? f.dataset.hkName.charAt(0).toUpperCase() + f.dataset.hkName.slice(1) : f.name)}</a></li>`).join('')}</ul></div>`;
          } else {
            summary.className = 'hk-alert hk-alert--info';
            summary.innerHTML = `<span class="material-symbols-rounded" aria-hidden="true">info</span><div class="hk-alert__body"><p class="hk-alert__title">All fields are valid</p><p>This is a design-system demonstration. Nothing has been sent, and no enquiry or quotation has been created.</p></div>`;
          }
          summary.tabIndex = -1;
          summary.focus();
        } else if (invalid.length) {
          invalid[0].focus();
        }
        $$('a[href^="#"]', summary || form).forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); document.getElementById(a.getAttribute('href').slice(1)).focus(); }));
      });
      form.addEventListener('reset', () => {
        attempted = false;
        setTimeout(() => { fields().forEach((f) => showFieldError(f, '')); if (summary) summary.hidden = true; $$('.hk-file__list', form).forEach((l) => (l.innerHTML = '')); });
      });
    });
  }

  function highlight(text, q) {
    const safe = escapeHTML(text);
    if (!q) return safe;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return safe;
    return `${escapeHTML(text.slice(0, i))}<mark>${escapeHTML(text.slice(i, i + q.length))}</mark>${escapeHTML(text.slice(i + q.length))}`;
  }
  function initSearch(root) {
    $$('[data-hk-search]', root).forEach((wrap) => {
      if (wrap.dataset.hkBound) return; wrap.dataset.hkBound = '1';
      const input = $('input', wrap);
      const panel = $('.hk-search__panel', wrap);
      const clear = $('.hk-search__clear', wrap);
      const status = $('[data-hk-search-status]', wrap);
      const recentKey = 'hk-recent-searches';
      const popular = (wrap.dataset.popular || 'Thermal bottles,Notebooks,Power banks,Jute bags,Lanyards').split(',');
      const listId = panel.id || (panel.id = id('hk-search-list'));
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-expanded', 'false');
      input.setAttribute('aria-controls', listId);
      let active = -1; let timer;

      const options = () => $$('[role="option"]', panel);
      const setActive = (i) => {
        const all = options();
        all.forEach((o, n) => o.setAttribute('aria-selected', String(n === i)));
        active = i;
        if (all[i]) { input.setAttribute('aria-activedescendant', all[i].id); all[i].scrollIntoView({ block: 'nearest' }); }
        else input.removeAttribute('aria-activedescendant');
      };
      const openPanel = () => { panel.hidden = false; input.setAttribute('aria-expanded', 'true'); };
      const closePanel = () => { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); setActive(-1); };
      const announce = (text) => { if (status) status.textContent = text; };
      const option = (html, data, href) => `<li role="option" id="${id('hk-opt')}" class="hk-search__option" data-value="${escapeHTML(data)}"${href ? ` data-href="${escapeHTML(href)}"` : ''}>${html}</li>`;

      const renderEmpty = () => {
        const recent = store.get(recentKey, []);
        panel.innerHTML = `
          ${recent.length ? `<div class="hk-search__group" role="group" aria-label="Recent searches"><p class="hk-search__group-title" aria-hidden="true">Recent searches</p><ul class="hk-search__list" role="presentation">${recent.map((r) => option(`<span class="material-symbols-rounded" aria-hidden="true">history</span><span>${escapeHTML(r)}</span>`, r)).join('')}</ul></div>` : ''}
          <div class="hk-search__group" role="group" aria-label="Popular searches"><p class="hk-search__group-title" aria-hidden="true">Popular searches</p>
          <ul class="hk-search__list" role="presentation">${popular.map((p) => option(`<span class="material-symbols-rounded" aria-hidden="true">trending_up</span><span>${escapeHTML(p)}</span>`, p)).join('')}</ul></div>
          <p class="hk-search__footer hk-caption hk-text-muted">Search by product name, category or SKU (for example <span class="hk-num">HK91</span>). Demonstration data only.</p>`;
        setActive(-1);
      };
      const renderResults = (q) => {
        const data = (window.HK && window.HK.searchData) || [];
        const ql = q.toLowerCase().trim();
        const skuLike = /^hk[\s-]?\d/i.test(ql);
        const scope = wrap.dataset.scope || 'all';
        const skuHit = (d) => d.sku.toLowerCase().replace(/\s/g, '').includes(ql.replace(/[\s-]/g, ''));
        const cats = (scope === 'all' || scope === 'category') ? data.filter((d) => d.type === 'category' && d.name.toLowerCase().includes(ql)).slice(0, 3) : [];
        const prods = scope === 'category' ? [] : data.filter((d) => d.type === 'product' && (scope === 'sku' ? skuHit(d) : (d.name.toLowerCase().includes(ql) || skuHit(d) || d.category.toLowerCase().includes(ql)))).slice(0, 5);
        if (!cats.length && !prods.length) {
          panel.innerHTML = `<div class="hk-search__status"><span class="material-symbols-rounded" aria-hidden="true">search_off</span><span>No matches for “${escapeHTML(q)}”. Check the spelling or SKU, or browse a popular search.</span></div>
            <div class="hk-search__chips">${popular.slice(0, 4).map((p) => `<button type="button" class="hk-search__chip" data-fill="${escapeHTML(p)}">${escapeHTML(p)}</button>`).join('')}</div>`;
          $$('[data-fill]', panel).forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.fill; update(); input.focus(); }));
          announce(`No results for ${q}`);
          setActive(-1);
          return;
        }
        panel.innerHTML = `
          ${cats.length ? `<div class="hk-search__group" role="group" aria-label="Categories"><p class="hk-search__group-title" aria-hidden="true">Categories</p><ul class="hk-search__list" role="presentation">${cats.map((c) => option(`<span class="material-symbols-rounded" aria-hidden="true">category</span><span>${highlight(c.name, q)}</span>`, c.name, c.href)).join('')}</ul></div>` : ''}
          ${prods.length ? `<div class="hk-search__group" role="group" aria-label="Products"><p class="hk-search__group-title" aria-hidden="true">${skuLike ? 'SKU matches' : 'Products'}</p><ul class="hk-search__list" role="presentation">${prods.map((p) => option(`<img class="hk-search__thumb" src="${p.img}" alt="" width="44" height="44" loading="lazy"><span><span>${highlight(p.name, q)}</span><span class="hk-search__meta">${highlight(p.sku, skuLike ? q.toUpperCase() : '')} · ${escapeHTML(p.category)}${lineTagHTML(p)}</span></span>${sourcedOut(p) ? '<span class="hk-search__price">Out of stock</span>' : p.price ? `<span class="hk-search__price">${escapeHTML(p.price)}</span>` : ''}`, p.name, p.href)).join('')}</ul></div>` : ''}
          <div class="hk-search__footer"><button type="button" class="hk-btn hk-btn--link" data-all>View all results for “${escapeHTML(q)}”</button></div>`;
        $('[data-all]', panel).addEventListener('click', () => choose(q));
        announce(`${cats.length + prods.length} suggestions available. Use up and down arrows to review.`);
        setActive(-1);
      };
      const update = () => {
        const q = input.value.trim();
        clear.hidden = !input.value;
        clearTimeout(timer);
        openPanel();
        if (!q) { renderEmpty(); return; }
        panel.innerHTML = '<div class="hk-search__status"><span class="hk-spinner hk-spinner--sm" aria-hidden="true"></span>Searching…</div>';
        timer = setTimeout(() => renderResults(q), 220); 
      };
      const choose = (value, href) => {
        const recent = [value, ...store.get(recentKey, []).filter((r) => r !== value)].slice(0, 4);
        store.set(recentKey, recent);
        input.value = value;
        closePanel();
        if (href && lockedSku(href)) { toast('This product is not part of the current review. Open the bottle, T-shirt, lanyard, gift set or sample kit.'); return; } 
        if (window.HK.searchUrl) { location.href = href || `${window.HK.searchUrl}?q=${encodeURIComponent(value)}`; return; }
        toast(`Demonstration: this would open search results for “${value}”.`);
      };

      wrap.addEventListener('hk:select', (e) => {
        wrap.dataset.scope = e.detail.value;
        const label = wrap.querySelector('[data-hk-dropdown-value]');
        if (label) label.textContent = e.detail.value === 'all' ? 'Filters' : e.detail.label;
        if (input.value.trim()) { input.focus(); update(); }
      });
      input.addEventListener('focus', update);
      input.addEventListener('input', update);
      input.addEventListener('keydown', (e) => {
        const all = options();
        if (e.key === 'ArrowDown') { e.preventDefault(); if (panel.hidden) update(); else setActive(Math.min(active + 1, all.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, -1)); }
        else if (e.key === 'Enter') { e.preventDefault(); if (all[active]) choose(all[active].dataset.value, all[active].dataset.href); else if (input.value.trim()) choose(input.value.trim()); }
        else if (e.key === 'Escape') { if (!panel.hidden) { e.preventDefault(); closePanel(); } else if (input.value) { input.value = ''; clear.hidden = true; } }
      });
      panel.addEventListener('mousedown', (e) => e.preventDefault()); 
      panel.addEventListener('click', (e) => { const opt = e.target.closest('[role="option"]'); if (opt) choose(opt.dataset.value, opt.dataset.href); });
      clear.addEventListener('click', () => { input.value = ''; input.focus(); update(); });
      wrap.addEventListener('focusout', (e) => { if (!wrap.contains(e.relatedTarget)) closePanel(); });
      closePanel();
    });
  }

  function initImages(root) {
    $$('.hk-media > img', root).forEach((img) => {
      if (img.dataset.hkBound) return; img.dataset.hkBound = '1';
      const fail = () => img.parentElement.classList.add('is-broken');
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fail();
      img.addEventListener('error', fail);
    });
  }

  function setLoading(btn, loading) {
    btn.classList.toggle('is-loading', loading);
    btn.setAttribute('aria-busy', String(loading));
    if (loading) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
  }
  function initButtons(root) {
    $$('[data-hk-loading-demo]', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      btn.addEventListener('click', () => {
        if (btn.classList.contains('is-loading')) return;
        setLoading(btn, true);
        setTimeout(() => setLoading(btn, false), 1800);
      });
    });
    $$('.hk-backtop', root).forEach((btn) => {
      if (btn.dataset.hkBound) return; btn.dataset.hkBound = '1';
      const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 800);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      btn.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); (document.querySelector('[data-hk-top-target]') || document.body).focus?.(); });
    });
  }

  function initTickers(root) {
    $$('[data-hk-ticker]', root).forEach((t) => {
      if (t.dataset.hkBound) return; t.dataset.hkBound = '1';
      const items = $$('[data-hk-ticker-item]', t).filter((i) => !i.hidden);
      if (!items.length) { t.hidden = true; return; }
      t.classList.toggle('is-single', items.length === 1);
      let i = 0;
      const show = (n) => { i = (n + items.length) % items.length; items.forEach((el, k) => el.classList.toggle('is-active', k === i)); };
      $('[data-hk-ticker-prev]', t).addEventListener('click', () => show(i - 1));
      $('[data-hk-ticker-next]', t).addEventListener('click', () => show(i + 1));
      show(0);
    });
  }

  function initCarousels(root) {
    $$('[data-hk-carousel]', root).forEach((c) => {
      if (c.dataset.hkBound) return; c.dataset.hkBound = '1';
      const track = $('[data-hk-carousel-track]', c);
      const prev = $('[data-hk-carousel-prev]', c);
      const next = $('[data-hk-carousel-next]', c);
      const dir = () => (isRTL(c) ? -1 : 1);
      const status = $('[data-hk-carousel-status]', c);
      const paged = c.hasAttribute('data-hk-carousel-paged');
      const gapPx = () => parseFloat(getComputedStyle(track).columnGap) || 0;
      const itemW = () => { const item = track.firstElementChild; return item ? item.getBoundingClientRect().width + gapPx() : track.clientWidth; };
      const perView = () => Math.max(1, Math.round((track.clientWidth + gapPx()) / itemW()));
      const step = () => (paged ? perView() * itemW() : itemW());
      const update = () => {
        const max = track.scrollWidth - track.clientWidth;
        const pos = Math.abs(track.scrollLeft);
        prev.disabled = pos <= 2;
        next.disabled = pos >= max - 2;
        c.classList.toggle('is-static', max <= 2);
        if (status) {
          const pages = Math.max(1, Math.ceil(track.children.length / perView()));
          const page = next.disabled ? pages : Math.min(pages, Math.floor(pos / (perView() * itemW()) + 0.5) + 1);
          status.textContent = `${page} / ${pages}`;
          status.setAttribute('aria-label', `Page ${page} of ${pages}`);
        }
      };
      prev.addEventListener('click', () => track.scrollBy({ left: -step() * dir(), behavior: reduceMotion() ? 'auto' : 'smooth' }));
      next.addEventListener('click', () => track.scrollBy({ left: step() * dir(), behavior: reduceMotion() ? 'auto' : 'smooth' }));
      track.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
    });
  }

  const LINK_TEXT_HOST = 'a:not(.hk-btn), button:not(.hk-btn), summary';
  const LINK_ICON = '.material-symbols-rounded, .material-symbols-outlined, svg';
  function wrapLinkText(scope) {
    if (!scope || scope.nodeType !== 1) return;
    const hosts = scope.matches(LINK_TEXT_HOST) ? [scope, ...scope.querySelectorAll(LINK_TEXT_HOST)] : scope.querySelectorAll(LINK_TEXT_HOST);
    for (const h of hosts) {
      if (![...h.children].some((c) => c.matches(LINK_ICON))) continue;
      for (const t of [...h.childNodes]) {
        if (t.nodeName === 'SPAN' && !t.className && t.textContent.trim()) { t.className = 'hk-link__text'; continue; }
        if (t.nodeType !== 3 || !t.data.trim()) continue;
        const span = document.createElement('span'); span.className = 'hk-link__text';
        t.replaceWith(span); span.append(t);
      }
    }
  }
  let linkTextWatch = false;
  function initLinkText(root) {
    wrapLinkText(root === document ? document.body : root);
    if (linkTextWatch || !window.MutationObserver) return;
    linkTextWatch = true;
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.target.nodeType === 1 && m.target.matches(LINK_TEXT_HOST)) wrapLinkText(m.target);
        for (const n of m.addedNodes) if (n.nodeType === 1) wrapLinkText(n.closest(LINK_TEXT_HOST) || n);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function init(root = document) {
    initAnnouncements(root); initTabs(root); initAccordions(root); initDropdowns(root);
    initDialogs(root); initMobileNav(root); initMegaMenus(root); initSwatches(root);
    initWishlist(root); initSteppers(root); initControls(root); initForms(root);
    initSearch(root); initImages(root); initButtons(root); initTickers(root); initCarousels(root); initLinkText(root);
  }

  const COLOURS = {
    black: { label: 'Black', hex: '#1F2228' }, white: { label: 'White', hex: '#FFFFFF' }, grey: { label: 'Grey', hex: '#8A8F98' },
    navy: { label: 'Navy', hex: '#1E2A4A' }, blue: { label: 'Blue', hex: '#2F55B5' }, sky: { label: 'Light blue', hex: '#8FB7E8' },
    red: { label: 'Red', hex: '#B3261E' }, orange: { label: 'Orange', hex: '#E8743B' }, yellow: { label: 'Yellow', hex: '#E9C84A' },
    green: { label: 'Green', hex: '#2F6B3E' }, purple: { label: 'Purple', hex: '#5B3A9E' }, pink: { label: 'Pink', hex: '#E79BB5' },
    maroon: { label: 'Maroon', hex: '#6E2140' }, natural: { label: 'Natural', hex: '#D9C7A3' }, cork: { label: 'Cork', hex: '#B88A5A' },
  };
  const colourOf = (c) => {
    if (c && typeof c === 'object') return { value: c.value || c.id || String(c.label).toLowerCase(), label: c.label, hex: c.hex, stock: c.stock, disabled: c.disabled };
    const key = String(c).toLowerCase().replace(/\s+/g, '-');
    const hit = COLOURS[key] || Object.values(COLOURS).find((x) => x.label.toLowerCase() === String(c).toLowerCase());
    return hit ? { value: Object.keys(COLOURS).find((k) => COLOURS[k] === hit), label: hit.label, hex: hit.hex } : null;
  };
  const SWATCH_SIZE = { sm: ' hk-swatches--sm', md: '', lg: ' hk-swatches--lg' };
  function swatchesHTML(list, o = {}) {
    const named = (c) => { const label = c && typeof c === 'object' ? c.label : c; return label ? { ...(typeof c === 'object' ? c : {}), value: (c && (c.value || c.id)) || String(label).toLowerCase().replace(/\s+/g, '-'), label: String(label) } : null; };
    const cols = (list || []).map((c) => colourOf(c) || named(c)).filter(Boolean);
    if (!cols.length) return '';
    const shown = o.max ? cols.slice(0, o.max) : cols;
    const extra = cols.length - shown.length;
    const sel = o.selected;
    const focusable = shown.find((c) => c.value === sel && !c.disabled) || shown.find((c) => !c.disabled);
    const btn = (c) => {
      const note = c.disabled ? ' (unavailable)' : c.stock === 'out' ? ' (out of stock)' : '';
      return `<button type="button" class="hk-swatch${c.hex ? '' : ' hk-swatch--text'}" role="radio" aria-checked="${c.value === sel}" aria-label="${escapeHTML(c.label + note)}" data-colour="${escapeHTML(c.value)}"${c.stock ? ` data-stock="${c.stock}"` : ''}${c.disabled ? ' aria-disabled="true"' : ''} tabindex="${c === focusable ? 0 : -1}">${c.hex ? `<span class="hk-swatch__dot" style="--swatch:${c.hex}"></span>` : `<span class="hk-swatch__name">${escapeHTML(c.label)}</span>`}</button>`;
    };
    return `<div class="hk-swatches${SWATCH_SIZE[o.size || 'md']}" role="radiogroup" aria-label="${escapeHTML(o.label || 'Colour')}"${o.attrs ? ` ${o.attrs}` : ''}>${shown.map(btn).join('')}</div>${extra ? `<span class="hk-swatches__more">+${extra}<span class="sr-only"> ${o.moreText || 'more colours on the product page'}</span></span>` : ''}`;
  }
  const swatchDot = (c, size = 'xs') => { const x = colourOf(c); return x && x.hex ? `<span class="hk-swatch__dot${size === 'xs' ? ' hk-swatch__dot--xs' : ''}" style="--swatch:${x.hex}" aria-hidden="true"></span>` : ''; };

  const ATTR_LONG = 56;
  function attrsHTML(items, o = {}) {
    const rows = (items || []).filter((x) => x && x.label && ((x.colours && x.colours.length) || String(x.value == null ? '' : x.value).trim()));
    if (!rows.length && !o.title) return '';
    const cell = (x) => {
      const txt = String(x.value == null ? '' : x.value).trim();
      const long = !(x.colours && x.colours.length) && (Math.max(txt.length, String(x.note || '').length) > ATTR_LONG || txt.includes('\n'));
      const val = x.colours && x.colours.length
        ? x.colours.map((c) => `<span class="hk-attrs__colour">${swatchDot(c.id)}${escapeHTML(c.label)}${c.note ? ` ${escapeHTML(c.note)}` : ''}</span>`).join(' ')
        : `<bdi>${escapeHTML(txt)}</bdi>`; 
      return `<div class="hk-attrs__item${long ? ' hk-attrs__item--long' : ''}"><dt>${x.labelColour ? swatchDot(x.labelColour) : ''}${escapeHTML(x.label)}</dt><dd${x.attrs ? ` ${x.attrs}` : ''}>${val}${x.note ? `<span class="hk-attrs__note"><bdi>${escapeHTML(x.note)}</bdi></span>` : ''}</dd></div>`;
    };
    if (o.cells) return rows.map(cell).join('');
    return `<div class="hk-attrs">${o.title ? `<p class="hk-attrs__title">${escapeHTML(o.title)}${o.code ? ` <span class="hk-attrs__code">${escapeHTML(o.code)}</span>` : ''}</p>` : ''}${rows.length ? `<dl class="hk-attrs__grid">${rows.map(cell).join('')}</dl>` : ''}</div>`;
  }

  function lineRowHTML(o) {
    const more = `${o.nameId}-more`;
    const facts = (o.facts || []).filter(Boolean).map((x) => `<span>${x}</span>`).join('');
    const tools = `${o.panel ? `<li><button type="button" class="hk-cart-line__action hk-cart-line__more" data-hk-line-more aria-expanded="${o.open ? 'true' : 'false'}" aria-controls="${more}">Details<span class="sr-only">: ${escapeHTML(o.name)}</span><span class="material-symbols-rounded" aria-hidden="true">expand_more</span></button></li>` : ''}${o.actions || ''}`;
    return `<li class="hk-cart-line${o.isStatic ? ' hk-cart-line--static' : ''}"${o.id ? ` id="${o.id}"` : ''}${o.attrs ? ` ${o.attrs}` : ''} aria-labelledby="${o.nameId}">
      <div class="hk-cart-line__grid">
        <div class="hk-cart-line__media"><img src="${o.img}" alt="" width="56" height="56" loading="lazy" decoding="async"></div>
        <div class="hk-cart-line__info"><h3 class="hk-cart-line__name" id="${o.nameId}">${o.href ? `<a href="${o.href}">${escapeHTML(o.name)}</a>` : escapeHTML(o.name)}</h3>${facts ? `<p class="hk-cart-line__facts">${facts}</p>` : ''}${o.note ? `<p class="hk-cart-line__ship" data-demo>${o.note}</p>` : ''}</div>
        ${o.qty ? `<div class="hk-cart-line__qty">${o.qty}</div>` : ''}
        <div class="hk-cart-line__price"><p class="hk-cart-line__total">${o.total}</p>${o.each ? `<p class="hk-cart-line__each">${o.each}</p>` : ''}</div>
        ${tools ? `<ul class="hk-cart-line__actions" role="list">${tools}</ul>` : ''}
        ${o.issues || ''}
        ${o.panel ? `<div class="hk-cart-line__panel" id="${more}"${o.open ? '' : ' hidden'}>${o.panel}</div>` : ''}
      </div>
    </li>`;
  }
  const lineMore = (btn, open) => { const p = document.getElementById(btn.getAttribute('aria-controls')); if (!p) return; btn.setAttribute('aria-expanded', String(open)); p.hidden = !open; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hk-line-more]'); if (b) lineMore(b, b.getAttribute('aria-expanded') !== 'true'); });

  const BADGES = {
    'new-arrival': ['new', 'New arrival'], new: ['new', 'New arrival'], 'best-seller': ['bestseller', 'Best seller'],
    clearance: ['clearance', 'Clearance'], outlet: ['outlet', 'Outlet'],
  };
  const BADGE_ORDER = ['clearance', 'outlet', 'new-arrival', 'new', 'best-seller'];
  const BADGE_MAX = 2;
  function badgesHTML(keys, cls = '') {
    const list = [...new Set([].concat(keys || []).filter((k) => BADGES[k]).map((k) => (k === 'new' ? 'new-arrival' : k)))]
      .sort((a, b) => BADGE_ORDER.indexOf(a) - BADGE_ORDER.indexOf(b)).slice(0, BADGE_MAX);
    if (!list.length) return '';
    return `<div class="hk-shop-card__badges${cls ? ` ${cls}` : ''}">${list.map((k) => `<span class="hk-shop-card__badge hk-shop-card__badge--${BADGES[k][0]}">${BADGES[k][1]}</span>`).join('')}</div>`;
  }

  const ATTR_TAGS = {
    'eco-friendly': ['eco', 'Eco-friendly', 'Made with lower-impact materials or processes'],
    recycled: ['recycling', 'Recycled material', 'Made with recycled material'],
    natural: ['forest', 'Natural material', 'Made from a natural material such as cork, bamboo or jute'],
    organic: ['spa', 'Organic material', 'Made with organic material'],
  };
  let attrSeq = 0;
  function attrTagsHTML(keys, place = 'media') {
    const list = [...new Set([].concat(keys || []))].filter((k) => ATTR_TAGS[k]);
    if (!list.length) return '';
    return `<ul class="hk-attr-tags hk-attr-tags--${place}" role="list" aria-label="Product attributes">${list.map((k) => {
      const [ic, name, tip] = ATTR_TAGS[k]; const id = `hk-attr-${++attrSeq}`;
      return `<li class="hk-tooltip-wrap hk-attr-tags__item"><span class="hk-attr-tag" tabindex="0" role="img" aria-label="${name}" aria-describedby="${id}">${icon(ic)}</span><span class="hk-tooltip hk-attr-tags__tip" role="tooltip" id="${id}"><strong>${name}</strong> · ${tip}</span></li>`;
    }).join('')}</ul>`;
  }

  const aed = (v) => `AED ${Number(v).toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const pricesHidden = (p) => { try { if (sessionStorage.getItem('hk-proto-prices') === 'login' && ['', 'guest', 'expired'].includes(sessionStorage.getItem('hk-proto-account') || '')) return true; } catch (e) { return false; } return !!(p && p.sku && window.HK_SETTINGS && !window.HK_SETTINGS.can('craftPrice') && lineKey(p) === 'made'); };
  const loginHref = (to) => `login.html?next=${encodeURIComponent(to || `${location.pathname.split('/').pop() || 'index.html'}${location.search}`)}`;
  const loginPriceHTML = (to) => `<p class="hk-price hk-price--request hk-price--login"><a class="hk-link" href="${loginHref(to)}">Log in for price</a></p>`;
  const exVat = () => (window.HK && HK.commerce ? !HK.commerce.vatIncl() : (() => { try { return ['b2b', 'reseller', 'pending', 'pending-reseller'].includes(sessionStorage.getItem('hk-proto-account') || ''); } catch (e) { return false; } })());
  const vatLabel = () => (exVat() ? 'Excl. VAT' : 'Incl. VAT');
  const netOf = (v) => (v == null || !exVat() ? v : Math.round((v / 1.05) * 100) / 100);
  function priceHTML(pr) {
    if (pricesHidden()) return loginPriceHTML();
    const p0 = pr || { type: 'request' };
    const p = { ...p0, value: netOf(p0.value), was: netOf(p0.was), note: [p0.note, exVat() && p0.value != null && p0.type !== 'configure' ? 'excl. VAT' : ''].filter(Boolean).join(' · ') };
    if (p.type === 'request' || p.value == null && p.type !== 'configure') return '<p class="hk-price hk-price--request"><span class="hk-price__now">Price on request</span></p>';
    if (p.type === 'configure') return '<p class="hk-price hk-price--request"><span class="hk-price__now">Configure for price</span></p>';
    const from = p.type === 'from' || p.type === 'tiered' ? '<span class="hk-price__from">From</span> ' : '';
    const was = p.type === 'promo' && p.was ? ` <s class="hk-price__was"><span class="sr-only">Was </span>${aed(p.was)}</s>` : '';
    const unit = p.unit ? ` <span class="hk-price__unit">${escapeHTML(p.unit)}</span>` : '';
    const noteText = [p.low != null && p.low < p.value ? `As low as ${aed(p.low)}` : '', p.note ? escapeHTML(p.note) : ''].filter(Boolean).join(' · ');
    const note = noteText ? `<span class="hk-price__note">${noteText}</span>` : '';
    return `<p class="hk-price hk-price--${p.type || 'fixed'}">${from}<span class="hk-price__now">${p.type === 'promo' ? '<span class="sr-only">Now </span>' : ''}${aed(p.value)}</span>${was}${unit}${note}</p>`;
  }

  const STOCK = { in: ['in', 'In stock'], low: ['low', 'Limited stock'], mto: ['mto', 'Made to order'], quote: ['sourced', 'Sourced to order'], sourced: ['sourced', 'Sourced to order'], out: ['out', 'Out of stock'] };
  function stockHTML(s) {
    let o = typeof s === 'object' && s ? s : { key: s };
    if (o.key === 'low' && !signedIn()) o = { ...o, key: 'in' };
    const [cls, txt] = STOCK[o.key] || STOCK.in;
    return `<span class="hk-stock hk-stock--${cls}"><span class="hk-stock__text">${o.detail ? `<span class="hk-stock__variant">${escapeHTML(o.detail)}:</span> ` : ''}${cls === 'sourced' && !o.detail ? 'Sourced<span class="hk-stock__more"> to order</span>' : o.detail ? txt.charAt(0).toLowerCase() + txt.slice(1) : txt}${o.qty ? ` <span class="hk-stock__qty">(${Number(o.qty).toLocaleString('en-US')} available)</span>` : ''}</span></span>`;
  }

  const icon = (n) => `<span class="material-symbols-rounded" aria-hidden="true">${n}</span>`;
  function actionHTML(a, name) {
    const n = escapeHTML(name);
    if (a.kind === 'cart' && pricesHidden()) a = { ...a, kind: 'quote' };
    if (a.kind === 'details') return `<a class="hk-shop-card__cta" href="${a.href}"><span data-label>View details</span><span class="sr-only"> of ${n}</span></a>`;
    if (a.kind === 'customise') return `<a class="hk-shop-card__cta" href="${a.href}"><span data-label>Configure product</span></a>`;
    if (a.kind === 'similar') return `<a class="hk-shop-card__cta hk-shop-card__cta--quote" href="${escapeHTML(a.href)}"><span data-label>See similar products</span><span class="sr-only"> to ${n}</span></a>`;
    if (a.kind === 'alternatives') return `<a class="hk-shop-card__cta hk-shop-card__cta--quote" href="${a.href}"><span data-label>View alternatives</span></a>`;
    if (a.kind === 'select') return a.href ? `<a class="hk-shop-card__cta hk-shop-card__cta--quote" href="${a.href}"><span data-label>Select options</span></a>` : `<button type="button" class="hk-shop-card__cta hk-shop-card__cta--quote"${a.attrs ? ` ${a.attrs}` : ''}><span data-label>Select options</span></button>`;
    if (a.kind === 'sample') {
      const note = a.note ? `<p class="hk-shop-card__sample-note${a.noteAlert ? ' is-alert' : ''}" id="${a.noteId}">${escapeHTML(a.note)}</p>` : '';
      const desc = a.note ? ` aria-describedby="${a.noteId}"` : '';
      if (a.qty > 0) return `<div class="hk-stepper hk-shop-card__stepper"><button type="button" class="hk-stepper__btn" data-sk-step="down" aria-label="${escapeHTML(a.decLabel)}">${icon(a.qty === 1 ? 'delete' : 'remove', 'icon-20')}</button><input class="hk-stepper__input" type="number" inputmode="numeric" min="0" max="${a.max}" step="1" value="${a.qty}" aria-label="${escapeHTML(a.qtyLabel)}" data-sk-qty${desc}><button type="button" class="hk-stepper__btn" data-sk-step="up" aria-label="${escapeHTML(a.incLabel)}"${a.atMax ? ' aria-disabled="true"' : ''}>${icon('add', 'icon-20')}</button></div>${note}`;
      return `<button type="button" class="hk-shop-card__cta hk-shop-card__cta--quote hk-shop-card__cta--sample" data-name="${n}" data-sk-add${a.disabled ? ' aria-disabled="true"' : ''}${desc}><span data-label>${escapeHTML(a.label || 'Add sample')}</span></button>${note}`;
    }
    if (a.kind === 'quote') return `<button type="button" class="hk-shop-card__cta hk-shop-card__cta--quote" data-hk-request-quote data-name="${n}" aria-pressed="false"><span data-label>Request a quote</span>${icon('request_quote')}</button>`;
    return `<button type="button" class="hk-shop-card__cta" data-hk-add-cart data-name="${n}" aria-pressed="false"><span data-label>Add to cart</span>${icon('add_shopping_cart')}</button>`;
  }

  const cardAction = (p) => (p.action && ['sample', 'similar'].includes(p.action.kind) ? p.action : { kind: 'details', href: (p.action && p.action.kind === 'details' && p.action.href) || p.href || '#' });
  const signedIn = () => { try { return !['', 'guest', 'expired'].includes(sessionStorage.getItem('hk-proto-account') || ''); } catch (e) { return false; } };
  const accountLinks = () => document.querySelectorAll('[data-hk-account-link]').forEach((a) => {
    if (!a.dataset.hkAccountLink) a.dataset.hkAccountLink = a.getAttribute('href');
    const page = a.dataset.hkAccountLink; a.setAttribute('href', signedIn() ? page : `login.html?next=${encodeURIComponent(page)}`);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', accountLinks); else accountLinks();
  window.addEventListener('pageshow', accountLinks); document.addEventListener('pointerdown', accountLinks, true); document.addEventListener('focusin', accountLinks);
  document.addEventListener('click', (e) => {
    const sw = e.target.closest && e.target.closest('.hk-shop-card .hk-swatch[data-colour]');
    const card = sw && sw.closest('.hk-shop-card:not(.hk-plp-card)'); if (!card) return;
    card.querySelectorAll('.hk-shop-card__name a, a.hk-shop-card__cta').forEach((a) => {
      const raw = a.getAttribute('href') || ''; if (!/^product\.html\?/.test(raw)) return;
      const q = new URLSearchParams(raw.split('?')[1]); q.set('colour', sw.dataset.colour); a.setAttribute('href', `product.html?${q}`);
    });
  });
  const CARD_SWATCH_MAX = { compact: 4, standard: 5, expanded: 6 };
  const withLow = (p) => {
    const cm = window.HK.commerce;
    if (!cm || !p.sku || !p.price || p.price.value == null) return p.price;
    const low = cm.lowest({ ...cm.record(p.sku), sku: p.sku, price: p.price.value });
    return low == null ? p.price : { ...p.price, low };
  };
  const LINES = (window.HK_SETTINGS && window.HK_SETTINGS.LINES) || {};
  const stockKeyOf = (p) => (p.stock && typeof p.stock === 'object' ? p.stock.key : p.stock) || 'in';
  function catalogueRecord(sku) {
    const C = window.HK_CATALOGUE; const cat = C && C.products && sku ? C.products.find((x) => x.sku === sku) : null;
    if (cat && !cat.ptype && C.enrich && !C.cardEnriched) { C.cardEnriched = true; C.enrich(); }
    return cat;
  }
  function lineKey(p, rec = catalogueRecord(p.sku) || {}) {
    const key = stockKeyOf(p);
    return p.ptype || rec.ptype || (rec.cat === 'gift-sets' || p.category === 'Gift sets' ? 'set' : key === 'mto' ? 'made' : ['sourced', 'quote'].includes(key) ? 'sourced' : 'ready');
  }
  function madeLead(sku) {
    const rec = catalogueRecord(sku) || {}; if (lineKey({ sku }, rec) !== 'made') return '';
    const det = ((((window.HK_PRODUCTS || {}).details || {})[sku] || {}).quantity || {}).tiers || []; const d = det.flatMap((t) => String(t.production || '').match(/\d+/g) || []).map(Number);
    const a = Math.min(...d); const b = Math.max(...d);
    return d.length ? `${a === b ? a : `${a}–${b}`} working days` : rec.leadDays ? `about ${rec.leadDays} days` : '';
  }
  function lineTagHTML(p, cls = '') {
    const rec = catalogueRecord(p.sku) || {}; const k = lineKey(p, rec);
    if (!LINES[k] || (k === 'ready' && [stockKeyOf(p), rec.stock].includes('out'))) return '';
    return `<span class="hk-line-tag hk-line-tag--${k}${cls ? ` ${cls}` : ''}"><span class="sr-only">, product line </span>${escapeHTML(LINES[k])}</span>`;
  }
  const sourcedOut = (p) => !!window.HK_SETTINGS && !window.HK_SETTINGS.can('quote') && ['sourced', 'quote'].includes(p.stock ? stockKeyOf(p) : (catalogueRecord(p.sku) || {}).stock);
  function similarHref(sku) {
    const C = window.HK_CATALOGUE; const p = catalogueRecord(sku); if (!p) return 'products.html';
    const has = (f) => C.products.some((x) => x.sku !== sku && ['in', 'mto'].includes(x.stock) && f(x));
    const q = new URLSearchParams({ category: p.cat });
    if (p.sub && has((x) => x.cat === p.cat && x.sub === p.sub)) q.set('sub', p.sub);
    return `products.html?${q}&stock=${p.cat === 'gift-sets' ? 'set' : 'in,mto'}`;
  }
  function cardFacts(p) {
    const cm = window.HK && window.HK.commerce; const cat = catalogueRecord(p.sku);
    const rec = (cm && p.sku && cm.record(p.sku)) || cat || {};
    const min = p.min != null ? p.min : rec.moq && typeof rec.moq === 'object' && cm && cm.minQty ? cm.minQty(rec) : rec.minQty;
    const days = p.leadDays != null ? p.leadDays : rec.leadDays;
    return { min: Number(min) || 0, days, ready: lineKey(p, rec) === 'ready', kit: lineKey(p, rec) === 'set' };
  }
  function cardPriceHTML(pr, sample) {
    if (pricesHidden()) return loginPriceHTML();
    const p0 = pr || { type: 'request' };
    const value = netOf(p0.value); const was = netOf(p0.was);
    if (p0.type === 'configure' || p0.type === 'request' || value == null) return '<p class="hk-price hk-price--request"><span class="hk-price__from">Price</span> <span class="hk-price__now">On request</span></p>';
    const promo = p0.type === 'promo' && was > value;
    const from = p0.type === 'from' || p0.type === 'tiered' ? '<span class="hk-price__from">From</span> ' : '';
    const second = promo ? ` <s class="hk-price__was"><span class="sr-only">Was </span>${aed(was)}</s>`
      : p0.low != null && p0.low < value ? ` <span class="hk-price__low">As low as <b>${aed(p0.low)}</b></span>` : '';
    const unit = p0.unit ? ` <span class="hk-price__unit">${escapeHTML(p0.unit)}</span>` : '';
    const save = promo ? Math.floor(((was - value) / was) * 100) : 0;
    const text = [sample || p0.printed ? '' : 'Excl. printing', p0.note ? escapeHTML(p0.note) : ''].filter(Boolean).join(' · ');
    const note = text || save ? `<p class="hk-shop-card__note">${text ? `<span>${text}</span>` : ''}${save ? `<span class="hk-shop-card__save">Save ${save}%</span>` : ''}</p>` : '';
    return `<p class="hk-price hk-price--${p0.type || 'fixed'}">${from}<span class="hk-price__now">${promo ? '<span class="sr-only">Now </span>' : ''}${aed(value)}</span>${second}${unit} <span class="hk-vat">${vatLabel()}</span></p>${note}`;
  }
  function cardStockHTML(s, days) {
    let o = s && typeof s === 'object' ? s : { key: s || 'in' };
    if (['in', 'low'].includes(o.key) && (!window.HK_SETTINGS || window.HK_SETTINGS.on('lineTag'))) return '';
    if (o.key === 'low' && !signedIn()) o = { ...o, key: 'in' }; 
    const [cls, txt] = STOCK[o.key] || STOCK.in;
    const label = (cls === 'mto' || cls === 'sourced') && days ? `${txt}<span class="hk-stock__days" data-sample> · ${days} days</span>` : txt;
    return `<span class="hk-stock hk-stock--${cls}"><span class="hk-stock__text">${o.detail ? `<span class="hk-stock__variant">${escapeHTML(o.detail)}:</span> ` : ''}${label}</span></span>`;
  }
  function productCard(p, o = {}) {
    const v = o.variant || 'standard';
    const locked = !!(p.sku && window.HK_SETTINGS && HK_SETTINGS.canOpen && !HK_SETTINGS.canOpen(p.sku)); 
    const id = o.id || `pc-${String(p.sku).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const name = escapeHTML(p.name); const sample = !!(p.action && p.action.kind === 'sample');
    const tag = lineTagHTML(p, 'hk-shop-card__type'); const gone = !sample && sourcedOut(p);
    if (gone) p = { ...p, stock: 'out', action: { kind: 'similar', href: similarHref(p.sku) } };
    const f = cardFacts(p); 
    const sw = p.colours && p.colours.length > 1
      ? `<div class="hk-shop-card__swatches">${swatchesHTML(p.colours, { size: 'sm', label: `Colour for ${p.name}`, selected: p.selected, max: o.swatchMax || CARD_SWATCH_MAX[v], attrs: o.swatchAttrs })}</div>` : '';
    const wish = o.wishlist === false ? '' : `<button type="button" class="hk-shop-card__action" data-hk-wishlist data-name="${name}" aria-pressed="${!!(o.wishlist && o.wishlist.pressed)}" aria-label="Save ${name} to wishlist"${o.wishlist && o.wishlist.attrs ? ` ${o.wishlist.attrs}` : ''}>${icon('favorite')}</button>`;
    const cmp = o.compare ? `<button type="button" class="hk-shop-card__action" aria-pressed="${!!o.compare.pressed}" aria-label="${o.compare.pressed ? 'Remove' : 'Add'} ${name} ${o.compare.pressed ? 'from' : 'to'} compare"${o.compare.attrs ? ` ${o.compare.attrs}` : ''}>${icon('compare_arrows')}</button>` : '';
    const qv = o.quickview ? `<button type="button" class="hk-shop-card__action" data-hk-quickview data-name="${name}" aria-label="Quick view: ${name}">${icon('center_focus_weak')}</button>` : '';
    const img = (src, alt) => `<img class="hk-shop-card__img${alt ? ' hk-shop-card__img--alt' : ''}" src="${src}" alt="" width="413" height="488" loading="lazy" decoding="async">`;
    const attrs = o.attrTags === false ? '' : attrTagsHTML(p.attrs, o.attrTags || 'media');
    return `<li class="hk-shop-card hk-shop-card--v5 hk-shop-card--${v} hk-shop-card--tags-${o.tagStyle || 'ribbon'}${o.cls ? ` ${o.cls}` : ''}${locked ? ' is-locked' : ''}" data-sku="${escapeHTML(p.sku)}" aria-labelledby="${id}"${o.attrs ? ` ${o.attrs}` : ''}>
      <div class="hk-shop-card__media${p.alt ? ' has-alt' : ''}${o.mediaCls ? ` ${o.mediaCls}` : ''}">
        ${badgesHTML(p.badges)}
        ${img(p.img)}${p.alt ? img(p.alt, true) : ''}
        ${attrs}
        <span class="hk-shop-card__fallback" aria-hidden="true">${icon('image_not_supported')}Image unavailable</span>
        ${wish || cmp || qv ? `<div class="hk-shop-card__actions">${qv}${wish}${cmp}</div>` : ''}
      </div>
      <div class="hk-shop-card__body">
        ${p.sku ? `<p class="hk-shop-card__code"><span class="hk-shop-card__sku"><span class="sr-only">Product code </span>${escapeHTML(p.sku)}${p.brand ? ` <span class="hk-shop-card__brand">· ${escapeHTML(p.brand)}</span>` : ''}</span>${tag}</p>` : ''}
        <h3 class="hk-shop-card__name" id="${id}"><a href="${p.href || '#'}"${o.nameAttrs ? ` ${o.nameAttrs}` : ''}>${name}</a></h3>
        ${sw}
        <div class="hk-shop-card__buy"${gone ? ' hidden' : ''}>${gone ? '' : pricesHidden(p) ? loginPriceHTML(p.href && p.href !== '#' ? p.href : '') : cardPriceHTML(withLow(p.price && p.price.type === 'fixed' && !p.price.unit && lineKey(p, catalogueRecord(p.sku) || {}) === 'set' ? { ...p, price: { ...p.price, unit: 'per set' } } : p), sample)}</div>
        <div class="hk-shop-card__facts">${(f.min > 1 || f.ready || f.kit) && !sample && !gone ? `<p class="hk-shop-card__min">${icon('package_2')}Min. ${Math.max(f.min, 1).toLocaleString('en-US')} ${f.kit ? (f.min > 1 ? 'sets' : 'set') : f.min > 1 ? 'pcs' : 'pc'}</p>` : ''}${cardStockHTML(p.stock, f.days)}</div>
        <div class="hk-shop-card__cta-wrap"${o.ctaAttrs ? ` ${o.ctaAttrs}` : ''}>${actionHTML(cardAction(p), p.actionName || p.name)}</div>
      </div>
    </li>`;
  }
  function lockedSku(href) {
    const S = window.HK_SETTINGS; if (!S || !S.canOpen || !href) return null;
    let u; try { u = new URL(href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    const page = u.pathname.split('/').pop();
    const sku = page === 'product.html' ? (u.searchParams.get('sku') || 'HK91') : page === 'gift-set.html' ? u.searchParams.get('sku') : null;
    return sku && !S.canOpen(sku) ? sku : null;
  }
  function lockedMenu(a) {
    const S = window.HK_SETTINGS; if (!S || !S.on || !S.on('reviewOnly') || !a.closest('.hk-header')) return false;
    let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return false; }
    if (u.origin !== location.origin || u.pathname.split('/').pop() !== 'products.html') return false;
    const q = u.searchParams; const cat = q.get('category'); const sub = q.get('sub');
    if (!cat || [...q.keys()].some((k) => k !== 'category' && k !== 'sub')) return true;
    const P = (window.HK_CATALOGUE && HK_CATALOGUE.products) || [];
    return !S.REVIEW_SKUS.some((sku) => { const p = P.find((x) => x.sku === sku); return p && p.cat === cat && (!sub || p.sub === sub); });
  }
  const blockLocked = (e) => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const product = !!lockedSku(a.getAttribute('href')); if (!product && !lockedMenu(a)) return;
    e.preventDefault(); e.stopPropagation();
    if (e.type === 'click') toast(`This ${product ? 'product' : 'section'} is not part of the current review. Open the bottle, T-shirt, lanyard, gift set or sample kit.`);
  };
  document.addEventListener('click', blockLocked, true);
  document.addEventListener('auxclick', blockLocked, true);

  document.addEventListener('error', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('hk-shop-card__img')) t.closest('.hk-shop-card__media').classList.add('is-broken'); }, true);

  const GIFTMATES = {
    'mrs-portrait': [192, 192], 'mr-portrait': [192, 192], 'mrs-waist': [251, 440], 'mrs-standing': [178, 560],
    'mr-standing': [173, 560], 'mr-computer': [600, 567], 'mr-phone': [257, 440], 'couple-standing': [375, 640],
    'mr-question': [243, 480], 'couple-hands': [409, 560], 'mr-phone-portrait': [192, 192],
  };
  const WA_NUMBER = '971521294390';
  const waHref = (text = 'Hello HAK Plus, I\'d like help with corporate gifts.') => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  function giftmateHTML(pose, size = 'avatar', o = {}) {
    const d = GIFTMATES[pose]; if (!d) return '';
    return `<img class="hk-giftmate hk-giftmate--${size}${o.hideSm ? ' hk-giftmate--hide-sm' : ''}${o.cls ? ` ${o.cls}` : ''}" src="assets/images/giftmates/${pose}.webp" alt="${escapeHTML(o.alt || '')}" width="${d[0]}" height="${d[1]}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async">`;
  }
  const giftmateMotion = (pose = 'thumbs-up', size = 'feature') => {
    const f = pose === 'gifts' ? 'giftmate' : 'giftmate-thumbs-up';
    return `<picture class="hk-giftmate-motion hk-giftmate-motion--${size}"><source media="(prefers-reduced-motion: reduce)" srcset="assets/images/brand/${f}-still.webp?v=2"><img src="assets/images/brand/${f}-animated.webp?v=2" alt="" width="660" height="660"></picture>`;
  };
  const printSheet = (sheet, dlg) => {
    const out = document.createElement('div'); out.className = 'hk-share-print'; out.append(sheet.cloneNode(true));
    if (dlg) closeDialog(dlg);
    document.body.append(out); document.body.classList.add('hk-printing-share');
    const end = () => { document.body.classList.remove('hk-printing-share'); out.remove(); window.removeEventListener('afterprint', end); };
    window.addEventListener('afterprint', end); window.print(); setTimeout(end, 1000);
  };
  let assistSeq = 0;
  function assistHTML(o) {
    const id = `hk-assist-${++assistSeq}`;
    const wa = !o.href;
    const href = o.href || waHref(o.message);
    return `<div class="hk-assist hk-assist--${o.variant || 'inline'}${o.cls ? ` ${o.cls}` : ''}" role="group" aria-labelledby="${id}"${o.attrs ? ` ${o.attrs}` : ''}>
      <span class="hk-assist__figure">${giftmateHTML(o.pose || 'mrs-portrait', o.variant === 'sidebar' ? 'sidebar' : 'avatar')}</span>
      <div class="hk-assist__body">
        <p class="hk-assist__title" id="${id}"${o.titleAttrs ? ` ${o.titleAttrs}` : ''}>${escapeHTML(o.title)}</p>
        ${o.text ? `<p class="hk-assist__text"${o.textAttrs ? ` ${o.textAttrs}` : ''}>${escapeHTML(o.text)}</p>` : ''}
        <a class="hk-link--editorial hk-assist__cta" href="${escapeHTML(href)}"${wa ? ' target="_blank" rel="noopener"' : ''}${o.ctaAttrs ? ` ${o.ctaAttrs}` : ''}>${escapeHTML(o.cta || 'Chat with our team')}${wa ? '<span class="sr-only"> on WhatsApp (opens in a new tab)</span>' : ''}<span class="material-symbols-rounded icon-dir" aria-hidden="true">arrow_forward</span></a>
      </div>
    </div>`;
  }

  const PHONE_BAR_MQ = '(max-width: 767.98px)';
  const TYPING = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]):not([type="color"]):not([type="file"]), textarea, [contenteditable="true"]';
  function phoneBar(o) {
    const mq = window.matchMedia(PHONE_BAR_MQ);
    const body = document.body; const rootStyle = document.documentElement.style;
    const bar = document.createElement('div');
    bar.className = 'hk-phonebar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', o.name); bar.hidden = true;
    bar.innerHTML = '<p class="hk-phonebar__figure"></p>';
    body.appendChild(bar);
    const fig = bar.firstElementChild; let ctl = null; let last = '';
    const watchEl = () => (o.watch ? o.watch() : o.action());
    const shown = (el) => !!el && el.getClientRects().length > 0;
    const paint = () => {
      const main = o.action(); if (!main) return;
      const f = (o.figure && o.figure()) || {};
      const ic = main.querySelector('.material-symbols-rounded');
      const text = Array.from(main.childNodes).filter((n) => n !== ic && !(n.classList && n.classList.contains('sr-only'))).map((n) => n.textContent).join('').trim();
      const tag = main.tagName === 'A' ? 'a' : 'button';
      const accent = main.classList.contains('hk-btn--accent');
      const off = main.disabled || main.getAttribute('aria-disabled') === 'true';
      const key = JSON.stringify([f, ic && ic.textContent, text, tag, accent, off, main.getAttribute('href')]);
      if (key === last) return; last = key;
      fig.innerHTML = f.html != null ? `<span class="hk-phonebar__status${f.ready ? ' is-ready' : ''}">${f.html}</span>`
        : `<span class="hk-phonebar__label">${escapeHTML(f.label || '')}</span><span class="hk-phonebar__value${f.muted ? ' is-muted' : ''}"${f.proto ? ' data-demo' : ''}>${escapeHTML(f.value || '')}</span>`;
      fig.hidden = f.html == null && !f.label && !f.value;
      if (!ctl || ctl.tagName.toLowerCase() !== tag) {
        const next = document.createElement(tag);
        if (tag === 'button') next.type = 'button';
        if (ctl) ctl.replaceWith(next); else bar.appendChild(next);
        ctl = next;
      }
      ctl.className = `hk-btn hk-btn--lg hk-phonebar__go${accent ? ' hk-btn--accent' : ''}`;
      ctl.innerHTML = `${ic ? `<span class="material-symbols-rounded" aria-hidden="true">${escapeHTML(ic.textContent)}</span>` : ''}<span>${escapeHTML(text)}</span>`;
      if (tag === 'a') ctl.setAttribute('href', main.getAttribute('href') || '#');
      if (tag === 'button') ctl.disabled = !!main.disabled;
      if (main.getAttribute('aria-disabled') === 'true') ctl.setAttribute('aria-disabled', 'true'); else ctl.removeAttribute('aria-disabled');
    };
    const headerBottom = () => { const h = $('.hk-header'); return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0; };
    const typing = () => { const a = document.activeElement; return !!a && !bar.contains(a) && a.matches(TYPING); };
    const want = () => {
      if (!mq.matches || body.classList.contains('has-cookie-bar') || typing()) return false;
      const main = o.action(); const w = watchEl();
      if (!shown(main) || !shown(w)) return false;
      const r = w.getBoundingClientRect(); const top = headerBottom();
      return o.mode === 'offscreen' ? r.bottom <= top || r.top >= innerHeight : r.bottom <= top;
    };
    const measure = () => { if (!bar.hidden && bar.offsetHeight) rootStyle.setProperty('--hk-phonebar-h', `${bar.offsetHeight}px`); };
    let raf = 0;
    const update = () => {
      raf = 0;
      body.classList.toggle('hk-phonebar-page', mq.matches);
      const on = want();
      if (on) paint();
      if (bar.hidden === on) { bar.hidden = !on; body.classList.toggle('has-phonebar', on); measure(); }
    };
    const soon = () => { if (!raf) raf = requestAnimationFrame(update); };
    bar.addEventListener('click', (e) => {
      if (!ctl || !ctl.contains(e.target)) return;
      const main = o.action(); if (!main) return;
      e.preventDefault(); main.click();
    });
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    if (mq.addEventListener) mq.addEventListener('change', soon);
    document.addEventListener('focusin', soon); document.addEventListener('focusout', soon);
    new MutationObserver(soon).observe(body, { attributes: true, attributeFilter: ['class'] });
    if (o.observe) new MutationObserver(() => { last = ''; soon(); }).observe(o.observe, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'class'] });
    if (window.ResizeObserver) new ResizeObserver(measure).observe(bar);
    update();
    return { update: () => { last = ''; soon(); }, el: bar };
  }

  window.HK = Object.assign(window.HK || {}, { init, toast, openDialog, closeDialog, setLoading, setDisclosure, store, escapeHTML,
    colours: COLOURS, colourOf, swatchesHTML, swatchDot, attrsHTML, lineRowHTML, lineMore, badgesHTML, attrTagsHTML, priceHTML, vatLabel, stockHTML, actionHTML, productCard, lineKey, lineTagHTML, sourcedOut, similarHref, aed,
    giftmates: GIFTMATES, giftmateHTML, giftmateMotion, printSheet, assistHTML, waHref, checkFields, pricesHidden, loginPriceHTML, loginHref, madeLead, phoneBar,
    wishlist: savedList('hk-plp-wishlist'), compare: savedList('hk-plp-compare') });
  const labelWhatsApp = () => document.querySelectorAll('.hk-whatsapp').forEach((a) => {
    if (a.querySelector('.hk-whatsapp__label')) return;
    a.insertAdjacentHTML('beforeend', `<span class="hk-whatsapp__label" aria-hidden="true">${giftmateHTML('mrs-portrait', 'avatar')}Chat with your Giftmate</span>`);
  });
  const HINT_SEL = '.hk-tiers-wrap, .hk-tabs__list, [data-hk-scroll-hint]';
  const hint = (el) => {
    const max = el.scrollWidth - el.clientWidth; const x = Math.abs(el.scrollLeft);
    el.classList.toggle('is-scrollable', max > 2); el.classList.toggle('is-start', x <= 2); el.classList.toggle('is-end', x >= max - 2);
  };
  const hintAll = () => document.querySelectorAll(HINT_SEL).forEach(hint);
  HK.scrollHint = hintAll;
  document.addEventListener('scroll', (e) => { const t = e.target; if (t instanceof Element && t.matches(HINT_SEL)) hint(t); }, true);
  let hintT; const hintSoon = () => { clearTimeout(hintT); hintT = setTimeout(hintAll, 120); };
  window.addEventListener('resize', hintSoon);
  const startHints = () => { hintAll(); new MutationObserver(hintSoon).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startHints); else startHints();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', labelWhatsApp); else labelWhatsApp();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init());
  else init();
})();
