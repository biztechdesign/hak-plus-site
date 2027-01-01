(function () {
  'use strict';

  const rules = {
    currency: 'AED',
    vat: { rate: 0.05, included: true, src: 'doc12' },
    printing: {
      src: 'proto',
      perPiece: { laser: 3, pad: 1.5, screen: 1.2, uv: 3.5, uv360: 4.5, embroidery: 3.5, dtf: 4, heat: 3, deboss: 3.5 },
      perColour: ['screen', 'pad'], setup: { screen: 150, pad: 60 }, setupPerColour: ['screen', 'pad'], setupPerArtwork: ['screen', 'pad'],
      maxColours: { screen: 4, pad: 4 },
      sizes: [{ upTo: 100, x: 1 }, { upTo: 300, x: 1.25 }, { x: 1.5 }], max: [100, 100],
    },
    artwork: {
      formats: ['ai', 'eps', 'pdf', 'psd', 'png', 'jpg', 'jpeg', 'gif', 'tif', 'tiff', 'bmp', 'ico'],
      label: 'AI, EPS, PDF, PSD, PNG, JPG, GIF, TIF, BMP or ICO',
      maxMB: 50,
      src: 'client-ref',
      designHelp: { offered: true, route: 'quote', src: 'doc12' },
    },
    delivery: {
      emirates: ['Abu Dhabi', 'Al Ain', 'Dubai', 'Sharjah', 'Ras Al Khaimah', 'Fujairah', 'Ajman', 'Umm Al Quwain'],
      methods: [
        { id: 'courier', label: 'Courier delivery', icon: 'local_shipping', lead: '2–4 working days after production', charge: null, src: 'client-ref' },
        { id: 'collect', label: 'Collect from HAK Plus', icon: 'storefront', lead: 'Ready when production is complete', charge: 0, src: 'client-ref' },
      ],
      collection: { name: 'HAK Plus headquarters', lines: ['Warehouse 1, 2, 3, Wadi Al Rafesa St', 'Opposite Alma Supermarket, Industrial Area 17', 'Sharjah, United Arab Emirates'], hours: 'Working hours: 9 AM to 6 PM', src: 'site' },
      chargeNote: 'Calculated at checkout',
      courierUnavailable: [],
      addressAt: 'checkout',
    },
    fulfilment: { processingDays: 1, brandedProduction: '5–7 days', bulkQuoteFrom: 50, src: 'proto' },
    personalisation: { modes: ['same', 'multiple', 'colour', 'piece'], default: 'same', maxFiles: null, bulk: 'proposed', src: 'client-ref' },
    downloads: [{ label: 'HAK Plus catalogue 2025–26', meta: 'PDF', route: 'catalogue', icon: 'menu_book', src: 'site' }],
  };

  const methods = {
    laser: { label: 'Laser engraving', icon: 'stylus_laser_pointer', note: 'Permanent, tone-on-tone mark on metal.', img: 'assets/images/printing/method-laser-engraving.webp' },
    pad: { label: 'Pad printing', icon: 'approval', note: 'Small logos in one or two colours.', img: 'assets/images/printing/method-pad-printing.webp' },
    screen: { label: 'Screen printing', icon: 'format_paint', note: 'Solid colours for larger runs.', img: 'assets/images/printing/method-screen-printing.webp' },
    uv: { label: 'UV printing', icon: 'print', note: 'Full-colour print on flat areas.', img: 'assets/images/printing/method-uv-printing.webp' },
    uv360: { label: '360° UV printing', icon: '360', note: 'Full-colour print that wraps around the product.', img: 'assets/images/printing/method-uv-printing.webp' },
    embroidery: { label: 'Embroidery', icon: 'gesture', note: 'Stitched logo with a premium finish.', img: 'assets/images/printing/method-embroidery.webp' },
    heat: { label: 'Heat transfer', icon: 'iron', note: 'Detailed full-colour transfers.', img: 'assets/images/printing/method-heat-transfer.webp' },
    dtf: { label: 'DTF printing', icon: 'imagesmode', note: 'Full-colour film transfer, good for detailed artwork.', img: 'assets/images/printing/method-heat-transfer.webp' },
    digital: { label: 'Digital transfer', icon: 'imagesmode', note: 'Full-colour film transfer (DTF), good for detailed artwork.', img: 'assets/images/printing/method-heat-transfer.webp' },
    screentransfer: { label: 'Screen transfer', icon: 'layers', note: 'Screen printed on a film, then pressed onto the fabric.', img: 'assets/images/printing/screen-printing-tshirt.webp', focus: '68% 20%' }, 
    reflective: { label: 'Transfer reflective', icon: 'flare', note: 'One-colour transfer that reflects light.', img: 'assets/images/printing/heat-transfer-bag.webp', focus: '49% 49%' }, 
    deboss: { label: 'Debossing', icon: 'texture', note: 'Pressed, ink-free mark into the material.', img: null },
    sublimation: { label: 'Sublimation', icon: 'water_drop', note: 'Dye printed into polyester fabric.', img: null },
    patchprint: { label: 'Printed logo', icon: 'approval', note: 'Your logo printed on the phone patch.', img: null }, 
  };

  const details = {
    HK91: {
      carton: { pcs: 50, l: 50, w: 40, h: 30, gross: 12, src: 'proto' }, 
      priceTiers: [{ min: 1, unit: 32 }, { min: 50, unit: 30.5 }, { min: 100, unit: 29 }, { min: 250, unit: 27.5 }, { min: 500, unit: 26 }, { min: 1000, unit: 24.5 }], 
      kind: 'standard',
      summary: 'A matte-finish 500 ml thermal bottle in three colours, ready for your logo. A dependable choice for onboarding kits, events and everyday team gifting.',
      description: [
        'A slim 500 ml bottle with a soft matte finish, offered in black, navy and red so you can match your brand colours.',
        'Order it plain, or add your logo with one of four printing methods. Our team checks every artwork file before production.',
      ],
      highlights: ['500 ml capacity', 'Matte finish', 'Four printing methods'],
      tags: ['events', 'onboarding', 'exhibitions'],
      faq: [
        ['What is the minimum order?', '25 pieces. You can mix black, navy and red in one order; the minimum counts all colours together.'],
        ['Which printing methods can I choose?', 'Laser engraving, pad printing, screen printing and 360° UV printing. The printing window shows which positions each method can print.'],
        ['Can I order it without printing?', 'Yes. Choose “No printing” and add it to your cart unprinted.'],
        ['Do I see the design before production?', 'Yes. You approve your artwork before we start production.'],
      ],
      gallery: [
        { src: 'assets/images/products/hk91-atsali-bottle.webp', alt: 'Matte thermal bottle 500 ml in black, navy and red', w: 413, h: 488, colour: null, label: 'All colours' },
        { src: 'assets/images/products/variants/hk91-black.webp', alt: 'Matte thermal bottle 500 ml, black', w: 413, h: 488, colour: 'black' },
        { src: 'assets/images/products/variants/hk91-navy.webp', alt: 'Matte thermal bottle 500 ml, navy', w: 413, h: 488, colour: 'navy' },
        { src: 'assets/images/products/variants/hk91-red.webp', alt: 'Matte thermal bottle 500 ml, red', w: 413, h: 488, colour: 'red' },
        { type: 'video', src: 'assets/video/hk91-demo.mp4', poster: 'assets/video/hk91-demo-poster.webp', alt: 'Product video of the matte thermal bottle in black, navy and red', label: 'Product video (example)', w: 640, h: 640, colour: null, demo: true },
      ],
      videos: [{ src: 'assets/video/hk91-demo.mp4', poster: 'assets/video/hk91-demo-poster.webp', label: 'Product film (example)' }],
      specs: [
        ['SKU', 'HK91'], ['Capacity', '500 ml'], ['Finish', 'Matte'], ['Colours', 'Black, navy, red'],
        ['Material', 'Stainless steel', 'proto'], ['Printing methods', 'Laser engraving, pad printing, screen printing, 360° UV printing'],
      ],
      specGroups: [['Bottle', ['Capacity', 'Material', 'Finish', 'Colours']], ['Order and printing', ['SKU', 'Printing methods']]],
      variantStock: { black: { available: 820, reserved: 160 }, navy: { available: 430, reserved: 45 }, red: { available: 0, reserved: 0 } },
      allow: { cart: true, quote: true },
      prices: { public: 32 },
      packaging: ['standard', 'gift-wrap', 'special'],
      moq: { unbranded: 25, branded: 25, src: 'proto' },
      branding: {
        optional: true,
        positions: { front: 'Front', back: 'Back', both: 'Front and back', wrap: 'Wrap-around' },
        methodPositions: { laser: ['front', 'back', 'both'], pad: ['front', 'back', 'both'], screen: ['front', 'back', 'both'], uv360: ['wrap'] },
        split: { both: ['front', 'back'] },
        areas: [
          { id: 'front', label: 'Front', pic: 'bottle-front', methods: ['laser', 'pad', 'screen'], pricing: 'quoted', max: [40, 90], src: 'proto' },
          { id: 'back', label: 'Back', pic: 'bottle-back', methods: ['laser', 'pad', 'screen'], pricing: 'quoted', max: [40, 90], src: 'proto' },
          { id: 'wrap', label: 'Wrap-around', pic: 'bottle-wrap', methods: ['uv360'], pricing: 'quoted', exclusive: true, max: [200, 120], src: 'proto' },
        ],
        artwork: { routes: ['upload', 'designer'], designFee: null },
        designIt: ['laser', 'pad', 'screen'],
        pricing: null, 
      },
      sources: { photo: 'site', colours: 'photo', price: 'proto (homepage dummy prices)', stock: 'proto', moq: 'proto', methods: 'site (catalogue note)', material: 'proto' },
    },

    'HAK-TS002': {
      carton: { pcs: 72, l: 60, w: 40, h: 35, gross: 13, src: 'proto' }, 
      kind: 'standard',
      variantStock: {
        black: { xs: { available: 40, reserved: 0 }, s: { available: 180, reserved: 20 }, m: { available: 260, reserved: 40 }, l: { available: 240, reserved: 30 }, xl: { available: 150, reserved: 10 }, xxl: { available: 60, reserved: 0 }, '3xl': { available: 0, reserved: 0 } },
        white: { xs: { available: 30, reserved: 0 }, s: { available: 160, reserved: 10 }, m: { available: 210, reserved: 25 }, l: { available: 200, reserved: 20 }, xl: { available: 90, reserved: 0 }, xxl: { available: 35, reserved: 0 }, '3xl': { available: 12, reserved: 0 } },
        navy: { xs: { available: 0, reserved: 0 }, s: { available: 70, reserved: 5 }, m: { available: 120, reserved: 15 }, l: { available: 110, reserved: 10 }, xl: { available: 60, reserved: 0 }, xxl: { available: 20, reserved: 0 }, '3xl': { available: 0, reserved: 0 } },
        grey: { xs: { available: 15, reserved: 0 }, s: { available: 55, reserved: 0 }, m: { available: 90, reserved: 10 }, l: { available: 85, reserved: 5 }, xl: { available: 40, reserved: 0 }, xxl: { available: 10, reserved: 0 }, '3xl': { available: 0, reserved: 0 } },
      },
      allow: { cart: true, quote: true },
      prices: { public: 18 },
      packaging: ['standard', 'gift-wrap'],
      moq: { unbranded: 25, branded: 25, src: 'proto' },
      branding: {
        optional: true,
        areas: [
          { id: 'front', label: 'Front', pic: 'tee-front', methods: ['dtf', 'screen', 'heat'], pricing: 'quoted', max: [230, 200], src: 'proto' },
          { id: 'back', label: 'Back', pic: 'tee-back', methods: ['dtf', 'screen', 'heat'], pricing: 'quoted', max: [280, 350], src: 'proto' },
          { id: 'chest', label: 'Left chest', pic: 'tee-chest', methods: ['embroidery', 'dtf', 'heat'], pricing: 'quoted', max: [100, 100], src: 'proto' },
          { id: 'sleeve', label: 'Sleeve', pic: 'tee-sleeve', methods: ['embroidery', 'heat'], pricing: 'quoted', max: [80, 100], src: 'proto' },
        ],
        artwork: { routes: ['upload', 'designer'], designFee: null },
        designIt: ['dtf', 'screen', 'heat'],
        pricing: null,
      },
      sources: { stock: 'proto', moq: 'proto', areas: 'proto', price: 'proto (catalogue)' },
    },

    HK474: {
      carton: { pcs: 20, l: 50, w: 40, h: 35, gross: 13, src: 'proto' }, 
      kind: 'giftset',
      summary: 'A cork notebook and a metal pen, packed together and ready for your logo on each item. A practical set for onboarding, events and client thank-yous.',
      description: [
        'Two everyday items in one set. Order it plain, or brand each item with its own print position and technique.',
        'Our team checks every artwork file before production and can prepare a mock-up for your approval.',
      ],
      kit: {
        unit: ['set', 'sets'],
        items: [
          { id: 'notebook', sku: 'HK0107', name: 'A5 cork notebook', shape: 'notebook', qty: 1, img: 'assets/images/products/hk0107-lidsky-cork-notebook.webp', methods: ['laser', 'uv', 'deboss', 'screen'], positions: { front: 'Front cover', back: 'Back cover' }, available: 75 },
          { id: 'pen', sku: 'HK0459', name: 'Metal ball pen', shape: 'pen', qty: 1, img: 'assets/images/products/hk0459-biro-pen.webp', methods: ['laser', 'pad', 'uv'], positions: { barrel: 'Barrel', clip: 'Clip' }, available: 1200 },
        ],
        addons: [
          { id: 'giftWrap', label: 'Gift wrap', text: 'Each set wrapped by our packing team.', icon: 'redeem' },
          { id: 'specialPack', label: 'Special packaging', text: 'A branded sleeve or box chosen with your salesperson.', icon: 'inventory_2' },
        ],
        src: 'proto',
      },
      moq: { unbranded: 25, branded: 25, src: 'proto' }, 
      specs: [['SKU', 'HK474'], ['Items in the set', 'A5 cork notebook, metal ball pen', 'proto'], ['Printing methods', 'Laser engraving, UV printing', 'proto']],
      sources: { photo: 'site', price: 'proto (catalogue prototype price)', items: 'proto', positions: 'proto', stock: 'proto', moq: 'proto' },
    },

    'HAK-LY001': {
      carton: { pcs: 500, l: 45, w: 35, h: 30, gross: 12, src: 'proto' }, 
      kind: 'configurable',
      flow: 'parts', 
      stock: 'mto',
      noun: ['lanyard', 'lanyards'],
      maxPrint: { length: 900, patch: [45, 45], src: 'proto' }, 
      summary: 'Full-colour printed lanyards for staff, visitors and events, with your choice of width, clip, safety breakaway and card holder.',
      description: [
        'Custom lanyards for staff, visitors, conferences and events, printed in full colour on a white fabric strap.',
        'Print the front only, the same design on both sides, or a different design on each side.',
      ],
      hideInfo: ['delivery'],
      tags: ['events', 'onboarding', 'exhibitions'],
      videos: [{ src: 'assets/video/hak-ly001-demo.mp4?v=2', poster: 'assets/images/lanyards/gallery-1.webp', label: 'Product film (example)' }],
      faq: [
        ['What is the minimum order?', '50 lanyards. The price per piece goes down as the quantity goes up.'],
        ['Can the front and back have different designs?', 'Yes. Choose “Front and back, different designs” and upload one file for each side.'],
        ['Can I choose my own colour for the safety breakaway or card holder?', 'Yes, where the option says “Your PMS colour”. Write the PMS code in the instructions when you add your artwork.'],
        ['Do I see the lanyard before production?', 'Yes. You approve a mockup, a photo or video of the first piece, or a physical sample before the full run.'],
      ],
      gallery: [
        { src: 'assets/images/lanyards/gallery-1.webp', alt: 'Lanyard printed in full colour with an oval metal hook', w: 1000, h: 1000, colour: null, label: 'Full-colour print' },
        { src: 'assets/images/lanyards/gallery-2.webp', alt: 'Two printed lanyards, one with a black safety breakaway', w: 1000, h: 1000, colour: null, label: 'Safety breakaway' },
        { src: 'assets/images/lanyards/gallery-3.webp', alt: 'Printed lanyard hanging at full length', w: 500, h: 500, colour: null, label: 'Full length' },
        { src: 'assets/images/lanyards/gallery-4.webp', alt: 'Lanyard with an all-over floral print', w: 500, h: 500, colour: null, label: 'All-over print' },
        { src: 'assets/images/lanyards/gallery-5.webp', alt: 'Red, white and multicolour printed lanyard', w: 500, h: 500, colour: null, label: 'Full-colour print' },
        { type: 'video', src: 'assets/video/hak-ly001-demo.mp4?v=2', poster: 'assets/images/lanyards/gallery-1.webp', alt: 'Slideshow of printed lanyards', label: 'Product video (example)', w: 640, h: 640, colour: null, demo: true },
      ],
      parts: [
        { id: 'colour', opts: ['colour'] }, { id: 'position', opts: ['position'], open: true }, { id: 'width', opts: ['width'], open: true }, { id: 'clip', opts: ['clip'] }, { id: 'safety', opts: ['safety'] },
        { id: 'accessory', opts: ['accessory'] }, { id: 'logo', opts: ['logo'] }, { id: 'packaging', opts: ['packaging'] }, { id: 'sample', opts: ['sample'] },
      ],
      options: [
        { id: 'colour', label: 'Lanyard colour', type: 'single', def: 'white', values: [{ id: 'white', label: 'White fabric, full-colour print', img: 'assets/images/lanyards/colour-white.svg' }] },
        { id: 'width', label: 'Width', type: 'single', def: '20', values: [
          { id: '10', label: '10 mm', img: 'assets/images/lanyards/width-10.svg?v=2' }, { id: '15', label: '15 mm', img: 'assets/images/lanyards/width-15.svg?v=2' }, { id: '20', label: '20 mm', img: 'assets/images/lanyards/width-20.svg?v=2' }, { id: '25', label: '25 mm', img: 'assets/images/lanyards/width-25.svg?v=2', add: 0.3 } ] },
        { id: 'position', label: 'Print position', type: 'single', def: 'different', values: [
          { id: 'front', label: 'Front', img: 'assets/images/lanyards/print-front.svg?v=2', areas: [['front', 'Front']] },
          { id: 'same', label: 'Front and back, same design', img: 'assets/images/lanyards/print-same.svg?v=2', add: 0.4, areas: [['both', 'Front and back']] },
          { id: 'different', label: 'Front and back, different designs', img: 'assets/images/lanyards/print-different.svg?v=2', add: 0.6, areas: [['front', 'Front'], ['back', 'Back']] } ] },
        { id: 'clip', label: 'Clips', one: 'Clip', type: 'single', def: 'L0', values: [
          { id: 'L0', label: 'Standard hook', img: 'assets/images/lanyards/clip-standard.webp' }, { id: 'L1', label: 'Oval hook', img: 'assets/images/lanyards/clip-oval.webp', add: 0.2 }, { id: 'L2', label: 'Black oval hook', img: 'assets/images/lanyards/clip-black-oval.webp', add: 0.25 },
          { id: 'L3', label: 'J-hook', img: 'assets/images/lanyards/clip-j-hook.webp' }, { id: 'L4', label: 'Bulldog clip', img: 'assets/images/lanyards/clip-bulldog.webp', add: 0.15 }, { id: 'L5', label: 'Mobile holder', img: 'assets/images/lanyards/clip-mobile.webp', add: 0.6 } ] },
        { id: 'safety', label: 'Safety breakaway', type: 'single', def: 'none', values: [
          { id: 'none', label: 'No safety clip', none: true }, { id: 'S1', label: 'Black plastic', img: 'assets/images/lanyards/safety-black.webp', add: 0.4 }, { id: 'S1-PMS', label: 'Your PMS colour', img: 'assets/images/lanyards/safety-pms.webp', add: 0.75, pms: true } ] },
        { id: 'accessory', label: 'Additional accessories', type: 'single', def: 'none', sets: [['holder', 'Card holders'], ['patch', 'Phone patches']], values: [
          { id: 'none', label: 'None', none: true, set: 'holder' },
          { id: 'MLPVBH-A', label: 'Clear holder', hint: '94 × 61 mm', img: 'assets/images/lanyards/holder-a.webp', add: 0.6, set: 'holder' }, { id: 'MLPVBH-B', label: 'Clear holder', hint: '101 × 155 mm', img: 'assets/images/lanyards/holder-b.webp', add: 0.9, set: 'holder' }, { id: 'MLPVBH-C', label: 'Clear holder', hint: '106 × 67 mm', img: 'assets/images/lanyards/holder-c.webp', add: 0.65, set: 'holder' },
          { id: 'MLAS02', label: 'Rigid holder', hint: '87 × 53 mm', img: 'assets/images/lanyards/holder-landscape.webp', add: 1.5, set: 'holder' }, { id: 'MLAS02-PMS', label: 'Rigid holder, your PMS colour', hint: '87 × 53 mm', img: 'assets/images/lanyards/holder-landscape-pms.webp', add: 1.9, pms: true, set: 'holder' },
          { id: 'MLAS03', label: 'Rigid holder', hint: '53 × 85 mm', img: 'assets/images/lanyards/holder-portrait.webp', add: 1.5, set: 'holder' }, { id: 'MLAS03-PMS', label: 'Rigid holder, your PMS colour', hint: '53 × 85 mm', img: 'assets/images/lanyards/holder-portrait-pms.webp', add: 1.9, pms: true, set: 'holder' },
          { id: 'patch-white', label: 'White', img: 'assets/images/lanyards/patch-white.webp', add: 1.8, set: 'patch' },
          { id: 'patch-black', label: 'Black', img: 'assets/images/lanyards/patch-black.webp', add: 1.8, set: 'patch' },
          { id: 'patch-grey', label: 'Grey', hint: '413 C', img: 'assets/images/lanyards/patch-grey.webp', add: 1.8, set: 'patch' },
          { id: 'patch-orange', label: 'Orange', hint: '1375 C', img: 'assets/images/lanyards/patch-orange.webp', add: 1.8, set: 'patch' },
          { id: 'patch-red', label: 'Red', hint: '207 C', img: 'assets/images/lanyards/patch-red.webp', add: 1.8, set: 'patch' },
          { id: 'patch-coral', label: 'Coral red', hint: '173 C', img: 'assets/images/lanyards/patch-coral.webp', add: 1.8, set: 'patch' },
          { id: 'patch-purple', label: 'Purple', hint: 'Purple C', img: 'assets/images/lanyards/patch-purple.webp', add: 1.8, set: 'patch' },
          { id: 'patch-pink', label: 'Pink', hint: '2036 C', img: 'assets/images/lanyards/patch-pink.webp', add: 1.8, set: 'patch' },
          { id: 'patch-turquoise', label: 'Light turquoise', hint: '0921 C', img: 'assets/images/lanyards/patch-turquoise.webp', add: 1.8, set: 'patch' },
          { id: 'patch-blue', label: 'Blue', hint: '7690 C', img: 'assets/images/lanyards/patch-blue.webp', add: 1.8, set: 'patch' },
          { id: 'patch-lightblue', label: 'Light blue', hint: '2915 C', img: 'assets/images/lanyards/patch-lightblue.webp', add: 1.8, set: 'patch' },
          { id: 'patch-darkblue', label: 'Dark blue', hint: '2747 C', img: 'assets/images/lanyards/patch-darkblue.webp', add: 1.8, set: 'patch' },
        ] },
        { id: 'logo', label: 'Logo on patch', whyNot: 'Choose a phone patch under Additional accessories first.', type: 'single', def: 'none', when: { accessory: 'patch' }, values: [
          { id: 'none', label: 'No logo', none: true },
          { id: '1-1', label: '1 colour, 1 side', img: 'assets/images/lanyards/logo-1-1.webp', add: 0.4, areas: [['patch', 'Phone patch', 'patchprint']] },
          { id: '2-1', label: '2 colours, 1 side', img: 'assets/images/lanyards/logo-2-1.webp', add: 0.6, areas: [['patch', 'Phone patch', 'patchprint']] },
          { id: '3-1', label: '3 colours, 1 side', img: 'assets/images/lanyards/logo-3-1.webp', add: 0.8, areas: [['patch', 'Phone patch', 'patchprint']] },
          { id: '1-2', label: '1 colour, 2 sides', img: 'assets/images/lanyards/logo-1-2.webp', add: 0.8, areas: [['patch', 'Phone patch', 'patchprint']] },
          { id: '2-2', label: '2 colours, 2 sides', img: 'assets/images/lanyards/logo-2-2.webp', add: 1.2, areas: [['patch', 'Phone patch', 'patchprint']] },
          { id: '3-2', label: '3 colours, 2 sides', img: 'assets/images/lanyards/logo-3-2.webp', add: 1.6, areas: [['patch', 'Phone patch', 'patchprint']] },
        ] },
        { id: 'packaging', label: 'Packaging', type: 'single', def: 'bulk', values: [{ id: 'bulk', label: 'Bulk, 50 pieces per pack', icon: 'inventory_2' }] },
        { id: 'sample', label: 'Sample', type: 'single', def: 'none', values: [{ id: 'none', label: 'No sample', none: true }, { id: 'photo', label: 'Photo of the first piece', icon: 'photo_camera', proof: 'photo' }, { id: 'physical', label: 'Physical sample', icon: 'package_2', proof: 'sample' }] },
        { id: 'method', label: 'Printing method', type: 'fixed', values: [{ id: 'sublimation', label: 'Sublimation' }], def: 'sublimation' },
      ],
      addSrc: 'proto',
      packaging: 'Bulk, 50 pieces per pack',
      quantity: {
        moq: 50, def: 50, step: 10, max: 100000, src: 'proto', customPricing: 'tier', priceOnRequest: false,
        shipping: [{ id: 'default', label: 'Default shipping', short: 'Default', days: '10 days' }, { id: 'fast', label: 'Fast shipping', short: 'Fast', days: '8 days', add: 0.32 }],
        tiers: [
          { min: 50, unit: 5.0, production: '4 days' }, { min: 100, unit: 4.25, production: '4 days' }, { min: 200, unit: 3.75, production: '4 days' },
          { min: 300, unit: 3.5, production: '4 days' }, { min: 400, unit: 3.25, production: '4 days' }, { min: 600, unit: 3.0, production: '4 days' },
        ],
        includes: { vat: true, printing: true, delivery: false },
      },
      specs: [
        ['SKU', 'HAK-LY001'], ['Strap', 'White fabric, printed in full colour'], ['Widths', '10, 15, 20 or 25 mm'], ['Clips', 'Standard hook, oval hook, black oval hook, J-hook, bulldog clip, mobile holder'],
        ['Safety breakaway', 'Optional, in black or your PMS colour'], ['Card holders', 'Clear or rigid, optional'], ['Phone patch', '12 colours, optional'],
        ['Print position', 'Front, or front and back'], ['Minimum order', '50 pieces'], ['Packaging', 'Bulk, 50 pieces per pack'],
      ],
      specGroups: [['Lanyard', ['Strap', 'Widths', 'Clips', 'Safety breakaway', 'Card holders', 'Phone patch']], ['Order and printing', ['SKU', 'Print position', 'Minimum order', 'Packaging']]],
      sources: { options: 'client-ref', photo: 'client-ref', prices: 'proto', stock: 'proto' },
    },

    'HAK-TS001': {
      carton: { pcs: 72, l: 60, w: 40, h: 35, gross: 13, src: 'proto' }, 
      kind: 'configurable',
      sku: 'HAK-TS001',
      name: 'Custom T-shirt',
      cat: 'apparel',
      stock: 'mto',
      summary: 'T-shirts for corporate wear, events, teams and campaigns, in your choice of style, fabric, colour and printing.',
      description: [
        'Custom T-shirts made to your specification, for corporate events, promotional campaigns and team uniforms.',
      ],
      hideInfo: ['size-guide', 'delivery'], 
      tags: ['events', 'uniforms', 'promotions'], 
      videos: [], 
      faq: [
        ['What is the minimum order?', '10 pieces, in any mix of colours and sizes. Screen printing starts at 50 pieces.'],
        ['Can I order T-shirts without printing?', 'Yes. T-shirts are unprinted until you add a print. Enter your quantities and add them to your cart.'],
        ['Can I print on more than one position?', 'Yes. You can print on the front, back, left chest and sleeve, with one printing method for each position.'],
        ['Do I see the print before production?', 'Yes. You approve a mockup, a photo or video of the first piece, or a physical sample before the full run.'],
      ],
      highlights: ['Men / unisex sizes XXS to 6XL, ladies XS to XXL', 'Screen print, transfer or embroidery'],
      gallery: [
        { src: 'assets/images/printing/screen-printing-tshirt.webp', alt: 'Black crew-neck T-shirt with a small chest print', w: 1000, h: 1000, colour: 'black', fit: 'cover' },
        { src: 'assets/images/printing/method-heat-transfer.webp', alt: 'Close-up of a full-colour print on T-shirt fabric', label: 'Print detail', w: 504, h: 504, fit: 'cover' },
        { type: 'video', src: 'assets/video/hak-ts001-demo.mp4', poster: 'assets/video/hak-ts001-demo-poster.webp', alt: 'Product video of a black T-shirt with a chest print and print close-ups', label: 'Product video (example)', w: 640, h: 640, colour: null, demo: true },
      ],
      options: [
        { id: 'style', label: 'T-shirt style', type: 'single', values: [
          { id: 'round', label: 'Round neck' }, { id: 'vneck', label: 'V-neck', src: 'proto' } ], def: 'round' },
        { id: 'fabric', label: 'Fabric type', type: 'single', values: [
          { id: 'cotton', label: 'Cotton', hint: '100% cotton' }, { id: 'poly', label: 'Polyester', hint: 'Quick-dry', src: 'proto' } ], def: 'cotton' },
        { id: 'weight', label: 'Fabric weight', type: 'single', values: [
          { id: '160', label: '160 GSM', hint: 'Lightweight' }, { id: '180', label: '180 GSM', hint: 'Midweight' } ], def: '180' },
        { id: 'colour', label: 'T-shirt colours', type: 'colour', multiple: true, missing: 'Choose at least one T-shirt colour.', help: 'Choose one or more colours. With several colours, you split the quantity by colour and size in step 2.', values: [
          { id: 'black', label: 'Black', hex: '#1F2228' }, { id: 'white', label: 'White', hex: '#FFFFFF' }, { id: 'navy', label: 'Navy', hex: '#1E2A4A' },
          { id: 'blue', label: 'Royal blue', hex: '#2F55B5' }, { id: 'red', label: 'Red', hex: '#B3261E' }, { id: 'grey', label: 'Grey', hex: '#8A8F98', src: 'proto' } ] },
        { id: 'sizes', label: 'Available sizes', type: 'multi', missing: 'Choose at least one size.', help: 'Choose every size you need. You can split the quantity by size in step 2.', values: [
          { id: 'XXS', label: 'XXS', src: 'proto' }, { id: 'XS', label: 'XS', src: 'proto' }, { id: 'S', label: 'S' }, { id: 'M', label: 'M' }, { id: 'L', label: 'L' }, { id: 'XL', label: 'XL' }, { id: 'XXL', label: 'XXL' },
          { id: '3XL', label: '3XL', src: 'proto' }, { id: '4XL', label: '4XL', src: 'proto' }, { id: '5XL', label: '5XL', src: 'proto' }, { id: '6XL', label: '6XL', src: 'proto' },
          { id: 'W-XS', label: 'Ladies XS', short: 'XS', fit: 'ladies', src: 'proto' }, { id: 'W-S', label: 'Ladies S', short: 'S', fit: 'ladies', src: 'proto' }, { id: 'W-M', label: 'Ladies M', short: 'M', fit: 'ladies', src: 'proto' }, { id: 'W-L', label: 'Ladies L', short: 'L', fit: 'ladies', src: 'proto' }, { id: 'W-XL', label: 'Ladies XL', short: 'XL', fit: 'ladies', src: 'proto' }, { id: 'W-XXL', label: 'Ladies XXL', short: 'XXL', fit: 'ladies', src: 'proto' } ],
          fits: [['', 'Men / unisex'], ['ladies', 'Ladies']] }, 
        { id: 'method', label: 'Printing method', type: 'single', values: [
          { id: 'screen', label: 'Screen printing' }, { id: 'digital', label: 'Digital transfer' }, { id: 'screentransfer', label: 'Screen transfer' }, { id: 'reflective', label: 'Transfer reflective' }, { id: 'embroidery', label: 'Embroidery' } ], def: 'digital' },
        { id: 'position', label: 'Print areas', type: 'areas', missing: 'Choose at least one print area.', help: 'Each print area is priced by its printing method.', values: [
          { id: 'front', label: 'Front', max: [230, 200], methods: ['screen', 'digital', 'screentransfer', 'reflective'] }, { id: 'back', label: 'Back', max: [280, 350], methods: ['screen', 'digital', 'screentransfer', 'reflective'] },
          { id: 'chest', label: 'Left chest', max: [100, 100], methods: ['screen', 'digital', 'screentransfer', 'reflective', 'embroidery'] }, { id: 'sleeve', label: 'Sleeve', max: [80, 100], methods: ['digital', 'screentransfer', 'reflective', 'embroidery'], src: 'proto' } ],
          def: ['front'], setup: { front: { method: 'digital', colours: 1 } },
          maxColours: { screen: 8, digital: 'full', screentransfer: 8, reflective: 1, embroidery: 8 },
          src: 'proto' },
        { id: 'extras', label: 'Additional options', type: 'multi', optional: true, values: [
          { id: 'polybag', label: 'Individual polybag', src: 'proto' }, { id: 'label', label: 'Custom neck label', src: 'proto' } ] },
      ],
      groups: [['Style', ['style']], ['Fabric', ['fabric', 'weight']], ['Colour and size', ['colour', 'sizes']], ['Print setup', ['position'], { heading: true }], ['Additional options', ['extras']]],
      constraints: [
        { when: { fabric: 'poly' }, block: { weight: ['180'] }, why: 'Polyester is available in 160 GSM only.' },
        { when: { fabric: 'poly' }, block: { colour: ['grey', 'red'] }, why: 'Polyester comes in black, white, navy and royal blue.' },
        { when: { style: 'vneck' }, block: { sizes: ['XXS', 'XS', 'XXL', '3XL', '4XL', '5XL', '6XL', 'W-XS', 'W-XXL'] }, why: 'The V-neck is made in sizes S to XL.' },
        { when: { method: 'embroidery' }, block: { weight: ['160'] }, why: 'Embroidery needs 180 GSM fabric.' },
      ],
      quantity: {
        moq: 10,
        tiers: [
          { min: 10, unit: 12.0, production: '3–5 days', delivery: '1–2 days' },
          { min: 50, unit: 10.0, production: '3–5 days', delivery: '1–2 days' },
          { min: 100, unit: 8.5, production: '5–7 days', delivery: '1–2 days' },
          { min: 250, unit: 7.5, production: '5–7 days', delivery: '2–3 days' },
          { min: 500, unit: 6.5, production: '7–10 days', delivery: '2–3 days' },
          { min: 1000, unit: 5.5, production: '7–10 days', delivery: '2–3 days' },
        ],
        def: 100,
        custom: true,
        customPricing: 'tier',
        priceOnRequest: false,
        methodMin: { screen: 50 },
        includes: { vat: true, printing: false, delivery: false }, 
        sizeSplit: { offered: true, confirmed: false }, 
      },
      quotedCharges: {
        extras: 'Additional options are quoted.',
      },
      handling: { amount: null, src: 'proto' },
      printPricing: { src: 'proto', perPiece: { digital: 4.0, embroidery: 3.5, screen: 1.2 }, perColour: ['screen'], setup: { screen: 150 }, setupPerColour: ['screen'] },
      mockup: { required: false, src: 'proto' },
      specs: [
        ['SKU', 'HAK-TS001'], ['Styles', 'Round neck, V-neck'], ['Fabric', '100% cotton or polyester'], ['Fabric weight', '160 or 180 GSM'],
        ['Men / unisex sizes', 'XXS to 6XL'], ['Ladies sizes', 'XS to XXL'], ['Printing methods', 'Screen printing, digital transfer, screen transfer, transfer reflective, embroidery'], ['Minimum order', '10 pieces'],
      ],
      specGroups: [['T-shirt', ['Styles', 'Fabric', 'Fabric weight', 'Men / unisex sizes', 'Ladies sizes']], ['Order and printing', ['SKU', 'Minimum order', 'Printing methods']]],
      sizeGuide: null, 
      sources: { all: 'client-ref', vneck: 'proto', polyester: 'proto', constraints: 'proto', prices: 'client-ref (illustrative)', photo: 'site (printing page photo)' },
    },
  };

  const extra = [
    { sku: 'HAK-TS001', name: 'Custom T-shirt', cat: 'apparel', sub: 'tshirts', img: '../printing/screen-printing-tshirt.webp', colours: ['black', 'white', 'navy', 'blue', 'red'], stock: 'mto', type: 'custom' },
  ];

  window.HK_PRODUCTS = { rules, methods, details, extra, version: '2.15.0' };
})();
