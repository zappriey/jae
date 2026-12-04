/* MPP Inc Official Portal – reads content from Google Sheets (see config.js)
   and draws the pages: Home, About, Catalogue, Terms & Conditions, Forms. */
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
      ourProducts: 'OUR PRODUCTS', apparel: 'Apparel Printing Services', from: 'From', onRequest: 'Price on request', viewPrices: 'View prices', howToOrderBtn: 'How to order', requestQuote: 'Request a quote',
      howToOrder: 'HOW TO ORDER', designInMind: 'Have a design and quantity in mind?', orderForms: 'Order forms', orderingProcedure: 'Ordering procedure',
      priceListEy: 'PRICE LIST', pricesNote: 'All prices are per piece in Malaysian Ringgit (RM).', jersey: 'Jersey', collarStyle: 'Collar style', pricePerPiece: 'price per piece', fabric: 'Fabric',
      shortSleeve: 'Short sleeve', longSleeve: 'Long sleeve', muslimah: 'Muslimah', addOns: 'Add-ons', extraSizes: 'EXTRA SIZES', otherItems: 'OTHER ITEMS', corporate: 'Corporate Shirt', corpAddOns: 'Corporate add-ons',
      men: 'Men', women: 'Women', minPcs: 'Min. {n} pcs', and: 'and',
      optionsEy: 'OPTIONS', optionsSub: 'Choose the collar style and fabric for your jersey.', collarStyles: 'Collar styles', fabricTypes: 'Fabric types', popular: 'POPULAR',
      sizingEy: 'SIZING', sizingSub: 'All measurements are in inches. Choose a chart below.', sizeChart: 'size chart (inches)', goodToKnow: 'Good to know',
      extraCharge: 'Jersey sizes from 3XL carry an extra charge. See', readyToOrder: 'Ready to order?', readySub: 'Fill in the order and quotation forms with your sizes and quantities.', goForms: 'Go to forms',
      size: 'Size', chest: 'Chest', shoulder: 'Shoulder', sleeve: 'Sleeve', length: 'Length', short_sleeve: 'Short sleeve', long_sleeve: 'Long sleeve',
      termsSub: 'Please read these terms and our ordering procedure before placing an order with MPP Inc.', downloads: 'Downloads', partA: 'PART A', partB: 'PART B',
      termsLead: 'Terms and conditions for orders with MPP Incorporate UPSI.', sop: 'Standard Operating Procedure', sopLead: 'Customer Management Procedure – how MPP Inc handles your order from design to collection.',
      downloadPdf: 'Download PDF', viewPdf: 'View PDF', officialDocs: 'Official Documents', officialSub: 'The official signed versions, in Malay.', lastUpdated: 'Last updated',
      f1b: '1 month', f1: 'Submit your design and quantity at least one month before you need the products.', f2b: '50%', f2: 'Deposit required before production starts.',
      f3b: '2–3 weeks', f3: 'Estimated production time, depending on type and quantity.', f4b: 'KSAS', f4: 'Collect at the MPP Office, Student Centre, Sultan Azlan Shah Campus.',
      formsTitle: 'Forms & Documents', formsSub: 'Access official MPP Inc forms and documents in PDF format.', allDocs: 'All documents', officialDocsEy: 'OFFICIAL DOCUMENTS',
      formsLead: 'All documents are PDF files stored on Google Drive. View them online or download a copy to fill in and print.', documents: 'documents', linkPending: '[Google Drive link pending]',
      notSure: 'Not sure which form to use?', notSureSub: 'Follow the ordering steps in our Standard Operating Procedure, or contact the MPP Inc office.', viewSop: 'View the SOP',
      payment: 'Submit Payment', payTitle: 'Submit Payment', paySub: 'Already paid? Send your invoice and payment receipt to the MPP Inc PIC here.',
      ps1: 'Pay', ps1d: 'Transfer the deposit, balance or full amount.', ps2: 'Upload', ps2d: 'Send your invoice and payment receipt below.', ps3: 'Verified', ps3d: 'The PIC checks your payment and updates your order.',
      bankTitle: 'Payment details', secOrder: 'Order details', secYou: 'Your details', secFiles: 'Documents',
      fQuote: 'Invoice or quotation number', fQuoteHint: 'As written on the invoice you received from MPP Inc.', fProduct: 'Product ordered', fProductOther: 'Other / more than one product', choose: 'Choose…',
      fType: 'Payment for', tDeposit: '50% deposit', tBalance: 'Balance payment', tFull: 'Full payment', fAmount: 'Amount paid (RM)', fDate: 'Payment date',
      fMethod: 'Payment method', mTransfer: 'Online transfer', mQR: 'DuitNow QR', mCash: 'Cash deposit', mOther: 'Other',
      fName: 'Full name', fPhone: 'Phone number', fEmail: 'Email', fEmailHint: 'Your reference number is sent here.', fOrg: 'Club, faculty or organisation', fMatric: 'Matric or staff number', optional: 'optional',
      fInvoice: 'Invoice', fReceipt: 'Payment receipt', fileHint: 'PDF, JPG or PNG, up to {n} MB', chooseFile: 'Choose file', dropHere: 'or drag it here', remove: 'Remove',
      fNotes: 'Notes for the PIC', fConsent: 'I confirm these details are correct and agree that MPP Inc may use them to process my order, in line with the Personal Data Protection Act 2010.',
      submit: 'Submit payment', sending: 'Sending…',
      errRequired: 'Fill in this field.', errEmail: 'Enter a valid email, like name@example.com.', errPhone: 'Enter a valid phone number, like 012-345 6789.', errAmount: 'Enter the amount, like 250.00.',
      errDate: "Enter a date that isn't in the future.", errFile: 'Attach this document.', errFileType: 'Use a PDF, JPG or PNG file.', errFileSize: 'This file is larger than {n} MB.', errConsent: 'Tick this box to continue.',
      errSummary: 'Check the highlighted fields and try again.', errNotSetup: "Online submission isn't set up yet. Please email your invoice and receipt to {email}.",
      errNetwork: "Your submission didn't go through. Check your connection and try again.", errServer: "Your submission didn't go through: {msg}",
      doneTitle: 'Payment submitted', doneSub: 'Thank you. The MPP Inc PIC has received your invoice and receipt.', refLabel: 'Your reference number', refHint: 'Keep this number and quote it if you contact the PIC about this payment.',
      emailSent: 'A confirmation has been sent to {email}.', nextTitle: 'What happens next', submitAnother: 'Submit another payment', backHome: 'Back to home', print: 'Print this page',
      beforeTitle: 'Before you submit', b1: 'Have your invoice or quotation number ready.', b2: 'Make sure the receipt shows the date, amount and transaction reference.', b3: 'Each file must be a PDF, JPG or PNG under {n} MB.', b4: 'Submit once for each payment – again later for the balance.',
      alreadyPaid: 'Already paid?', alreadyPaidSub: 'Send your invoice and payment receipt to the PIC online.',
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
      ourProducts: 'PRODUK KAMI', apparel: 'Perkhidmatan Cetakan Pakaian', from: 'Dari', onRequest: 'Harga atas permintaan', viewPrices: 'Lihat harga', howToOrderBtn: 'Cara menempah', requestQuote: 'Mohon sebut harga',
      howToOrder: 'CARA MENEMPAH', designInMind: 'Sudah ada reka bentuk dan kuantiti?', orderForms: 'Borang tempahan', orderingProcedure: 'Tatacara tempahan',
      priceListEy: 'SENARAI HARGA', pricesNote: 'Semua harga adalah bagi sehelai dalam Ringgit Malaysia (RM).', jersey: 'Jersi', collarStyle: 'Jenis kolar', pricePerPiece: 'harga sehelai', fabric: 'Fabrik',
      shortSleeve: 'Lengan pendek', longSleeve: 'Lengan panjang', muslimah: 'Muslimah', addOns: 'Caj tambahan', extraSizes: 'SAIZ TAMBAHAN', otherItems: 'ITEM LAIN', corporate: 'Baju Korporat', corpAddOns: 'Caj tambahan korporat',
      men: 'Lelaki', women: 'Wanita', minPcs: 'Min. {n} helai', and: 'dan',
      optionsEy: 'PILIHAN', optionsSub: 'Pilih jenis kolar dan fabrik untuk jersi anda.', collarStyles: 'Jenis kolar', fabricTypes: 'Jenis fabrik', popular: 'POPULAR',
      sizingEy: 'SAIZ', sizingSub: 'Semua ukuran dalam inci. Pilih carta di bawah.', sizeChart: 'carta saiz (inci)', goodToKnow: 'Perlu diketahui',
      extraCharge: 'Saiz jersi 3XL ke atas dikenakan caj tambahan. Lihat', readyToOrder: 'Sedia untuk menempah?', readySub: 'Isi borang tempahan dan sebut harga dengan saiz serta kuantiti anda.', goForms: 'Ke halaman borang',
      size: 'Saiz', chest: 'Dada', shoulder: 'Bahu', sleeve: 'Lengan', length: 'Panjang', short_sleeve: 'Lengan pendek', long_sleeve: 'Lengan panjang',
      termsSub: 'Sila baca terma dan tatacara tempahan ini sebelum membuat tempahan dengan MPP Inc.', downloads: 'Muat Turun', partA: 'BAHAGIAN A', partB: 'BAHAGIAN B',
      termsLead: 'Terma dan syarat bagi tempahan dengan MPP Incorporate UPSI.', sop: 'Tatacara Operasi Standard (SOP)', sopLead: 'Tatacara Pengurusan Pelanggan – cara MPP Inc menguruskan tempahan anda dari reka bentuk hingga pengambilan.',
      downloadPdf: 'Muat turun PDF', viewPdf: 'Lihat PDF', officialDocs: 'Dokumen Rasmi', officialSub: 'Versi rasmi yang telah disahkan, dalam Bahasa Melayu.', lastUpdated: 'Kemas kini terakhir',
      f1b: '1 bulan', f1: 'Kemukakan reka bentuk dan kuantiti sekurang-kurangnya satu bulan sebelum produk diperlukan.', f2b: '50%', f2: 'Deposit diperlukan sebelum penghasilan dimulakan.',
      f3b: '2–3 minggu', f3: 'Anggaran tempoh penghasilan, bergantung pada jenis dan kuantiti.', f4b: 'KSAS', f4: 'Ambil di Pejabat MPP, Pusat Pelajar, Kampus Sultan Azlan Shah.',
      formsTitle: 'Borang & Dokumen', formsSub: 'Akses borang dan dokumen rasmi MPP Inc dalam format PDF.', allDocs: 'Semua dokumen', officialDocsEy: 'DOKUMEN RASMI',
      formsLead: 'Semua dokumen ialah fail PDF yang disimpan di Google Drive. Lihat secara dalam talian atau muat turun salinan untuk diisi dan dicetak.', documents: 'dokumen', linkPending: '[Pautan Google Drive belum ditambah]',
      notSure: 'Tidak pasti borang mana perlu digunakan?', notSureSub: 'Ikuti langkah tempahan dalam Tatacara Operasi Standard kami, atau hubungi pejabat MPP Inc.', viewSop: 'Lihat SOP',
      payment: 'Hantar Bayaran', payTitle: 'Hantar Bayaran', paySub: 'Sudah membuat bayaran? Hantar invois dan resit pembayaran anda kepada PIC MPP Inc di sini.',
      ps1: 'Bayar', ps1d: 'Pindahkan deposit, baki atau jumlah penuh.', ps2: 'Muat naik', ps2d: 'Hantar invois dan resit pembayaran anda di bawah.', ps3: 'Disahkan', ps3d: 'PIC menyemak bayaran anda dan mengemas kini tempahan.',
      bankTitle: 'Maklumat pembayaran', secOrder: 'Butiran tempahan', secYou: 'Butiran anda', secFiles: 'Dokumen',
      fQuote: 'Nombor invois atau sebut harga', fQuoteHint: 'Seperti yang tertera pada invois daripada MPP Inc.', fProduct: 'Produk yang ditempah', fProductOther: 'Lain-lain / lebih daripada satu produk', choose: 'Pilih…',
      fType: 'Bayaran untuk', tDeposit: 'Deposit 50%', tBalance: 'Baki bayaran', tFull: 'Bayaran penuh', fAmount: 'Jumlah dibayar (RM)', fDate: 'Tarikh bayaran',
      fMethod: 'Kaedah bayaran', mTransfer: 'Pindahan dalam talian', mQR: 'DuitNow QR', mCash: 'Deposit tunai', mOther: 'Lain-lain',
      fName: 'Nama penuh', fPhone: 'Nombor telefon', fEmail: 'Emel', fEmailHint: 'Nombor rujukan anda akan dihantar ke sini.', fOrg: 'Kelab, fakulti atau organisasi', fMatric: 'Nombor matrik atau staf', optional: 'pilihan',
      fInvoice: 'Invois', fReceipt: 'Resit pembayaran', fileHint: 'PDF, JPG atau PNG, maksimum {n} MB', chooseFile: 'Pilih fail', dropHere: 'atau seret ke sini', remove: 'Buang',
      fNotes: 'Catatan untuk PIC', fConsent: 'Saya mengesahkan butiran ini adalah betul dan bersetuju MPP Inc menggunakannya untuk memproses tempahan saya, selaras dengan Akta Perlindungan Data Peribadi 2010.',
      submit: 'Hantar bayaran', sending: 'Menghantar…',
      errRequired: 'Sila isi ruangan ini.', errEmail: 'Masukkan emel yang sah, contohnya nama@contoh.com.', errPhone: 'Masukkan nombor telefon yang sah, contohnya 012-345 6789.', errAmount: 'Masukkan jumlah, contohnya 250.00.',
      errDate: 'Masukkan tarikh yang tidak melebihi hari ini.', errFile: 'Lampirkan dokumen ini.', errFileType: 'Gunakan fail PDF, JPG atau PNG.', errFileSize: 'Fail ini melebihi {n} MB.', errConsent: 'Tandakan kotak ini untuk meneruskan.',
      errSummary: 'Semak ruangan yang ditandakan dan cuba lagi.', errNotSetup: 'Penghantaran dalam talian belum disediakan. Sila emel invois dan resit anda ke {email}.',
      errNetwork: 'Penghantaran anda tidak berjaya. Semak sambungan internet dan cuba lagi.', errServer: 'Penghantaran anda tidak berjaya: {msg}',
      doneTitle: 'Bayaran dihantar', doneSub: 'Terima kasih. PIC MPP Inc telah menerima invois dan resit anda.', refLabel: 'Nombor rujukan anda', refHint: 'Simpan nombor ini dan nyatakannya jika anda menghubungi PIC mengenai bayaran ini.',
      emailSent: 'Pengesahan telah dihantar ke {email}.', nextTitle: 'Langkah seterusnya', submitAnother: 'Hantar bayaran lain', backHome: 'Kembali ke utama', print: 'Cetak halaman ini',
      beforeTitle: 'Sebelum menghantar', b1: 'Sediakan nombor invois atau sebut harga anda.', b2: 'Pastikan resit menunjukkan tarikh, jumlah dan rujukan transaksi.', b3: 'Setiap fail mestilah PDF, JPG atau PNG di bawah {n} MB.', b4: 'Hantar sekali bagi setiap bayaran – hantar semula kemudian untuk baki.',
      alreadyPaid: 'Sudah membayar?', alreadyPaidSub: 'Hantar invois dan resit pembayaran anda kepada PIC secara dalam talian.',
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
  function route() { var h = location.hash.replace(/^#\/?/, '').split('/'); var p = h[0] || 'home'; return { page: ['home', 'about', 'catalogue', 'terms', 'forms', 'payment'].indexOf(p) >= 0 ? p : 'home', sect: h[1] || '' }; }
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
  var NAV = [['home', 'home'], ['about', 'about'], ['catalogue', 'catalogue'], ['terms', 'terms'], ['forms', 'forms'], ['payment', 'payment']];
  function header(cur) {
    var links = NAV.map(function (n) { return '<a href="' + href(n[0]) + '"' + (n[0] === 'payment' ? ' class="cta"' : '') + (n[0] === cur ? ' aria-current="page"' : '') + '>' + (n[0] === 'payment' ? ic(I.up2, 16) : '') + esc(L(n[1])) + '</a>'; }).join('');
    return '<div class="topbar"><div class="wrap"><span>Universiti Pendidikan Sultan Idris · ' + esc(L('portal')) + '</span><span class="hide-sm">' + esc(T('contact.email')) + ' · ' + esc(T('contact.phone')) + '</span></div></div>' +
      '<header class="header"><div class="wrap">' +
      '<a class="brand" href="' + href('home') + '"><img src="assets/img/upsi-logo.png" alt="Universiti Pendidikan Sultan Idris"><img src="assets/img/mppinc-logo.png" alt="MPP Inc – Majlis Perwakilan Pelajar Incorporate"><span class="div"></span><span class="txt"><strong>' + esc(L('portal')) + '</strong><small>Universiti Pendidikan Sultan Idris</small></span></a>' +
      '<div class="hright"><nav class="nav" aria-label="Main">' + links + '</nav>' +
      '<div class="lang" role="group" aria-label="Language / Bahasa"><button type="button" lang="en" title="English" data-lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button><button type="button" lang="ms" title="Bahasa Melayu" data-lang="ms" aria-pressed="' + (S.lang === 'ms') + '">BM</button></div>' +
      '<button type="button" class="burger" data-act="menu" aria-expanded="' + S.menu + '" aria-label="' + esc(L('openMenu')) + '">' + ic(I.menu, 22, '#0E3A5C') + '</button></div></div>' +
      (S.menu ? '<nav class="mnav" aria-label="Mobile">' + links + '</nav>' : '') + '</header>';
  }
  function footer() {
    var adminUrl = CFG.ADMIN_URL || (CFG.SHEET_ID ? 'https://docs.google.com/spreadsheets/d/' + CFG.SHEET_ID + '/edit' : '');
    return '<footer class="footer"><div class="wrap cols">' +
      '<div class="stack" style="gap:16px"><div class="logos"><img src="assets/img/upsi-logo.png" alt="Universiti Pendidikan Sultan Idris"><img src="assets/img/mppinc-logo.png" alt="MPP Inc"></div>' +
      '<strong style="font:800 20px var(--head);color:#fff">MPP Inc</strong><p style="font-size:14px;line-height:1.7">Majlis Perwakilan Pelajar Incorporate<br>Universiti Pendidikan Sultan Idris<br>35900 Tanjong Malim, Perak, Malaysia</p></div>' +
      '<div class="stack" style="gap:12px"><h3>' + esc(L('quickLinks')) + '</h3>' + NAV.map(function (n) { return '<a href="' + href(n[0]) + '">' + esc(L(n[1])) + '</a>'; }).join('') + '</div>' +
      '<div class="stack" style="gap:12px"><h3>' + esc(L('resources')) + '</h3><a href="' + href('catalogue', 'prices') + '">' + esc(L('priceList')) + '</a><a href="' + href('catalogue', 'sizing') + '">' + esc(L('sizeGuide')) + '</a><a href="' + href('terms', 'sop') + '">' + esc(L('sopFull')) + '</a><a href="' + href('about', 'org') + '">' + esc(L('orgChart')) + '</a></div>' +
      '<div class="stack" style="gap:12px;font-size:14px;line-height:1.6"><h3>' + esc(L('contact')) + '</h3><span>' + esc(L('email')) + ': ' + esc(T('contact.email')) + '</span><span>' + esc(L('phone')) + ': ' + esc(T('contact.phone')) + '</span><span>' + esc(L('office')) + ': ' + esc(T('contact.office')) + '</span><span>' + esc(L('hours')) + ': ' + esc(T('contact.hours')) + '</span></div>' +
      '</div><div class="bottom"><div class="wrap"><span style="display:flex;gap:8px 22px;flex-wrap:wrap;align-items:center"><span>© ' + new Date().getFullYear() + ' MPP Inc, Universiti Pendidikan Sultan Idris. ' + esc(L('rights')) + '</span>' +
      (adminUrl ? '<a href="' + esc(adminUrl) + '" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:6px;min-height:44px;font-weight:600">' + ic(I.lock, 15) + esc(L('admin')) + '</a>' : '') + '</span>' +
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

    var cards = prods.map(function (p) {
      var price = String(p.price_from || '').trim(), sect = String(p.prices || '').trim().toLowerCase();
      var cta = price && sect ? '<a class="btn btn-navy btn-sm" href="' + href('catalogue', sect === 'corporate' ? 'corporate-prices' : 'jersey-prices') + '">' + esc(L('viewPrices')) + '</a>' : '<a class="btn btn-navy btn-sm" href="' + href('terms', 'sop') + '">' + esc(L('howToOrderBtn')) + '</a>';
      return '<div class="card lift" style="overflow:hidden;display:flex;flex-direction:column"><div class="prod-img"><img src="' + esc(img(p.image, 800)) + '" alt="' + esc(f(p, 'name')) + '" loading="lazy"></div>' +
        '<div style="padding:24px;display:flex;flex-direction:column;gap:10px;flex-grow:1"><h3 style="font-size:21px">' + esc(f(p, 'name')) + '</h3><p style="font-size:15px;line-height:1.6;color:var(--muted);flex-grow:1">' + txt(f(p, 'desc')) + '</p>' +
        '<div style="display:flex;align-items:baseline;gap:8px">' + (price ? '<span style="font-size:13px;color:var(--faint)">' + esc(L('from')) + '</span><span class="price">RM ' + money(price) + '</span>' : '<span class="price" style="font-size:18px">' + esc(L('onRequest')) + '</span>') + '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:16px">' + cta + '<a class="btn btn-line btn-sm" href="' + href('forms') + '">' + esc(L('requestQuote')) + '</a></div></div></div>';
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

    return banner('catTitle', 'catSub', [['products', 'products'], ['prices', 'prices'], ['options', 'options'], ['sizing', 'sizing']], 'catalogue') +
      '<section id="products"><div class="wrap sect tight stack" style="gap:32px">' + head2(L('ourProducts'), L('apparel'), T('cat.intro')) +
      '<div class="grid3">' + cards + '<div style="background:var(--navy);border-radius:16px;padding:32px;display:flex;flex-direction:column;gap:14px;justify-content:center;color:#D5E5EE"><span class="eyebrow" style="color:var(--sky);font-size:12px">' + esc(L('howToOrder')) + '</span>' +
      '<h3 style="font-size:24px;color:#fff;line-height:1.3">' + esc(L('designInMind')) + '</h3><p style="font-size:15px;line-height:1.6">' + txt(T('cat.howToOrder')) + '</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"><a class="btn btn-red btn-sm" href="' + href('forms') + '">' + esc(L('orderForms')) + '</a><a class="btn btn-ghost btn-sm" href="' + href('terms', 'sop') + '">' + esc(L('orderingProcedure')) + '</a><a class="btn btn-ghost btn-sm" href="' + href('payment') + '">' + esc(L('payment')) + '</a></div></div></div></div></section>' +

      '<section id="prices" style="background:#fff"><div class="wrap sect stack" style="gap:32px">' + head2(L('priceListEy'), L('prices'), L('pricesNote')) +
      (jp.length ? '<div id="jersey-prices" class="stack" style="gap:18px"><h3 style="font-size:24px">' + esc(L('jersey')) + '</h3>' + pills(collars, S.collar, 'collar', collarLbl, L('collarStyle')) +
        '<div class="grid2" style="grid-template-columns:1.6fr 1fr;align-items:start"><div class="table-wrap"><div class="cap">' + esc(collarLabel) + ' – ' + esc(L('pricePerPiece')) + '</div><table class="data"><thead><tr><th>' + esc(L('fabric')) + '</th><th>' + esc(L('shortSleeve')) + '</th><th>' + esc(L('longSleeve')) + '</th><th>' + esc(L('muslimah')) + '</th></tr></thead><tbody>' +
        jrows.map(function (r) { return '<tr><td>' + esc(r.fabric) + '</td><td>RM ' + money(r.short_sleeve) + '</td><td>RM ' + money(r.long_sleeve) + '</td><td>RM ' + money(r.muslimah) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="card" style="padding:24px;display:flex;flex-direction:column"><h4 style="font-size:17px">' + esc(L('addOns')) + '</h4><span class="mini-label">' + esc(L('extraSizes')) + '</span><div class="grid2" style="gap:0 20px">' +
        addons.filter(function (a) { return a.group === 'size'; }).map(line).join('') + '</div><span class="mini-label" style="margin-top:16px">' + esc(L('otherItems')) + '</span>' + addons.filter(function (a) { return a.group === 'jersey'; }).map(line).join('') + '</div></div></div>' : '') +
      (corpCards ? '<div id="corporate-prices" class="stack" style="gap:18px;border-top:1px solid var(--line);padding-top:32px"><h3 style="font-size:24px">' + esc(L('corporate')) + '</h3><div class="grid3">' + corpCards +
        '<div class="card" style="padding:28px;display:flex;flex-direction:column"><h4 style="font-size:17px;margin-bottom:6px">' + esc(L('corpAddOns')) + '</h4>' + addons.filter(function (a) { return a.group === 'corporate'; }).map(line).join('') + '</div></div></div>' : '') +
      (onReq.length ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:22px 26px"><div class="stack" style="gap:4px"><strong style="font:700 17px var(--head);color:var(--navy)">' +
        esc(onReq.length > 1 ? onReq.slice(0, -1).join(', ') + ' ' + L('and') + ' ' + onReq[onReq.length - 1] : onReq[0]) + '</strong><span style="font-size:15px;color:var(--muted)">' + txt(T('cat.onRequest')) + '</span></div><a class="btn btn-red btn-sm" href="' + href('forms') + '">' + esc(L('requestQuote')) + '</a></div>' : '') +
      '</div></section>' +

      '<section id="options"><div class="wrap sect stack" style="gap:28px">' + head2(L('optionsEy'), L('options'), L('optionsSub')) + '<h3 style="font-size:22px">' + esc(L('collarStyles')) + '</h3><div class="grid4">' +
      opts.filter(function (o) { return o.type === 'collar'; }).map(function (o) { return '<div class="card collar" style="padding:22px;display:flex;flex-direction:column;align-items:center;gap:12px;position:relative">' + (/^y/i.test(o.popular || '') ? '<span class="badge-pop">' + esc(L('popular')) + '</span>' : '') + '<img src="' + esc(img(o.image, 300)) + '" alt="' + esc(o.name) + '" loading="lazy"><strong style="font:700 16px var(--head);color:var(--navy);text-align:center">' + esc(o.name) + '</strong></div>'; }).join('') +
      '</div><h3 style="font-size:22px;margin-top:16px">' + esc(L('fabricTypes')) + '</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px">' +
      opts.filter(function (o) { return o.type === 'fabric'; }).map(function (o) { return '<div class="card fabric" style="overflow:hidden"><img src="' + esc(img(o.image, 400)) + '" alt="' + esc(o.name) + '" loading="lazy"><div style="padding:12px 14px;font:700 15px var(--head);color:var(--navy);text-align:center">' + esc(o.name) + '</div></div>'; }).join('') + '</div></div></section>' +

      '<section id="sizing" style="background:#fff"><div class="wrap sect stack" style="gap:24px">' + head2(L('sizingEy'), L('sizeGuide'), L('sizingSub')) + pills(charts, S.chart, 'chart', chartLbl, L('sizeGuide')) +
      '<div class="grid2" style="grid-template-columns:1.7fr 1fr;align-items:start"><div class="table-wrap"><div class="cap">' + esc(chartLabel) + ' – ' + esc(L('sizeChart')) + '</div><table class="data"><thead><tr>' + cols.map(function (c) { return '<th>' + esc(L(c)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      crow.map(function (r) { return '<tr>' + cols.map(function (c) { return '<td>' + esc(r[c] || '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="stack" style="gap:16px"><div class="card" style="padding:24px;display:flex;flex-direction:column;gap:10px"><h4 style="font-size:17px">' + esc(L('goodToKnow')) + '</h4>' + (chartNote ? '<p style="font-size:15px;line-height:1.65;color:var(--body)">' + txt(chartNote) + '</p>' : '') +
      '<p style="font-size:15px;line-height:1.65;color:var(--body)">' + esc(L('extraCharge')) + ' <a href="' + href('catalogue', 'jersey-prices') + '">' + esc(L('addOns')) + '</a>.</p></div>' +
      '<div style="background:var(--navy);border-radius:16px;padding:24px;display:flex;flex-direction:column;gap:10px;color:#D5E5EE"><strong style="font:700 17px var(--head);color:#fff">' + esc(L('readyToOrder')) + '</strong><span style="font-size:15px;line-height:1.6">' + esc(L('readySub')) + '</span><a class="btn btn-red btn-sm" style="align-self:flex-start;margin-top:4px" href="' + href('forms') + '">' + esc(L('goForms')) + '</a></div></div></div></div></section>';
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

  function pageForms() {
    var docs = rows('Documents').filter(function (d) { return d.page === 'forms'; });
    return banner('formsTitle', 'formsSub', [['documents', 'allDocs']], 'forms') +
      '<section id="documents"><div class="wrap sect tight stack" style="gap:28px"><div class="headrow"><div class="head2"><span class="eyebrow">' + esc(L('officialDocsEy')) + '</span><h2>' + esc(L('formsTitle')) + '</h2><p>' + esc(L('formsLead')) + '</p></div><span style="font-size:14px;color:var(--faint)">' + docs.length + ' ' + esc(L('documents')) + '</span></div>' +
      '<a class="paid-callout" href="' + href('payment') + '"><span class="icon-tile">' + ic(I.card, 24) + '</span><span class="stack" style="gap:2px;flex-grow:1"><strong>' + esc(L('alreadyPaid')) + '</strong><span>' + esc(L('alreadyPaidSub')) + '</span></span><span class="btn btn-red btn-sm">' + esc(L('payment')) + ' →</span></a><div class="grid3">' +
      docs.map(function (d) {
        return '<div class="card lift" style="padding:28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><span class="icon-tile" style="width:56px;height:64px;border-radius:10px">' + ic(I.doc, 28) + '</span><span class="pdf">PDF</span></div>' +
          '<h3 style="font-size:19px;margin-top:4px">' + esc(f(d, 'title')) + '</h3><p style="font-size:15px;line-height:1.6;color:var(--muted);flex-grow:1">' + txt(f(d, 'desc')) + '</p><div style="border-top:1px solid var(--line);padding-top:16px">' + pdfButtons(d.drive_link, true) + '</div></div>';
      }).join('') +
      '<div style="background:var(--navy);border-radius:16px;padding:28px;display:flex;flex-direction:column;gap:14px;color:#D3E0EF"><span class="icon-tile" style="background:rgba(82,209,250,.18);color:var(--sky);width:56px;height:56px">' + ic(I.help, 26) + '</span><h3 style="font-size:19px;color:#fff;margin-top:4px">' + esc(L('notSure')) + '</h3>' +
      '<p style="font-size:15px;line-height:1.6;flex-grow:1">' + esc(L('notSureSub')) + ' ' + esc(T('contact.email')) + '</p><a class="btn btn-red btn-sm" style="align-self:flex-start" href="' + href('terms', 'sop') + '">' + esc(L('viewSop')) + '</a></div></div></div></section>';
  }

  /* ------------------------------------------------------------ payment submission */
  var MAXMB = CFG.MAX_FILE_MB || 5;
  var OKTYPES = ['application/pdf', 'image/jpeg', 'image/png'];
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function newPay() { return { v: { paymentType: 'deposit', method: 'transfer', paymentDate: today() }, files: {}, err: {}, status: 'idle', msg: '', ref: '', sentTo: '' }; }
  S.pay = newPay();
  function Lf(key, map) { var s = L(key); Object.keys(map || {}).forEach(function (k) { s = s.replace('{' + k + '}', map[k]); }); return s; }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }

  function payField(name, labelKey, control, opts) {
    opts = opts || {};
    var e = S.pay.err[name];
    return '<div class="field' + (opts.wide ? ' wide' : '') + '"><label for="pf-' + name + '">' + esc(L(labelKey)) + (opts.optional ? ' <span class="opt">(' + esc(L('optional')) + ')</span>' : '') + '</label>' +
      (opts.hint ? '<span class="hint" id="pf-' + name + '-hint">' + esc(L(opts.hint)) + '</span>' : '') + control +
      '<span class="err" id="pf-' + name + '-err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
  }
  function inp(name, type, attrs) {
    var e = S.pay.err[name], v = S.pay.v[name] == null ? '' : S.pay.v[name];
    return '<input id="pf-' + name + '" name="' + name + '" data-pay="' + name + '" type="' + type + '" value="' + esc(v) + '"' + (attrs || '') +
      ' aria-describedby="pf-' + name + '-err pf-' + name + '-hint"' + (e ? ' aria-invalid="true"' : '') + '>';
  }
  function sel(name, options) {
    var e = S.pay.err[name], v = S.pay.v[name] || '';
    return '<select id="pf-' + name + '" name="' + name + '" data-pay="' + name + '" aria-describedby="pf-' + name + '-err"' + (e ? ' aria-invalid="true"' : '') + '>' +
      options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function radios(name, options) {
    var v = S.pay.v[name];
    return '<div class="radios" role="radiogroup" aria-labelledby="pf-' + name + '-lbl">' + options.map(function (o) {
      return '<label class="radio"><input type="radio" name="' + name + '" data-pay="' + name + '" value="' + o[0] + '"' + (o[0] === v ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
    }).join('') + '</div>';
  }
  function fileBox(key, labelKey) {
    var f = S.pay.files[key], e = S.pay.err[key];
    var inner = f
      ? '<div class="file-chip">' + ic(I.doc, 22, '#0E3A5C') + '<span class="fn"><strong>' + esc(f.name) + '</strong><small>' + kb(f.size) + '</small></span><button type="button" class="btn btn-line btn-sm" data-act="rmfile" data-val="' + key + '">' + esc(L('remove')) + '</button></div>'
      : '<div class="drop" data-drop="' + key + '">' + ic(I.up2, 26, '#0E7FA3') + '<label class="btn btn-line btn-sm" for="pf-' + key + '">' + esc(L('chooseFile')) + '</label><span>' + esc(L('dropHere')) + '</span>' +
        '<input class="sr-only" id="pf-' + key + '" type="file" data-file="' + key + '" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" aria-describedby="pf-' + key + '-err pf-' + key + '-hint"' + (e ? ' aria-invalid="true"' : '') + '></div>';
    return '<div class="field"><span class="lbl" id="pf-' + key + '-lbl">' + esc(L(labelKey)) + '</span><span class="hint" id="pf-' + key + '-hint">' + esc(Lf('fileHint', { n: MAXMB })) + '</span>' + inner +
      '<span class="err" id="pf-' + key + '-err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
  }

  function pagePayment() {
    var P = S.pay;
    var head = banner('payTitle', 'paySub', [], 'payment');
    var steps = '<ol class="pay-steps">' + [['ps1', 'ps1d'], ['ps2', 'ps2d'], ['ps3', 'ps3d']].map(function (s, i) {
      return '<li class="card' + (i === 1 ? ' on' : '') + '"><span class="num">' + (i + 1) + '</span><span><strong>' + esc(L(s[0])) + '</strong><small>' + esc(L(s[1])) + '</small></span></li>';
    }).join('') + '</ol>';
    if (P.status === 'done') {
      return head + '<section><div class="wrap sect tight" style="max-width:820px"><div class="card done" role="status">' +
        '<span class="tick">' + ic('M20 6L9 17l-5-5', 34, '#fff') + '</span><h2>' + esc(L('doneTitle')) + '</h2><p>' + esc(L('doneSub')) + '</p>' +
        '<div class="ref"><span>' + esc(L('refLabel')) + '</span><strong>' + esc(P.ref) + '</strong><small>' + esc(L('refHint')) + '</small></div>' +
        (P.sentTo ? '<p class="muted">' + esc(Lf('emailSent', { email: P.sentTo })) + '</p>' : '') +
        '<div class="next"><h3>' + esc(L('nextTitle')) + '</h3><p>' + txt(T('pay.verify')) + '</p></div>' +
        '<div class="actions"><button type="button" class="btn btn-navy" data-act="payagain">' + esc(L('submitAnother')) + '</button><a class="btn btn-line" href="' + href('home') + '">' + esc(L('backHome')) + '</a><button type="button" class="btn btn-line" data-act="print">' + esc(L('print')) + '</button></div>' +
        '</div></div></section>';
    }
    var prodOpts = [['', L('choose')]].concat(rows('Products').map(function (p) { return [p.name_en, f(p, 'name')]; })).concat([['Other', L('fProductOther')]]);
    var sending = P.status === 'sending';
    var alert = P.status === 'error' ? '<div class="form-alert" role="alert" tabindex="-1" id="pay-alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(P.msg) + '</span></div>' : '';
    return head + '<section><div class="wrap sect tight stack" style="gap:28px">' + steps +
      '<div class="pay-grid"><form id="payform" class="card pay-form" novalidate>' + alert +
      '<fieldset><legend>' + esc(L('secOrder')) + '</legend><div class="fields">' +
        payField('quoteNo', 'fQuote', inp('quoteNo', 'text', ' autocomplete="off" required'), { hint: 'fQuoteHint' }) +
        payField('product', 'fProduct', sel('product', prodOpts), { optional: true }) +
        '<div class="field wide"><span class="lbl" id="pf-paymentType-lbl">' + esc(L('fType')) + '</span>' + radios('paymentType', [['deposit', L('tDeposit')], ['balance', L('tBalance')], ['full', L('tFull')]]) + '</div>' +
        payField('amount', 'fAmount', inp('amount', 'number', ' inputmode="decimal" min="0.01" step="0.01" placeholder="0.00" required')) +
        payField('paymentDate', 'fDate', inp('paymentDate', 'date', ' max="' + today() + '" required')) +
        payField('method', 'fMethod', sel('method', [['transfer', L('mTransfer')], ['duitnow', L('mQR')], ['cash', L('mCash')], ['other', L('mOther')]])) +
      '</div></fieldset>' +
      '<fieldset><legend>' + esc(L('secYou')) + '</legend><div class="fields">' +
        payField('name', 'fName', inp('name', 'text', ' autocomplete="name" required')) +
        payField('phone', 'fPhone', inp('phone', 'tel', ' autocomplete="tel" placeholder="012-345 6789" required')) +
        payField('email', 'fEmail', inp('email', 'email', ' autocomplete="email" placeholder="name@example.com" required'), { hint: 'fEmailHint' }) +
        payField('org', 'fOrg', inp('org', 'text', ' autocomplete="organization"'), { optional: true }) +
        payField('matric', 'fMatric', inp('matric', 'text', ' autocomplete="off"'), { optional: true }) +
      '</div></fieldset>' +
      '<fieldset><legend>' + esc(L('secFiles')) + '</legend><div class="fields">' + fileBox('invoice', 'fInvoice') + fileBox('receipt', 'fReceipt') +
        payField('notes', 'fNotes', '<textarea id="pf-notes" data-pay="notes" rows="3" maxlength="1000">' + esc(P.v.notes || '') + '</textarea>', { optional: true, wide: true }) +
      '</div></fieldset>' +
      '<div class="hp" aria-hidden="true"><label>Website <input type="text" data-pay="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="field"><label class="check"><input type="checkbox" id="pf-consent" data-pay="consent"' + (P.v.consent ? ' checked' : '') + ' aria-describedby="pf-consent-err"' + (P.err.consent ? ' aria-invalid="true"' : '') + '><span>' + esc(L('fConsent')) + '</span></label>' +
        '<span class="err" id="pf-consent-err" role="alert"' + (P.err.consent ? '' : ' hidden') + '>' + esc(P.err.consent || '') + '</span></div>' +
      '<button type="submit" class="btn btn-red submit"' + (sending ? ' aria-busy="true"' : '') + '>' + (sending ? '<span class="spin" aria-hidden="true"></span>' + esc(L('sending')) : esc(L('submit'))) + '</button>' +
      '</form>' +
      '<aside class="stack" style="gap:16px"><div class="pay-bank"><span class="eyebrow" style="color:var(--sky);font-size:12px">' + esc(L('bankTitle')) + '</span><p>' + txt(T('pay.account')) + '</p></div>' +
      '<div class="card" style="padding:24px"><h3 style="font-size:17px;margin-bottom:10px">' + esc(L('beforeTitle')) + '</h3><ul class="dot-list">' +
        ['b1', 'b2', 'b3', 'b4'].map(function (k) { return '<li><span>' + esc(Lf(k, { n: MAXMB })) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="card" style="padding:24px"><h3 style="font-size:17px;margin-bottom:8px">' + esc(L('nextTitle')) + '</h3><p style="font-size:15px;line-height:1.6;color:var(--body)">' + txt(T('pay.verify')) + '</p></div></aside>' +
      '</div></div></section>';
  }

  function validatePay() {
    var v = S.pay.v, e = {};
    function req(k) { if (!String(v[k] || '').trim()) e[k] = L('errRequired'); }
    ['quoteNo', 'name', 'phone', 'email', 'amount', 'paymentDate'].forEach(req);
    if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email).trim())) e.email = L('errEmail');
    if (!e.phone && !/^\+?[0-9]{9,15}$/.test(String(v.phone).replace(/[\s()-]/g, ''))) e.phone = L('errPhone');
    if (!e.amount && !(parseFloat(v.amount) > 0)) e.amount = L('errAmount');
    if (!e.paymentDate && String(v.paymentDate) > today()) e.paymentDate = L('errDate');
    ['invoice', 'receipt'].forEach(function (k) { if (!S.pay.files[k]) e[k] = L('errFile'); });
    if (!v.consent) e.consent = L('errConsent');
    return e;
  }
  function checkFile(file) {
    if (OKTYPES.indexOf(file.type) < 0 && !/\.(pdf|jpe?g|png)$/i.test(file.name)) return L('errFileType');
    if (file.size > MAXMB * 1048576) return Lf('errFileSize', { n: MAXMB });
    return '';
  }
  function setFile(key, file) {
    var problem = file ? checkFile(file) : '';
    if (problem) { S.pay.err[key] = problem; delete S.pay.files[key]; }
    else if (file) { S.pay.files[key] = file; delete S.pay.err[key]; }
    render(true);
    var el = document.getElementById(problem ? 'pf-' + key : 'pf-' + key + '-lbl'); if (el && problem) el.focus();
  }
  function readFile(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res({ name: file.name, type: file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'image/jpeg'), size: file.size, data: String(r.result).split(',')[1] }); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(file);
    });
  }
  function submitPay() {
    var errs = validatePay();
    S.pay.err = errs;
    if (Object.keys(errs).length) {
      S.pay.status = 'error'; S.pay.msg = L('errSummary'); render(true);
      var first = document.querySelector('#payform [aria-invalid="true"]'); if (first) first.focus();
      return;
    }
    if (!CFG.SUBMIT_URL) { S.pay.status = 'error'; S.pay.msg = Lf('errNotSetup', { email: T('contact.email') }); render(true); focusAlert(); return; }
    S.pay.status = 'sending'; S.pay.msg = ''; render(true);
    var v = S.pay.v;
    Promise.all([readFile(S.pay.files.invoice), readFile(S.pay.files.receipt)]).then(function (files) {
      var body = {
        quoteNo: v.quoteNo, product: v.product || '', paymentType: v.paymentType, amount: parseFloat(v.amount).toFixed(2), paymentDate: v.paymentDate, method: v.method,
        name: v.name, phone: v.phone, email: v.email, org: v.org || '', matric: v.matric || '', notes: v.notes || '', website: v.website || '', lang: S.lang,
        invoice: files[0], receipt: files[1]
      };
      return fetch(CFG.SUBMIT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    }).then(function (res) { return res.json(); }).then(function (out) {
      if (!out || !out.ok) throw new Error((out && out.error) || 'server');
      var email = v.email;
      S.pay = newPay(); S.pay.status = 'done'; S.pay.ref = out.ref; S.pay.sentTo = out.emailed ? email : '';
      render(false); window.scrollTo(0, 0);
    }).catch(function (err) {
      S.pay.status = 'error';
      S.pay.msg = err && err.message && err.message !== 'server' && !/fetch|network|load/i.test(err.message) ? Lf('errServer', { msg: err.message }) : L('errNetwork');
      render(true); focusAlert();
    });
  }
  function focusAlert() { var a = document.getElementById('pay-alert'); if (a) a.focus(); }

  document.addEventListener('input', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-pay'); if (!k) return;
    S.pay.v[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (S.pay.err[k]) { delete S.pay.err[k]; e.target.removeAttribute('aria-invalid'); var m = document.getElementById('pf-' + k + '-err'); if (m) m.hidden = true; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-pay')) { var k = t.getAttribute('data-pay'); S.pay.v[k] = t.type === 'checkbox' ? t.checked : t.value; if (S.pay.err[k]) { delete S.pay.err[k]; t.removeAttribute('aria-invalid'); var m = document.getElementById('pf-' + k + '-err'); if (m) m.hidden = true; } }
    if (t.getAttribute && t.getAttribute('data-file')) setFile(t.getAttribute('data-file'), t.files && t.files[0]);
  });
  document.addEventListener('submit', function (e) { if (e.target.id === 'payform') { e.preventDefault(); if (S.pay.status !== 'sending') submitPay(); } });
  ['dragover', 'dragleave', 'drop'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return;
      e.preventDefault();
      if (type === 'dragover') z.classList.add('over'); else z.classList.remove('over');
      if (type === 'drop' && e.dataTransfer.files[0]) setFile(z.getAttribute('data-drop'), e.dataTransfer.files[0]);
    });
  });

  /* ------------------------------------------------------------ render + events */
  var lastPage = null;
  function render(keepScroll) {
    indexText();
    var r = route();
    var y = window.scrollY;
    var body = { home: pageHome, about: pageAbout, catalogue: pageCatalogue, terms: pageTerms, forms: pageForms, payment: pagePayment }[r.page]();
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
    else if (r.sect) { var el = document.getElementById(r.sect); if (el) el.scrollIntoView(); }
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
    else if (a === 'rmfile') { delete S.pay.files[b.dataset.val]; render(true); var fi = document.getElementById('pf-' + b.dataset.val); if (fi) fi.focus(); }
    else if (a === 'payagain') { S.pay = newPay(); render(false); window.scrollTo(0, 0); }
    else if (a === 'print') { window.print(); }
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
