/* MPP Inc Official Portal – reads content from Google Sheets (see config.js)
   and draws the pages: Home, Catalogue, About, Terms & Conditions.
   The order pages (Request a Quote, Track my order) come from orders.js. */
(function () {
  'use strict';
  var CFG = window.MPP_CONFIG || {};
  var DEFAULTS = window.MPP_DEFAULT_CONTENT || {};
  var TABS = Object.keys(DEFAULTS);
  var CACHE_KEY = 'mppinc-content-v1';
  var LANG_KEY = 'mppinc-lang';

  /* ------------------------------------------------------------ built-in labels */
  var UI = {
    en: {
      portal: 'MPP Inc Official Portal', home: 'Home', about: 'About MPP Inc', catalogue: 'Catalogue', terms: 'Terms & Conditions', forms: 'Forms',
      openMenu: 'Open menu', exploreCatalogue: 'Explore Catalogue', discover: 'Discover MPP Inc',
      quickLinks: 'Quick Links', resources: 'Resources', contact: 'Contact', priceList: 'Price List', sizeGuide: 'Size Guide', sopFull: 'Standard Operating Procedure', orgChart: 'Organisation Chart',
      email: 'Email', phone: 'Phone', office: 'Office', hours: 'Hours', rights: 'All rights reserved.', backTop: 'Back to top', admin: 'Admin login',
      aboutSub: 'Get to know MPP Incorporate UPSI, the people behind it and what it stands for.', info: 'MPP Inc Information', ourPeople: 'OUR PEOPLE', whoWeAre: 'WHO WE ARE',
      introduction: 'Introduction', ourInitiative: 'OUR INITIATIVE', established: 'Established', award: 'Entrepreneurship Leadership Award', background: 'Background', objectives: 'Objectives', roles: 'Roles & Responsibilities',
      wordsLeaders: 'WORDS FROM OUR LEADERS', messages: 'Messages',
      catTitle: 'Product Catalogue', catSub: 'Explore our products and available offerings.', products: 'Products', prices: 'Prices', options: 'Collars & Fabrics', sizing: 'Sizing',
      ourProducts: 'OUR PRODUCTS', apparel: 'Apparel Printing Services', from: 'From', onRequest: 'Price on request', viewPrices: 'View prices', viewDetails: 'View details', yourOrder: 'Your order', allMyOrders: 'All my orders', backToCat: 'Back to catalogue', seeSizeGuide: 'Size guide', otherProducts: 'Other products', pricingEy: 'PRICING', aboutPricing: 'How pricing works', howToOrderBtn: 'How to order', requestQuote: 'Request a quote',
      howToOrder: 'HOW TO ORDER', designInMind: 'Have a design and quantity in mind?', orderForms: 'Order forms', orderingProcedure: 'Ordering procedure',
      priceListEy: 'PRICE LIST', pricesNote: 'All prices are per piece in Malaysian Ringgit (RM).', jersey: 'Jersey', collarStyle: 'Collar style', pricePerPiece: 'price per piece', fabric: 'Fabric',
      shortSleeve: 'Short sleeve', longSleeve: 'Long sleeve', muslimah: 'Muslimah', addOns: 'Add-ons', extraSizes: 'EXTRA SIZES', otherItems: 'OTHER ITEMS', corporate: 'Corporate Shirt', corpAddOns: 'Corporate add-ons',
      men: 'Men', women: 'Women', minPcs: 'Min. {n} pcs', and: 'and',
      optionsEy: 'OPTIONS', optionsSub: 'Choose the collar style and fabric for your jersey.', collarStyles: 'Collar styles', fabricTypes: 'Fabric types', popular: 'POPULAR',
      sizingEy: 'SIZING', sizingSub: 'All measurements are in inches. Choose a chart below.', sizeChart: 'size chart (inches)', goodToKnow: 'Good to know',
      extraCharge: 'Jersey sizes from 3XL carry an extra charge. See', readyToOrder: 'Ready to order?', readySub: 'Pick your product, then send your quantity, budget and design for a quotation.',
      size: 'Size', chest: 'Chest', shoulder: 'Shoulder', sleeve: 'Sleeve', length: 'Length', short_sleeve: 'Short sleeve', long_sleeve: 'Long sleeve',
      termsSub: 'Please read these terms and our ordering procedure before placing an order with MPP Inc.', downloads: 'Downloads', partA: 'PART A', partB: 'PART B',
      termsLead: 'Terms and conditions for orders with MPP Incorporate UPSI.', sop: 'Standard Operating Procedure', sopLead: 'Customer Management Procedure – how MPP Inc handles your order from design to collection.',
      downloadPdf: 'Download PDF', viewPdf: 'View PDF', officialDocs: 'Official Documents', officialSub: 'The official signed versions, in Malay.', lastUpdated: 'Last updated',
      f1b: '1 month', f1: 'Submit your design and quantity at least one month before you need the products.', f2b: '50%', f2: 'Deposit required before production starts.',
      f3b: '2–3 weeks', f3: 'Estimated production time, depending on type and quantity.', f4b: 'KSAS', f4: 'Collect at the MPP Office, Student Centre, Sultan Azlan Shah Campus.',
      offline: 'Showing saved content – the latest updates could not be loaded.'
    },
    ms: {
      portal: 'Portal Rasmi MPP Inc', home: 'Utama', about: 'Mengenai MPP Inc', catalogue: 'Katalog', terms: 'Terma & Syarat', forms: 'Borang',
      openMenu: 'Buka menu', exploreCatalogue: 'Terokai Katalog', discover: 'Kenali MPP Inc',
      quickLinks: 'Pautan Pantas', resources: 'Sumber', contact: 'Hubungi Kami', priceList: 'Senarai Harga', sizeGuide: 'Panduan Saiz', sopFull: 'Tatacara Operasi Standard (SOP)', orgChart: 'Carta Organisasi',
      email: 'Emel', phone: 'Telefon', office: 'Pejabat', hours: 'Waktu operasi', rights: 'Hak cipta terpelihara.', backTop: 'Kembali ke atas', admin: 'Log masuk admin',
      aboutSub: 'Kenali MPP Incorporate UPSI, warga di sebaliknya dan matlamat yang diperjuangkannya.', info: 'Maklumat MPP Inc', ourPeople: 'WARGA KAMI', whoWeAre: 'SIAPA KAMI',
      introduction: 'Pengenalan', ourInitiative: 'INISIATIF KAMI', established: 'Ditubuhkan', award: 'Anugerah Kepimpinan Keusahawanan', background: 'Latar Belakang', objectives: 'Objektif', roles: 'Peranan & Tanggungjawab',
      wordsLeaders: 'KATA-KATA ALUAN', messages: 'Kata Aluan',
      catTitle: 'Katalog Produk', catSub: 'Terokai produk dan tawaran kami.', products: 'Produk', prices: 'Harga', options: 'Kolar & Fabrik', sizing: 'Saiz',
      ourProducts: 'PRODUK KAMI', apparel: 'Perkhidmatan Cetakan Pakaian', from: 'Dari', onRequest: 'Harga atas permintaan', viewPrices: 'Lihat harga', viewDetails: 'Lihat butiran', yourOrder: 'Tempahan anda', allMyOrders: 'Semua tempahan saya', backToCat: 'Kembali ke katalog', seeSizeGuide: 'Panduan saiz', otherProducts: 'Produk lain', pricingEy: 'HARGA', aboutPricing: 'Cara harga ditentukan', howToOrderBtn: 'Cara menempah', requestQuote: 'Mohon sebut harga',
      howToOrder: 'CARA MENEMPAH', designInMind: 'Sudah ada reka bentuk dan kuantiti?', orderForms: 'Borang tempahan', orderingProcedure: 'Tatacara tempahan',
      priceListEy: 'SENARAI HARGA', pricesNote: 'Semua harga adalah bagi sehelai dalam Ringgit Malaysia (RM).', jersey: 'Jersi', collarStyle: 'Jenis kolar', pricePerPiece: 'harga sehelai', fabric: 'Fabrik',
      shortSleeve: 'Lengan pendek', longSleeve: 'Lengan panjang', muslimah: 'Muslimah', addOns: 'Caj tambahan', extraSizes: 'SAIZ TAMBAHAN', otherItems: 'ITEM LAIN', corporate: 'Baju Korporat', corpAddOns: 'Caj tambahan korporat',
      men: 'Lelaki', women: 'Wanita', minPcs: 'Min. {n} helai', and: 'dan',
      optionsEy: 'PILIHAN', optionsSub: 'Pilih jenis kolar dan fabrik untuk jersi anda.', collarStyles: 'Jenis kolar', fabricTypes: 'Jenis fabrik', popular: 'POPULAR',
      sizingEy: 'SAIZ', sizingSub: 'Semua ukuran dalam inci. Pilih carta di bawah.', sizeChart: 'carta saiz (inci)', goodToKnow: 'Perlu diketahui',
      extraCharge: 'Saiz jersi 3XL ke atas dikenakan caj tambahan. Lihat', readyToOrder: 'Sedia untuk menempah?', readySub: 'Pilih produk anda, kemudian hantar kuantiti, bajet dan reka bentuk untuk sebut harga.',
      size: 'Saiz', chest: 'Dada', shoulder: 'Bahu', sleeve: 'Lengan', length: 'Panjang', short_sleeve: 'Lengan pendek', long_sleeve: 'Lengan panjang',
      termsSub: 'Sila baca terma dan tatacara tempahan ini sebelum membuat tempahan dengan MPP Inc.', downloads: 'Muat Turun', partA: 'BAHAGIAN A', partB: 'BAHAGIAN B',
      termsLead: 'Terma dan syarat bagi tempahan dengan MPP Incorporate UPSI.', sop: 'Tatacara Operasi Standard (SOP)', sopLead: 'Tatacara Pengurusan Pelanggan – cara MPP Inc menguruskan tempahan anda dari reka bentuk hingga pengambilan.',
      downloadPdf: 'Muat turun PDF', viewPdf: 'Lihat PDF', officialDocs: 'Dokumen Rasmi', officialSub: 'Versi rasmi yang telah disahkan, dalam Bahasa Melayu.', lastUpdated: 'Kemas kini terakhir',
      f1b: '1 bulan', f1: 'Kemukakan reka bentuk dan kuantiti sekurang-kurangnya satu bulan sebelum produk diperlukan.', f2b: '50%', f2: 'Deposit diperlukan sebelum penghasilan dimulakan.',
      f3b: '2–3 minggu', f3: 'Anggaran tempoh penghasilan, bergantung pada jenis dan kuantiti.', f4b: 'KSAS', f4: 'Ambil di Pejabat MPP, Pusat Pelajar, Kampus Sultan Azlan Shah.',
      offline: 'Memaparkan kandungan tersimpan – kemas kini terkini tidak dapat dimuatkan.'
    }
  };

  /* ------------------------------------------------------------ state */
  var S = { data: DEFAULTS, lang: readLang(), menu: false, collar: null, chart: null, offline: false };

  function store(k, v) { try { if (v === undefined) return window.localStorage.getItem(k); window.localStorage.setItem(k, v); } catch (e) { return null; } }
  function readLang() { var l = store(LANG_KEY); return l === 'ms' || l === 'en' ? l : (CFG.DEFAULT_LANG === 'ms' ? 'ms' : 'en'); }

  /* ------------------------------------------------------------ helpers */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function txt(s) { return esc(s).replace(/\n/g, '<br>'); }
  function tabRows(name) { return (S.data[name] || []).slice(); }
  function shown(r) { return !/^(no|n|false|0|hide|hidden|tidak)$/i.test(String(r.show || '').trim()); }
  function byOrder(a, b) { var x = parseFloat(a.order), y = parseFloat(b.order); return (isNaN(x) ? 1e9 : x) - (isNaN(y) ? 1e9 : y); }
  function rows(name) { return tabRows(name).filter(shown).sort(byOrder); }
  function f(r, base) { return (r[base + '_' + S.lang] || r[base + '_en'] || r[base] || '').trim(); }
  function L(key) { return UI[S.lang][key] != null ? UI[S.lang][key] : (UI.en[key] != null ? UI.en[key] : key); }
  var TEXT = {};
  function indexText() { TEXT = {}; tabRows('Text').forEach(function (r) { if (r.key) TEXT[String(r.key).trim()] = r; }); }
  function T(key) { var r = TEXT[key]; if (!r) return L(key); return (r[S.lang] || r.en || '').trim(); }
  function list(s) { return String(s || '').split('|').map(function (x) { return x.trim(); }).filter(Boolean); }
  function money(v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isNaN(n) ? esc(v) : n.toFixed(2); }
  function driveId(u) {
    var s = String(u || '').trim();
    var m = s.match(/\/d\/([\w-]{10,})/) || s.match(/[?&]id=([\w-]{10,})/);
    if (m) return m[1];
    // a bare Google Drive file ID (Sheets never turns this into a chip)
    return /^[\w-]{25,}$/.test(s) ? s : '';
  }
  function img(u, w) { var id = driveId(u); return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 1200) : String(u || ''); }
  function pdf(u) {
    var id = driveId(u); u = String(u || '').trim();
    if (id) return { view: 'https://drive.google.com/file/d/' + id + '/view', download: 'https://drive.google.com/uc?export=download&id=' + id };
    return u ? { view: u, download: u } : null;
  }
  var LEGACY = { forms: 'quote', payment: 'track' };
  function parts() { return location.hash.replace(/^#\/?/, '').split('?')[0].split('/'); }
  function route() { var h = parts(); var p = LEGACY[h[0]] || h[0] || 'home'; return { page: PAGES[p] ? p : 'home', sect: h[1] || '' }; }
  function href(p, sect) { return '#/' + p + (sect ? '/' + sect : ''); }
  function linkTo(spec) { var s = String(spec || '').trim(); if (!s) return ''; if (/^https?:/i.test(s)) return s; var parts = s.split('#'); return href(parts[0], parts[1]); }
  function ic(path, size, color) { return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; }
  var I = {
    menu: 'M4 7h16M4 12h16M4 17h16', doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5', down: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    up: 'M12 19V5M5 12l7-7 7 7', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', clock: 'M12 8v4l3 3M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', check: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
    people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v5M12 16.5v.5', up2: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12', card: 'M2 5h20v14H2zM2 10h20M6 15h4'
  };
  var RINGS = '<svg class="rings" aria-hidden="true" width="520" height="420" viewBox="0 0 520 420" fill="none" style="right:-80px;top:-90px"><circle cx="260" cy="210" r="200" stroke="#52D1FA" stroke-width="1.5"/><circle cx="260" cy="210" r="140" stroke="#52D1FA" stroke-width="1.5"/><circle cx="260" cy="210" r="80" stroke="#fff" stroke-width="1.5"/></svg>';

  /* ------------------------------------------------------------ layout */
  var NAV = [['home', 'home'], ['catalogue', 'catalogue'], ['mpp4u', 'mpp4u'], ['about', 'about'], ['terms', 'terms']];
  function header(cur) {
    var curNav = cur === 'quote' ? 'catalogue' : cur;
    var links = NAV.map(function (n) { return '<a href="' + href(n[0]) + '"' + (n[0] === curNav ? ' aria-current="page"' : '') + '>' + esc(L(n[1])) + '</a>'; }).join('');
    return '<div class="topbar"><div class="wrap"><span>Universiti Pendidikan Sultan Idris · ' + esc(L('portal')) + '</span><span class="hide-sm">' + esc(T('contact.email')) + ' · ' + esc(T('contact.phone')) + '</span></div></div>' +
      '<header class="header"><div class="wrap">' +
      '<a class="brand" href="' + href('home') + '"><img src="assets/img/upsi-logo.png" alt="Universiti Pendidikan Sultan Idris"><img src="assets/img/mppinc-logo.png" alt="MPP Inc – Majlis Perwakilan Pelajar Incorporate"><span class="div"></span><span class="txt"><strong>' + esc(L('portal')) + '</strong><small>Universiti Pendidikan Sultan Idris</small></span></a>' +
      '<div class="hright"><nav class="nav" aria-label="Main">' + links + '</nav>' +
      '<div class="lang" role="group" aria-label="Language / Bahasa"><button type="button" lang="en" title="English" data-lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button><button type="button" lang="ms" title="Bahasa Melayu" data-lang="ms" aria-pressed="' + (S.lang === 'ms') + '">BM</button></div>' +
      '<button type="button" class="burger" data-act="menu" aria-expanded="' + S.menu + '" aria-label="' + esc(L('openMenu')) + '">' + ic(I.menu, 22, '#0E3A5C') + '</button></div></div>' +
      (S.menu ? '<nav class="mnav" aria-label="Mobile">' + links + '</nav>' : '') + '</header>';
  }
  function footer() {
    var adminUrl = CFG.ADMIN_URL || 'admin.html';
    return '<footer class="footer"><div class="wrap cols">' +
      '<div class="stack" style="gap:16px"><div class="logos"><img src="assets/img/upsi-logo.png" alt="Universiti Pendidikan Sultan Idris"><img src="assets/img/mppinc-logo.png" alt="MPP Inc"></div>' +
      '<strong style="font:800 20px var(--head);color:#fff">MPP Inc</strong><p style="font-size:14px;line-height:1.7">Majlis Perwakilan Pelajar Incorporate<br>Universiti Pendidikan Sultan Idris<br>35900 Tanjong Malim, Perak, Malaysia</p></div>' +
      '<div class="stack" style="gap:12px"><h3>' + esc(L('quickLinks')) + '</h3>' + NAV.map(function (n) { return '<a href="' + href(n[0]) + '">' + esc(L(n[1])) + '</a>'; }).join('') + '<a href="' + href('track') + '">' + esc(L('trackOrder')) + '</a></div>' +
      '<div class="stack" style="gap:12px"><h3>' + esc(L('resources')) + '</h3><a href="' + href('catalogue', 'products') + '">' + esc(L('priceList')) + '</a><a href="' + href('catalogue', 'sizing') + '">' + esc(L('sizeGuide')) + '</a><a href="' + href('terms', 'sop') + '">' + esc(L('sopFull')) + '</a><a href="' + href('about', 'org') + '">' + esc(L('orgChart')) + '</a></div>' +
      '<div class="stack" style="gap:12px;font-size:14px;line-height:1.6"><h3>' + esc(L('contact')) + '</h3><span>' + esc(L('email')) + ': ' + esc(T('contact.email')) + '</span><span>' + esc(L('phone')) + ': ' + esc(T('contact.phone')) + '</span><span>' + esc(L('office')) + ': ' + esc(T('contact.office')) + '</span><span>' + esc(L('hours')) + ': ' + esc(T('contact.hours')) + '</span></div>' +
      '</div><div class="bottom"><div class="wrap"><span style="display:flex;gap:8px 22px;flex-wrap:wrap;align-items:center"><span>© ' + new Date().getFullYear() + ' MPP Inc, Universiti Pendidikan Sultan Idris. ' + esc(L('rights')) + '</span>' +
      (adminUrl ? '<a href="' + esc(adminUrl) + '" style="display:flex;align-items:center;gap:6px;min-height:44px;font-weight:600">' + ic(I.lock, 15) + esc(L('admin')) + '</a>' : '') + '</span>' +
      '<a class="tolink" href="#top" data-act="top">' + esc(L('backTop')) + '<span>' + ic(I.up, 18, '#0A2A43') + '</span></a></div></div></footer>';
  }
  function banner(titleKey, subKey, tabs, page) {
    return '<section class="banner">' + RINGS + '<div class="wrap"><nav aria-label="Breadcrumb"><a href="' + href('home') + '">' + esc(L('home')) + '</a><span aria-hidden="true">/</span><span style="color:#fff">' + esc(L(titleKey)) + '</span></nav>' +
      '<h1>' + esc(L(titleKey)) + '</h1><p>' + esc(L(subKey)) + '</p></div></section>' +
      (tabs.length ? '<div class="subnav"><nav class="wrap" aria-label="On this page">' + tabs.map(function (t) { return '<a href="' + href(page, t[0]) + '">' + esc(L(t[1])) + '</a>'; }).join('') + '</nav></div>' : '');
  }
  function head2(ey, title, sub) { return '<div class="head2"><span class="eyebrow">' + esc(ey) + '</span><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + txt(sub) + '</p>' : '') + '</div>'; }

  /* ------------------------------------------------------------ pages */
  function pageHome() {
    return '<section class="hero"><img src="' + esc(img(T('home.image'), 1920)) + '" alt="" aria-hidden="true"><div class="wrap"><div class="hero-copy">' +
      '<span class="hero-tag">' + esc(T('home.eyebrow')) + '</span><h1>' + esc(T('home.title')) + '</h1><p>' + txt(T('home.subtitle')) + '</p>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:8px"><a class="btn btn-red" href="' + href('catalogue') + '" style="padding:0 28px;min-height:52px">' + esc(L('exploreCatalogue')) + '</a><a class="btn btn-ghost" href="' + href('about') + '" style="padding:0 26px;min-height:52px">' + esc(L('discover')) + '</a></div>' +
      '</div></div></section>';
  }

  function node(p, size) {
    var name = f(p, 'name');
    return '<div class="node ' + size + '"><img src="' + esc(img(p.photo, 400)) + '" alt="' + esc(name) + '" loading="lazy"><div class="plate"><div class="nm">' + esc(name) + '</div><div class="rl">' + esc(f(p, 'role')) + '</div></div></div>';
  }
  function pageAbout() {
    var people = rows('Committee');
    var leaders = people.filter(function (p) { return /^lead/i.test(p.level || ''); });
    var managers = people.filter(function (p) { return /^manag/i.test(p.level || ''); });
    var members = people.filter(function (p) { return !/^(lead|manag)/i.test(p.level || ''); });
    var n = Math.max(managers.length, 1), pct = 50 / n;
    var chart = leaders.map(function (p, i) { return (i ? '<span class="vline"></span>' : '') + node(p, 'big'); }).join('') +
      (managers.length ? '<span class="vline"></span><div class="branch">' + (managers.length > 1 ? '<span class="bus" style="left:' + pct + '%;right:' + pct + '%"></span>' : '') +
        '<div class="cols" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr))">' + managers.map(function (m) {
          var under = members.filter(function (x) { var to = String(x.reports_to || '').trim().toLowerCase(); return to && (to === String(m.name_en || '').trim().toLowerCase() || to === String(m.name_ms || '').trim().toLowerCase()); });
          return '<div class="col"><span class="stub"></span>' + node(m, 'small') + under.map(function (x) { return '<span class="vline"></span>' + node(x, 'small'); }).join('') + '</div>';
        }).join('') + '</div></div>' : '');
    var orphans = members.filter(function (x) { return !managers.some(function (m) { var to = String(x.reports_to || '').trim().toLowerCase(); return to && (to === String(m.name_en || '').trim().toLowerCase() || to === String(m.name_ms || '').trim().toLowerCase()); }); });
    if (orphans.length) chart += '<div class="grid4" style="margin-top:40px;width:100%">' + orphans.map(function (x) { return node(x, 'small'); }).join('') + '</div>';

    var msgs = rows('Messages').map(function (g) {
      return '<div class="card msg" style="padding:24px;display:flex;gap:22px;align-items:flex-start"><img src="' + esc(img(g.photo, 400)) + '" alt="' + esc(g.name) + '" loading="lazy" style="width:120px;height:152px;object-fit:cover;border-radius:12px;flex-shrink:0;background:var(--ph)">' +
        '<div class="stack" style="gap:10px"><svg width="28" height="28" viewBox="0 0 24 24" fill="#52D1FA" aria-hidden="true"><path d="M10 7H6a3 3 0 0 0-3 3v4h5v-4H5.5A1.5 1.5 0 0 1 7 8.5h3zm10 0h-4a3 3 0 0 0-3 3v4h5v-4h-2.5A1.5 1.5 0 0 1 17 8.5h3z"/></svg>' +
        '<p style="font-size:15px;line-height:1.7;color:var(--body)">' + txt(f(g, 'text')) + '</p><div class="stack" style="gap:2px;border-top:1px solid var(--line);padding-top:10px"><strong style="font:700 15px var(--head);color:var(--navy)">' + esc(g.name) + '</strong><span style="font-size:13px;color:var(--link);font-weight:600">' + esc(f(g, 'role')) + '</span></div></div></div>';
    }).join('');
    function icard(icon, title, body) { return '<div class="card" style="padding:30px;display:flex;flex-direction:column;gap:14px"><span class="icon-tile">' + ic(icon, 24) + '</span><h3 style="font-size:20px">' + esc(title) + '</h3>' + body + '</div>'; }
    function ul(items) { return '<ul class="dot-list">' + items.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>'; }
    var P15 = '<p style="font-size:15px;line-height:1.7;color:var(--body)">';
    return banner('about', 'aboutSub', [['org', 'orgChart'], ['info', 'info']], 'about') +
      '<section id="org" class="org"><svg class="rings" aria-hidden="true" width="900" height="900" viewBox="0 0 900 900" fill="none" style="left:-300px;bottom:-300px;opacity:.1"><circle cx="450" cy="450" r="440" stroke="#52D1FA" stroke-width="1.5"/><circle cx="450" cy="450" r="340" stroke="#52D1FA" stroke-width="1.5"/><circle cx="450" cy="450" r="240" stroke="#fff" stroke-width="1.5"/></svg>' +
      '<div class="wrap sect stack" style="gap:48px;position:relative;padding-bottom:104px"><div class="stack" style="gap:10px;align-items:center;text-align:center"><span class="eyebrow" style="color:var(--sky)">' + esc(L('ourPeople')) + '</span><h2>' + esc(L('orgChart')) + '</h2><span class="session">' + esc(T('about.session')) + '</span></div>' +
      '<div class="stack" style="align-items:center">' + chart + '</div><p style="text-align:center;font-size:13px;letter-spacing:.08em;color:#C9D8EA;text-transform:uppercase">' + esc(T('about.sessionNote')) + '</p></div></section>' +
      '<section id="info"><div class="wrap sect stack" style="gap:28px"><div class="head2" style="margin-bottom:12px"><span class="eyebrow">' + esc(L('whoWeAre')) + '</span><h2 style="font-size:38px">' + esc(L('info')) + '</h2></div>' +
      '<div class="card grid2" style="padding:36px;gap:32px;align-items:center;grid-template-columns:1.3fr 1fr"><div class="stack" style="gap:14px"><h3 style="font-size:24px">' + esc(L('introduction')) + '</h3><span style="width:56px;height:4px;background:var(--sky);border-radius:2px"></span>' +
      '<p style="font-size:16px;line-height:1.75;color:var(--body)">' + txt(T('about.intro1')) + '</p><p style="font-size:16px;line-height:1.75;color:var(--body)">' + txt(T('about.intro2')) + '</p></div>' +
      '<div style="background:var(--navy);border-radius:14px;padding:30px;display:flex;flex-direction:column;gap:14px;color:#D3E0EF"><span class="eyebrow" style="color:var(--sky);font-size:12px">' + esc(L('ourInitiative')) + '</span><p style="font:600 20px/1.5 var(--head);color:#fff">' + txt(T('about.initiative')) + '</p>' +
      '<div style="display:flex;gap:24px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.15);padding-top:14px;font-size:14px"><span><strong style="color:var(--sky);font-size:18px">2023</strong><br>' + esc(L('established')) + '</span><span><strong style="color:var(--sky);font-size:18px">2023</strong><br>' + esc(L('award')) + '</span></div></div></div>' +
      '<div class="grid3" style="gap:28px">' + icard(I.clock, L('background'), P15 + txt(T('about.background1')) + '</p>' + P15 + txt(T('about.background2')) + '</p>') + icard(I.check, L('objectives'), ul(list(T('about.objectives')))) + icard(I.people, L('roles'), ul(list(T('about.roles')))) + '</div>' +
      (msgs ? '<div class="head2" style="margin-top:40px"><span class="eyebrow">' + esc(L('wordsLeaders')) + '</span><h2 style="font-size:32px">' + esc(L('messages')) + '</h2></div><div class="grid2">' + msgs + '</div>' : '') +
      '</div></section>';
  }

  function pageCatalogue() {
    var prods = rows('Products');
    var jp = tabRows('Jersey_Prices');
    var collars = []; jp.forEach(function (r) { if (r.collar_en && collars.indexOf(r.collar_en) < 0) collars.push(r.collar_en); });
    if (!S.collar || collars.indexOf(S.collar) < 0) S.collar = collars[0];
    var jrows = jp.filter(function (r) { return r.collar_en === S.collar; });
    var collarLabel = (jrows[0] && f(jrows[0], 'collar')) || S.collar || '';
    var addons = tabRows('Add_ons');
    var sc = tabRows('Size_Charts');
    var charts = []; sc.forEach(function (r) { if (r.chart_en && charts.indexOf(r.chart_en) < 0) charts.push(r.chart_en); });
    if (!S.chart || charts.indexOf(S.chart) < 0) S.chart = charts[0];
    var crow = sc.filter(function (r) { return r.chart_en === S.chart; });
    var cols = ['size', 'shoulder', 'chest', 'short_sleeve', 'long_sleeve', 'sleeve', 'length'].filter(function (c) { return crow.some(function (r) { return String(r[c] || '').trim(); }); });
    var chartLabel = (crow[0] && f(crow[0], 'chart')) || S.chart || '';
    var chartNote = ''; crow.some(function (r) { chartNote = f(r, 'note'); return !!chartNote; });
    var onReq = prods.filter(function (p) { return !String(p.price_from || '').trim(); }).map(function (p) { return f(p, 'name'); });
    var opts = tabRows('Options');
    function line(r) { return '<div class="line-item"><span>' + esc(f(r, 'item')) + '</span><strong>+ RM ' + money(r.price) + '</strong></div>'; }

    function slug(p) { return String(p.name_en || f(p, 'name')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
    function sectOf(p) { return String(p.prices || '').trim().toLowerCase(); }
    var OLD = { 'jersey-prices': 'jersey', 'corporate-prices': 'corporate', prices: '', options: 'jersey' };
    var want = route().sect, prod = null;
    if (OLD[want] !== undefined) prod = OLD[want] ? prods.filter(function (p) { return sectOf(p) === OLD[want]; })[0] || null : null;
    else prod = prods.filter(function (p) { return slug(p) === want; })[0] || null;

    var cards = prods.map(function (p) {
      var price = String(p.price_from || '').trim();
      return '<div class="card lift" style="overflow:hidden;display:flex;flex-direction:column"><a class="prod-img" href="' + href('catalogue', slug(p)) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(p.image, 800)) + '" alt="" loading="lazy"></a>' +
        '<div style="padding:24px;display:flex;flex-direction:column;gap:10px;flex-grow:1"><h3 style="font-size:21px">' + esc(f(p, 'name')) + '</h3><p style="font-size:15px;line-height:1.6;color:var(--muted);flex-grow:1">' + txt(f(p, 'desc')) + '</p>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' + (price ? '<span style="font-size:13px;color:var(--faint)">' + esc(L('from')) + '</span><span class="price">RM ' + money(price) + '</span>' : '<span class="price" style="font-size:18px">' + esc(L('onRequest')) + '</span>') + '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:16px"><a class="btn btn-navy btn-sm" href="' + href('catalogue', slug(p)) + '">' + esc(L('viewDetails')) + '</a><a class="btn btn-line btn-sm" href="' + href('quote', encodeURIComponent(p.name_en || f(p, 'name'))) + '">' + esc(L('requestQuote')) + '</a></div></div></div>';
    }).join('');

    var corpCards = tabRows('Corporate_Prices').map(function (c) {
      return '<div class="card" style="padding:28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><h3 style="font-size:20px">' + esc(f(c, 'type')) + '</h3>' +
        (c.min_qty ? '<span style="font-size:12px;font-weight:700;color:var(--red);background:#FCECEC;border-radius:999px;padding:5px 10px;white-space:nowrap">' + esc(L('minPcs').replace('{n}', c.min_qty)) + '</span>' : '') + '</div>' +
        '<p style="font-size:14px;line-height:1.6;color:var(--muted)">' + txt(f(c, 'desc')) + '</p><div class="grid2" style="gap:12px">' +
        '<div style="background:var(--bg);border-radius:12px;padding:16px"><span style="font-size:13px;color:var(--faint)">' + esc(L('men')) + '</span><br><strong class="price" style="font-size:24px;white-space:nowrap">RM ' + money(c.men) + '</strong></div>' +
        '<div style="background:var(--bg);border-radius:12px;padding:16px"><span style="font-size:13px;color:var(--faint)">' + esc(L('women')) + '</span><br><strong class="price" style="font-size:24px;white-space:nowrap">RM ' + money(c.women) + '</strong></div></div></div>';
    }).join('');

    function pills(items, cur, act, labelFn, aria) {
      return '<div class="pills" role="group" aria-label="' + esc(aria) + '">' + items.map(function (x) { return '<button type="button" class="pill" data-act="' + act + '" data-val="' + esc(x) + '" aria-pressed="' + (x === cur) + '">' + esc(labelFn(x)) + '</button>'; }).join('') + '</div>';
    }
    var collarLbl = function (x) { var r = jp.filter(function (y) { return y.collar_en === x; })[0]; return r ? f(r, 'collar') : x; };
    var chartLbl = function (x) { var r = sc.filter(function (y) { return y.chart_en === x; })[0]; return r ? f(r, 'chart') : x; };

    var SIZING = '<section id="sizing" style="background:#fff"><div class="wrap sect stack" style="gap:24px">' + head2(L('sizingEy'), L('sizeGuide'), L('sizingSub')) + pills(charts, S.chart, 'chart', chartLbl, L('sizeGuide')) +
      '<div class="grid2" style="grid-template-columns:1.7fr 1fr;align-items:start"><div class="table-wrap"><div class="cap">' + esc(chartLabel) + ' – ' + esc(L('sizeChart')) + '</div><table class="data"><thead><tr>' + cols.map(function (c) { return '<th>' + esc(L(c)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      crow.map(function (r) { return '<tr>' + cols.map(function (c) { return '<td>' + esc(r[c] || '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="stack" style="gap:16px"><div class="card" style="padding:24px;display:flex;flex-direction:column;gap:10px"><h4 style="font-size:17px">' + esc(L('goodToKnow')) + '</h4>' + (chartNote ? '<p style="font-size:15px;line-height:1.65;color:var(--body)">' + txt(chartNote) + '</p>' : '') +
      '<p style="font-size:15px;line-height:1.65;color:var(--body)">' + esc(L('extraCharge')) + ' <a href="' + href('catalogue', 'jersey') + '">' + esc(L('addOns')) + '</a>.</p></div>' +
      '</div></div></div></section>';
    var JPRICES = (jp.length ? '<div id="jersey-prices" class="stack" style="gap:18px"><h3 style="font-size:24px">' + esc(L('jersey')) + '</h3>' + pills(collars, S.collar, 'collar', collarLbl, L('collarStyle')) +
        '<div class="grid2" style="grid-template-columns:1.6fr 1fr;align-items:start"><div class="table-wrap"><div class="cap">' + esc(collarLabel) + ' – ' + esc(L('pricePerPiece')) + '</div><table class="data"><thead><tr><th>' + esc(L('fabric')) + '</th><th>' + esc(L('shortSleeve')) + '</th><th>' + esc(L('longSleeve')) + '</th><th>' + esc(L('muslimah')) + '</th></tr></thead><tbody>' +
        jrows.map(function (r) { return '<tr><td>' + esc(r.fabric) + '</td><td>RM ' + money(r.short_sleeve) + '</td><td>RM ' + money(r.long_sleeve) + '</td><td>RM ' + money(r.muslimah) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="card" style="padding:24px;display:flex;flex-direction:column"><h4 style="font-size:17px">' + esc(L('addOns')) + '</h4><span class="mini-label">' + esc(L('extraSizes')) + '</span><div class="grid2" style="gap:0 20px">' +
        addons.filter(function (a) { return a.group === 'size'; }).map(line).join('') + '</div><span class="mini-label" style="margin-top:16px">' + esc(L('otherItems')) + '</span>' + addons.filter(function (a) { return a.group === 'jersey'; }).map(line).join('') + '</div></div></div>' : '');
    var CPRICES = (corpCards ? '<div id="corporate-prices" class="stack" style="gap:18px;"><h3 style="font-size:24px">' + esc(L('corporate')) + '</h3><div class="grid3">' + corpCards +
        '<div class="card" style="padding:28px;display:flex;flex-direction:column"><h4 style="font-size:17px;margin-bottom:6px">' + esc(L('corpAddOns')) + '</h4>' + addons.filter(function (a) { return a.group === 'corporate'; }).map(line).join('') + '</div></div></div>' : '');
    var OPTIONS = '<section id="options"><div class="wrap sect stack" style="gap:28px">' + head2(L('optionsEy'), L('options'), L('optionsSub')) + '<h3 style="font-size:22px">' + esc(L('collarStyles')) + '</h3><div class="grid4">' +
      opts.filter(function (o) { return o.type === 'collar'; }).map(function (o) { return '<div class="card collar" style="padding:22px;display:flex;flex-direction:column;align-items:center;gap:12px;position:relative">' + (/^y/i.test(o.popular || '') ? '<span class="badge-pop">' + esc(L('popular')) + '</span>' : '') + '<img src="' + esc(img(o.image, 300)) + '" alt="' + esc(o.name) + '" loading="lazy"><strong style="font:700 16px var(--head);color:var(--navy);text-align:center">' + esc(o.name) + '</strong></div>'; }).join('') +
      '</div><h3 style="font-size:22px;margin-top:16px">' + esc(L('fabricTypes')) + '</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px">' +
      opts.filter(function (o) { return o.type === 'fabric'; }).map(function (o) { return '<div class="card fabric" style="overflow:hidden"><img src="' + esc(img(o.image, 400)) + '" alt="' + esc(o.name) + '" loading="lazy"><div style="padding:12px 14px;font:700 15px var(--head);color:var(--navy);text-align:center">' + esc(o.name) + '</div></div>'; }).join('') + '</div></div></section>';

    if (prod) {
      var ps = sectOf(prod), pprice = String(prod.price_from || '').trim(), pname = f(prod, 'name');
      var quote = '<a class="btn btn-red" href="' + href('quote', encodeURIComponent(prod.name_en || pname)) + '">' + esc(L('requestQuote')) + '</a>';
      var others = prods.filter(function (p) { return p !== prod; });
      var pricing = ps === 'jersey' && jp.length ? '<section id="prices" style="background:#fff"><div class="wrap sect stack" style="gap:28px">' + head2(L('priceListEy'), L('prices'), L('pricesNote')) + JPRICES.replace('<h3 style="font-size:24px">' + esc(L('jersey')) + '</h3>', '') + '</div></section>' + OPTIONS
        : ps === 'corporate' && corpCards ? '<section id="prices" style="background:#fff"><div class="wrap sect stack" style="gap:28px">' + head2(L('priceListEy'), L('prices'), L('pricesNote')) + CPRICES.replace('<h3 style="font-size:24px">' + esc(L('corporate')) + '</h3>', '') + '</div></section>'
        : '<section id="prices" style="background:#fff"><div class="wrap sect stack" style="gap:20px">' + head2(L('pricingEy'), L('aboutPricing')) +
          '<div class="card" style="padding:26px;display:flex;flex-direction:column;gap:12px;max-width:760px"><strong class="price" style="font-size:20px">' + esc(L('onRequest')) + '</strong><p style="font-size:15px;line-height:1.65;color:var(--body)">' + txt(T('cat.onRequest')) + '</p>' +
          '<a href="' + href('terms', 'sop') + '" style="font-weight:600;text-decoration:none">' + esc(L('orderingProcedure')) + ' →</a></div></div></section>';
      return '<section class="banner">' + RINGS + '<div class="wrap"><nav aria-label="Breadcrumb"><a href="' + href('home') + '">' + esc(L('home')) + '</a><span aria-hidden="true">/</span><a href="' + href('catalogue') + '">' + esc(L('catalogue')) + '</a><span aria-hidden="true">/</span><span style="color:#fff">' + esc(pname) + '</span></nav><h1>' + esc(pname) + '</h1><p>' + esc(L('apparel')) + '</p></div></section>' +
        '<section><div class="wrap sect tight"><div class="grid2 pd-top" style="grid-template-columns:1fr 1.1fr;gap:40px;align-items:center"><div class="card prod-img pd-img" style="border-radius:16px;overflow:hidden"><img src="' + esc(img(prod.image, 1000)) + '" alt="' + esc(pname) + '"></div>' +
        '<div class="stack" style="gap:16px"><span class="eyebrow">' + esc(L('ourProducts')) + '</span><h2 style="font-size:34px">' + esc(pname) + '</h2><p style="font-size:16px;line-height:1.7;color:var(--body)">' + txt(f(prod, 'desc')) + '</p>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' + (pprice ? '<span style="font-size:14px;color:var(--faint)">' + esc(L('from')) + '</span><span class="price" style="font-size:30px">RM ' + money(pprice) + '</span>' : '<span class="price" style="font-size:22px">' + esc(L('onRequest')) + '</span>') + '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:18px">' + quote + (ps ? '<a class="btn btn-line" href="#prices" data-act="jump" data-val="prices">' + esc(L('prices')) + '</a>' : '') + '<a class="btn btn-line" href="' + href('catalogue', 'sizing') + '">' + esc(L('seeSizeGuide')) + '</a></div>' +
        '<a href="' + href('catalogue') + '" style="font-weight:600;text-decoration:none;min-height:44px;display:flex;align-items:center">← ' + esc(L('backToCat')) + '</a></div></div></div></section>' + pricing +
        (others.length ? '<section><div class="wrap sect tight stack" style="gap:20px"><h2 style="font-size:26px">' + esc(L('otherProducts')) + '</h2><div class="grid4 others">' + others.map(function (p) {
          return '<a class="card lift" href="' + href('catalogue', slug(p)) + '" style="overflow:hidden;text-decoration:none;display:flex;flex-direction:column"><span class="prod-img" style="height:150px"><img src="' + esc(img(p.image, 500)) + '" alt="" loading="lazy"></span><strong style="padding:14px 16px;font:700 16px var(--head);color:var(--navy)">' + esc(f(p, 'name')) + '</strong></a>';
        }).join('') + '</div></div></section>' : '');
    }

    var myOrders = []; try { myOrders = JSON.parse(store('mppinc-my-orders') || '[]'); } catch (e) { myOrders = []; }
    var mine = myOrders[0] && myOrders[0].ref && myOrders[0].token ? myOrders[0] : null;
    return banner('catTitle', 'catSub', [['products', 'products'], ['sizing', 'sizing']], 'catalogue') +
      '<section id="products"><div class="wrap sect tight stack" style="gap:32px">' + head2(L('ourProducts'), L('apparel'), T('cat.intro')) +
      '<div class="grid3">' + cards + '<div style="background:var(--navy);border-radius:16px;padding:32px;display:flex;flex-direction:column;gap:14px;justify-content:center;color:#D5E5EE"><span class="eyebrow" style="color:var(--sky);font-size:12px">' + esc(L('howToOrder')) + '</span>' +
      '<h3 style="font-size:24px;color:#fff;line-height:1.3">' + esc(L('designInMind')) + '</h3><p style="font-size:15px;line-height:1.6">' + txt(T('cat.howToOrder')) + '</p>' + (mine ? '<div class="track-hl"><span>' + esc(L('yourOrder')) + ' <strong>' + esc(mine.ref) + '</strong>' + (mine.product ? ' · ' + esc(mine.product) : '') + '</span><a class="btn btn-red btn-lg" href="' + href('track', encodeURIComponent(mine.ref) + '/' + encodeURIComponent(mine.token)) + '">' + ic(I.clock, 20, '#fff') + esc(L('trackOrder')) + '</a>' + (myOrders.length > 1 ? '<a href="' + href('track') + '" style="color:#BFE9F7;font-size:14px;font-weight:600">' + esc(L('allMyOrders')) + ' →</a>' : '') + '</div>' : '') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"><a class="btn btn-ghost btn-sm" href="' + href('terms', 'sop') + '">' + esc(L('orderingProcedure')) + '</a>' + (mine ? '' : '<a class="btn btn-ghost" href="' + href('track') + '">' + esc(L('trackOrder')) + '</a>') + '</div></div></div></div></section>' +
      SIZING;
  }

  function pdfButtons(link, small) {
    var p = pdf(link);
    if (!p) return '<span style="display:flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:1.5px dashed #A7C3D1;color:#4D6280;font-size:14px;font-weight:600">' + esc(L('linkPending')) + '</span>';
    return '<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-red' + (small ? ' btn-sm' : '') + '" href="' + esc(p.download) + '" target="_blank" rel="noopener">' + ic(I.down, 16) + esc(L('downloadPdf')) + '</a><a class="btn btn-line' + (small ? ' btn-sm' : '') + '" href="' + esc(p.view) + '" target="_blank" rel="noopener">' + esc(L('viewPdf')) + '</a></div>';
  }
  function pageTerms() {
    var all = rows('Terms');
    var clauses = all.filter(function (r) { return r.section === 'terms'; });
    var steps = all.filter(function (r) { return r.section === 'sop'; });
    var docs = rows('Documents').filter(function (d) { return d.page === 'terms'; });
    var dTerms = docs.filter(function (d) { return d.key === 'terms'; })[0], dSop = docs.filter(function (d) { return d.key === 'sop'; })[0];
    var updated = T('terms.updated');
    function fact(b, s) { return '<div class="card fact"><strong>' + esc(L(b)) + '</strong><span>' + esc(L(s)) + '</span></div>'; }
    function sectHead(ey, title, lead, doc) { return '<div class="headrow"><div class="head2" style="max-width:640px"><span class="eyebrow">' + esc(L(ey)) + '</span><h2>' + esc(L(title)) + '</h2><p>' + esc(L(lead)) + '</p></div>' + (doc ? pdfButtons(doc.drive_link) : '') + '</div>'; }
    return banner('terms', 'termsSub', [['terms', 'terms'], ['sop', 'sop'], ['downloads', 'downloads']], 'terms') +
      (updated ? '<div style="background:#FEF7E0;border-bottom:1px solid #F3E2A6"><div class="wrap notice" style="padding-top:12px;padding-bottom:12px;color:#5B4A12">' + ic(I.info, 18, '#8A6D0B') + '<span>' + esc(L('lastUpdated')) + ': ' + esc(updated) + '</span></div></div>' : '') +
      '<section id="terms"><div class="wrap sect tight stack" style="gap:32px;max-width:1040px"><div class="grid4" style="gap:16px">' + fact('f1b', 'f1') + fact('f2b', 'f2') + fact('f3b', 'f3') + fact('f4b', 'f4') + '</div>' +
      sectHead('partA', 'terms', 'termsLead', dTerms) + '<ol class="stack" style="list-style:none;margin:0;padding:0;gap:12px">' +
      clauses.map(function (c, i) { return '<li class="card clause"><span class="num">' + (i + 1) + '</span><p style="margin-top:6px;font-size:16px;line-height:1.7">' + txt(f(c, 'text')) + '</p></li>'; }).join('') + '</ol></div></section>' +
      '<section id="sop" style="background:#fff"><div class="wrap sect stack" style="gap:36px;max-width:1040px">' + sectHead('partB', 'sop', 'sopLead', dSop) + '<div class="stack">' +
      steps.map(function (s, i) {
        var tag = f(s, 'tag'), items = list(f(s, 'list')), link = linkTo(s.link), ll = f(s, 'link_label');
        return '<div class="step"><div class="rail"><span class="num">' + (i + 1) + '</span>' + (i < steps.length - 1 ? '<span class="bar"></span>' : '') + '</div><div class="card body">' +
          '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap"><h3 style="font-size:18px">' + esc(f(s, 'title')) + '</h3>' + (tag ? '<span class="chip">' + esc(tag) + '</span>' : '') + '</div>' +
          '<p style="font-size:15px;line-height:1.65;color:var(--body)">' + txt(f(s, 'text')) + '</p>' + (items.length ? '<ul class="dot-list" style="gap:6px">' + items.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' : '') +
          (link && ll ? '<a href="' + esc(link) + '" style="font-weight:600;text-decoration:none;min-height:32px;display:flex;align-items:center">' + esc(ll) + ' →</a>' : '') + '</div></div>';
      }).join('') + '</div></div></section>' +
      '<section id="downloads"><div class="wrap sect stack" style="gap:28px;max-width:1040px"><div class="head2"><span class="eyebrow">' + esc(L('downloads')) + '</span><h2>' + esc(L('officialDocs')) + '</h2><p>' + esc(L('officialSub')) + '</p></div><div class="grid2" style="gap:20px">' +
      docs.map(function (d) { return '<div class="card" style="padding:26px;display:flex;gap:18px;align-items:flex-start"><span class="icon-tile" style="width:56px;height:64px;border-radius:10px">' + ic(I.doc, 28) + '</span><div class="stack" style="gap:8px;flex-grow:1"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="font-size:18px">' + esc(f(d, 'title')) + '</h3><span class="pdf">PDF</span></div><span style="font-size:14px;color:var(--muted)">' + txt(f(d, 'desc')) + '</span><div style="margin-top:6px">' + pdfButtons(d.drive_link, true) + '</div></div></div>'; }).join('') +
      '</div></div></section>';
  }

  /* ------------------------------------------------------------ pages + order system (orders.js) */
  var PAGES = { home: pageHome, catalogue: pageCatalogue, about: pageAbout, terms: pageTerms };
  if (window.MPP_EXT) {
    var ext = window.MPP_EXT({ esc: esc, txt: txt, L: L, T: T, f: f, rows: rows, img: img, pdf: pdf, href: href, ic: ic, I: I, S: S, banner: banner, store: store,
      parts: parts, route: function () { return route(); }, render: function (k) { render(k); } });
    Object.keys(ext.ui || {}).forEach(function (lg) { Object.keys(ext.ui[lg]).forEach(function (k) { UI[lg][k] = ext.ui[lg][k]; }); });
    Object.keys(ext.pages || {}).forEach(function (p) { PAGES[p] = ext.pages[p]; });
  }

  /* ------------------------------------------------------------ render + events */
  var lastPage = null;
  function render(keepScroll) {
    indexText();
    var r = route();
    var y = window.scrollY;
    var body = PAGES[r.page]();
    document.documentElement.lang = S.lang;
    document.getElementById('app').innerHTML = '<div id="top"></div>' + header(r.page) +
      (S.offline ? '<div style="background:#FEF7E0;color:#5B4A12;font-size:13px"><div class="wrap notice" style="padding-top:8px;padding-bottom:8px">' + ic(I.info, 16, '#8A6D0B') + esc(L('offline')) + '</div></div>' : '') +
      '<main id="main">' + body + '</main>' + footer();
    Array.prototype.forEach.call(document.querySelectorAll('#main img'), function (im) {
      function swap() { if (im.dataset.missing) return; im.dataset.missing = '1'; im.src = 'assets/img/missing.svg'; im.removeAttribute('srcset'); }
      im.addEventListener('error', swap);
      if (im.complete && im.naturalWidth === 0 && im.getAttribute('src')) swap();
    });
    if (keepScroll) { window.scrollTo(0, y); }
    else if (r.sect) { var el = document.getElementById(r.sect); if (el) el.scrollIntoView(); else window.scrollTo(0, 0); }
    else if (lastPage !== r.page) { window.scrollTo(0, 0); }
    lastPage = r.page;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang],[data-act]');
    if (!b) return;
    if (b.dataset.lang) { S.lang = b.dataset.lang; store(LANG_KEY, S.lang); render(true); return; }
    var a = b.dataset.act;
    if (a === 'menu') { S.menu = !S.menu; render(true); }
    else if (a === 'collar') { S.collar = b.dataset.val; render(true); }
    else if (a === 'chart') { S.chart = b.dataset.val; render(true); }
    else if (a === 'jump') { e.preventDefault(); var t = document.getElementById(b.dataset.val); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
    else if (a === 'top') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  window.addEventListener('hashchange', function () { S.menu = false; render(false); });

  /* ------------------------------------------------------------ Google Sheet loading */
  function parseCSV(text) {
    var out = [], row = [], cell = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); out.push(row); }
    return out;
  }
  function toObjects(grid, expected) {
    if (!grid.length) return null;
    var head = grid[0].map(function (h) { return String(h).trim().toLowerCase(); });
    // the tab must have the template's first column, otherwise Google returned a different tab
    if (head.indexOf(expected[0]) < 0) return null;
    return grid.slice(1).filter(function (r) { return r.some(function (c) { return String(c).trim(); }); }).map(function (r) {
      var o = {}; head.forEach(function (h, j) { if (h) o[h] = r[j] == null ? '' : String(r[j]); }); return o;
    });
  }
  function fetchTab(name) {
    var url = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(CFG.SHEET_ID) + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(name);
    return fetch(url, { cache: 'no-store' }).then(function (res) { if (!res.ok) throw new Error(res.status); return res.text(); }).then(function (t) {
      var expected = Object.keys((DEFAULTS[name] && DEFAULTS[name][0]) || {});
      return toObjects(parseCSV(t), expected);
    });
  }
  function loadSheet() {
    var timeout = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, (CFG.TIMEOUT_SECONDS || 8) * 1000); });
    var all = Promise.all(TABS.map(function (name) { return fetchTab(name).catch(function () { return null; }); }));
    return Promise.race([all, timeout]).then(function (results) {
      var data = {}, got = 0;
      TABS.forEach(function (name, i) { if (results[i]) { data[name] = results[i]; got++; } else data[name] = DEFAULTS[name]; });
      if (!got) throw new Error('no tabs');
      return data;
    });
  }

  function start() {
    if (!CFG.SHEET_ID) { render(false); return; }
    var cached = null;
    try { cached = JSON.parse(store(CACHE_KEY) || 'null'); } catch (e) { cached = null; }
    if (cached && cached.id === CFG.SHEET_ID) { S.data = cached.data; render(false); }
    loadSheet().then(function (data) {
      var fresh = JSON.stringify(data);
      store(CACHE_KEY, JSON.stringify({ id: CFG.SHEET_ID, data: data }));
      var changed = !cached || JSON.stringify(cached.data) !== fresh;
      S.data = data; S.offline = false;
      if (changed || !cached) render(!!cached);
    }).catch(function () {
      S.offline = !!cached; if (!cached) S.data = DEFAULTS;
      render(!!cached);
    });
  }
  start();
})();
