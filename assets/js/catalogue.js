(function () {
  'use strict';

  const colours = window.HK.colours;

  const categories = [
    { slug: 'drinkware', banner: 'assets/images/banners/hero-slide-1.webp', label: 'Drinkware', text: 'Bottles, tumblers and mugs for teams, clients and events, ready for your logo.', img: 'assets/images/categories/groups/bottles.webp?v=3', fit: 'contain',
      subs: { bottles: 'Bottles', tumblers: 'Tumblers', mugs: 'Mugs' },
      seo: ['HAK Plus drinkware covers bottles, tumblers and mugs for client gifts, employee welcome kits and corporate events. Choose from stainless steel, recycled stainless steel, ceramic and cork, in the colours shown on each product.',
        'Every piece can carry your logo. Depending on the product, branding is by laser engraving, UV printing, 360° UV printing, pad printing or screen printing; each product page lists its methods and print areas. Our team can help you choose the right product and branding for your quantity.'],
      subInfo: {
        bottles: { icon: 'water_bottle', text: 'Thermal, sports and recycled steel bottles, ready for your logo.',
          seo: ['Branded bottles in stainless steel and recycled stainless steel, from a 500 ml matte thermal bottle to a 750 ml bullet bottle and a sports bottle with a spout lid.', 'Branding is by laser engraving or UV printing, and 360° UV printing on selected bottles; each product page lists its methods and colours.'] },
        tumblers: { icon: 'local_cafe', text: 'Tumblers and reusable coffee cups for desks, commutes and events.',
          seo: ['Tumblers with a cork base and reusable coffee cups with a silicone band, for office teams, events and giveaways.', 'Branding is by laser engraving, UV printing or pad printing, depending on the product.'] },
        mugs: { icon: 'coffee', text: 'Ceramic mugs for offices, welcome kits and client gifts.',
          seo: ['Ceramic mugs with a cork base, in the colours shown on each product.', 'Branding is by laser engraving or UV printing.'] },
      } },
    { slug: 'bags', banner: 'assets/images/banners/hero-v2-2.webp', label: 'Bags', text: 'Everyday, travel and shopping bags in cotton, jute and recycled materials.', img: 'assets/images/categories/groups/bags.webp?v=3', fit: 'contain',
      subs: { backpacks: 'Backpacks', 'laptop-sleeves': 'Laptop sleeves', 'travel-pouches': 'Travel pouches', 'cooler-bags': 'Cooler bags', 'string-bags': 'String bags', cotton: 'Cotton bags', canvas: 'Canvas bags', jute: 'Jute bags', 'non-woven': 'Non-woven bags', paper: 'Paper bags' } },
    { slug: 'gadgets', banner: 'assets/images/gifts/1400/premium-gifts.webp', label: 'Gadgets', text: 'Chargers, power banks, speakers and desk tech that recipients use every day.', img: 'assets/images/categories/groups/power-banks.webp?v=3', fit: 'contain',
      subs: { 'wireless-chargers': 'Wireless chargers', 'power-banks': 'Power banks', speakers: 'Bluetooth speakers', 'mobile-holders': 'Mobile accessories', 'computer-accessories': 'Computer accessories', 'personal-gadgets': 'Personal gadgets', 'usb-cables': 'USB cables', 'mouse-pads': 'Mouse pads', 'travel-adapters': 'Travel adapters' } },
    { slug: 'stationery', banner: 'assets/images/banners/hero-desk-set.webp', label: 'Stationery', text: 'Notebooks, pens and organisers for meetings, onboarding and conferences.', img: 'assets/images/categories/groups/notebooks.webp?v=3', fit: 'contain',
      subs: { notebooks: 'Notebooks', organisers: 'Organisers', 'metal-pens': 'Metal pens', 'plastic-pens': 'Plastic pens', 'eco-pens': 'Eco-friendly pens', pencils: 'Pencils', 'pen-boxes': 'Pen boxes', 'desk-accessories': 'Desk accessories' } },
    { slug: 'apparel', banner: 'assets/images/printing/embroidery-cap.webp', label: 'Apparel', text: 'T-shirts and caps for team days, events and campaigns in your company colours.', img: 'assets/images/categories/groups/caps.webp?v=3', fit: 'contain',
      subs: { 't-shirts': 'T-shirts', caps: 'Caps' },
      seo: ['HAK Plus apparel covers custom T-shirts and caps for team days, events and campaigns, in your company colours.',
        'T-shirts are set up on the product page, where you choose colours, sizes and print areas, with DTF printing, screen printing or embroidery. Caps come in a wide range of colours and are branded by embroidery or heat transfer.'],
      subInfo: {
        't-shirts': { icon: 'apparel', banner: 'assets/images/banners/tshirts-banner.webp?v=3', bannerProto: true,
          text: 'Customisable T-shirts for corporate teams, events, promotional campaigns and everyday branded apparel.',
          facets: ['stock', 'need', 'price', 'style', 'material', 'sizes', 'colour', 'purpose', 'recipient', 'event', 'gsm', 'method', 'printing', 'coverage', 'fit', 'moq', 'lead', 'origin', 'supplier', 'brand', 'badge', 'eco'],
          open: ['stock', 'need', 'price', 'style', 'material', 'sizes', 'colour', 'purpose'],
          titles: { style: 'T-shirt style', material: 'Fabric type', gsm: 'Fabric weight', method: 'Printing method', badge: 'Product tags', eco: 'Environmental attributes' },
          cardSpecs: ['material', 'gsm'],
          seo: ['Cotton, cotton-blend and performance T-shirts in round-neck, V-neck and long-sleeve styles, with sizes for the whole team.', 'Each product page lists its fabric, weight, colours and printing methods.'] },
        caps: { icon: 'checkroom', text: 'Cotton caps in a wide range of colours, ready for your logo.',
          seo: ['Brushed cotton caps for outdoor events, sports days and promotions.', 'Branding is by embroidery or heat transfer.'] },
      } },
    { slug: 'lanyards', banner: 'assets/images/gifts/1400/welcome-kits.webp', label: 'Lanyards and accessories', text: 'Lanyards and badge accessories for offices, events and conferences.', img: 'assets/images/categories/groups/lanyards.webp?v=3', fit: 'contain',
      subs: { lanyards: 'Lanyards', 'reel-badges': 'Reel badges', 'id-card-holders': 'ID card holders' },
      facets: ['stock', 'need', 'price', 'colour', 'size', 'material', 'method', 'coverage', 'purpose', 'event', 'recipient', 'moq', 'lead', 'badge'], open: ['stock', 'need', 'price', 'colour', 'size'],
      titles: { size: 'Width', method: 'Printing technique', purpose: 'Application' },
      subInfo: { lanyards: { icon: 'id_card', cardSpecs: ['size', 'material'] } } },
    { slug: 'gift-sets', banner: 'assets/images/gifts/1400/elite-gifts.webp', label: 'Gift sets', text: 'Ready and custom gift sets for clients, leadership and special occasions.', img: 'assets/images/categories/hk0511-astoria-gift-set.webp', fit: 'contain',
      subs: { ready: 'Ready gift sets', custom: 'Custom gift sets' } },
    { slug: 'promotional', banner: 'assets/images/gifts/1400/promotional-giveaways.webp', label: 'Promotional products', text: 'Keychains and giveaways for campaigns, exhibitions and events.', img: 'assets/images/categories/groups/keychains.webp?v=3', fit: 'contain',
      subs: { keychains: 'Keychains', 'sun-shades': 'Sun shades', 'mouse-pads': 'Mouse pads', 'stress-balls': 'Stress balls', wristbands: 'Wristbands', badges: 'Badges' } },
    { slug: 'kids', banner: 'assets/images/gifts/1400/promotional-giveaways.webp', label: 'Kids', text: 'School outreach, family-day and CSR giveaways.', img: 'assets/images/categories/groups/kids.webp?v=3', fit: 'contain', subs: {} },
  ];
  const all = { slug: '', banner: 'assets/images/banners/hero-v2-1.webp', label: 'All products', text: 'Corporate gifts and promotional merchandise, ready for your branding.', img: 'assets/images/gifts/1400/promotional-giveaways.webp', fit: 'cover' };

  const COPY = {
    '': ['The HAK Plus range brings corporate gifts and promotional merchandise together in one place: drinkware, bags, gadgets, stationery, apparel, lanyards, gift sets, promotional products and gifts for children.', 'Use the filters to narrow the list by category, price, colour, material, occasion or printing method.', 'Most products can carry your logo, for example by laser engraving, screen printing, UV printing, embroidery or debossing.', 'Each product page shows the colours and the printing methods that are available.'],
    bags: ['HAK Plus bags cover cotton and jute bags, a hardcover backpack, laptop sleeves and a cooler bag, for events, exhibitions and employee welcome kits.', 'Choose from cotton, jute, canvas, polyester and recycled RPET, in the colours shown on each product.', 'Depending on the product, your logo is added by screen printing, heat transfer or UV printing.', 'Each product page lists the methods that are available for that bag.'],
    'bags/backpacks': ['A hardcover backpack for work and travel, suitable for employee welcome kits.', 'Your logo is added by UV printing or heat transfer.'],
    'bags/laptop-sleeves': ['Laptop sleeves for the office and for travel, in recycled RPET or in polyester with handles.', 'Your logo is added by screen printing or heat transfer.'],
    'bags/cooler-bags': ['A PVC cooler bag for outdoor events, team days and summer campaigns.', 'Your logo is added by screen printing.'],
    'bags/cotton': ['Natural cotton bags with a jute base, for exhibitions, events and employee welcome kits.', 'Your logo is added by screen printing or heat transfer.'],
    'bags/jute': ['Jute bags with canvas details, for events, exhibitions and shopping.', 'Your logo is added by screen printing.'],
    gadgets: ['HAK Plus gadgets cover power banks, wireless chargers, Bluetooth speakers, phone accessories, a wireless mouse and a portable fan.', 'They suit client gifts, employee recognition and corporate events, and include chargers in cork and bamboo.', 'Depending on the product, your logo is added by laser engraving, UV printing, pad printing or debossing.', 'Each product page lists the colours and methods that are available.'],
    'gadgets/wireless-chargers': ['Wireless chargers in cork and bamboo for desks, meeting rooms and client gifts.', 'Your logo is added by laser engraving.'],
    'gadgets/power-banks': ['A MagSafe power bank for travel, business trips and client gifts.', 'Your logo is added by UV printing or laser engraving.'],
    'gadgets/speakers': ['Bluetooth speakers for desks and events, from a mini speaker with a clip to a charging stand with a speaker.', 'Your logo is added by UV printing or pad printing, depending on the product.'],
    'gadgets/mobile-holders': ['A MagSafe card holder that attaches to the back of a phone, for client and employee gifts.', 'Your logo is added by debossing or UV printing.'],
    'gadgets/computer-accessories': ['A wireless mouse for offices, welcome kits and home working.', 'Your logo is added by pad printing or UV printing.'],
    'gadgets/personal-gadgets': ['A mini portable fan for outdoor events and summer campaigns.', 'Your logo is added by pad printing or UV printing.'],
    stationery: ['HAK Plus stationery covers notebooks, metal pens, organisers, colour pencils and desk accessories for meetings, onboarding and conferences.', 'Notebooks come with cork, bamboo, fabric and PU leather covers, including one with wireless charging.', 'Depending on the product, your logo is added by laser engraving, UV printing, screen printing, pad printing or debossing.', 'Each product page lists the colours and methods that are available.'],
    'stationery/notebooks': ['Notebooks with cork, bamboo, fabric and PU leather covers, for meetings, training and welcome kits.', 'Depending on the cover, your logo is added by laser engraving, UV printing, screen printing or debossing.'],
    'stationery/organisers': ['An organiser presented in a gift box, for clients and senior colleagues.', 'Your logo is added by debossing.'],
    'stationery/metal-pens': ['Metal pens with a chrome or soft-touch finish, for meetings, events and welcome kits.', 'Your logo is added by laser engraving, or by pad printing on selected pens.'],
    'stationery/pencils': ['Colour pencils for events, school visits and family days.', 'Your logo is added by pad printing or screen printing.'],
    'stationery/desk-accessories': ['A bamboo pen stand for offices, reception desks and client gifts.', 'Your logo is added by laser engraving or UV printing.'],
    lanyards: ['HAK Plus lanyards are made for offices, conferences, exhibitions and events, in polyester and in the widths and colours shown on each product.', 'A custom lanyard is set up on its product page, where you choose the width, clip, card holder and quantity, see the price and add your artwork.', 'Depending on the product, your design is added by sublimation or screen printing.', 'Each product page lists the attachments and methods that are available.'],
    'gift-sets': ['HAK Plus gift sets bring matching products together in one box for clients, leadership and special occasions such as Ramadan, Eid and Diwali.', 'Choose a ready set, for example a cork notebook with a pen or a twin cup set, or start from an executive gift box and build your own.', 'Depending on the product, your logo is added by laser engraving, UV printing or debossing.', 'Each product page lists what is included.'],
    'gift-sets/ready': ['Ready gift sets with matching items, such as a notebook with a pen, a card holder with a keychain, or a pair of cups.'],
    'gift-sets/custom': ['Custom gift sets that start from an executive gift box, so you can choose the products that go inside.'],
    promotional: ['HAK Plus promotional products are small branded items for campaigns, exhibitions, team days and events.', 'The range starts with a keychain with a bottle opener in metal and PU leather, in black and navy.', 'Your logo is added with the methods listed on the product page.', 'For larger campaigns, you can combine giveaways with cotton bags, lanyards, pens or T-shirts from the other categories.'],
    kids: ['HAK Plus gifts for children are made for school outreach, family days and community programmes.', 'The range starts with a pouch drawing kit, which carries your logo by screen printing or heat transfer.', 'You can add colour pencils, children’s T-shirts or bottles from the other categories to build a complete pack.'],
  };
  const moreText = ['If you need help with your artwork or with choosing a printing method, our team can advise you before you order.', 'You can order online or ask for a quotation. To try products first, use the Sample kit page.', 'HAK Plus delivers across the UAE, and lead times are confirmed with each order.', 'You can also collect your order from our Sharjah headquarters.', 'Save products to your wishlist or compare them side by side before you decide.', 'Contact us for larger quantities.'];
  categories.forEach((c) => {
    if (COPY[c.slug]) c.seo = COPY[c.slug];
    Object.keys(c.subs).forEach((k) => { const t = COPY[`${c.slug}/${k}`]; if (t) { c.subInfo = c.subInfo || {}; c.subInfo[k] = { ...c.subInfo[k], seo: t }; } });
  });
  all.seo = COPY[''];

  const labels = {
    stock: ((s) => (s && s.on('lineTag') ? { in: s.LINES.ready, mto: s.LINES.made, quote: s.LINES.sourced, set: s.LINES.set, out: 'Out of stock' } : { in: 'In stock', mto: 'Made to order', quote: 'Sourced to order', set: 'Gift sets', out: 'Out of stock' }))(window.HK_SETTINGS),
    level: { elite: 'Elite', premium: 'Premium', executive: 'Executive', promotional: 'Promotional' },
    festival: { ramadan: 'Ramadan', 'new-year': 'New Year', 'national-day': 'National Day', eid: 'Eid gifting', diwali: 'Diwali', christmas: 'Christmas', 'chinese-new-year': 'Chinese New Year', 'womens-day': 'Women’s Day', 'mothers-day': 'Mother’s Day', 'year-end': 'Year-end' },
    purpose: { onboarding: 'Onboarding', events: 'Corporate events', vip: 'VIP gifting', 'client-thanks': 'Client thank-you', recognition: 'Employee recognition', 'team-building': 'Team building',
      uniforms: 'Corporate uniforms', promotions: 'Promotional campaigns', sports: 'Sports and fitness', 'employee-gifting': 'Employee gifting' },
    method: { laser: 'Laser engraving', pad: 'Pad printing', screen: 'Screen printing', uv: 'UV printing', uv360: '360° UV printing', embroidery: 'Embroidery', dtf: 'DTF printing', dtg: 'DTG printing', sublimation: 'Sublimation', deboss: 'Debossing', heat: 'Heat transfer' },
    material: { steel: 'Stainless steel', 'recycled-steel': 'Recycled stainless steel', ceramic: 'Ceramic', cork: 'Cork', bamboo: 'Bamboo', jute: 'Jute', cotton: 'Cotton', canvas: 'Canvas', rpet: 'RPET', polyester: 'Polyester', 'cotton-blend': 'Cotton blend', 'organic-cotton': 'Organic cotton', performance: 'Performance fabric', 'recycled-polyester': 'Recycled polyester', pu: 'PU leather', metal: 'Metal', plastic: 'Plastic', wood: 'Wood', pvc: 'PVC', paper: 'Paper' },
    size: { '500ml': '500 ml', '750ml': '750 ml', a5: 'A5', '10mm': '10 mm', '15mm': '15 mm', '20mm': '20 mm', '25mm': '25 mm' },
    gsm: { 80: '80 GSM', 140: '140 GSM', 160: '160 GSM', 180: '180 GSM', 200: '200 GSM', 220: '220 GSM', 240: '240 GSM', 280: '280 GSM' },
    style: { round: 'Round neck', vneck: 'V-neck', long: 'Long sleeve', sleeveless: 'Sleeveless' },
    sizes: { xxs: 'XXS', xs: 'XS', s: 'S', m: 'M', l: 'L', xl: 'XL', xxl: 'XXL', '3xl': '3XL', '4xl': '4XL', '5xl': '5XL', '6xl': '6XL', k34: 'Age 3–4', k56: 'Age 5–6', k78: 'Age 7–8', k910: 'Age 9–10', k1112: 'Age 11–12' },
    fit: { regular: 'Regular fit', slim: 'Slim fit', relaxed: 'Relaxed fit', oversized: 'Oversized fit' },
    badge: { 'best-seller': 'Best seller', 'new-arrival': 'New arrival' }, 
    eco: { natural: 'Natural material', recycled: 'Recycled material', organic: 'Organic material' },
    brand: {},
    ptype: (window.HK_SETTINGS && window.HK_SETTINGS.LINES) || {}, 
    event: { exhibitions: 'Exhibitions and trade shows', gitex: 'GITEX Global', gulfood: 'Gulfood', wetex: 'WETEX', adipec: 'ADIPEC', paperworld: 'Paperworld Middle East' },
    recipient: { employees: 'Employees', clients: 'Clients', partners: 'VIPs and business partners', attendees: 'Event attendees', students: 'Students', customers: 'Customers' },
    campaign: { 'eid-al-etihad': 'Eid Al Etihad', 'year-end': 'Year-end gifting' },
    printing: { with: 'With printing', without: 'Without printing' },
    coverage: { one: 'One side', both: 'Both sides', full: 'Full cover' },
    moq: { m1: 'From 1 piece', m50: 'Up to 50 pieces', m100: '51 to 100 pieces', m250: '101 to 250 pieces', m500: 'More than 250 pieces' },
    lead: { d7: 'Up to 7 days', d15: '8 to 15 days', d30: '16 to 30 days' },
    origin: { uae: 'UAE', china: 'China', india: 'India', europe: 'Europe', other: 'Other' },
    supplier: { recent: 'Recently confirmed', recheck: 'Subject to confirmation', unavailable: 'Currently unavailable' },
    theme: { executive: 'Executive', welcome: 'Welcome', tech: 'Tech', travel: 'Travel', eco: 'Eco-friendly', lifestyle: 'Lifestyle', festive: 'Festive' },
    items: { 2: '2 items', 3: '3 items', 4: '4 items', 5: '5 items', 6: '6 items' },
  };

  const P = (o) => o;
  const products = [
    P({ sku: 'HK91', name: 'Matte thermal bottle 500 ml', cat: 'drinkware', sub: 'bottles', img: 'hk91-atsali-bottle.webp', colours: ['black', 'navy', 'red'], material: ['steel'], size: '500ml', method: ['laser', 'pad', 'screen', 'uv360'], level: 'promotional', festival: ['national-day'], purpose: ['onboarding', 'events'], badge: 'best-seller', stock: 'in', type: 'variant', price: 32, minQty: 25 }),
    P({ sku: 'HK0432', name: 'Recycled stainless steel bullet bottle 750 ml', cat: 'drinkware', sub: 'bottles', img: 'hk0432-cruet-bottle.webp', colours: ['black'], material: ['recycled-steel'], size: '750ml', method: ['laser', 'uv'], level: 'executive', eco: ['recycled'], purpose: ['onboarding'], stock: 'in', type: 'simple', price: 45, minQty: 25 }),
    P({ sku: 'HK467', name: 'Stainless steel sports bottle with spout lid', cat: 'drinkware', sub: 'bottles', img: 'hk467-brawny-bottles.webp', colours: ['black', 'white'], material: ['steel'], method: ['laser', 'uv'], level: 'promotional', purpose: ['events'], stock: 'in', type: 'variant', price: 26, minQty: 25 }),
    P({ sku: 'HK296', name: 'Tumbler with cork bottom', cat: 'drinkware', sub: 'tumblers', img: 'hk296-dentro-tumblers.webp', colours: ['black', 'white'], material: ['steel', 'cork'], method: ['laser', 'uv'], level: 'premium', festival: ['ramadan'], purpose: ['onboarding'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'variant', price: 28 }),
    P({ sku: 'HK0422', name: 'Reusable coffee cup with silicone band', cat: 'drinkware', sub: 'tumblers', img: 'hk0422-chalice-tumblers.webp', colours: ['black', 'red', 'blue'], method: ['pad'], level: 'promotional', purpose: ['events'], stock: 'quote', type: 'quote' }),
    P({ sku: 'HK295', name: 'Ceramic mug with cork base', cat: 'drinkware', sub: 'mugs', img: 'hk295-fysis-mugs.webp', colours: ['navy', 'white', 'black'], material: ['ceramic', 'cork'], method: ['laser', 'uv'], level: 'executive', festival: ['ramadan'], eco: ['natural'], stock: 'in', type: 'variant', price: 24 }),

    P({ sku: 'HK0449', name: 'MagSafe power bank', cat: 'gadgets', sub: 'power-banks', img: 'hk0449-cogent-power-bank.webp', colours: ['black'], material: ['plastic'], method: ['uv', 'laser'], level: 'executive', purpose: ['vip'], badge: 'best-seller', stock: 'in', type: 'simple', price: 65 }),
    P({ sku: 'HK0406', name: 'Cork wireless charger', cat: 'gadgets', sub: 'wireless-chargers', img: 'hk0406-cosmo-charger.webp', colours: ['cork'], material: ['cork'], method: ['laser'], level: 'executive', eco: ['natural'], stock: 'in', type: 'simple', price: 58 }),
    P({ sku: 'HK0443', name: 'Bamboo wireless charging pad', cat: 'gadgets', sub: 'wireless-chargers', img: 'hk0443-cozy-charger.webp', colours: ['black'], material: ['bamboo'], method: ['laser'], level: 'executive', festival: ['new-year'], eco: ['natural'], stock: 'in', type: 'simple', price: 52 }),
    P({ sku: 'HK0447', name: 'Wireless charging stand with speaker', cat: 'gadgets', sub: 'speakers', img: 'hk0447-eloquent-speaker.webp', colours: ['white'], method: ['uv'], level: 'premium', purpose: ['vip'], stock: 'quote', type: 'quote' }),
    P({ sku: 'HK0506', name: 'Mini Bluetooth speaker with clip', cat: 'gadgets', sub: 'speakers', img: 'hk0506-retentir-speaker.webp', alt: 'hk0506-retentir-speakers.webp', colours: ['black', 'white', 'navy'], method: ['uv', 'pad'], level: 'promotional', purpose: ['events'], stock: 'in', type: 'variant', price: 38 }),
    P({ sku: 'HK538', name: 'MagSafe card holder', cat: 'gadgets', sub: 'mobile-holders', img: 'hk538-iman-card-holder.png', colours: ['black'], material: ['pu'], method: ['deboss', 'uv'], level: 'executive', badge: 'new-arrival', stock: 'in', type: 'simple', price: 35 }),
    P({ sku: 'HK540', name: 'Wireless mouse', cat: 'gadgets', sub: 'computer-accessories', img: 'hk540-nezumi-mouse.png', colours: ['black'], material: ['plastic'], method: ['pad', 'uv'], level: 'executive', badge: 'new-arrival', stock: 'in', type: 'simple', price: 42 }),
    P({ sku: 'HK542', name: 'Mini portable fan', cat: 'gadgets', sub: 'personal-gadgets', img: 'hk542-vifte-fan.jpg', colours: ['white'], material: ['plastic'], method: ['pad', 'uv'], level: 'promotional', purpose: ['events'], badge: 'new-arrival', stock: 'out', type: 'simple', price: 22 }),

    P({ sku: 'HK494', name: 'MagSafe wireless charging notebook', cat: 'stationery', sub: 'notebooks', img: 'hk494-arduous-notebook.webp', colours: ['navy', 'black'], material: ['pu'], method: ['deboss', 'uv'], gsm: 80, level: 'premium', festival: ['new-year'], purpose: ['vip'], badge: 'best-seller', stock: 'quote', type: 'quote', price: 85 }),
    P({ sku: 'HK0107', name: 'A5 custom cork notebook', cat: 'stationery', sub: 'notebooks', img: 'hk0107-lidsky-cork-notebook.webp', colours: ['cork'], material: ['cork'], size: 'a5', method: ['laser', 'uv'], gsm: 80, level: 'executive', festival: ['new-year'], purpose: ['onboarding'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'simple', price: 18 }),
    P({ sku: 'HK0446', name: 'Fabric cover notebook with pen loop', cat: 'stationery', sub: 'notebooks', img: 'hk0446-ecoflex-notebook.webp', colours: ['grey'], material: ['polyester'], method: ['screen', 'uv'], gsm: 80, level: 'executive', festival: ['new-year'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0471', name: 'Bamboo cover notebook with sticky notes', cat: 'stationery', sub: 'notebooks', img: 'hk0471-affiche-bamboo-notebook.webp', colours: ['natural'], material: ['bamboo'], method: ['laser'], gsm: 80, level: 'promotional', festival: ['new-year'], eco: ['natural'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0472', name: 'Organiser in a gift box', cat: 'stationery', sub: 'organisers', img: 'hk0472-vigor-organiser.webp', colours: ['navy'], material: ['pu'], method: ['deboss'], level: 'elite', festival: ['new-year', 'eid'], purpose: ['vip'], stock: 'in', type: 'simple' }),
    P({ sku: 'HK0459', name: 'Chrome top metal ball pen', cat: 'stationery', sub: 'metal-pens', img: 'hk0459-biro-pen.webp', colours: ['black'], material: ['metal'], method: ['laser'], level: 'executive', purpose: ['onboarding'], badge: 'sale', stock: 'in', type: 'simple', price: 4.5 }),
    P({ sku: 'HK394', name: 'Soft-touch metal pen', cat: 'stationery', sub: 'metal-pens', img: 'hk394-bonnie-pens.webp', colours: ['black', 'navy', 'green', 'natural'], material: ['metal'], method: ['laser', 'pad'], level: 'executive', purpose: ['events'], stock: 'in', type: 'variant' }),
    P({ sku: 'HK0356', name: 'Colour pencils', cat: 'stationery', sub: 'pencils', img: 'hk0356-llapis-pencils.webp', colours: ['natural'], material: ['wood', 'paper'], method: ['pad', 'screen'], level: 'promotional', purpose: ['events'], badge: 'sale', stock: 'in', type: 'simple', price: 9 }),
    P({ sku: 'HK466', name: 'Pen stand', cat: 'stationery', sub: 'desk-accessories', img: 'hk466-trencher-pen-stand.webp', colours: ['black'], material: ['bamboo'], method: ['laser', 'uv'], level: 'executive', festival: ['new-year'], eco: ['natural'], badge: 'sale', stock: 'in', type: 'simple', price: 22 }),

    P({ sku: 'HK0052', name: 'Jute base cotton bag', cat: 'bags', sub: 'cotton', img: 'hk0052-geina-cotton-bag.webp', colours: ['natural'], material: ['cotton', 'jute'], method: ['screen', 'heat'], gsm: 140, level: 'promotional', purpose: ['onboarding', 'events'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'simple', price: 9.5 }),
    P({ sku: 'HK0047', name: 'Jute canvas bag', cat: 'bags', sub: 'jute', img: 'hk0047-aiofe-jute-bag.webp', colours: ['natural'], material: ['jute', 'canvas'], method: ['screen'], gsm: 280, level: 'promotional', purpose: ['events'], eco: ['natural'], badge: 'sale', stock: 'quote', type: 'quote', price: 11 }),
    P({ sku: 'HK0049', name: 'Jute bag with canvas pocket', cat: 'bags', sub: 'jute', img: 'hk0049-trucs-jute-bags.webp', colours: ['red', 'natural', 'green', 'black', 'navy'], material: ['jute', 'canvas'], method: ['screen'], gsm: 280, level: 'promotional', festival: ['national-day'], purpose: ['events'], eco: ['natural'], badge: 'sale', stock: 'in', type: 'variant', price: 12 }),
    P({ sku: 'HK0426', name: 'Hardcover backpack', cat: 'bags', sub: 'backpacks', img: 'hk0426-batoh-backpack.webp', colours: ['black'], method: ['uv', 'heat'], level: 'premium', purpose: ['onboarding'], badge: 'best-seller', stock: 'in', type: 'simple', price: 120 }),
    P({ sku: 'HK530', name: 'RPET laptop sleeve', cat: 'bags', sub: 'laptop-sleeves', img: 'hk530-corex-laptop-sleeve.jpg', colours: ['black'], material: ['rpet'], method: ['screen', 'heat'], level: 'executive', purpose: ['onboarding'], eco: ['recycled'], badge: 'new-arrival', stock: 'in', type: 'simple', price: 48 }),
    P({ sku: 'HK0514', name: 'Laptop sleeve with handles', cat: 'bags', sub: 'laptop-sleeves', img: 'hk0514-pioneer-laptop-sleeve.jpg', colours: ['black'], material: ['polyester'], method: ['screen', 'heat'], level: 'executive', badge: 'new-arrival', stock: 'in', type: 'simple', price: 55 }),
    P({ sku: 'HK539', name: 'PVC cooler bag', cat: 'bags', sub: 'cooler-bags', img: 'hk539-pranzo-cooler-bag.jpg', colours: ['black'], material: ['pvc'], method: ['screen'], level: 'promotional', purpose: ['events'], badge: 'new-arrival', stock: 'in', type: 'simple', price: 30 }),

    P({ sku: 'HAK-TS001', name: 'Custom T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts001.webp', colours: ['black', 'white', 'navy', 'blue', 'red', 'grey'], style: ['round', 'vneck'], material: ['cotton', 'polyester'], gsm: [160, 180], sizes: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl', '5xl', '6xl'], method: ['dtf', 'screen', 'embroidery'], level: 'promotional', purpose: ['events', 'uniforms', 'promotions'], stock: 'mto', type: 'custom', price: 5.5, priceFrom: true, priceBasis: 'at 1,000+ pieces', specs: 'Configurable style, fabric and printing' }),
    P({ sku: 'HAK-TS002', name: 'Classic cotton crew-neck T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts002.webp', proto: true, colours: ['black', 'white', 'navy', 'grey'], style: ['round'], material: ['cotton'], gsm: 160, sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'], fit: 'regular', method: ['dtf', 'screen', 'embroidery', 'heat'], purpose: ['uniforms', 'promotions', 'events'], badge: 'best-seller', stock: 'in', type: 'variant', price: 18 }),
    P({ sku: 'HAK-TS003', name: 'Premium cotton T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts003.webp', proto: true, colours: ['navy', 'black', 'white', 'natural'], style: ['round'], material: ['cotton'], gsm: 200, sizes: ['s', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['embroidery', 'dtf', 'screen'], purpose: ['uniforms', 'employee-gifting'], stock: 'in', type: 'variant', price: 26 }),
    P({ sku: 'HAK-TS004', name: 'Lightweight promotional T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts004.webp', proto: true, colours: ['red', 'white', 'blue', 'yellow', 'orange', 'green'], style: ['round'], material: ['cotton-blend'], gsm: 140, sizes: ['s', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['screen', 'heat', 'dtf'], purpose: ['promotions', 'events'], badge: 'sale', stock: 'in', type: 'variant', price: 12 }),
    P({ sku: 'HAK-TS005', name: 'Heavyweight cotton T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts005.webp', proto: true, colours: ['grey', 'black', 'natural'], style: ['round'], material: ['cotton'], gsm: 240, sizes: ['s', 'm', 'l', 'xl', 'xxl', '3xl'], fit: 'relaxed', method: ['screen', 'embroidery', 'dtf'], purpose: ['uniforms'], stock: 'mto', type: 'variant', price: 32 }),
    P({ sku: 'HAK-TS006', name: 'Cotton V-neck T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts006.webp', proto: true, colours: ['white', 'black', 'navy', 'sky'], style: ['vneck'], material: ['cotton'], gsm: 180, sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['dtf', 'screen'], purpose: ['uniforms', 'employee-gifting'], stock: 'in', type: 'variant', price: 22 }),
    P({ sku: 'HAK-TS007', name: 'Unisex corporate T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts007.webp', proto: true, colours: ['maroon', 'navy', 'grey', 'black', 'white'], style: ['round'], material: ['cotton-blend'], gsm: 180, sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'], fit: 'regular', method: ['dtf', 'screen', 'embroidery'], purpose: ['uniforms', 'events'], stock: 'in', type: 'variant', price: 20 }),
    P({ sku: 'HAK-TS008', name: 'Women’s fitted T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts008.webp', proto: true, colours: ['pink', 'white', 'black', 'sky'], style: ['round'], material: ['cotton'], gsm: 160, sizes: ['xs', 's', 'm', 'l', 'xl'], fit: 'slim', method: ['dtf', 'screen'], purpose: ['employee-gifting', 'events'], stock: 'in', type: 'variant', price: 21 }),
    P({ sku: 'HAK-TS009', name: 'Men’s slim-fit T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts009.webp', proto: true, colours: ['green', 'black', 'navy', 'grey'], style: ['round'], material: ['cotton'], gsm: 180, sizes: ['s', 'm', 'l', 'xl', 'xxl'], fit: 'slim', method: ['dtf', 'screen', 'embroidery'], purpose: ['uniforms', 'employee-gifting'], stock: 'in', type: 'variant', price: 23 }),
    P({ sku: 'HAK-TS010', name: 'Oversized cotton T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts010.webp', proto: true, colours: ['natural', 'black', 'grey'], style: ['round'], material: ['cotton'], gsm: 220, sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'], fit: 'oversized', method: ['dtf', 'screen'], purpose: ['promotions', 'employee-gifting', 'events'], badge: 'new-arrival', stock: 'mto', type: 'variant', price: 34 }),
    P({ sku: 'HAK-TS011', name: 'Long-sleeve cotton T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts011.webp', proto: true, colours: ['navy', 'white', 'black', 'grey'], style: ['long'], material: ['cotton'], gsm: 200, sizes: ['s', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['screen', 'dtf', 'embroidery'], purpose: ['uniforms', 'events'], stock: 'in', type: 'variant', price: 29 }),
    P({ sku: 'HAK-TS012', name: 'Performance sports T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts012.webp', proto: true, colours: ['blue', 'red', 'black', 'white'], style: ['round'], material: ['performance'], sizes: ['s', 'm', 'l', 'xl', 'xxl', '3xl'], fit: 'regular', method: ['sublimation', 'heat', 'dtf'], purpose: ['sports', 'events'], stock: 'in', type: 'variant', price: 24, specs: 'Moisture-wicking polyester' }),
    P({ sku: 'HAK-TS013', name: 'Quick-dry training T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts013.webp', proto: true, colours: ['orange', 'grey', 'navy', 'green', 'black'], style: ['round'], material: ['polyester'], sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['heat', 'dtf', 'sublimation'], purpose: ['sports', 'team-building'], stock: 'quote', type: 'quote', specs: 'Lightweight quick-dry polyester' }),
    P({ sku: 'HAK-TS014', name: 'Contrast-panel sports T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts014.webp', proto: true, colours: ['navy', 'black', 'red'], style: ['round'], material: ['performance'], sizes: ['s', 'm', 'l', 'xl', 'xxl'], fit: 'slim', method: ['sublimation', 'heat'], purpose: ['sports', 'team-building'], stock: 'out', type: 'variant', price: 27, alternatives: true, specs: 'Performance fabric, contrast panels' }),
    P({ sku: 'HAK-TS015', name: 'Organic cotton T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts015.webp', proto: true, colours: ['natural', 'white', 'green', 'black'], style: ['round'], material: ['organic-cotton'], gsm: 180, sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['screen', 'embroidery', 'dtf'], purpose: ['employee-gifting', 'uniforms'], eco: ['organic'], stock: 'mto', type: 'variant', price: 30 }),
    P({ sku: 'HAK-TS016', name: 'Recycled polyester T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts016.webp', proto: true, colours: ['grey', 'navy', 'blue', 'black'], style: ['round'], material: ['recycled-polyester'], sizes: ['s', 'm', 'l', 'xl', 'xxl'], fit: 'regular', method: ['sublimation', 'heat', 'dtf'], purpose: ['sports', 'events', 'promotions'], eco: ['recycled'], badge: 'new-arrival', stock: 'in', type: 'variant', price: 28, specs: 'Recycled performance fabric' }),
    P({ sku: 'HAK-TS017', name: 'Kids’ cotton T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts017.webp', proto: true, colours: ['yellow', 'sky', 'red', 'white', 'green'], style: ['round'], material: ['cotton'], gsm: 160, sizes: ['k34', 'k56', 'k78', 'k910', 'k1112'], fit: 'regular', method: ['dtf', 'screen'], purpose: ['events', 'promotions'], stock: 'in', type: 'variant', price: 15 }),
    P({ sku: 'HAK-TS018', name: 'Custom all-over print T-shirt', cat: 'apparel', sub: 't-shirts', img: 'tshirts/hak-ts018.webp', proto: true, style: ['round'], material: ['polyester'], sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'], fit: 'regular', method: ['sublimation'], purpose: ['promotions', 'sports', 'events'], stock: 'mto', type: 'quote', specs: 'Sublimation-compatible polyester' }),
    P({ sku: 'HK317', name: 'Brush cotton cap', cat: 'apparel', sub: 'caps', img: 'hk317-cyrus-cap.webp', colours: ['purple', 'orange', 'navy', 'grey', 'yellow', 'green', 'maroon', 'white', 'black', 'pink', 'red', 'sky'], material: ['cotton'], method: ['embroidery', 'heat'], level: 'promotional', festival: ['national-day'], purpose: ['events'], badge: 'sale', stock: 'in', type: 'variant', price: 13.5 }),

    P({ sku: 'HAK-LY001', name: 'Custom lanyard', cat: 'lanyards', sub: 'lanyards', img: '../lanyards/gallery-1.webp', colours: ['white'], material: ['polyester'], size: ['10mm', '15mm', '20mm', '25mm'], method: ['sublimation'], level: 'promotional', purpose: ['events', 'onboarding', 'exhibitions'], stock: 'mto', type: 'custom', price: 3, priceFrom: true, priceBasis: 'at 600+ pieces', printIncl: true, specs: 'Configurable width, clip and accessories' }),
    P({ sku: 'HK182', name: 'Lanyard 20 mm 3 in 1', cat: 'lanyards', sub: 'lanyards', img: 'hk182-garrett-lanyards.webp', colours: ['black', 'navy', 'blue', 'yellow', 'white', 'purple', 'red', 'sky', 'orange', 'green'], material: ['polyester'], size: '20mm', method: ['sublimation', 'screen'], level: 'promotional', festival: ['national-day'], purpose: ['onboarding', 'events'], badge: 'sale', stock: 'mto', type: 'custom', price: 5 }),
    P({ sku: 'HK183', name: 'Lanyard 15 mm single hook', cat: 'lanyards', sub: 'lanyards', img: 'hk183-gertrude-lanyards.webp', colours: ['black', 'green', 'blue', 'grey', 'navy', 'red'], material: ['polyester'], size: '15mm', method: ['sublimation', 'screen'], level: 'promotional', purpose: ['events'], badge: 'sale', stock: 'mto', type: 'custom', price: 4 }),

    P({ sku: 'HK0516', name: 'Keychain with bottle opener', cat: 'promotional', sub: 'keychains', img: 'hk0516-grippy-keychain.webp', colours: ['black', 'navy'], colourImg: { navy: 'hk0516-grippy-keychain-navy.webp' }, material: ['pu', 'metal'], method: ['laser', 'deboss'], level: 'promotional', festival: ['national-day'], purpose: ['events'], stock: 'in', type: 'variant' }),

    P({ sku: 'HK474', name: 'Cork notebook and pen gift set', cat: 'gift-sets', sub: 'ready', img: 'hk474-almanac-gift-set.webp', colours: ['cork'], material: ['cork', 'paper'], method: ['laser'], level: 'premium', festival: ['ramadan', 'eid', 'diwali'], purpose: ['onboarding'], eco: ['natural'], badge: 'best-seller', stock: 'in', type: 'custom', price: 75 }),
    P({ sku: 'HK0511', name: 'Notebook, card holder and keychain gift set', cat: 'gift-sets', sub: 'ready', img: 'hk0511-astoria-gift-set.webp', colours: ['black'], material: ['pu', 'metal'], method: ['deboss', 'laser'], level: 'elite', festival: ['ramadan', 'eid', 'diwali'], purpose: ['vip'], stock: 'in', type: 'custom', price: 95 }),
    P({ sku: 'HK533', name: 'Executive gift box', cat: 'gift-sets', sub: 'custom', img: 'hk533-prestige-gift-box.jpg', colours: ['black'], method: ['laser', 'uv'], level: 'elite', festival: ['ramadan', 'eid', 'diwali'], purpose: ['vip'], badge: 'new-arrival', stock: 'mto', type: 'custom', price: 140 }),
    P({ sku: 'HK534', name: 'Twin cup gift set', cat: 'gift-sets', sub: 'ready', img: 'hk534-barakah-gift-set.webp', colours: ['black'], material: ['steel'], method: ['laser'], level: 'premium', festival: ['ramadan', 'eid', 'diwali'], purpose: ['vip'], stock: 'quote', type: 'quote' }),

    P({ sku: 'HK536', name: 'Pouch drawing kit', cat: 'kids', img: 'hk536-bloom-drawing-kit.jpg', colours: ['white'], material: ['polyester'], method: ['screen', 'heat'], level: 'promotional', purpose: ['events'], badge: 'new-arrival', stock: 'in', type: 'simple', price: 18 }),
  ];
  const FILL = {
    bottles: { tpl: ['HK91', 'HK0432', 'HK467'], code: 'HAK-BT', from: 1, names: ['Double-wall vacuum bottle', 'Stainless steel water bottle', 'Aluminium sports bottle', 'Glass water bottle with bamboo lid', 'Insulated flask', 'Matte thermal bottle with loop lid', 'Copper-lined vacuum bottle', 'Tritan sports bottle', 'Infuser water bottle', 'Kids’ stainless steel bottle', 'Bottle with temperature display lid', 'Recycled aluminium bottle', 'Wide-mouth hydration bottle', 'Stainless steel bottle with carry handle', 'Powder-coated bottle with straw lid', 'Slim vacuum flask', 'Bamboo lid thermal bottle', 'Gym shaker bottle', 'Leak-proof travel bottle', 'Executive vacuum flask', 'Two-tone sports bottle', 'Cork-base stainless steel bottle', 'Frosted glass bottle with sleeve', 'Vacuum bottle with tea infuser', 'Stainless steel bottle with flip lid', 'Hydration bottle with time markers', 'Sports bottle with spout lid'] },
    't-shirts': { tpl: ['HAK-TS002', 'HAK-TS004', 'HAK-TS007', 'HAK-TS009', 'HAK-TS012', 'HAK-TS017', 'HAK-TS010', 'HAK-TS006', 'HAK-TS011', 'HAK-TS003', 'HAK-TS013', 'HAK-TS016'], code: 'HAK-TS', from: 19, names: ['Pocket cotton T-shirt', 'Ringer T-shirt', 'Tri-blend T-shirt', 'Bamboo fibre T-shirt', 'Slub cotton T-shirt', 'Kids’ sports T-shirt', 'Relaxed-fit cotton T-shirt', 'Women’s V-neck T-shirt', 'Long-sleeve crew-neck T-shirt', 'Combed cotton T-shirt', 'Event volunteer T-shirt', 'Eco blend T-shirt'] },
    lanyards: { tpl: ['HK182', 'HK183'], code: 'HAK-LY', from: 2, names: ['Polyester lanyard with lobster clip', 'Tubular lanyard', 'Satin-finish lanyard', 'Recycled PET lanyard', 'Bamboo fibre lanyard', 'Dye-sublimated lanyard', 'Woven jacquard lanyard', 'Nylon lanyard', 'Breakaway safety lanyard', 'Lanyard with badge reel', 'Lanyard with ID card holder', 'Short wrist lanyard', 'Phone lanyard', 'Lanyard with bottle opener', 'Reflective safety lanyard', 'Round cord lanyard', 'Double-hook lanyard', 'Lanyard with buckle release', 'Organic cotton lanyard', 'Two-tone lanyard', 'Event lanyard with key ring', 'Lanyard with swivel J-hook', 'Silicone-print lanyard', 'Lanyard with metal crimp', 'Neoprene phone lanyard', 'Lanyard with safety pin', 'Conference lanyard'] },
  };
  Object.values(FILL).forEach((f) => f.names.forEach((name, i) => {
    const t = products.find((p) => p.sku === f.tpl[i % f.tpl.length]);
    const { badge, badges, festival, alternatives, ...base } = t;
    products.push({ ...base, sku: `${f.code}${String(f.from + i).padStart(3, '0')}`, name, filler: true });
  }));
  const newest = ['HK538', 'HK540', 'HK530', 'HK542', 'HK539', 'HK533', 'HK536', 'HK0514'];
  products.forEach((p, i) => { p.order = i; p.newRank = newest.includes(p.sku) ? newest.indexOf(p.sku) : 99; });

  const SAMPLE_QTY = {
    HK91: 1250, HK0432: 340, HK467: 820, HK296: 2400, HK295: 560, HK0449: 180, HK0406: 95, HK0443: 410,
    HK0506: 1500, HK538: 650, HK540: 300, HK0107: 3200, HK0446: 720, HK0471: 260, HK0472: 120, HK0459: 5000,
    HK394: 2750, HK0356: 1800, HK466: 230, HK0052: 4200, HK0049: 900, HK0426: 150, HK530: 480, HK0514: 210,
    HK539: 640, HK317: 3600, HK0516: 2100, HK474: 75, HK0511: 60, HK536: 380,
    'HAK-TS002': 4800, 'HAK-TS003': 1350, 'HAK-TS004': 9200, 'HAK-TS006': 760, 'HAK-TS007': 2600, 'HAK-TS008': 540, 'HAK-TS009': 180,
    'HAK-TS011': 420, 'HAK-TS012': 1900, 'HAK-TS016': 880, 'HAK-TS017': 1100,
  };
  products.forEach((p) => { if (p.stock === 'out') p.qty = 0; else if (p.stock === 'in' && SAMPLE_QTY[p.sku] != null) p.qty = SAMPLE_QTY[p.sku]; });

  const occasions = [
    { key: 'festival', value: 'ramadan', icon: 'dark_mode', tone: 2 }, { key: 'festival', value: 'new-year', icon: 'celebration', tone: 3 },
    { key: 'festival', value: 'national-day', icon: 'flag', tone: 4 }, { key: 'festival', value: 'eid', icon: 'mosque', tone: 6 },
    { key: 'festival', value: 'diwali', icon: 'auto_awesome', tone: 1 }, { key: 'purpose', value: 'onboarding', icon: 'waving_hand', tone: 5 },
    { key: 'purpose', value: 'events', icon: 'event', tone: 2 }, { key: 'purpose', value: 'vip', icon: 'workspace_premium', tone: 6 },
    { key: 'festival', value: 'christmas', icon: 'park', tone: 4 }, { key: 'festival', value: 'chinese-new-year', icon: 'local_florist', tone: 1 },
    { key: 'festival', value: 'womens-day', icon: 'woman', tone: 5 }, { key: 'festival', value: 'mothers-day', icon: 'favorite', tone: 1 },
    { key: 'festival', value: 'year-end', icon: 'calendar_month', tone: 3 }, { key: 'purpose', value: 'client-thanks', icon: 'handshake', tone: 2 },
    { key: 'purpose', value: 'recognition', icon: 'military_tech', tone: 6 }, { key: 'purpose', value: 'team-building', icon: 'groups', tone: 4 },
    { key: 'event', value: 'exhibitions', icon: 'storefront', tone: 3 },
  ];
  const SAMPLE_TAGS = {
    festival: { christmas: ['HK0511', 'HK533', 'HK534', 'HK296', 'HK0472'], 'chinese-new-year': ['HK533', 'HK0449', 'HK0472'], 'womens-day': ['HK474', 'HK295', 'HK0107', 'HK534'],
      'mothers-day': ['HK474', 'HK295', 'HK534'], 'year-end': ['HK0511', 'HK533', 'HK494', 'HK0443', 'HK296', 'HK0449'] },
    purpose: { 'client-thanks': ['HK533', 'HK0472', 'HK494', 'HK0449', 'HK0511'], recognition: ['HK533', 'HK0459', 'HK0406', 'HK0472'],
      'team-building': ['HK317', 'HK91', 'HK0052', 'HK182', 'HK0516', 'HK542'], exhibitions: ['HK0052', 'HK0047', 'HK0516', 'HK182', 'HK183', 'HK0459', 'HK0356'] },
  };
  Object.entries(SAMPLE_TAGS).forEach(([key, map]) => Object.entries(map).forEach(([value, skus]) => skus.forEach((sku) => {
    const prod = products.find((x) => x.sku === sku);
    if (prod && !(prod[key] || []).includes(value)) prod[key] = [...(prod[key] || []), value];
  })));

  const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const uniq = (a) => [...new Set(a)];
  const RECIPIENT = { onboarding: 'employees', recognition: 'employees', 'employee-gifting': 'employees', uniforms: 'employees', 'team-building': 'employees', 'client-thanks': 'clients', vip: 'partners', events: 'attendees', exhibitions: 'attendees', promotions: 'customers' };
  const PROTO_QTY = [1200, 640, 2800, 450, 1600, 900, 3400, 250];
  const PROTO_EVENTS = ['gitex', 'gulfood', 'wetex', 'adipec', 'paperworld'];
  const PROTO_SOURCED = { HK0422: ['china', 'recent', 100, 18], HK0447: ['china', 'recheck', 50, 25], HK494: ['china', 'recent', 50, 20], HK0047: ['india', 'recent', 250, 30], 'HAK-TS013': ['india', 'recheck', 100, 14], HK534: ['europe', 'unavailable', 50, 28], 'HAK-TS029': ['uae', 'recent', 50, 7] };
  const PROTO_SETS = { HK474: { theme: ['welcome', 'eco'], items: 2 }, HK0511: { theme: ['executive'], items: 3 }, HK533: { theme: ['executive', 'festive'] }, HK534: { theme: ['festive', 'lifestyle'], items: 2 } };
  const leadBand = (d) => (d <= 7 ? 'd7' : d <= 15 ? 'd15' : 'd30');
  const moqBand = (n) => (n <= 1 ? 'm1' : n <= 50 ? 'm50' : n <= 100 ? 'm100' : n <= 250 ? 'm250' : 'm500');
  const enrich = () => products.forEach((p, i) => {
    const uses = list(p.purpose); const methods = list(p.method); const made = p.stock === 'mto';
    if (p.stock === 'in' && p.qty == null) p.qty = PROTO_QTY[i % PROTO_QTY.length];
    if (uses.includes('exhibitions')) { p.event = ['exhibitions', PROTO_EVENTS[i % PROTO_EVENTS.length], PROTO_EVENTS[(i + 2) % PROTO_EVENTS.length]]; p.purpose = uses.filter((u) => u !== 'exhibitions'); }
    p.recipient = uniq([...uses.map((u) => RECIPIENT[u]).filter(Boolean), ...(p.cat === 'kids' ? ['students'] : [])]);
    p.ptype = p.cat === 'gift-sets' ? 'set' : made ? 'made' : p.stock === 'quote' ? 'sourced' : 'ready';
    p.printing = [...(methods.length ? ['with'] : []), ...(made ? [] : ['without'])];
    p.campaign = [...(list(p.festival).includes('national-day') ? ['eid-al-etihad'] : []), ...(list(p.festival).includes('year-end') ? ['year-end'] : [])];
    p.coverage = methods.includes('sublimation') || made ? ['one', 'both', 'full'] : ['apparel', 'bags'].includes(p.cat) ? ['one', 'both'] : ['one'];
    const src = PROTO_SOURCED[p.sku];
    if (src && p.stock === 'quote') { [p.origin, p.supplier, p.minQty] = src; p.leadDays = src[3]; }
    else if (made) { p.minQty = p.sku === 'HAK-LY001' ? 50 : p.sku === 'HAK-TS001' ? 10 : [50, 100, 250][i % 3]; p.leadDays = p.sku === 'HAK-LY001' ? 4 : p.sku === 'HAK-TS001' ? 10 : [7, 10, 14, 21][i % 4]; } else p.minQty = p.minQty || 1; 
    p.moq = moqBand(p.minQty);
    if (p.leadDays) p.lead = leadBand(p.leadDays);
    const kit = window.HK_GIFTSUITE && window.HK_GIFTSUITE.SETS[p.sku]; 
    if (PROTO_SETS[p.sku]) Object.assign(p, PROTO_SETS[p.sku], kit ? { items: kit.components.length } : {});
  });

  const sourcedLead = (sku) => (PROTO_SOURCED[sku] ? PROTO_SOURCED[sku][3] : null);

  const T = (facet, value, label, proto) => ({ facet, value, label, ...(proto ? { proto: true } : {}) });
  const TYPES = {
    drinkware: { bottles: [T('group', 'thermal', 'Thermal bottles', true), T('group', 'sports', 'Sports bottles', true), T('group', 'glass', 'Glass bottles', true)] },
    stationery: { notebooks: [T('size', 'a5', 'A5 notebooks'), T('group', 'natural', 'Cork and bamboo notebooks', true), T('group', 'charging', 'Charging notebooks', true)] },
    apparel: { 't-shirts': [T('style', 'round', 'Round-neck T-shirts'), T('style', 'vneck', 'V-neck T-shirts'), T('style', 'long', 'Long-sleeve T-shirts')] },
    lanyards: { lanyards: [T('size', '15mm', '15 mm lanyards'), T('size', '20mm', '20 mm lanyards')] },
  };
  const GROUP = {
    bottles: { thermal: (p) => /thermal|vacuum|insulated|flask/i.test(p.name), sports: (p) => /sport|gym|hydration/i.test(p.name), glass: (p) => /glass/i.test(p.name) },
    notebooks: { natural: (p) => list(p.material).some((m) => ['cork', 'bamboo'].includes(m)), charging: (p) => /charging/i.test(p.name) },
  };
  products.forEach((p) => { const g = GROUP[p.sub]; if (g) p.group = Object.keys(g).filter((k) => g[k](p)); });
  labels.group = {};
  categories.forEach((c) => { c.types = TYPES[c.slug] || {}; Object.values(c.types).flat().forEach((t) => { if (t.facet === 'group') labels.group[t.value] = t.label; }); });

  const NO_PRICE_YET = ['HK0446', 'HK0471', 'HK0472', 'HK394'];
  const hiddenNoPrice = [];
  for (let i = products.length - 1; i >= 0; i--) if (NO_PRICE_YET.includes(products[i].sku)) hiddenNoPrice.unshift(...products.splice(i, 1));

  window.HK_CATALOGUE = { colours, categories, all, moreText, labels, products, occasions, enrich, sourcedLead, hiddenNoPrice, imagePath: 'assets/images/products/', pageSize: 24, demoPrices: true };
})();
