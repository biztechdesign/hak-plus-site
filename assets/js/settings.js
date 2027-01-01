(function () {
  'use strict';
  const TYPES = ['guest', 'personal', 'corporate', 'reseller'];
  const row = (label, guest, personal, corporate, reseller) => ({ label, guest, personal, corporate, reseller });

  const CUSTOMER = {
    quote: row('Request a quote', true, false, true, true),
    meeting: row('Online meeting', true, false, true, true),
    draft: row('Save as draft', false, true, true, true),
    sampleOrder: row('Order samples', false, true, true, true),
    matchOrder: row('Match a previous order', false, true, true, true),
    craftPrice: row('Craft Line prices and shipping', false, true, true, true), 
    wishlist: row('Wishlist', true, true, true, true),
    whiteLabel: row('White label or customer logo on deliveries', false, false, true, true),
    cartonLabels: row('Outer carton labels', false, true, true, true),
    repacking: row('Repacking', false, false, false, true), 
    api: row('Customer API', false, false, false, true), 
    loyalty: row('Loyalty points in My account', false, true, true, true), 
    'pay-card': row('Card or online payment', true, true, true, true),
    'pay-link': row('Payment link by email', true, true, true, true),
    'pay-bank': row('Bank transfer', true, true, true, true),
    'pay-cheque': row('Cheque', false, false, true, false),
    'pay-no-cheque': row('No cheque, no delivery', false, false, true, false),
    'pay-cod': row('Cash on delivery', true, true, true, true),
    'pay-no-cash': row('No cash, no delivery', true, true, true, true),
    'pay-on-collection': row('Cash or card on collection', true, true, true, true),
    'pay-credit': row('Credit terms (approved accounts)', false, false, true, true),
  };

  const LINES = { ready: 'In Stock', sourced: 'Source Pro', made: 'Craft Line', set: 'Kit' };

  const QUOTE_LINES = { ready: true, sourced: true, made: true, set: true };

  const SITE = {
    offerPopup: { label: 'Special-offer pop-up', on: false, live: true },
    promoCode: { label: 'Promo code', on: true, live: true },
    quoteAccount: { label: 'Guests need an account to request a quote', on: false, live: true },
    lineTag: { label: 'Product-line tag', on: true, live: true },
    bulkPricing: { label: 'Bulk pricing', on: true, live: true },
    shippingEstimate: { label: 'Shipping estimate', on: true, live: true }, 
    reviewOnly: { label: 'Client review: only the review products open', on: true, live: true },
  };
  const VALUES = {
    matchOrderMonths: { label: 'Match a previous order: months of past orders', value: 12, min: 1, max: 36 },
  };
  const REVIEW_SKUS = ['HK91', 'HAK-LY001', 'HAK-TS001', 'HK474', 'HAK-TS002', 'HK0511']; 

  const TYPE_OF = { guest: 'guest', expired: 'guest', unapproved: 'personal', b2b: 'corporate', pending: 'corporate', reseller: 'reseller' };
  const read = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const type = () => TYPE_OF[read('hk-proto-account')] || 'guest';

  const KEY = 'hk-proto-settings';
  const changes = () => { try { return JSON.parse(read(KEY)) || {}; } catch (e) { return {}; } };
  const can = (name, t) => {
    const who = TYPES.includes(t) ? t : type(); const o = changes()[`${name}.${who}`];
    return o != null ? o : !!(CUSTOMER[name] && CUSTOMER[name][who]);
  };
  const on = (name) => { const o = changes()[name]; return o != null ? o : !!(SITE[name] && SITE[name].on); };
  const value = (name) => { const o = changes()[name]; return o != null ? o : (VALUES[name] || {}).value; };
  const lineQuotes = (line) => { const o = changes()[`quoteLine.${line}`]; return o != null ? o : !!QUOTE_LINES[line]; };
  const canOpen = (sku) => !on('reviewOnly') || REVIEW_SKUS.includes(String(sku || '').toUpperCase());
  const canQuote = (line, o = {}) => can('quote') && lineQuotes(line || 'ready') && !(line === 'sourced' && o.stockKnown);
  const set = (key, value) => {
    const c = changes(); const [name, who] = key.split('.');
    const std = name === 'quoteLine' ? !!QUOTE_LINES[who] : VALUES[name] ? VALUES[name].value : who ? CUSTOMER[name][who] : SITE[name].on;
    if (value === std) delete c[key]; else c[key] = value;
    if (name === 'offerPopup') try { sessionStorage.removeItem('hk-offer-seen'); } catch (e) {  } 
    try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {  }
    apply();
  };
  function apply() {
    const h = document.documentElement;
    h.dataset.customer = type();
    h.dataset.off = [...Object.keys(CUSTOMER).filter((n) => !can(n)), ...Object.keys(SITE).filter((n) => !on(n))].join(' ');
  }
  apply();
  window.addEventListener('pageshow', apply);

  window.HK_SETTINGS = { TYPES, CUSTOMER, SITE, VALUES, LINES, QUOTE_LINES, type, can, canQuote, lineQuotes, canOpen, REVIEW_SKUS, on, value, set, apply };
}());
