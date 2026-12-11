/* MPP Inc – MPP4U welfare pages: #/mpp4u (about + figures), #/mpp4u/apply (form), #/mpp4u/s/<ref>/<token> (status), #/mpp4u/track (find).
   Loaded after orders.js and before app.js; adds its pages to window.MPP_EXT. */
(function () {
  'use strict';
  var O = window.MPP_ORDERS, CFG = window.MPP_CONFIG || {};
  var DRAFT = 'mppinc-mpp4u-draft';

  var UI = {
    en: {
      mpp4u: 'MPP4U', wEyebrow: 'MPP INC WELFARE', wApply: 'Apply for MPP4U', wHow: 'How it works', wData: 'DATA MPP4U', wHelped: 'students helped', wTotal: 'total assistance given', wUpdated: 'Figures updated by MPP Inc.',
      wAbout: 'ABOUT MPP4U', wAboutH: 'Helping students when it matters', wWho: 'Who can apply', wReady: 'Have these ready',
      wReady1: "Your family members' names, IC numbers and jobs", wReady2: 'Your monthly income and expenses', wReady3: 'Your bank statement (PDF, JPG or PNG)',
      wS1: 'Apply online', wS1d: 'Fill in the MPP4U form with your family and income details.', wS2: 'MPP review', wS2d: 'The MPP welfare team checks your application.',
      wS3: 'Decision', wS3d: 'You get an email and can see the result on your private page.', wS4: 'Assistance', wS4d: 'Approved help is arranged by MPP Inc.',
      wPrivate: 'Your details are private and only seen by the MPP welfare team.', wClosed: 'Applications are closed at the moment. Please check again later.', wAlready: 'Already applied? Check your application',
      wFormTitle: 'MPP4U application', wFormSub: 'Takes about 10 minutes. Your details are only seen by the MPP welfare team.',
      wSec1: 'Student details', wSec2: 'Sources of income', wSec3: 'Family members (dependants)', wSec4: 'Monthly expenses', wSec5: 'Parents / guardian / spouse', wSec6: 'Your application', wSec7: 'Declaration',
      wName: 'Full name', wMatric: 'Matric number', wProg: 'Programme', wSem: 'Semester', wPhone: 'Phone number', wEmail: 'Email', wEmailHint: 'Updates and your private link are sent here.',
      wMarital: 'Marital status', wSingle: 'Single', wMarried: 'Married', wOther: 'Other', wAddress: 'Home address', wFriend: 'A UPSI friend we can contact', wFName: 'Name', wFMatric: 'Matric number', wFPhone: 'Phone number',
      wSponsorHint: 'If you have no sponsor, MPP may ask for a guarantor form.', wSource: 'Source', wIfOther: 'If other, describe', wMonthly: 'Monthly amount (RM)', wAddIncome: 'Add income',
      inc_sponsor: 'Scholarship / loan sponsor', inc_family: 'Family contribution', inc_work: 'Part-time work', inc_other: 'Other income',
      wFamName: 'Name', wFamIc: 'IC number', wAge: 'Age', wRel: 'Relationship', wJobSchool: 'Job / school', wAddFamily: 'Add family member', wDepCost: 'Estimated monthly cost of supporting these dependants (RM)',
      rel_sibling: 'Sibling', rel_child: 'Child', rel_grandparent: 'Grandparent', rel_other: 'Other', rel_father: 'Father', rel_mother: 'Mother', rel_guardian: 'Guardian', rel_spouse: 'Spouse',
      wExpense: 'Expense', wAmountRm: 'Amount (RM)', wAddExpense: 'Add expense',
      exp_food: 'Food', exp_transport: 'Transport', exp_rent: 'Rent / college fees', exp_phone: 'Phone / internet', exp_study: 'Study materials', exp_other: 'Other expenses',
      wPName: 'Name', wPIc: 'IC number', wPPhone: 'Phone', wPJob: 'Job', wPIncome: 'Monthly income (RM)', wAddParent: 'Add parent / guardian',
      wNeed: 'Amount of help needed (RM)', wPurpose: 'Purpose (tell us what the help is for)', wDocs: 'Bank statement', wDocsHint: 'Your latest bank statement. PDF, JPG or PNG, up to {n} MB each, 3 files at most.', wErrDocs: 'Attach your bank statement.',
      wDeclText: 'I hereby declare that all statements and information given above are true, and I understand that Universiti Pendidikan Sultan Idris (UPSI) has the right to reject and withdraw the fund assistance immediately if the information given is false or untrue.',
      wDeclTick: 'I agree to this declaration, and that MPP Inc may use my details to assess this application (Personal Data Protection Act 2010).', wSubmit: 'Submit application',
      add: 'Add', remove: 'Remove', total: 'Total', none: 'Nothing added yet.', next: 'Next', back: 'Back', stepOf: 'Step {n} of 7', kept: 'Your answers stay if you reload this page.',
      wSections: 'Sections', wAfter: 'After you submit', wAfterSub: "You get a reference number and a private link to follow your application. MPP emails you when there's a decision.",
      errAddRow: 'Fill in the highlighted boxes, then press Add.', errNeedExpense: 'Add at least one monthly expense.', errNeedParent: 'Add at least one parent, guardian or spouse.',
      wDoneTitle: 'Application sent', wDoneSub: 'Thank you. The MPP welfare team will review your application and email you the decision.', wRef: 'Your reference number', wRefHint: 'We also emailed you a private link to follow your application.', wOpenStatus: 'View my application',
      wStatusTitle: 'My MPP4U application', wStatusSub: 'Follow your application and see the decision here.', wSubmitted: 'Submitted', wReview: 'MPP review', wDecision: 'Decision',
      wNew: 'Application received', wNewSub: 'The MPP welfare team will review your application. We email you when there is a decision.', wUnder: 'Being reviewed', wUnderSub: 'The MPP welfare team is reviewing your application.',
      wApproved: 'Application approved', wApprovedAmt: 'Amount approved', wRejected: 'Application not approved', wNote: 'Note from MPP', wRequested: 'Amount requested', wDocsCount: 'Bank statement', wFiles: '{n} file(s)',
      wDownload: 'Download my application (PDF)', wErrAmount: 'Enter the amount, like 500.00.', wLoading: 'Loading your application…', wFindTitle: 'Find your MPP4U application', wFindSub: 'Enter the reference number from your email and the email you used.', wFind: 'Find my application'
    },
    ms: {
      mpp4u: 'MPP4U', wEyebrow: 'KEBAJIKAN MPP INC', wApply: 'Mohon MPP4U', wHow: 'Cara memohon', wData: 'DATA MPP4U', wHelped: 'pelajar dibantu', wTotal: 'jumlah bantuan disalurkan', wUpdated: 'Data dikemas kini oleh MPP Inc.',
      wAbout: 'MENGENAI MPP4U', wAboutH: 'Membantu pelajar ketika diperlukan', wWho: 'Siapa boleh memohon', wReady: 'Sediakan perkara ini',
      wReady1: 'Nama, nombor kad pengenalan dan pekerjaan ahli keluarga', wReady2: 'Pendapatan dan perbelanjaan bulanan anda', wReady3: 'Dokumen sokongan jika ada (pilihan) – cth. kad pengenalan, slip gaji',
      wS1: 'Mohon dalam talian', wS1d: 'Isi borang MPP4U dengan butiran keluarga dan pendapatan anda.', wS2: 'Semakan MPP', wS2d: 'Pasukan kebajikan MPP menyemak permohonan anda.',
      wS3: 'Keputusan', wS3d: 'Anda menerima emel dan boleh melihat keputusan di halaman peribadi anda.', wS4: 'Bantuan', wS4d: 'Bantuan yang diluluskan diuruskan oleh MPP Inc.',
      wPrivate: 'Butiran anda adalah sulit dan hanya dilihat oleh pasukan kebajikan MPP.', wClosed: 'Permohonan ditutup buat masa ini. Sila semak semula kemudian.', wAlready: 'Sudah memohon? Semak permohonan anda',
      wFormTitle: 'Permohonan MPP4U', wFormSub: 'Mengambil masa kira-kira 10 minit. Butiran anda hanya dilihat oleh pasukan kebajikan MPP.',
      wSec1: 'Maklumat pelajar', wSec2: 'Punca pendapatan', wSec3: 'Ahli keluarga (tanggungan)', wSec4: 'Perbelanjaan bulanan', wSec5: 'Ibu bapa / penjaga / suami / isteri', wSec6: 'Permohonan', wSec7: 'Akuan pemohon',
      wName: 'Nama penuh', wMatric: 'Nombor matrik', wProg: 'Program', wSem: 'Semester', wPhone: 'Nombor telefon', wEmail: 'Emel', wEmailHint: 'Makluman dan pautan peribadi anda dihantar ke sini.',
      wMarital: 'Taraf perkahwinan', wSingle: 'Belum berkahwin', wMarried: 'Berkahwin', wOther: 'Lain-lain', wAddress: 'Alamat rumah', wFriend: 'Rakan UPSI terdekat yang boleh dihubungi', wFName: 'Nama', wFMatric: 'Nombor matrik', wFPhone: 'Nombor telefon',
      wSponsorHint: 'Jika tiada penaja, MPP mungkin meminta borang penjamin.', wSource: 'Punca', wIfOther: 'Jika lain-lain, nyatakan', wMonthly: 'Jumlah sebulan (RM)', wAddIncome: 'Tambah pendapatan',
      inc_sponsor: 'Penaja biasiswa / pinjaman', inc_family: 'Sumbangan keluarga', inc_work: 'Kerja sambilan', inc_other: 'Lain-lain pendapatan',
      wFamName: 'Nama', wFamIc: 'No. kad pengenalan', wAge: 'Umur', wRel: 'Hubungan', wJobSchool: 'Pekerjaan / sekolah', wAddFamily: 'Tambah ahli keluarga', wDepCost: 'Anggaran kos penyaraan tanggungan sebulan (RM)',
      rel_sibling: 'Adik-beradik', rel_child: 'Anak', rel_grandparent: 'Datuk / nenek', rel_other: 'Lain-lain', rel_father: 'Bapa', rel_mother: 'Ibu', rel_guardian: 'Penjaga', rel_spouse: 'Suami / isteri',
      wExpense: 'Perbelanjaan', wAmountRm: 'Jumlah (RM)', wAddExpense: 'Tambah perbelanjaan',
      exp_food: 'Makanan', exp_transport: 'Pengangkutan', exp_rent: 'Sewa / yuran kolej', exp_phone: 'Telefon / internet', exp_study: 'Bahan pembelajaran', exp_other: 'Lain-lain perbelanjaan',
      wPName: 'Nama', wPIc: 'No. kad pengenalan', wPPhone: 'Telefon', wPJob: 'Pekerjaan', wPIncome: 'Pendapatan bulanan (RM)', wAddParent: 'Tambah ibu bapa / penjaga',
      wNeed: 'Jumlah bantuan diperlukan (RM)', wPurpose: 'Tujuan (nyatakan kegunaan bantuan)', wDocs: 'Penyata bank', wDocsHint: 'Penyata bank terkini anda. PDF, JPG atau PNG, maksimum {n} MB setiap satu, paling banyak 3 fail.', wErrDocs: 'Sila lampirkan penyata bank anda.',
      wDeclText: 'Saya dengan ini mengaku segala kenyataan dan maklumat yang diberikan di atas adalah benar dan saya faham bahawa pihak Universiti Pendidikan Sultan Idris (UPSI) berhak menolak dan menarik balik bantuan tabung dengan serta-merta sekiranya maklumat yang diberikan di atas adalah palsu atau tidak benar.',
      wDeclTick: 'Saya bersetuju dengan akuan ini, dan membenarkan MPP Inc menggunakan butiran saya untuk menilai permohonan ini (Akta Perlindungan Data Peribadi 2010).', wSubmit: 'Hantar permohonan',
      add: 'Tambah', remove: 'Buang', total: 'Jumlah', none: 'Belum ada maklumat.', next: 'Seterusnya', back: 'Kembali', stepOf: 'Langkah {n} daripada 7', kept: 'Jawapan anda kekal jika halaman ini dimuat semula.',
      wSections: 'Bahagian', wAfter: 'Selepas menghantar', wAfterSub: 'Anda menerima nombor rujukan dan pautan peribadi untuk menyemak permohonan. MPP akan menghantar emel apabila ada keputusan.',
      errAddRow: 'Isi ruangan yang ditandakan, kemudian tekan Tambah.', errNeedExpense: 'Tambah sekurang-kurangnya satu perbelanjaan bulanan.', errNeedParent: 'Tambah sekurang-kurangnya seorang ibu bapa, penjaga atau pasangan.',
      wDoneTitle: 'Permohonan dihantar', wDoneSub: 'Terima kasih. Pasukan kebajikan MPP akan menyemak permohonan anda dan menghantar keputusan melalui emel.', wRef: 'Nombor rujukan anda', wRefHint: 'Kami juga telah menghantar pautan peribadi untuk menyemak permohonan anda.', wOpenStatus: 'Lihat permohonan saya',
      wStatusTitle: 'Permohonan MPP4U saya', wStatusSub: 'Semak status dan keputusan permohonan anda di sini.', wSubmitted: 'Dihantar', wReview: 'Semakan MPP', wDecision: 'Keputusan',
      wNew: 'Permohonan diterima', wNewSub: 'Pasukan kebajikan MPP akan menyemak permohonan anda. Kami akan menghantar emel apabila ada keputusan.', wUnder: 'Sedang disemak', wUnderSub: 'Pasukan kebajikan MPP sedang menyemak permohonan anda.',
      wApproved: 'Permohonan diluluskan', wApprovedAmt: 'Jumlah diluluskan', wRejected: 'Permohonan tidak diluluskan', wNote: 'Catatan MPP', wRequested: 'Jumlah dimohon', wDocsCount: 'Penyata bank', wFiles: '{n} fail',
      wDownload: 'Muat turun permohonan saya (PDF)', wErrAmount: 'Masukkan jumlah, contohnya 500.00.', wLoading: 'Memuatkan permohonan anda…', wFindTitle: 'Cari permohonan MPP4U anda', wFindSub: 'Masukkan nombor rujukan daripada emel anda dan emel yang digunakan.', wFind: 'Cari permohonan'
    }
  };

  var LISTS = {
    income: { add: 'wAddIncome', cols: [['source', 'wSource', 'select', 'inc', ['sponsor', 'family', 'work', 'other'], true], ['other', 'wIfOther', 'text'], ['amount', 'wMonthly', 'money', '', null, true]], sum: 'amount' },
    family: { add: 'wAddFamily', cols: [['name', 'wFamName', 'text', '', null, true], ['ic', 'wFamIc', 'text'], ['age', 'wAge', 'int'], ['relation', 'wRel', 'select', 'rel', ['sibling', 'child', 'grandparent', 'other'], true], ['job', 'wJobSchool', 'text']] },
    expenses: { add: 'wAddExpense', cols: [['type', 'wExpense', 'select', 'exp', ['food', 'transport', 'rent', 'phone', 'study', 'other'], true], ['other', 'wIfOther', 'text'], ['amount', 'wAmountRm', 'money', '', null, true]], sum: 'amount' },
    parents: { add: 'wAddParent', cols: [['relation', 'wRel', 'select', 'rel', ['father', 'mother', 'guardian', 'spouse'], true], ['name', 'wPName', 'text', '', null, true], ['ic', 'wPIc', 'text'], ['phone', 'wPPhone', 'text'], ['job', 'wPJob', 'text'], ['income', 'wPIncome', 'money']] }
  };
  var SECTIONS = ['wSec1', 'wSec2', 'wSec3', 'wSec4', 'wSec5', 'wSec6', 'wSec7'];

  var prev = window.MPP_EXT;
  window.MPP_EXT = function (H) {
    var base = prev ? prev(H) : { ui: { en: {}, ms: {} }, pages: {} };
    var esc = H.esc, L = function (k) { return (UI[H.S.lang] || UI.en)[k] || H.L(k); }, ic = H.ic, I = H.I, href = H.href;
    function Lf(k, m) { var s = L(k); Object.keys(m || {}).forEach(function (x) { s = s.split('{' + x + '}').join(m[x]); }); return s; }
    var MAXMB = CFG.MAX_FILE_MB || 5;
    var HEART = 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z';
    var TRASH = 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6';
    function errMsg(err) {
      if (err && err.notSetup) return Lf('errNotSetup', { email: H.T('contact.email') });
      if (err && err.server) return Lf('errServer', { msg: err.message });
      return L('errNetwork');
    }
    function money(v) { return O.money(v); }

    /* ------------------------------------------------ info (figures) */
    var INFO = null, infoLoading = false;
    function loadInfo() {
      if (INFO || infoLoading || !O.apiUrl()) return;
      infoLoading = true;
      O.api('wInfo').then(function (out) { INFO = out.info; infoLoading = false; if (H.parts()[0] === 'mpp4u') H.render(true); }).catch(function () { INFO = {}; infoLoading = false; });
    }
    function info() { return INFO || {}; }
    function lines(s) { return String(s || '').split(/\n|\|/).map(function (x) { return x.trim(); }).filter(Boolean); }

    function pageLanding() {
      loadInfo();
      var i = info(), lang = H.S.lang, open = INFO ? i.open !== false : true;
      var desc = (lang === 'ms' ? i.desc_ms : i.desc_en) || '';
      var elig = lines(lang === 'ms' ? i.elig_ms : i.elig_en);
      var paras = String(desc).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var applyBtn = open ? '<a class="btn btn-red w-cta" href="' + href('mpp4u', 'apply') + '">' + ic(HEART, 18, '#fff') + esc(L('wApply')) + '</a>' : '<span class="w-closed">' + esc(L('wClosed')) + '</span>';
      var steps = [1, 2, 3, 4].map(function (n, k) { return '<li><span class="num' + (k === 0 ? ' red' : '') + '">' + n + '</span><span><strong>' + esc(L('wS' + n)) + '</strong><small>' + esc(L('wS' + n + 'd')) + '</small></span></li>'; }).join('');
      return '<section class="w-hero"><div class="wrap w-hero-grid"><div class="stack" style="gap:16px"><span class="w-eyebrow">' + ic(HEART, 16, '#52D1FA') + esc(L('wEyebrow')) + '</span><h1>MPP4U</h1>' +
        '<p class="w-lead">' + esc(paras[0] || (INFO ? '' : '…')) + '</p><div class="btnrow">' + applyBtn + '<a class="btn w-ghost" href="#how" data-scroll="how">' + esc(L('wHow')) + '</a></div></div>' +
        '<div class="w-figs"><span class="w-figs-h">' + ic('M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18', 16, '#52D1FA') + esc(L('wData')) + (i.period ? ' · ' + esc(String(i.period).toUpperCase()) : '') + '</span>' +
        '<div class="w-figs-grid"><div><strong>' + esc(INFO ? (i.recipients || '0') : '–') + '</strong><span>' + esc(L('wHelped')) + '</span></div><div><strong class="red">RM' + esc(INFO ? money(i.total || 0) : '–') + '</strong><span>' + esc(L('wTotal')) + '</span></div></div>' +
        '<span class="w-figs-note">' + esc(L('wUpdated')) + '</span></div></div></section>' +
        '<section><div class="wrap sect tight"><div class="w-two"><div class="card w-about"><span class="eyebrow">' + esc(L('wAbout')) + '</span><h2>' + esc(L('wAboutH')) + '</h2>' + paras.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
        (elig.length ? '<h3>' + esc(L('wWho')) + '</h3><ul>' + elig.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
        '<h3>' + esc(L('wReady')) + '</h3><ul><li>' + esc(L('wReady1')) + '</li><li>' + esc(L('wReady2')) + '</li><li>' + esc(L('wReady3')) + '</li></ul></div>' +
        '<div id="how" class="card w-how"><h2>' + esc(L('wHow')) + '</h2><ol class="w-steps">' + steps + '</ol>' + (open ? '<a class="btn btn-red" href="' + href('mpp4u', 'apply') + '" style="justify-content:center">' + ic(HEART, 18, '#fff') + esc(L('wApply')) + '</a>' : '') +
        '<span class="hint" style="text-align:center">' + esc(L('wPrivate')) + '</span><a class="w-link" href="' + href('mpp4u', 'track') + '">' + esc(L('wAlready')) + ' →</a></div></div></div></section>';
    }

    /* ------------------------------------------------ form state */
    var W = null;
    function blank() { return { v: { marital: 'single' }, lists: { income: [], family: [], expenses: [], parents: [] }, adders: {}, files: [], err: {}, status: 'idle', msg: '', step: 0 }; }
    function load() {
      if (W) return W;
      W = blank();
      try { var d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); if (d) { W.v = d.v || W.v; W.lists = d.lists || W.lists; W.step = d.step || 0; } } catch (e) { /* ignore */ }
      return W;
    }
    function save() { try { sessionStorage.setItem(DRAFT, JSON.stringify({ v: W.v, lists: W.lists, step: W.step })); } catch (e) { /* ignore */ } }
    function phone() { return window.matchMedia && window.matchMedia('(max-width: 700px)').matches; }

    function fld(name, labelKey, control, opts) {
      opts = opts || {};
      var e = W.err[name];
      return '<div class="field' + (opts.wide ? ' wide' : '') + '"><label for="wf-' + name + '">' + esc(L(labelKey)) + (opts.optional ? ' <span class="opt">(' + esc(L('optional')) + ')</span>' : '') + '</label>' +
        (opts.hint ? '<span class="hint">' + esc(opts.hint) + '</span>' : '') + control + '<span class="err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
    }
    function inp(name, type, attrs) { return '<input id="wf-' + name + '" data-wf="' + name + '" type="' + type + '" value="' + esc(W.v[name] == null ? '' : W.v[name]) + '"' + (attrs || '') + (W.err[name] ? ' aria-invalid="true"' : '') + '>'; }
    function optLabel(c, val) { return c[3] ? L(c[3] + '_' + val) : val; }

    function listBlock(key) {
      var spec = LISTS[key], rows = W.lists[key], A = W.adders[key] || (W.adders[key] = {}), ae = A._err || {};
      var head = spec.cols.filter(function (c) { return c[0] !== 'other'; });
      var table = rows.length ? '<div class="w-table-wrap"><table class="w-table"><thead><tr>' + head.map(function (c) { return '<th>' + esc(L(c[1])) + '</th>'; }).join('') + '<th><span class="sr-only">' + esc(L('remove')) + '</span></th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          return '<tr>' + head.map(function (c) {
            var v = r[c[0]];
            if (c[2] === 'select') v = optLabel(c, v) + (r.other ? ' – ' + r.other : '');
            if (c[2] === 'money') v = money(v);
            return '<td data-l="' + esc(L(c[1])) + '">' + esc(v) + '</td>';
          }).join('') + '<td class="rm"><button type="button" class="w-rm" data-wact="rm" data-list="' + key + '" data-i="' + i + '" aria-label="' + esc(L('remove')) + '">' + ic(TRASH, 16, '#A01D1D') + '</button></td></tr>';
        }).join('') +
        (spec.sum ? '<tr class="sum"><td colspan="' + (head.length - 1) + '">' + esc(L('total')) + '</td><td>RM ' + money(rows.reduce(function (s, r) { return s + (parseFloat(r[spec.sum]) || 0); }, 0)) + '</td><td></td></tr>' : '') +
        '</tbody></table></div>' : '<p class="muted w-none">' + esc(L('none')) + '</p>';
      var adder = '<div class="w-adder" data-wadder="' + key + '"><strong>' + ic('M12 5v14M5 12h14', 16, '#0E3A5C') + ' ' + esc(L(spec.add)) + '</strong>' + (A._msg ? '<span class="err" role="alert">' + esc(A._msg) + '</span>' : '') + '<div class="w-adder-grid c' + spec.cols.length + '">' +
        spec.cols.map(function (c) {
          var id = 'wa-' + key + '-' + c[0], val = A[c[0]] == null ? '' : A[c[0]], inv = ae[c[0]] ? ' aria-invalid="true"' : '';
          var ctl = c[2] === 'select' ? '<select id="' + id + '" data-wa="' + key + ':' + c[0] + '"' + inv + '><option value="">' + esc(L('choose')) + '</option>' + c[4].map(function (o) { return '<option value="' + o + '"' + (val === o ? ' selected' : '') + '>' + esc(optLabel(c, o)) + '</option>'; }).join('') + '</select>'
            : '<input id="' + id + '" data-wa="' + key + ':' + c[0] + '" type="' + (c[2] === 'money' || c[2] === 'int' ? 'number' : 'text') + '"' + (c[2] === 'money' ? ' step="0.01" min="0" inputmode="decimal" placeholder="0.00"' : c[2] === 'int' ? ' min="0" max="120" step="1" inputmode="numeric"' : '') + ' value="' + esc(val) + '"' + inv + '>';
          return '<div class="field"><label for="' + id + '">' + esc(L(c[1])) + '</label>' + ctl + '</div>';
        }).join('') + '<button type="button" class="btn btn-navy" data-wact="add" data-list="' + key + '">' + esc(L('add')) + '</button></div></div>';
      return table + adder;
    }
    function addRow(key) {
      var spec = LISTS[key], A = W.adders[key] || {}, e = {}, row = {};
      spec.cols.forEach(function (c) {
        var v = String(A[c[0]] == null ? '' : A[c[0]]).trim();
        if (c[5] && !v) e[c[0]] = 1;
        if (c[2] === 'money' && v && !(parseFloat(v) >= 0)) e[c[0]] = 1;
        row[c[0]] = c[2] === 'money' ? (v ? parseFloat(v).toFixed(2) : '0.00') : v;
      });
      if ((row.source === 'other' || row.type === 'other') && !row.other) e.other = 1;
      if (Object.keys(e).length) { A._err = e; A._msg = L('errAddRow'); W.adders[key] = A; H.render(true); var f = document.querySelector('[data-wadder="' + key + '"] [aria-invalid="true"]'); if (f) f.focus(); return; }
      W.lists[key].push(row); W.adders[key] = {}; delete W.err['list_' + key]; save(); H.render(true);
      var first = document.getElementById('wa-' + key + '-' + spec.cols[0][0]); if (first) first.focus();
    }

    function section(n, inner, sub) {
      return '<fieldset class="w-sec" id="wsec-' + n + '"><legend><span class="lnum">' + n + '</span>' + esc(L(SECTIONS[n - 1])) + '</legend>' + (sub ? '<p class="hint" style="margin:0">' + esc(sub) + '</p>' : '') + '<div class="w-sec-body">' + inner + '</div></fieldset>';
    }
    function listErr(key) { var e = W.err['list_' + key]; return e ? '<span class="err" role="alert" tabindex="-1" id="wl-' + key + '">' + esc(e) + '</span>' : ''; }
    function sections() {
      var marital = '<select id="wf-marital" data-wf="marital">' + [['single', 'wSingle'], ['married', 'wMarried'], ['other', 'wOther']].map(function (o) { return '<option value="' + o[0] + '"' + (W.v.marital === o[0] ? ' selected' : '') + '>' + esc(L(o[1])) + '</option>'; }).join('') + '</select>';
      var fileChips = W.files.map(function (f, i) { return '<div class="file-chip">' + ic(I.doc, 22, '#0E3A5C') + '<span class="fn"><strong>' + esc(f.name) + '</strong><small>' + O.kb(f.size) + '</small></span><button type="button" class="btn btn-line btn-sm" data-wact="rmfile" data-i="' + i + '">' + esc(L('remove')) + '</button></div>'; }).join('');
      return [
        section(1, '<div class="fields">' + fld('name', 'wName', inp('name', 'text', ' autocomplete="name"')) + fld('matric', 'wMatric', inp('matric', 'text')) + fld('programme', 'wProg', inp('programme', 'text')) + fld('semester', 'wSem', inp('semester', 'text', ' inputmode="numeric"')) +
          fld('phone', 'wPhone', inp('phone', 'tel', ' autocomplete="tel" placeholder="012-345 6789"')) + fld('email', 'wEmail', inp('email', 'email', ' autocomplete="email"'), { hint: L('wEmailHint') }) + fld('marital', 'wMarital', marital) + fld('address', 'wAddress', inp('address', 'text', ' autocomplete="street-address"')) + '</div>' +
          '<div class="w-friend"><strong>' + esc(L('wFriend')) + '</strong><div class="fields three">' + fld('friendName', 'wFName', inp('friendName', 'text')) + fld('friendMatric', 'wFMatric', inp('friendMatric', 'text'), { optional: true }) + fld('friendPhone', 'wFPhone', inp('friendPhone', 'tel')) + '</div></div>'),
        section(2, listBlock('income'), L('wSponsorHint')),
        section(3, listBlock('family') + '<div class="fields">' + fld('dependCost', 'wDepCost', inp('dependCost', 'number', ' step="0.01" min="0" inputmode="decimal" placeholder="0.00"'), { optional: true, wide: true }) + '</div>'),
        section(4, listErr('expenses') + listBlock('expenses')),
        section(5, listErr('parents') + listBlock('parents')),
        section(6, '<div class="fields">' + fld('amount', 'wNeed', inp('amount', 'number', ' step="0.01" min="1" inputmode="decimal" placeholder="0.00"')) +
          '<div class="field"><span class="lbl" id="wf-docs-lbl">' + esc(L('wDocs')) + '</span><span class="hint">' + esc(Lf('wDocsHint', { n: MAXMB })) + '</span>' + fileChips +
          (W.files.length < 3 ? '<div class="drop" data-wdrop="1">' + ic(I.up2, 22, '#0E7FA3') + '<label class="btn btn-line btn-sm" for="wf-docs">' + esc(L('chooseFile')) + '</label><span>' + esc(L('dropHere')) + '</span><input class="sr-only" id="wf-docs" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-wfile="1" aria-labelledby="wf-docs-lbl"' + (W.err.docs ? ' aria-invalid="true"' : '') + '></div>' : '') +
          '<span class="err" role="alert"' + (W.err.docs ? ' tabindex="-1"' : ' hidden') + '>' + esc(W.err.docs || '') + '</span></div>' +
          fld('purpose', 'wPurpose', '<textarea id="wf-purpose" data-wf="purpose" rows="4" maxlength="1500"' + (W.err.purpose ? ' aria-invalid="true"' : '') + '>' + esc(W.v.purpose || '') + '</textarea>', { wide: true }) + '</div>'),
        section(7, '<p class="w-decl">' + esc(L('wDeclText')) + '</p><label class="check"><input type="checkbox" id="wf-declare" data-wf="declare"' + (W.v.declare ? ' checked' : '') + (W.err.declare ? ' aria-invalid="true"' : '') + '><span>' + esc(L('wDeclTick')) + '</span></label>' +
          '<span class="err" role="alert"' + (W.err.declare ? '' : ' hidden') + '>' + esc(W.err.declare || '') + '</span>')
      ];
    }
    function validate(step) {
      var v = W.v, e = {};
      function req(k) { if (!String(v[k] || '').trim()) e[k] = L('errRequired'); }
      if (step == null || step === 0) {
        ['name', 'matric', 'programme', 'semester', 'phone', 'email', 'address', 'friendName', 'friendPhone'].forEach(req);
        if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email).trim())) e.email = L('errEmail');
        if (!e.phone && !/^\+?[0-9]{9,15}$/.test(String(v.phone).replace(/[\s()-]/g, ''))) e.phone = L('errPhone');
        if (!e.friendPhone && !/^\+?[0-9]{9,15}$/.test(String(v.friendPhone).replace(/[\s()-]/g, ''))) e.friendPhone = L('errPhone');
      }
      if ((step == null || step === 3) && !W.lists.expenses.length) e.list_expenses = L('errNeedExpense');
      if ((step == null || step === 4) && !W.lists.parents.length) e.list_parents = L('errNeedParent');
      if (step == null || step === 5) { if (!(parseFloat(v.amount) > 0)) e.amount = L('wErrAmount'); if (!W.files.length) e.docs = L('wErrDocs'); req('purpose'); }
      if ((step == null || step === 6) && !v.declare) e.declare = L('errTick');
      return e;
    }
    function focusErr() { setTimeout(function () { var a = document.querySelector('.w-form [aria-invalid="true"], .w-form .err[tabindex], #wf-alert'); if (a) a.focus(); }, 0); }

    function pageApply() {
      loadInfo(); load();
      var head = H.banner('wFormTitle', 'wFormSub', [], 'mpp4u');
      if (INFO && INFO.open === false) return head + '<section><div class="wrap sect tight" style="max-width:760px"><div class="card load-card">' + esc(L('wClosed')) + '</div></div></section>';
      if (W.status === 'done') {
        return head + '<section><div class="wrap sect tight" style="max-width:820px"><div class="card done" role="status"><span class="tick">' + ic('M20 6L9 17l-5-5', 34, '#fff') + '</span><h2>' + esc(L('wDoneTitle')) + '</h2><p>' + esc(L('wDoneSub')) + '</p>' +
          '<div class="ref"><span>' + esc(L('wRef')) + '</span><strong>' + esc(W.ref) + '</strong><small>' + esc(L('wRefHint')) + '</small></div><div class="actions"><a class="btn btn-red" href="#/mpp4u/s/' + encodeURIComponent(W.ref) + '/' + encodeURIComponent(W.token) + '">' + esc(L('wOpenStatus')) + '</a></div></div></div></section>';
      }
      var secs = sections(), mob = phone();
      var alert = W.status === 'error' ? '<div class="form-alert" role="alert" tabindex="-1" id="wf-alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(W.msg) + '</span></div>' : '';
      var sending = W.status === 'sending';
      var submit = '<button type="submit" class="btn btn-red submit"' + (sending ? ' disabled aria-busy="true"><span class="spin" aria-hidden="true"></span>' + esc(L('sending')) : '>' + ic('M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z', 18, '#fff') + esc(L('wSubmit'))) + '</button>';
      var body;
      if (mob) {
        var st = W.step;
        body = '<div class="w-progress" aria-hidden="true">' + SECTIONS.map(function (s, i) { return '<span class="' + (i <= st ? 'on' : '') + '"></span>'; }).join('') + '</div><p class="muted" style="margin:0">' + esc(Lf('stepOf', { n: st + 1 })) + '</p>' + alert + secs[st] +
          '<div class="w-nav">' + (st > 0 ? '<button type="button" class="btn btn-line" data-wact="prev">' + esc(L('back')) + '</button>' : '<span></span>') + (st < 6 ? '<button type="button" class="btn btn-red" data-wact="next">' + esc(L('next')) + '</button>' : submit) + '</div><p class="hint" style="text-align:center;margin:0">' + esc(L('kept')) + '</p>';
      } else {
        body = alert + secs.join('') + submit;
      }
      var hp = '<div class="hp" aria-hidden="true"><label>Website <input type="text" data-wf="website" tabindex="-1" autocomplete="off"></label></div>';
      return head + '<section><div class="wrap sect tight"><div class="w-form-grid"><form class="card pay-form w-form" data-wform="1" novalidate>' + body + hp + '</form>' +
        (mob ? '' : '<aside class="stack w-side" style="gap:16px"><div class="card side-card"><h3>' + esc(L('wSections')) + '</h3><ol class="w-toc">' + SECTIONS.map(function (s, i) { return '<li><a href="#wsec-' + (i + 1) + '" data-scroll="wsec-' + (i + 1) + '">' + esc(L(s)) + '</a></li>'; }).join('') + '</ol></div>' +
          '<div class="pay-bank"><p style="font:600 16px/1.5 var(--head);color:#fff">' + esc(L('wAfter')) + '</p><p>' + esc(L('wAfterSub')) + '</p></div></aside>') + '</div></div></section>';
    }
    function submit() {
      var e = validate(null); W.err = e;
      if (Object.keys(e).length) {
        W.status = 'error'; W.msg = L('errSummary');
        if (phone()) { var order = [['name', 'matric', 'programme', 'semester', 'phone', 'email', 'address', 'friendName', 'friendPhone'], [], [], ['list_expenses'], ['list_parents'], ['amount', 'docs', 'purpose'], ['declare']];
          for (var i = 0; i < order.length; i++) if (order[i].some(function (k) { return e[k]; })) { W.step = i; break; } }
        H.render(true); focusErr(); return;
      }
      W.status = 'sending'; W.msg = ''; H.render(true);
      Promise.all(W.files.map(O.readFile)).then(function (docs) {
        var v = W.v;
        return O.api('wSubmit', { name: v.name, matric: v.matric, programme: v.programme, semester: v.semester, phone: v.phone, email: v.email, marital: v.marital, address: v.address,
          friendName: v.friendName, friendMatric: v.friendMatric || '', friendPhone: v.friendPhone, dependCost: v.dependCost || '', amount: v.amount, purpose: v.purpose,
          income: W.lists.income, family: W.lists.family, expenses: W.lists.expenses, parents: W.lists.parents, declare: !!v.declare, website: v.website || '', lang: H.S.lang, docs: docs });
      }).then(function (out) {
        try { sessionStorage.removeItem(DRAFT); } catch (x) { /* ignore */ }
        W = blank(); W.status = 'done'; W.ref = out.ref; W.token = out.token; H.render(false); window.scrollTo(0, 0);
      }).catch(function (err) { W.status = 'error'; W.msg = errMsg(err); H.render(true); focusErr(); });
    }

    /* ------------------------------------------------ status + find */
    var ST = { key: '', app: null, error: '', loading: false };
    function loadStatus(ref, token) {
      ST.key = ref + '/' + token; ST.loading = true; ST.error = ''; ST.app = null;
      O.api('wStatus', { ref: ref, token: token }).then(function (out) { if (ST.key !== ref + '/' + token) return; ST.app = out.app; ST.loading = false; H.render(true); })
        .catch(function (err) { ST.loading = false; ST.error = errMsg(err); H.render(true); });
    }
    function pageStatus(ref, token) {
      if (ST.key !== ref + '/' + token) setTimeout(function () { loadStatus(ref, token); H.render(true); }, 0);
      var head = H.banner('wStatusTitle', 'wStatusSub', [], 'mpp4u');
      if (ST.key !== ref + '/' + token || ST.loading) return head + '<section><div class="wrap sect tight"><div class="card load-card" role="status"><span class="spin dark" aria-hidden="true"></span>' + esc(L('wLoading')) + '</div></div></section>';
      if (ST.error) return head + '<section><div class="wrap sect tight" style="max-width:720px"><div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(ST.error) + '</span></div></div></section>';
      var a = ST.app, cur = a.status === 'NEW' ? 0 : a.status === 'REVIEW' ? 1 : 2;
      var tracker = '<ol class="tracker">' + ['wSubmitted', 'wReview', 'wDecision'].map(function (s, i) { var cls = i < cur || (i === 2 && cur === 2) ? 't-done' : i === cur ? 't-on' : ''; return '<li class="' + cls + '"><span class="dot">' + (cls === 't-done' ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>' : i + 1) + '</span><span class="lb">' + esc(L(s)) + '</span></li>'; }).join('') + '</ol>';
      var main;
      if (a.status === 'APPROVED') main = '<section class="notice-ok"><div class="row"><span class="okdot">' + ic('M20 6L9 17l-5-5', 20, '#fff') + '</span><h2>' + esc(L('wApproved')) + '</h2></div><div class="where" style="justify-content:space-between;align-items:center"><span>' + esc(L('wApprovedAmt')) + '</span><strong class="big" style="color:#1C6B3F !important">RM ' + money(a.approvedAmount) + '</strong></div>' + (a.note ? '<p><strong>' + esc(L('wNote')) + ':</strong> ' + esc(a.note) + '</p>' : '') + '</section>';
      else if (a.status === 'REJECTED') main = '<section class="card main-card closed"><h2>' + esc(L('wRejected')) + '</h2>' + (a.note ? '<p><strong>' + esc(L('wNote')) + ':</strong> ' + esc(a.note) + '</p>' : '') + '</section>';
      else main = '<section class="card main-card"><h2>' + esc(L(a.status === 'REVIEW' ? 'wUnder' : 'wNew')) + '</h2><p>' + esc(L(a.status === 'REVIEW' ? 'wUnderSub' : 'wNewSub')) + '</p></section>';
      return head + '<section><div class="wrap sect tight stack" style="gap:20px;max-width:880px"><div class="card head-card"><div class="row-between"><div class="stack" style="gap:6px"><span class="ord-no">' + esc(a.ref) + '</span><h2>' + esc(a.name) + '</h2></div><span class="muted">' + esc(O.fmtDate(a.created, H.S.lang)) + '</span></div>' + tracker + '</div>' + main +
        '<section class="card list-card kvs"><h2>' + esc(L('wSec6')) + '</h2><div class="kv"><span>' + esc(L('wRequested')) + '</span><strong>RM ' + money(a.amount) + '</strong></div><div class="kv"><span>' + esc(L('wPurpose')) + '</span><strong>' + esc(a.purpose) + '</strong></div><div class="kv"><span>' + esc(L('wDocsCount')) + '</span><strong>' + esc(Lf('wFiles', { n: a.docs })) + '</strong></div>' +
        '<button type="button" class="btn btn-line" data-wact="pdf" style="margin-top:12px;align-self:flex-start">' + ic('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', 18) + esc(L('wDownload')) + '</button></section></div></section>';
    }
    var FIND = { v: {}, err: {}, status: 'idle', msg: '' };
    function pageFind() {
      var F = FIND;
      return H.banner('wFindTitle', 'wFindSub', [], 'mpp4u') + '<section><div class="wrap sect tight" style="max-width:640px"><form class="card pay-form" data-wfind="1" novalidate>' +
        (F.msg ? '<div class="form-alert" role="alert" tabindex="-1" id="wfind-alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(F.msg) + '</span></div>' : '') +
        '<div class="fields"><div class="field"><label for="wfi-ref">' + esc(L('fRef')) + '</label><input id="wfi-ref" data-wfi="ref" type="text" placeholder="MPP4U-2612-007" value="' + esc(F.v.ref || '') + '"></div>' +
        '<div class="field"><label for="wfi-email">' + esc(L('fEmail')) + '</label><input id="wfi-email" data-wfi="email" type="email" autocomplete="email" value="' + esc(F.v.email || '') + '"></div></div>' +
        '<button type="submit" class="btn btn-red submit"' + (F.status === 'sending' ? ' disabled aria-busy="true"><span class="spin" aria-hidden="true"></span>' + esc(L('finding')) : '>' + esc(L('wFind'))) + '</button></form></div></section>';
    }

    function pageMpp4u() {
      var p = H.parts();
      if (p[1] === 'apply') return pageApply();
      if (p[1] === 's' && p[2] && p[3]) return pageStatus(decodeURIComponent(p[2]), decodeURIComponent(p[3]));
      if (p[1] === 'track') return pageFind();
      return pageLanding();
    }

    /* ------------------------------------------------ events */
    function addFiles(list) {
      var problem = '';
      Array.prototype.forEach.call(list || [], function (f) {
        var bad = O.checkFile(f, MAXMB, false);
        if (bad) { problem = bad === 'size' ? Lf('errFileSize', { n: MAXMB }) : L('errFileType'); return; }
        if (W.files.length >= 3) { problem = Lf('errTooMany', { m: 3 }); return; }
        W.files.push(f);
      });
      if (problem) W.err.docs = problem; else delete W.err.docs;
      H.render(true);
    }
    document.addEventListener('input', function (e) {
      var t = e.target, k = t.getAttribute && t.getAttribute('data-wf');
      if (k && W) { W.v[k] = t.type === 'checkbox' ? t.checked : t.value; if (W.err[k]) { delete W.err[k]; t.removeAttribute('aria-invalid'); if (!Object.keys(W.err).length && W.status === 'error') { W.status = 'idle'; var al = document.getElementById('wf-alert'); if (al) al.remove(); } } save(); return; }
      var a = t.getAttribute && t.getAttribute('data-wa');
      if (a && W) { var q = a.split(':'); var A = W.adders[q[0]] || (W.adders[q[0]] = {}); A[q[1]] = t.value; if (A._err) { delete A._err[q[1]]; t.removeAttribute('aria-invalid'); } return; }
      var f = t.getAttribute && t.getAttribute('data-wfi'); if (f) FIND.v[f] = t.value;
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.getAttribute && t.getAttribute('data-wf') && W) { W.v[t.getAttribute('data-wf')] = t.type === 'checkbox' ? t.checked : t.value; save(); }
      if (t.getAttribute && t.getAttribute('data-wa') && W) { var q = t.getAttribute('data-wa').split(':'); (W.adders[q[0]] = W.adders[q[0]] || {})[q[1]] = t.value; }
      if (t.getAttribute && t.getAttribute('data-wfile')) addFiles(t.files);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-wa')) { e.preventDefault(); addRow(e.target.getAttribute('data-wa').split(':')[0]); }
    });
    document.addEventListener('submit', function (e) {
      if (e.target.getAttribute('data-wform')) { e.preventDefault(); if (W.status !== 'sending') submit(); }
      else if (e.target.getAttribute('data-wfind')) {
        e.preventDefault();
        var F = FIND; if (!String(F.v.ref || '').trim() || !String(F.v.email || '').trim()) { F.msg = L('errSummary'); H.render(true); return; }
        F.status = 'sending'; F.msg = ''; H.render(true);
        O.api('wLookup', { ref: String(F.v.ref).trim().toUpperCase(), email: String(F.v.email).trim() }).then(function (out) { FIND = { v: {}, err: {}, status: 'idle', msg: '' }; location.hash = '#/mpp4u/s/' + out.ref + '/' + out.token; })
          .catch(function (err) { F.status = 'idle'; F.msg = errMsg(err); H.render(true); });
      }
    });
    ['dragover', 'dragleave', 'drop'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        var z = e.target.closest && e.target.closest('[data-wdrop]'); if (!z) return;
        e.preventDefault(); if (type === 'dragover') z.classList.add('over'); else z.classList.remove('over');
        if (type === 'drop') addFiles(e.dataTransfer.files);
      });
    });
    document.addEventListener('click', function (e) {
      var s = e.target.closest && e.target.closest('[data-scroll]');
      if (s) { e.preventDefault(); var el = document.getElementById(s.getAttribute('data-scroll')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      var b = e.target.closest && e.target.closest('[data-wact]'); if (!b) return;
      var a = b.getAttribute('data-wact');
      if (a === 'add') addRow(b.getAttribute('data-list'));
      else if (a === 'rm') { W.lists[b.getAttribute('data-list')].splice(+b.getAttribute('data-i'), 1); save(); H.render(true); }
      else if (a === 'rmfile') { W.files.splice(+b.getAttribute('data-i'), 1); H.render(true); }
      else if (a === 'next') { var e2 = validate(W.step); W.err = e2; if (Object.keys(e2).length) { W.status = 'error'; W.msg = L('errSummary'); H.render(true); focusErr(); return; } W.status = 'idle'; W.step++; save(); H.render(true); window.scrollTo(0, 0); }
      else if (a === 'prev') { W.step = Math.max(0, W.step - 1); W.status = 'idle'; save(); H.render(true); window.scrollTo(0, 0); }
      else if (a === 'pdf') {
        var p = H.parts(), win = null; try { win = window.open('', '_blank'); if (win) win.document.write('<p style="font-family:sans-serif;padding:24px">' + esc(L('opening')) + '</p>'); } catch (x) { win = null; }
        var label = b.innerHTML; b.disabled = true; b.textContent = L('opening');
        O.api('wPdf', { ref: decodeURIComponent(p[2]), token: decodeURIComponent(p[3]) }).then(function (out) { O.openFile(out, win); }).catch(function (err) { if (win) win.close(); window.alert(errMsg(err)); })
          .then(function () { b.disabled = false; b.innerHTML = label; });
      }
    });
    var mq = window.matchMedia && window.matchMedia('(max-width: 700px)');
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (H.parts()[0] === 'mpp4u' && H.parts()[1] === 'apply') H.render(true); });

    Object.keys(UI).forEach(function (lg) { base.ui[lg] = base.ui[lg] || {}; Object.keys(UI[lg]).forEach(function (k) { base.ui[lg][k] = UI[lg][k]; }); });
    base.pages.mpp4u = pageMpp4u;
    return base;
  };
})();
