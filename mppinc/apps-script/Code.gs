/**
 * MPP Inc – Order system (Request a Quote → Quotation → Invoice → Payment → Production)
 *
 * One Google Apps Script web app that:
 *  - receives quote requests from the website (no sign-in; students track with a private link),
 *  - lets admins review, upload quotations and invoices, verify payments (admin page, password),
 *  - stores everything in a PRIVATE Google Sheet (tabs Orders, Payments, Activity, Settings)
 *    and a PRIVATE Drive folder (one sub-folder per order),
 *  - emails the student and the PICs at each step, and once a day expires old quotations
 *    and reminds students with a pending balance.
 *
 * Setup: see SETUP.md. After any change: Deploy → Manage deployments → Edit → New version → Deploy.
 */

var CONFIG = {
  // PIC / admin emails that get notifications, separated by commas.
  NOTIFY_EMAILS: 'pic@example.com',
  // Full address of the website, used for links in emails (no # at the end).
  SITE_URL: 'https://zappriey.github.io/jae/mppinc/',
  // The website content Sheet (Products, prices…) that admins edit from the admin page.
  // The account that runs this script must own it or be an Editor on it.
  CONTENT_SHEET_ID: '1kQ4UPoDLlphB1ijQyjJadaw9PQLSsZrg',
  // Leave empty: setup() creates a private folder. Or paste an existing private folder ID.
  FOLDER_ID: '',
  // Largest file a student or admin may upload, in MB (keep the same as MAX_FILE_MB in config.js).
  MAX_FILE_MB: 5,
  // Most design files per request.
  MAX_DESIGN_FILES: 3,
  // Most quote requests per email address per hour.
  MAX_REQUESTS_PER_HOUR: 3,
  // How long an admin stays signed in, in hours (6 at most).
  ADMIN_SESSION_HOURS: 6
};

/* ======================================================================= statuses */
var ST = {
  NEW: 'NEW',               // submitted, waiting for MPP review
  APPROVED: 'APPROVED',     // approved for production under the UPSI name, quotation being prepared
  REJECTED: 'REJECTED',     // not approved
  QUOTED: 'QUOTED',         // quotation sent, waiting for the student
  ACCEPTED: 'ACCEPTED',     // student accepted, waiting for invoice
  INVOICED: 'INVOICED',     // invoice sent, waiting for payment
  CONFIRMED: 'CONFIRMED',   // first payment verified – collect Product Order Confirmation
  PRODUCTION: 'PRODUCTION', // in production
  READY: 'READY',           // ready for collection
  COMPLETED: 'COMPLETED',   // collected, fully paid
  DECLINED: 'DECLINED',     // student declined the quotation – order cancelled
  WITHDRAWN: 'WITHDRAWN',   // student withdrew before a quotation
  EXPIRED: 'EXPIRED',       // quotation not answered in time
  CANCELLED: 'CANCELLED'    // cancelled by MPP Inc
};
var CLOSED = [ST.REJECTED, ST.COMPLETED, ST.DECLINED, ST.WITHDRAWN, ST.EXPIRED, ST.CANCELLED];

var COLS = {
  Orders: ['ref', 'token', 'created', 'updated', 'status', 'lang', 'name', 'matric', 'phone', 'email', 'org', 'position',
    'product', 'quantity', 'budget', 'neededBy', 'purpose', 'sizes', 'planPref', 'notes', 'designFiles',
    'reviewedBy', 'reviewNote', 'quoteNo', 'quoteTotal', 'quoteValidUntil', 'quoteFileId', 'quoteFileName', 'quoteSentAt',
    'plan', 'acceptedName', 'acceptedAt', 'invoiceNo', 'amountDue', 'invoiceDueDate', 'invoiceFileId', 'invoiceFileName', 'invoiceSentAt',
    'paidTotal', 'balanceDue', 'closeReason', 'pic', 'adminNotes', 'lastReminder', 'folderId', 'bofFile'],
  Payments: ['id', 'ref', 'created', 'kind', 'amount', 'paidDate', 'fileId', 'fileName', 'status', 'checkedBy', 'checkedAt', 'note'],
  Activity: ['time', 'ref', 'who', 'action', 'detail', 'public'],
  Settings: ['key', 'value', 'about'],
  Admins: ['email', 'name', 'role', 'mpp4u', 'status', 'salt', 'hash', 'created', 'lastLogin'],
  Welfare: ['ref', 'token', 'created', 'updated', 'status', 'lang', 'name', 'matric', 'programme', 'semester', 'phone', 'email', 'marital', 'address',
    'friendName', 'friendMatric', 'friendPhone', 'income', 'family', 'dependCost', 'expenses', 'parents', 'amount', 'purpose', 'docs', 'pdfFileId', 'folderId',
    'approvedAmount', 'decisionNote', 'decidedBy', 'decidedAt']
};
var DEFAULT_SETTINGS = [
  ['collectPoint', 'MPP Inc Office, Student Centre, Sultan Azlan Shah Campus (KSAS), UPSI', 'Where students collect the Product Order Confirmation and their order'],
  ['collectHours', '[Office hours]', 'Opening hours of the collection point'],
  ['mapsLink', '', 'Google Maps link to the collection point (optional)'],
  ['reviewTime_en', 'within a week', 'How long MPP Inc takes to review a request (English)'],
  ['reviewTime_ms', 'dalam tempoh seminggu', 'How long MPP Inc takes to review a request (Malay)'],
  ['quoteValidDays', '14', 'Days a quotation stays valid if the admin gives no date'],
  ['reminderDays', '3', 'Days between email reminders for an unpaid balance'],
  ['w_open', 'yes', 'MPP4U: applications open (yes/no)'],
  ['w_period', '1 Januari hingga 3 Disember 2026', 'MPP4U: period of the figures'],
  ['w_recipients', '48', 'MPP4U: total recipients'],
  ['w_total', '14290.00', 'MPP4U: total amount (RM)'],
  ['w_desc_en', 'MPP4U is the MPP Inc welfare programme for UPSI students. Apply online and the MPP welfare team will review your application.', 'MPP4U: short description (English)'],
  ['w_desc_ms', 'MPP4U ialah program kebajikan MPP Inc untuk pelajar UPSI. Mohon dalam talian dan pasukan kebajikan MPP akan menyemak permohonan anda.', 'MPP4U: short description (Malay)'],
  ['w_elig_en', '', 'MPP4U: who can apply, one per line (English)'],
  ['w_elig_ms', '', 'MPP4U: who can apply, one per line (Malay)']
];

/* ======================================================================= setup (run once) */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var ss = db_(true);
  Object.keys(COLS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(COLS[name]);
      sh.getRange(1, 1, 1, COLS[name].length).setFontWeight('bold').setBackground('#0E3A5C').setFontColor('#FFFFFF');
      sh.setFrozenRows(1);
    }
  });
  var set = ss.getSheetByName('Settings');
  if (set.getLastRow() === 1) DEFAULT_SETTINGS.forEach(function (r) { set.appendRow(r); });
  var first = ss.getSheets()[0];
  if (first.getName() === 'Sheet1' && first.getLastRow() === 0) ss.deleteSheet(first);
  if (!CONFIG.FOLDER_ID && !props.getProperty('FOLDER_ID')) {
    props.setProperty('FOLDER_ID', DriveApp.createFolder('MPP Inc Orders – private files').getId());
  }
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'daily') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('daily').timeBased().everyDays(1).atHour(9).create();
  Logger.log('Orders sheet: ' + ss.getUrl());
  Logger.log('Private folder: https://drive.google.com/drive/folders/' + folderId_());
  Logger.log('Next: run setAdminPassword after typing a password in it.');
}

/** Type the admin password between the quotes, Run, then DELETE it from here and Save. */
function setAdminPassword() {
  var password = '';
  if (password.length < 10) throw new Error('Use a password of at least 10 characters.');
  PropertiesService.getScriptProperties().setProperty('ADMIN_HASH', hash_(password));
  Logger.log('Admin password saved. Now delete it from the code and click Save.');
}

/* ======================================================================= web app entry */
function doGet() { return json_({ ok: true, service: 'MPP Inc order system' }); }

function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Bad request.' }); }
  var a = String(body.action || '');
  try {
    ensureHeaders_();
    if (PUBLIC[a]) return json_(PUBLIC[a](body));
    if (ADMIN[a]) {
      var s = session_(body.session);
      if (!s) return json_({ ok: false, error: 'Your admin session has ended. Sign in again.', signin: true });
      var need = NEED[a] || 'super';
      if (!can_(s, need)) return json_({ ok: false, error: s.must ? 'Choose a new password first.' : 'Your admin role can\'t do this. Ask a Super Admin.', forbidden: true });
      CURRENT = s;
      return json_(ADMIN[a](body, s.name));
    }
    return json_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    if (!(err && err.userMessage)) console.error(err);
    return json_({ ok: false, error: err && err.userMessage ? err.userMessage : 'Something went wrong. Please try again.' });
  }
}

/* ======================================================================= public actions */
var PUBLIC = {
  settings: function () { return { ok: true, settings: publicSettings_() }; },

  submit: function (b) {
    if (b.website) return { ok: true, ref: 'ORD-0000-000', token: 'x' }; // honeypot: quietly ignore bots
    var v = {
      name: str_(b.name, 120), matric: str_(b.matric, 40), phone: str_(b.phone, 30), email: str_(b.email, 120).toLowerCase(),
      org: str_(b.org, 160), position: str_(b.position, 80), product: str_(b.product, 80), quantity: parseInt(b.quantity, 10),
      budget: num_(b.budget), neededBy: str_(b.neededBy, 10), purpose: str_(b.purpose, 300), sizes: str_(b.sizes, 500),
      planPref: b.planPref === 'deposit' ? 'deposit' : 'full', notes: str_(b.notes, 1000), lang: b.lang === 'ms' ? 'ms' : 'en'
    };
    ['name', 'matric', 'phone', 'email', 'org', 'product', 'purpose', 'neededBy'].forEach(function (k) { if (!v[k]) fail_('Fill in all required fields.'); });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) fail_('Enter a valid email.');
    if (!(v.quantity >= 1 && v.quantity <= 100000)) fail_('Enter the quantity.');
    if (!(v.budget > 0)) fail_('Enter your budget.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.neededBy)) fail_('Enter the date you need the products.');
    if (!b.declare || !b.consent) fail_('Tick both declarations.');
    var files = (b.files || []).slice(0, CONFIG.MAX_DESIGN_FILES);
    if (!files.length) fail_('Attach your design.');
    files.forEach(checkFile_);
    if (!b.bof) fail_('Attach your filled-in Business Order Form.');
    checkFile_(b.bof);
    if (tooMany_('req_' + v.email, CONFIG.MAX_REQUESTS_PER_HOUR) || tooMany_('req_all', 60)) fail_('Too many requests. Please try again in an hour.');

    return locked_(function () {
      var ref = nextRef_();
      var folder = DriveApp.getFolderById(folderId_()).createFolder(ref + ' – ' + v.name);
      var saved = files.map(function (f, i) { var file = saveFile_(folder, f, 'Design ' + (i + 1)); return { id: file.getId(), name: file.getName() }; });
      var bofSaved = saveFile_(folder, b.bof, 'Business Order Form');
      var now = new Date();
      var o = Object.assign(v, {
        ref: ref, token: 'k' + Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8),
        created: now, updated: now, status: ST.NEW, designFiles: JSON.stringify(saved), bofFile: JSON.stringify({ id: bofSaved.getId(), name: bofSaved.getName() }), folderId: folder.getId(), paidTotal: 0, balanceDue: ''
      });
      insert_('Orders', o);
      log_(ref, o.name, 'Request submitted', v.product + ' × ' + v.quantity, true);
      mailStudent_(o, 'submitted');
      mailPic_(o, 'New quote request ' + ref, [
        o.name + ' (' + o.org + ') asked for ' + o.product + ' × ' + o.quantity + '.',
        'Budget: RM ' + money_(o.budget) + ' · Needed by: ' + o.neededBy,
        'Purpose: ' + o.purpose
      ]);
      return { ok: true, ref: ref, token: o.token, emailed: true };
    });
  },

  lookup: function (b) {
    var ref = str_(b.ref, 20).toUpperCase(), email = str_(b.email, 120).toLowerCase();
    if (tooMany_('look_' + email, 10) || tooMany_('look_all', 300)) fail_('Too many tries. Please wait an hour.');
    var o = find_(ref);
    if (!o || String(o.email).toLowerCase() !== email) fail_('We couldn\'t find an order with that reference number and email.');
    return { ok: true, ref: o.ref, token: o.token };
  },

  /* the latest blank Business Order Form uploaded by an admin */
  bof: function () {
    var id = setting_('bofFileId');
    if (!id) fail_('The Business Order Form hasn\'t been uploaded yet.');
    return fileOut_(id);
  },

  order: function (b) { return { ok: true, order: publicOrder_(auth_(b)), settings: publicSettings_() }; },

  doc: function (b) {
    var o = auth_(b);
    var id = b.which === 'invoice' ? o.invoiceFileId : b.which === 'quote' ? o.quoteFileId : '';
    if (!id) fail_('This document isn\'t available yet.');
    return fileOut_(id);
  },

  accept: function (b) {
    return locked_(function () {
      var o = auth_(b);
      if (o.status !== ST.QUOTED) fail_('This quotation can no longer be accepted.');
      if (expired_(o)) fail_('This quotation has expired. Please send a new request.');
      var name = str_(b.name, 120);
      if (!name) fail_('Type your full name to confirm.');
      var plan = b.plan === 'deposit' ? 'deposit' : 'full';
      var total = num_(o.quoteTotal);
      update_(o, { status: ST.ACCEPTED, plan: plan, acceptedName: name, acceptedAt: new Date(),
        amountDue: plan === 'deposit' ? round_(total / 2) : total, balanceDue: total, paidTotal: 0 });
      log_(o.ref, name, 'Quotation accepted', plan === 'deposit' ? '50% deposit' : 'Full payment', true);
      mailPic_(o, 'Quotation accepted – upload the invoice for ' + o.ref, [
        o.name + ' accepted quotation ' + o.quoteNo + ' (RM ' + money_(total) + ').',
        'Payment plan: ' + (plan === 'deposit' ? '50% deposit – RM ' + money_(o.amountDue) + ' now' : 'Full payment – RM ' + money_(total)),
        'Next: upload the invoice in the admin page.'
      ]);
      mailStudent_(o, 'accepted');
      return { ok: true, order: publicOrder_(o) };
    });
  },

  decline: function (b) {
    return locked_(function () {
      var o = auth_(b);
      var reason = str_(b.reason, 300);
      var status;
      if (o.status === ST.QUOTED) status = ST.DECLINED;
      else if (o.status === ST.NEW || o.status === ST.APPROVED) status = ST.WITHDRAWN;
      else fail_('This order can no longer be cancelled online. Please contact the PIC.');
      update_(o, { status: status, closeReason: reason });
      log_(o.ref, o.name, status === ST.DECLINED ? 'Quotation declined – order cancelled' : 'Request withdrawn', reason, true);
      mailPic_(o, (status === ST.DECLINED ? 'Quotation declined: ' : 'Request withdrawn: ') + o.ref, [o.name + (status === ST.DECLINED ? ' declined the quotation.' : ' withdrew the request.') + ' The order is closed.', reason ? 'Reason: ' + reason : '']);
      mailStudent_(o, 'cancelled');
      return { ok: true, order: publicOrder_(o) };
    });
  },

  pay: function (b) {
    var o = auth_(b);
    var balanceStage = [ST.CONFIRMED, ST.PRODUCTION, ST.READY].indexOf(o.status) >= 0 && num_(o.balanceDue) > 0;
    if (o.status !== ST.INVOICED && !balanceStage) fail_('There is no payment due on this order.');
    if (payments_(o.ref).some(function (p) { return p.status === 'Pending'; })) fail_('Your last payment is still being checked. Please wait for the PIC to verify it.');
    var amount = num_(b.amount);
    if (!(amount > 0)) fail_('Enter the amount you paid.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str_(b.paidDate, 10))) fail_('Enter the payment date.');
    if (!b.file) fail_('Attach your payment receipt.');
    checkFile_(b.file);
    if (tooMany_('pay_' + o.ref, 6)) fail_('Too many uploads. Please try again in an hour.');
    var kind = o.status === ST.INVOICED ? (o.plan === 'deposit' ? 'deposit' : 'full') : 'balance';
    return locked_(function () {
      var file = saveFile_(DriveApp.getFolderById(o.folderId), b.file, 'Receipt ' + kind);
      var id = 'PAY-' + Utilities.getUuid().slice(0, 8).toUpperCase();
      insert_('Payments', { id: id, ref: o.ref, created: new Date(), kind: kind, amount: amount, paidDate: str_(b.paidDate, 10),
        fileId: file.getId(), fileName: file.getName(), status: 'Pending' });
      update_(o, {});
      log_(o.ref, o.name, 'Payment submitted', labelKind_(kind, 'en') + ' · RM ' + money_(amount), true);
      mailPic_(o, 'Payment to verify: ' + o.ref, [o.name + ' uploaded a receipt for the ' + labelKind_(kind, 'en').toLowerCase() + ': RM ' + money_(amount) + ' paid on ' + b.paidDate + '.', 'Check it against the bank statement, then verify it in the admin page.']);
      return { ok: true, order: publicOrder_(o) };
    });
  }
};

/* ======================================================================= admin actions */
var ADMIN = {
  logout: function (b) { CacheService.getScriptCache().remove('sess_' + b.session); return { ok: true }; },

  list: function () {
    var pays = rows_('Payments');
    var pending = {}; pays.forEach(function (p) { if (p.status === 'Pending') pending[p.ref] = true; });
    var orders = rows_('Orders').map(function (o) {
      return { ref: o.ref, created: iso_(o.created), updated: iso_(o.updated), status: o.status, name: o.name, org: o.org, product: o.product,
        quantity: o.quantity, budget: o.budget, quoteTotal: o.quoteTotal, balanceDue: o.balanceDue, plan: o.plan, pic: o.pic,
        paymentPending: !!pending[o.ref], expired: o.status === ST.QUOTED && expired_(o) };
    }).reverse();
    return { ok: true, orders: orders };
  },

  get: function (b) {
    var o = mustFind_(b.ref);
    var full = {}; COLS.Orders.forEach(function (k) { if (k !== 'token') full[k] = o[k] instanceof Date ? iso_(o[k]) : o[k]; });
    full.designFiles = parseFiles_(o.designFiles);
    full.bofFile = parseObj_(o.bofFile);
    return { ok: true, order: full, payments: payments_(o.ref).map(cleanRow_).reverse(), activity: rows_('Activity').filter(function (a) { return a.ref === o.ref; }).map(cleanRow_).reverse(),
      trackLink: trackLink_(o) };
  },

  file: function (b) {
    var o = mustFind_(b.ref);
    var ids = parseFiles_(o.designFiles).map(function (f) { return f.id; }).concat([parseObj_(o.bofFile).id, o.quoteFileId, o.invoiceFileId]).concat(payments_(o.ref).map(function (p) { return p.fileId; }));
    if (!b.fileId || ids.indexOf(b.fileId) < 0) fail_('File not found on this order.');
    return fileOut_(b.fileId);
  },

  review: function (b, who) {
    return locked_(function () {
      var o = mustFind_(b.ref);
      if (o.status !== ST.NEW) fail_('This request has already been reviewed.');
      var note = str_(b.note, 500);
      if (b.decision === 'reject') {
        if (!note) fail_('Give the student a reason.');
        update_(o, { status: ST.REJECTED, reviewedBy: who, reviewNote: note, closeReason: note });
        log_(o.ref, who, 'Request not approved', note, true);
        mailStudent_(o, 'rejected');
      } else {
        update_(o, { status: ST.APPROVED, reviewedBy: who, reviewNote: note });
        log_(o.ref, who, 'Approved for production under the UPSI name', note, true);
        mailStudent_(o, 'approved');
      }
      return ADMIN.get(b);
    });
  },

  quote: function (b, who) {
    return locked_(function () {
      var o = mustFind_(b.ref);
      if (o.status !== ST.APPROVED && o.status !== ST.QUOTED) fail_('A quotation can only be sent after the request is approved and before the student answers.');
      var total = num_(b.total), no = str_(b.quoteNo, 40);
      if (!no) fail_('Enter the quotation number.');
      if (!(total > 0)) fail_('Enter the quotation total.');
      var valid = str_(b.validUntil, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valid)) valid = ymd_(new Date(Date.now() + (parseInt(setting_('quoteValidDays'), 10) || 14) * 864e5));
      if (!b.file) fail_('Attach the quotation PDF.');
      checkFile_(b.file, true);
      var file = saveFile_(DriveApp.getFolderById(o.folderId), b.file, 'Quotation ' + no);
      var replacing = o.status === ST.QUOTED;
      update_(o, { status: ST.QUOTED, quoteNo: no, quoteTotal: total, quoteValidUntil: valid, quoteFileId: file.getId(), quoteFileName: file.getName(), quoteSentAt: new Date() });
      log_(o.ref, who, replacing ? 'Quotation replaced' : 'Quotation sent', no + ' · RM ' + money_(total) + ' · valid until ' + valid, true);
      mailStudent_(o, 'quoted');
      return ADMIN.get(b);
    });
  },

  invoice: function (b, who) {
    return locked_(function () {
      var o = mustFind_(b.ref);
      if (o.status !== ST.ACCEPTED && o.status !== ST.INVOICED) fail_('An invoice can only be sent after the student accepts the quotation.');
      var no = str_(b.invoiceNo, 40), due = num_(b.amountDue);
      if (!no) fail_('Enter the invoice number.');
      if (!(due > 0)) fail_('Enter the amount due now.');
      if (!b.file) fail_('Attach the invoice PDF.');
      checkFile_(b.file, true);
      var file = saveFile_(DriveApp.getFolderById(o.folderId), b.file, 'Invoice ' + no);
      var replacing = o.status === ST.INVOICED;
      update_(o, { status: ST.INVOICED, invoiceNo: no, amountDue: due, invoiceDueDate: str_(b.dueDate, 10), invoiceFileId: file.getId(), invoiceFileName: file.getName(), invoiceSentAt: new Date() });
      log_(o.ref, who, replacing ? 'Invoice replaced' : 'Invoice sent', no + ' · RM ' + money_(due) + ' due now', true);
      mailStudent_(o, 'invoiced');
      return ADMIN.get(b);
    });
  },

  payment: function (b, who) {
    return locked_(function () {
      var o = mustFind_(b.ref);
      var p = payments_(o.ref).filter(function (x) { return x.id === b.paymentId; })[0];
      if (!p || p.status !== 'Pending') fail_('This payment has already been checked.');
      var note = str_(b.note, 300);
      if (b.decision === 'reject') {
        if (!note) fail_('Tell the student what is wrong with the receipt.');
        setRow_('Payments', p, { status: 'Rejected', checkedBy: who, checkedAt: new Date(), note: note });
        log_(o.ref, who, 'Payment not verified', note, true);
        mailStudent_(o, 'payRejected', { note: note });
        return ADMIN.get(b);
      }
      setRow_('Payments', p, { status: 'Verified', checkedBy: who, checkedAt: new Date(), note: note });
      var paid = round_(num_(o.paidTotal) + num_(p.amount));
      var balance = Math.max(0, round_(num_(o.quoteTotal) - paid));
      var patch = { paidTotal: paid, balanceDue: balance };
      var first = o.status === ST.INVOICED;
      if (first) patch.status = ST.CONFIRMED;
      update_(o, patch);
      log_(o.ref, who, 'Payment verified', labelKind_(p.kind, 'en') + ' · RM ' + money_(p.amount) + (balance > 0 ? ' · balance RM ' + money_(balance) + ' pending' : ' · fully paid'), true);
      mailStudent_(o, first ? 'confirmed' : 'balancePaid');
      return ADMIN.get(b);
    });
  },

  status: function (b, who) {
    return locked_(function () {
      var o = mustFind_(b.ref);
      var to = String(b.status || ''), note = str_(b.note, 300);
      var allowed = {
        PRODUCTION: [ST.CONFIRMED], READY: [ST.CONFIRMED, ST.PRODUCTION], COMPLETED: [ST.READY],
        CANCELLED: [ST.NEW, ST.APPROVED, ST.QUOTED, ST.ACCEPTED, ST.INVOICED, ST.CONFIRMED, ST.PRODUCTION, ST.READY]
      };
      if (!allowed[to] || allowed[to].indexOf(o.status) < 0) fail_('That change isn\'t possible from the current status.');
      if (to === 'COMPLETED' && num_(o.balanceDue) > 0 && !b.force) fail_('The balance of RM ' + money_(o.balanceDue) + ' is still unpaid.');
      if (to === 'CANCELLED' && !note) fail_('Give the student a reason for cancelling.');
      update_(o, { status: to, closeReason: to === 'CANCELLED' ? note : o.closeReason });
      var label = { PRODUCTION: 'In production', READY: 'Ready for collection', COMPLETED: 'Collected by the student – order completed', CANCELLED: 'Order cancelled by MPP Inc' }[to];
      log_(o.ref, who, label, note, true);
      if (to === 'READY') { mailStudent_(o, 'ready'); update_(o, { lastReminder: new Date() }); }
      if (to === 'COMPLETED') mailStudent_(o, 'completed');
      if (to === 'CANCELLED') mailStudent_(o, 'cancelledByMpp');
      if (to === 'PRODUCTION') mailStudent_(o, 'production');
      return ADMIN.get(b);
    });
  },

  save: function (b, who) {
    var o = mustFind_(b.ref);
    update_(o, { pic: str_(b.pic, 80), adminNotes: str_(b.adminNotes, 2000) });
    return ADMIN.get(b);
  },

  resend: function (b, who) {
    var o = mustFind_(b.ref);
    var key = { NEW: 'submitted', APPROVED: 'approved', REJECTED: 'rejected', QUOTED: 'quoted', ACCEPTED: 'accepted', INVOICED: 'invoiced', CONFIRMED: 'confirmed',
      PRODUCTION: 'production', READY: 'ready', COMPLETED: 'completed', DECLINED: 'cancelled', WITHDRAWN: 'cancelled', EXPIRED: 'expired', CANCELLED: 'cancelledByMpp' }[o.status];
    if (!key) fail_('There is no email for this status.');
    mailStudent_(o, key);
    return ADMIN.get(b);
  },

  remind: function (b, who) {
    var o = mustFind_(b.ref);
    if (!(num_(o.balanceDue) > 0)) fail_('There is no balance to remind about.');
    mailStudent_(o, 'reminder');
    update_(o, { lastReminder: new Date() });
    log_(o.ref, who, 'Balance reminder sent', 'RM ' + money_(o.balanceDue), false);
    return ADMIN.get(b);
  },

  bofUpload: function (b, who) {
    if (!b.file) fail_('Attach the Business Order Form PDF.');
    checkFile_(b.file, true);
    var folder = DriveApp.getFolderById(folderId_());
    var file = saveFile_(folder, b.file, 'Business Order Form (blank) ' + ymd_(new Date()));
    setSetting_('bofFileId', file.getId(), 'Latest blank Business Order Form (set from the admin page)');
    setSetting_('bofFileName', String(b.file.name).slice(0, 120), '');
    setSetting_('bofUpdated', ymd_(new Date()) + ' by ' + who, '');
    log_('', who, 'Business Order Form updated', b.file.name, false);
    return { ok: true, settings: allSettings_() };
  },

  /* ---- catalogue (content Sheet) ---- */
  catGet: function () {
    var ss = content_(), out = {};
    CAT_TABS.forEach(function (name) {
      var sh = ss.getSheetByName(name);
      if (!sh) { out[name] = { missing: true, headers: [], rows: [] }; return; }
      var data = sh.getDataRange().getDisplayValues(), head = data[0] || [];
      out[name] = { headers: head, rows: data.slice(1).map(function (r, i) { var o = { _row: i + 2 }; head.forEach(function (h, j) { o[h] = r[j]; }); return o; })
        .filter(function (o) { return head.some(function (h) { return String(o[h]).trim() !== ''; }); }) };
    });
    return { ok: true, tabs: out, sheetUrl: ss.getUrl() };
  },

  catSave: function (b, who) {
    return locked_(function () {
      var sh = catSheet_(b.tab), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
      var vals = b.values || {}, row = parseInt(b.row, 10);
      var cells = head.map(function (h) { return Object.prototype.hasOwnProperty.call(vals, h) ? catCell_(vals[h]) : null; });
      if (row) {
        catCheck_(sh, head, row, b.match);
        var cur = sh.getRange(row, 1, 1, head.length).getValues()[0];
        sh.getRange(row, 1, 1, head.length).setValues([cells.map(function (c, j) { return c === null ? cur[j] : c; })]);
      } else {
        sh.appendRow(cells.map(function (c) { return c === null ? '' : c; }));
      }
      log_('', who, 'Catalogue ' + (row ? 'updated' : 'added') + ' (' + b.tab + ')', catName_(vals), false);
      return ADMIN.catGet();
    });
  },

  catDelete: function (b, who) {
    return locked_(function () {
      var sh = catSheet_(b.tab), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0], row = parseInt(b.row, 10);
      if (!(row >= 2)) fail_('Row not found.');
      catCheck_(sh, head, row, b.match);
      sh.deleteRow(row);
      log_('', who, 'Catalogue deleted (' + b.tab + ')', catName_(b.match || {}), false);
      return ADMIN.catGet();
    });
  },

  catImage: function (b, who) {
    if (!b.file) fail_('Choose a photo.');
    var f = b.file;
    if (!/^image\/(jpeg|png|webp)$/.test(String(f.type)) && !/\.(jpe?g|png|webp)$/i.test(f.name)) fail_('Use a JPG, PNG or WebP photo.');
    if (f.data.length * 0.75 > CONFIG.MAX_FILE_MB * 1048576) fail_('The photo must be ' + CONFIG.MAX_FILE_MB + ' MB or smaller.');
    var file = saveFile_(imageFolder_(), f, 'Website photo');
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
    catch (e) { fail_('The photo was saved, but Google Drive didn\'t allow sharing it publicly. Share it as "Anyone with the link – Viewer" in Drive, then paste its link.'); }
    log_('', who, 'Website photo uploaded', f.name, false);
    return { ok: true, id: file.getId(), name: file.getName() };
  },

  settingsGet: function () { return { ok: true, settings: allSettings_() }; },
  settingsSave: function (b, who) {
    var sh = db_().getSheetByName('Settings'), data = sh.getDataRange().getValues();
    var vals = b.settings || {};
    for (var i = 1; i < data.length; i++) {
      var k = data[i][0];
      if (Object.prototype.hasOwnProperty.call(vals, k)) sh.getRange(i + 1, 2).setValue(safeCell_(str_(vals[k], 500)));
    }
    log_('', who, 'Order settings changed', '', false);
    return { ok: true, settings: allSettings_() };
  }
};

/* the login action is public, but checked carefully */
/* ======================================================================= admin accounts and permissions */
/* Each admin signs in with their own email and password (Admins tab). Until the first account exists,
   the old shared password (setAdminPassword) still works so a Super Admin can set things up. */
var ROLES = { super: 'Super Admin', editor: 'Editor', viewer: 'Viewer' };
var NEED = {
  me: 'any', logout: 'any', changePassword: 'any',
  dash: 'view', list: 'view', get: 'view', file: 'view', catGet: 'view', settingsGet: 'view',
  review: 'edit', quote: 'edit', invoice: 'edit', payment: 'edit', status: 'edit', save: 'edit', remind: 'edit', resend: 'edit',
  catSave: 'edit', catDelete: 'edit', catImage: 'edit', textSave: 'edit',
  wList: 'mpp4u', wGet: 'mpp4u', wFile: 'mpp4u', wDecide: 'mpp4uEdit', wPdfRebuild: 'mpp4uEdit', wInfoSave: 'mpp4uEdit',
  settingsSave: 'super', bofUpload: 'super', adminsList: 'super', adminSave: 'super', adminReset: 'super', adminToggle: 'super'
};
var CURRENT = null; // the signed-in admin for this request
function can_(s, need) {
  if (!s) return false;
  if (s.must && need !== 'any') return false;
  var r = s.role;
  switch (need) {
    case 'any': case 'view': return true;
    case 'edit': return r === 'super' || r === 'editor';
    case 'mpp4u': return r === 'super' || !!s.mpp4u;
    case 'mpp4uEdit': return r === 'super' || (r === 'editor' && !!s.mpp4u);
    case 'super': return r === 'super';
  }
  return false;
}
function perms_(s) { return { edit: can_(s, 'edit'), mpp4u: can_(s, 'mpp4u'), mpp4uEdit: can_(s, 'mpp4uEdit'), super: can_(s, 'super') }; }
function pwHash_(salt, pw) {
  var h = String(pw);
  for (var i = 0; i < 300; i++) h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + h, Utilities.Charset.UTF_8));
  return h;
}
function tempPassword_() {
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', out = '';
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now());
  for (var i = 0; i < 12; i++) out += abc.charAt((bytes[i] + 256) % abc.length);
  return out;
}
function admins_() { return rows_('Admins').filter(function (a) { return a.email; }); }
function adminByEmail_(email) { email = String(email || '').trim().toLowerCase(); return admins_().filter(function (a) { return String(a.email).toLowerCase() === email; })[0] || null; }
function superCount_(except) { return admins_().filter(function (a) { return a.role === 'super' && a.status !== 'disabled' && String(a.email).toLowerCase() !== String(except || '').toLowerCase(); }).length; }
function startSession_(s) {
  var tok = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put('sess_' + tok, JSON.stringify(s), Math.min(6, CONFIG.ADMIN_SESSION_HOURS) * 3600);
  return tok;
}
function session_(tok) {
  if (!tok) return null;
  var raw = CacheService.getScriptCache().get('sess_' + tok);
  if (!raw) return null;
  var s; try { s = JSON.parse(raw); } catch (e) { s = { name: raw, role: 'super', mpp4u: true, legacy: true }; }
  if (s.email) { // account may have been disabled or changed since sign-in
    var a = adminByEmail_(s.email);
    if (!a || a.status === 'disabled') { CacheService.getScriptCache().remove('sess_' + tok); return null; }
    s.role = a.role; s.mpp4u = String(a.mpp4u) === 'yes' || a.mpp4u === true; s.name = a.name; s.must = a.status === 'must_change';
  } else if (admins_().length) { CacheService.getScriptCache().remove('sess_' + tok); return null; } // shared-password sessions end once accounts exist
  s.tok = tok;
  return s;
}
function sessionOut_(s) { return { name: s.name, email: s.email || '', role: s.role, roleLabel: ROLES[s.role] || s.role, mpp4u: !!s.mpp4u, must: !!s.must, bootstrap: !s.email, perms: perms_(s) }; }
function mailTemp_(a, temp, who, isNew) {
  var link = CONFIG.SITE_URL.replace(/\/?$/, '/') + 'admin.html';
  var body = 'Hi ' + a.name + ',\n\n' + (isNew ? who + ' added you as an admin (' + (ROLES[a.role] || a.role) + ') of the MPP Inc website.' : who + ' reset your admin password.') +
    '\n\nSign in: ' + link + '\nEmail: ' + a.email + '\nTemporary password: ' + temp + '\n\nYou will be asked to choose your own password the first time you sign in.\n\nMPP Inc';
  try { MailApp.sendEmail({ to: a.email, subject: isNew ? 'Your MPP Inc admin account' : 'Your MPP Inc admin password was reset', body: body, name: 'MPP Inc UPSI' }); return true; }
  catch (err) { console.error('Admin email failed', err); return false; }
}

PUBLIC.login = function (b) {
  var email = str_(b.email || '', 120).toLowerCase(), pw = String(b.password || '');
  if (count_('login_fail') >= 20 || (email && count_('login_fail_' + email) >= 6)) fail_('Too many wrong passwords. Try again in an hour.');
  var list = admins_();
  if (!list.length) { // first-time setup with the shared password
    var hashStored = PropertiesService.getScriptProperties().getProperty('ADMIN_HASH');
    if (!hashStored) fail_('No admin accounts yet. Run setAdminPassword in Apps Script first.');
    var name = str_(b.name || email, 60);
    if (!name) fail_('Enter your name or email.');
    if (hash_(pw) !== hashStored) { bump_('login_fail'); fail_('Wrong email or password.'); }
    var s0 = { name: name, role: 'super', mpp4u: true };
    log_('', name, 'Admin signed in (shared password)', '', false);
    return { ok: true, session: startSession_(s0), me: sessionOut_(s0) };
  }
  var a = adminByEmail_(email);
  if (!a || !a.hash || pwHash_(a.salt, pw) !== a.hash) { bump_('login_fail'); if (email) bump_('login_fail_' + email); fail_('Wrong email or password.'); }
  if (a.status === 'disabled') fail_('This admin account is disabled. Ask a Super Admin.');
  setRow_('Admins', a, { lastLogin: new Date() });
  var s = { email: a.email, name: a.name, role: a.role, mpp4u: String(a.mpp4u) === 'yes', must: a.status === 'must_change' };
  log_('', a.name, 'Admin signed in', '', false);
  return { ok: true, session: startSession_(s), me: sessionOut_(s) };
};

ADMIN.me = function () { return { ok: true, me: sessionOut_(CURRENT), accounts: admins_().length }; };
ADMIN.changePassword = function (b) {
  if (!CURRENT.email) fail_('You signed in with the shared password. Add yourself under Settings → Admins & Access, then sign in with your email.');
  var a = adminByEmail_(CURRENT.email), next = String(b.next || '');
  if (!a || pwHash_(a.salt, String(b.current || '')) !== a.hash) fail_('Your current password is wrong.');
  if (next.length < 10) fail_('Use at least 10 characters.');
  if (next === String(b.current || '')) fail_('Choose a different password.');
  var salt = Utilities.getUuid();
  setRow_('Admins', a, { salt: salt, hash: pwHash_(salt, next), status: 'active' });
  log_('', a.name, 'Changed own password', '', false);
  CURRENT.must = false;
  CacheService.getScriptCache().put('sess_' + CURRENT.tok, JSON.stringify({ email: a.email, name: a.name, role: a.role, mpp4u: String(a.mpp4u) === 'yes', must: false }), Math.min(6, CONFIG.ADMIN_SESSION_HOURS) * 3600);
  return { ok: true, me: sessionOut_(CURRENT) };
};
ADMIN.adminsList = function () {
  return { ok: true, admins: admins_().map(function (a) { return { email: a.email, name: a.name, role: a.role, roleLabel: ROLES[a.role] || a.role, mpp4u: String(a.mpp4u) === 'yes', status: a.status || 'active', lastLogin: iso_(a.lastLogin), created: iso_(a.created) }; }) };
};
ADMIN.adminSave = function (b, who) {
  return locked_(function () {
    var email = str_(b.email, 120).toLowerCase(), name = str_(b.name, 80), role = ROLES[b.role] ? b.role : 'viewer', mpp4u = b.mpp4u ? 'yes' : 'no';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail_('Enter a valid email.');
    if (!name) fail_('Enter their name.');
    var a = adminByEmail_(email), temp = '';
    if (b.isNew) {
      if (a) fail_('There is already an admin with this email.');
      temp = tempPassword_(); var salt = Utilities.getUuid();
      a = { email: email, name: name, role: role, mpp4u: mpp4u, status: 'must_change', salt: salt, hash: pwHash_(salt, temp), created: new Date(), lastLogin: '' };
      insert_('Admins', a);
      var mailed = mailTemp_(a, temp, who, true);
      log_('', who, 'Admin added', name + ' · ' + ROLES[role] + (mpp4u === 'yes' ? ' · MPP4U' : ''), false);
      var out = ADMIN.adminsList(); out.temp = temp; out.mailed = mailed; out.forName = name; return out;
    }
    if (!a) fail_('Admin not found.');
    if (a.role === 'super' && role !== 'super' && superCount_(a.email) < 1) fail_('Keep at least one active Super Admin.');
    setRow_('Admins', a, { name: name, role: role, mpp4u: mpp4u });
    log_('', who, 'Admin changed', name + ' · ' + ROLES[role] + (mpp4u === 'yes' ? ' · MPP4U' : ''), false);
    return ADMIN.adminsList();
  });
};
ADMIN.adminReset = function (b, who) {
  var a = adminByEmail_(b.email); if (!a) fail_('Admin not found.');
  var temp = tempPassword_(), salt = Utilities.getUuid();
  setRow_('Admins', a, { salt: salt, hash: pwHash_(salt, temp), status: a.status === 'disabled' ? 'disabled' : 'must_change' });
  var mailed = mailTemp_(a, temp, who, false);
  log_('', who, 'Admin password reset', a.name, false);
  var out = ADMIN.adminsList(); out.temp = temp; out.mailed = mailed; out.forName = a.name; return out;
};
ADMIN.adminToggle = function (b, who) {
  var a = adminByEmail_(b.email); if (!a) fail_('Admin not found.');
  if (b.disable) {
    if (CURRENT.email && String(a.email).toLowerCase() === String(CURRENT.email).toLowerCase()) fail_('You can\'t disable your own account.');
    if (a.role === 'super' && superCount_(a.email) < 1) fail_('Keep at least one active Super Admin.');
    setRow_('Admins', a, { status: 'disabled' });
  } else setRow_('Admins', a, { status: a.hash ? 'must_change' : 'must_change' });
  log_('', who, b.disable ? 'Admin disabled' : 'Admin enabled', a.name, false);
  return ADMIN.adminsList();
};

/* ======================================================================= dashboard */
ADMIN.dash = function () {
  var orders = rows_('Orders'), pays = rows_('Payments'), s = CURRENT, mpp = can_(s, 'mpp4u');
  var pending = {}; pays.forEach(function (p) { if (p.status === 'Pending') pending[p.ref] = p; });
  var month = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM');
  var paidMonth = pays.filter(function (p) { return p.status === 'Verified' && p.checkedAt && Utilities.formatDate(new Date(p.checkedAt), 'Asia/Kuala_Lumpur', 'yyyy-MM') === month; }).reduce(function (t, p) { return t + num_(p.amount); }, 0);
  var open = orders.filter(function (o) { return CLOSED.indexOf(o.status) < 0; });
  var bal = open.filter(function (o) { return [ST.CONFIRMED, ST.PRODUCTION, ST.READY].indexOf(o.status) >= 0 && num_(o.balanceDue) > 0; });
  var todo = [];
  orders.forEach(function (o) {
    var item = pending[o.ref] ? ['pay', 'Verify payment', o.ref + ' · ' + o.product + ' × ' + o.quantity + ' · RM ' + money_(pending[o.ref].amount)]
      : o.status === ST.NEW ? ['new', 'Review request', o.ref + ' · ' + o.product + ' × ' + o.quantity + ' · ' + o.org]
      : o.status === ST.APPROVED ? ['action', 'Send quotation', o.ref + ' · ' + o.product + ' × ' + o.quantity]
      : o.status === ST.ACCEPTED ? ['action', 'Upload invoice', o.ref + ' · ' + (o.plan === 'deposit' ? '50% deposit' : 'full payment')] : null;
    if (item) todo.push({ kind: item[0], title: item[1], detail: item[2], area: 'Orders', href: '#/o/' + o.ref, time: iso_(o.updated) });
  });
  var wNew = 0;
  if (mpp) rows_('Welfare').forEach(function (w) {
    if (w.status === W_ST.NEW || w.status === W_ST.REVIEW) { wNew++; todo.push({ kind: w.status === W_ST.NEW ? 'new' : 'action', title: w.status === W_ST.NEW ? 'Review MPP4U application' : 'Decide MPP4U application', detail: w.ref + ' · RM ' + money_(w.amount) + ' requested', area: 'MPP4U', href: '#/mpp4u/' + w.ref, time: iso_(w.updated) }); }
  });
  var wRefs = {}; if (!mpp) rows_('Welfare').forEach(function (w) { wRefs[w.ref] = 1; });
  var acts = rows_('Activity').filter(function (a) { return !wRefs[a.ref] && !/^Email/.test(a.action); }).slice(-12).reverse().map(cleanRow_);
  var contentOk = true; try { content_(); } catch (e) { contentOk = false; }
  var lastContent = rows_('Activity').filter(function (a) { return /^Catalogue|^Pages|^Organisation|^Website photo|^MPP4U page/.test(a.action); }).pop();
  return { ok: true, me: sessionOut_(s), counts: { todo: todo.length, open: open.length, paidMonth: round_(paidMonth), mpp4u: mpp ? wNew : null, balances: round_(bal.reduce(function (t, o) { return t + num_(o.balanceDue); }, 0)) },
    todo: todo.slice(0, 12), activity: acts, status: { content: contentOk, mpp4uOpen: wInfo_().open, lastContent: lastContent ? iso_(lastContent.time) : '' } };
};

/* ======================================================================= Pages & Text (content Sheet "Text" tab) */
ADMIN.textSave = function (b, who) {
  return locked_(function () {
    var sh = catSheet_('Text'), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    var changes = (b.changes || []).slice(0, 100);
    changes.forEach(function (c) { catCheck_(sh, head, parseInt(c.row, 10), c.match); });
    changes.forEach(function (c) {
      var row = parseInt(c.row, 10), cur = sh.getRange(row, 1, 1, head.length).getValues()[0];
      sh.getRange(row, 1, 1, head.length).setValues([head.map(function (h, j) { return (h === 'en' || h === 'ms') && c.values && Object.prototype.hasOwnProperty.call(c.values, h) ? catCell_(c.values[h]) : cur[j]; })]);
    });
    log_('', who, 'Pages & Text updated', changes.length + ' text(s)', false);
    return ADMIN.catGet();
  });
};

/* ======================================================================= MPP4U (welfare) */
var W_ST = { NEW: 'NEW', REVIEW: 'REVIEW', APPROVED: 'APPROVED', REJECTED: 'REJECTED' };
var W_LISTS = {
  income: { max: 10, fields: { source: 40, other: 120, amount: 0 } },
  family: { max: 15, fields: { name: 120, ic: 20, age: 3, relation: 30, job: 80 } },
  expenses: { max: 15, fields: { type: 40, other: 120, amount: 0 } },
  parents: { max: 6, fields: { relation: 20, name: 120, ic: 20, phone: 30, job: 80, income: 0 } }
};
var W_LABEL = {
  income: { sponsor: 'Penaja Biasiswa / Pinjaman', family: 'Sumbangan keluarga', work: 'Kerja sambilan', other: 'Lain-lain pendapatan' },
  expenses: { food: 'Makanan', transport: 'Pengangkutan', rent: 'Sewa / yuran kolej', phone: 'Telefon / internet', study: 'Bahan pembelajaran', other: 'Lain-lain perbelanjaan' },
  relation: { sibling: 'Adik-beradik', child: 'Anak', grandparent: 'Datuk / Nenek', other: 'Lain-lain', father: 'Bapa', mother: 'Ibu', guardian: 'Penjaga', spouse: 'Suami / Isteri' },
  marital: { single: 'Belum berkahwin', married: 'Berkahwin', other: 'Lain-lain' }
};

function wCleanList_(name, arr) {
  var spec = W_LISTS[name];
  return (Array.isArray(arr) ? arr : []).slice(0, spec.max).map(function (r) {
    var o = {};
    Object.keys(spec.fields).forEach(function (k) { o[k] = spec.fields[k] ? str_(r && r[k], spec.fields[k]) : round_(num_(r && r[k])); });
    return o;
  });
}
function wSum_(list, k) { return round_(list.reduce(function (s, r) { return s + num_(r[k]); }, 0)); }
function wFind_(ref) { ref = String(ref || '').trim().toUpperCase(); return ref ? rows_('Welfare').filter(function (w) { return w.ref === ref; })[0] || null : null; }
function wAuth_(b) {
  var w = wFind_(b.ref);
  if (!w || !b.token || String(w.token) !== String(b.token)) fail_('This application link isn\'t valid. Use the link in your email.');
  return w;
}
function wNextRef_() {
  var prefix = 'MPP4U-' + Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyMM') + '-';
  var n = rows_('Welfare').filter(function (w) { return String(w.ref).indexOf(prefix) === 0; }).length + 1;
  return prefix + ('00' + n).slice(-3);
}
function wInfo_() {
  var s = allSettings_();
  return { open: !/^(no|false|0|closed)$/i.test(String(s.w_open || 'yes')), period: s.w_period, recipients: s.w_recipients, total: s.w_total,
    desc_en: s.w_desc_en, desc_ms: s.w_desc_ms, elig_en: s.w_elig_en, elig_ms: s.w_elig_ms, maxFileMb: CONFIG.MAX_FILE_MB };
}
function wPublic_(w) {
  return { ref: w.ref, status: w.status, created: iso_(w.created), name: w.name, amount: num_(w.amount), purpose: w.purpose,
    docs: parseFiles_(w.docs).length, approvedAmount: w.status === W_ST.APPROVED ? num_(w.approvedAmount) : null,
    note: w.status === W_ST.APPROVED || w.status === W_ST.REJECTED ? w.decisionNote : '', decidedAt: iso_(w.decidedAt) };
}
function wFull_(w) {
  var o = {}; COLS.Welfare.forEach(function (k) { if (k !== 'token') o[k] = w[k] instanceof Date ? iso_(w[k]) : w[k]; });
  ['income', 'family', 'expenses', 'parents'].forEach(function (k) { o[k] = parseFiles_(w[k]); });
  o.docs = parseFiles_(w.docs);
  return o;
}
function wTrackLink_(w) { return CONFIG.SITE_URL.replace(/\/?$/, '/') + '#/mpp4u/s/' + w.ref + '/' + w.token; }

/* ---- PDF in the MPP Inc letterhead format ---- */
/* The PDF is built as a temporary Google Doc (real table colours and an inline logo), exported to PDF, then the Doc is deleted. */
function wMakePdf_(w) {
  var BLUE = '#BFD7EE', L = W_LABEL, tz = 'Asia/Kuala_Lumpur', created = new Date(w.created);
  var inc = parseFiles_(w.income), fam = parseFiles_(w.family), exp = parseFiles_(w.expenses), par = parseFiles_(w.parents);
  var decided = w.status === W_ST.APPROVED || w.status === W_ST.REJECTED;
  var doc = DocumentApp.create('MPP4U ' + w.ref + ' (temporary)'), body = doc.getBody();
  body.setPageWidth(595.3).setPageHeight(841.9).setMarginTop(30).setMarginBottom(28).setMarginLeft(36).setMarginRight(36);
  var W = 523; // usable width in points
  function style(el, size, bold) { var t = el.editAsText(); t.setFontFamily('Arial').setFontSize(size).setBold(!!bold).setForegroundColor('#000000'); return el; }
  function pad(cell, v, h) { cell.setPaddingTop(v).setPaddingBottom(v).setPaddingLeft(h).setPaddingRight(h); return cell; }
  function para(cell) { var p = cell.getChild(0).asParagraph(); p.setSpacingBefore(0).setSpacingAfter(0).setLineSpacing(1); return p; }
  function table(rows, opts) {
    opts = opts || {};
    var t = body.appendTable(rows);
    t.setBorderWidth(opts.border === 0 ? 0 : (opts.border || 0.75)).setBorderColor('#000000');
    (opts.widths || []).forEach(function (wd, j) { t.setColumnWidth(j, wd); });
    for (var i = 0; i < t.getNumRows(); i++) {
      var row = t.getRow(i);
      for (var j = 0; j < row.getNumCells(); j++) {
        var c = row.getCell(j); pad(c, opts.vpad == null ? 2.5 : opts.vpad, opts.hpad == null ? 5 : opts.hpad); para(c);
        style(c, opts.size || 8.5, (opts.headRow && i === 0) || (opts.boldCols && opts.boldCols.indexOf(j) >= 0) || (opts.footRow && i === t.getNumRows() - 1));
        if (opts.bg) c.setBackgroundColor(opts.bg);
        if (opts.rightFootLabel && opts.footRow && i === t.getNumRows() - 1 && j === 0) para(c).setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
      }
    }
    return t;
  }
  function bar(text) { var t = table([[text]], { bg: BLUE, size: 9.5, vpad: 3.5, hpad: 6, widths: [W] }); style(t.getRow(0).getCell(0), 9.5, true); return t; }
  function lines(rows) { return table(rows.map(function (r) { return [r[0], ':', String(r[1] == null ? '' : r[1])]; }), { border: 0, widths: [150, 10, W - 160], boldCols: [2], vpad: 1.5 }); }
  function data(head, rows, foot) {
    var all = [head].concat(rows.length ? rows : [head.map(function (x, i) { return i === 0 ? 'Tiada' : ''; })]);
    if (foot) { var f = head.map(function () { return ''; }); f[head.length - 2] = foot[0]; f[head.length - 1] = foot[1]; all.push(f); }
    var t = table(all.map(function (r) { return r.map(function (c) { return String(c == null ? '' : c); }); }), { headRow: true, footRow: !!foot });
    if (foot) para(t.getRow(all.length - 1).getCell(head.length - 2)).setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    return t;
  }

  // letterhead
  var head = table([['', 'PEJABAT MAJLIS PERWAKILAN PELAJAR\nBANGUNAN PUSAT PELAJAR\nKAMPUS SULTAN AZLAN SHAH\nUNIVERSITI PENDIDIKAN SULTAN IDRIS\n35900 TANJONG MALIM, PERAK.\n\nNO. RUJUKAN  : ' + w.ref + '\nTARIKH            : ' + Utilities.formatDate(created, tz, 'dd/MM/yyyy')]],
    { border: 0, widths: [285, W - 285], size: 9, vpad: 0, hpad: 0 });
  style(head.getRow(0).getCell(1), 9, true);
  var logoCell = head.getRow(0).getCell(0);
  var img = logoCell.insertImage(0, Utilities.newBlob(Utilities.base64Decode(MPP_LOGO_B64), 'image/jpeg', 'logo.jpg'));
  var ratio = img.getHeight() / img.getWidth(); img.setWidth(215).setHeight(Math.round(215 * ratio));
  body.appendParagraph('');
  var title = table([['BORANG PERMOHONAN BANTUAN MPP4U']], { bg: BLUE, border: 1, vpad: 9, widths: [W] });
  style(title.getRow(0).getCell(0), 11.5, true); para(title.getRow(0).getCell(0)).setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  bar('1. MAKLUMAT PELAJAR');
  lines([['Nama', String(w.name).toUpperCase()], ['No. Matrik', String(w.matric).toUpperCase()], ['Program / Semester', w.programme + ' / ' + w.semester],
    ['No. Telefon / E-mel', w.phone + ' / ' + w.email], ['Taraf Perkahwinan', L.marital[w.marital] || w.marital], ['Alamat', w.address],
    ['Rakan UPSI dihubungi', w.friendName + (w.friendMatric ? ' (' + String(w.friendMatric).toUpperCase() + ')' : '') + ' · ' + w.friendPhone]]);
  bar('2. PUNCA PENDAPATAN');
  data(['Punca Pendapatan', 'Jumlah Sebulan (RM)'], inc.map(function (r) { return [(L.income[r.source] || r.source) + (r.other ? ' – ' + r.other : ''), money_(r.amount)]; }), ['Jumlah (RM)', money_(wSum_(inc, 'amount'))]);
  bar('3. SENARAI AHLI KELUARGA (TANGGUNGAN)');
  data(['Nama', 'No. Kad Pengenalan', 'Umur', 'Hubungan', 'Pekerjaan'], fam.map(function (r) { return [String(r.name).toUpperCase(), r.ic, r.age, L.relation[r.relation] || r.relation, r.job]; }));
  lines([['Anggaran kos penyaraan sebulan', 'RM ' + money_(w.dependCost)]]);
  bar('4. PERBELANJAAN BULANAN');
  data(['Perbelanjaan', 'Jumlah (RM)'], exp.map(function (r) { return [(L.expenses[r.type] || r.type) + (r.other ? ' – ' + r.other : ''), money_(r.amount)]; }), ['Jumlah (RM)', money_(wSum_(exp, 'amount'))]);
  bar('5. BUTIR DIRI IBU BAPA / PENJAGA / SUAMI / ISTERI');
  data(['Hubungan', 'Nama', 'No. K/P', 'No. Tel', 'Pekerjaan', 'Pendapatan (RM)'], par.map(function (r) { return [L.relation[r.relation] || r.relation, String(r.name).toUpperCase(), r.ic, r.phone || '-', r.job || '-', money_(r.income)]; }));
  bar('6. PERMOHONAN');
  lines([['Jumlah bantuan diperlukan', 'RM ' + money_(w.amount)], ['Tujuan', w.purpose], ['Penyata bank', parseFiles_(w.docs).length + ' fail dilampirkan']]);
  bar('7. AKUAN PEMOHON');
  var decl = table([['Saya dengan ini mengaku segala kenyataan dan maklumat yang diberikan di atas adalah benar dan saya faham bahawa pihak Universiti Pendidikan Sultan Idris (UPSI) berhak menolak dan menarik balik bantuan tabung dengan serta-merta sekiranya maklumat yang diberikan di atas adalah palsu atau tidak benar.\nDiakui secara dalam talian oleh ' + String(w.name).toUpperCase() + ' pada ' + Utilities.formatDate(created, tz, 'dd/MM/yyyy, hh:mm a') + '.']], { border: 0, widths: [W], size: 8 });
  bar('UNTUK KEGUNAAN PEJABAT MPP');
  table([['Keputusan: ' + (w.status === W_ST.APPROVED ? '[X] Lulus   [ ] Tidak lulus' : w.status === W_ST.REJECTED ? '[ ] Lulus   [X] Tidak lulus' : '[ ] Lulus   [ ] Tidak lulus'),
          'Jumlah diluluskan: ' + (w.status === W_ST.APPROVED ? 'RM ' + money_(w.approvedAmount) : 'RM ____________')],
         ['Catatan: ' + (decided ? (w.decisionNote || '-') : ''), 'Disemak oleh: ' + (decided ? w.decidedBy + ', ' + Utilities.formatDate(new Date(w.decidedAt), tz, 'dd/MM/yyyy') : '')],
         ['Tandatangan & cop:\n\n', 'Tarikh:']], { widths: [W / 2, W / 2], vpad: 3 });

  // keep the gaps Google Docs puts between tables tiny
  for (var i = 0; i < body.getNumChildren(); i++) {
    var el = body.getChild(i);
    if (el.getType() === DocumentApp.ElementType.PARAGRAPH && !el.asParagraph().getText()) {
      el.asParagraph().setSpacingBefore(0).setSpacingAfter(0).setLineSpacing(1).editAsText().setFontSize(i === 1 ? 6 : 3);
    }
  }
  doc.saveAndClose();
  var pdf = doc.getAs('application/pdf').setName('Borang MPP4U ' + w.ref + ' – ' + String(w.name).slice(0, 40) + '.pdf');
  var file = DriveApp.getFolderById(w.folderId).createFile(pdf);
  try { DriveApp.getFileById(doc.getId()).setTrashed(true); } catch (e) { /* ignore */ }
  if (w.pdfFileId) { try { DriveApp.getFileById(w.pdfFileId).setTrashed(true); } catch (e) { /* already gone */ } }
  return file;
}

function wMailStudent_(w, key) {
  var ms = w.lang === 'ms';
  var T = {
    submitted: ms ? ['Permohonan MPP4U anda telah diterima', 'Terima kasih. MPP Inc telah menerima permohonan MPP4U anda. Pasukan kebajikan MPP akan menyemaknya dan memaklumkan keputusan melalui emel.']
      : ['We received your MPP4U application', 'Thank you. MPP Inc has received your MPP4U application. The MPP welfare team will review it and email you the decision.'],
    approved: ms ? ['Permohonan MPP4U anda diluluskan', 'Tahniah. Permohonan MPP4U anda telah diluluskan sebanyak RM ' + money_(w.approvedAmount) + '.']
      : ['Your MPP4U application is approved', 'Your MPP4U application has been approved for RM ' + money_(w.approvedAmount) + '.'],
    rejected: ms ? ['Keputusan permohonan MPP4U anda', 'Harap maaf, permohonan MPP4U anda tidak dapat diluluskan kali ini.']
      : ['The decision on your MPP4U application', 'We\'re sorry, your MPP4U application could not be approved this time.']
  }[key];
  var lines = [T[1]];
  if (key !== 'submitted' && w.decisionNote) lines.push((ms ? 'Catatan MPP: ' : 'Note from MPP: ') + w.decisionNote);
  var link = wTrackLink_(w);
  var hi = (ms ? 'Kepada ' : 'Dear ') + w.name + ',';
  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1E2B37;max-width:560px"><div style="border-top:4px solid #CC2323;background:#0E3A5C;color:#fff;padding:16px 20px;font-weight:bold">MPP4U · ' + esc_(w.ref) + '</div>' +
    '<div style="padding:20px;border:1px solid #E1EBF0;border-top:0"><p>' + esc_(hi) + '</p>' + lines.map(function (l) { return '<p>' + esc_(l) + '</p>'; }).join('') +
    '<p><a href="' + esc_(link) + '" style="display:inline-block;background:#CC2323;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">' + (ms ? 'Lihat permohonan saya' : 'View my application') + '</a></p><p style="color:#5A6B80;font-size:13px">MPP Inc, Universiti Pendidikan Sultan Idris</p></div></div>';
  sendLogged_(w.ref, { to: w.email, subject: T[0] + ' – ' + w.ref, body: hi + '\n\n' + lines.join('\n\n') + '\n\n' + link + '\n\nMPP Inc, UPSI', htmlBody: html, name: 'MPP Inc UPSI', replyTo: firstPic_() || undefined });
}

PUBLIC.wInfo = function () { return { ok: true, info: wInfo_() }; };
PUBLIC.wSubmit = function (b) {
  if (b.website) return { ok: true, ref: 'MPP4U-0000-000', token: 'x' };
  if (!wInfo_().open) fail_('MPP4U applications are closed at the moment.');
  var v = { name: str_(b.name, 120), matric: str_(b.matric, 30), programme: str_(b.programme, 160), semester: str_(b.semester, 20), phone: str_(b.phone, 30), email: str_(b.email, 120).toLowerCase(),
    marital: str_(b.marital, 20), address: str_(b.address, 300), friendName: str_(b.friendName, 120), friendMatric: str_(b.friendMatric, 30), friendPhone: str_(b.friendPhone, 30),
    dependCost: round_(num_(b.dependCost)), amount: round_(num_(b.amount)), purpose: str_(b.purpose, 1500), lang: b.lang === 'ms' ? 'ms' : 'en' };
  ['name', 'matric', 'programme', 'semester', 'phone', 'email', 'marital', 'address', 'friendName', 'friendPhone', 'purpose'].forEach(function (k) { if (!v[k]) fail_('Fill in all required fields.'); });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) fail_('Enter a valid email.');
  if (!(v.amount > 0)) fail_('Enter the amount of help you need.');
  if (!b.declare) fail_('Tick the declaration.');
  var lists = {}; Object.keys(W_LISTS).forEach(function (k) { lists[k] = wCleanList_(k, b[k]); });
  if (!lists.expenses.length) fail_('Add at least one monthly expense.');
  if (!lists.parents.length) fail_('Add at least one parent, guardian or spouse.');
  var docs = (b.docs || []).slice(0, 3);
  if (!docs.length) fail_('Attach your bank statement.');
  docs.forEach(function (f) { checkFile_(f); });
  if (tooMany_('w_' + v.email, 3) || tooMany_('w_all', 60)) fail_('Too many applications. Please try again in an hour.');
  return locked_(function () {
    var ref = wNextRef_(), now = new Date();
    var folder = DriveApp.getFolderById(folderId_()).createFolder(ref + ' – ' + v.name);
    var saved = docs.map(function (f, i) { var file = saveFile_(folder, f, 'Penyata bank' + (docs.length > 1 ? ' ' + (i + 1) : '')); return { id: file.getId(), name: file.getName() }; });
    var w = Object.assign(v, { ref: ref, token: 'w' + Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8), created: now, updated: now, status: W_ST.NEW,
      income: JSON.stringify(lists.income), family: JSON.stringify(lists.family), expenses: JSON.stringify(lists.expenses), parents: JSON.stringify(lists.parents), docs: JSON.stringify(saved), folderId: folder.getId() });
    var pdf = null; try { pdf = wMakePdf_(w); w.pdfFileId = pdf.getId(); } catch (err) { console.error('PDF failed', err); }
    insert_('Welfare', w);
    log_(ref, v.name, 'MPP4U application submitted', 'RM ' + money_(v.amount), true);
    wMailStudent_(w, 'submitted');
    if (CONFIG.NOTIFY_EMAILS) {
      try {
        MailApp.sendEmail({ to: CONFIG.NOTIFY_EMAILS, subject: '[MPP Inc] New MPP4U application ' + ref, name: 'MPP Inc order system', replyTo: v.email,
          body: v.name + ' (' + v.matric + ') applied for MPP4U: RM ' + money_(v.amount) + '.\nPurpose: ' + v.purpose + '\n\nReview it: ' + CONFIG.SITE_URL.replace(/\/?$/, '/') + 'admin.html#/mpp4u/' + ref,
          attachments: pdf ? [pdf.getBlob()] : [] });
      } catch (err) { console.error('PIC email failed', err); }
    }
    return { ok: true, ref: ref, token: w.token };
  });
};
PUBLIC.wStatus = function (b) { return { ok: true, app: wPublic_(wAuth_(b)) }; };
PUBLIC.wPdf = function (b) { var w = wAuth_(b); if (!w.pdfFileId) fail_('The PDF isn\'t ready yet.'); return fileOut_(w.pdfFileId); };
PUBLIC.wLookup = function (b) {
  var email = str_(b.email, 120).toLowerCase();
  if (tooMany_('wlook_' + email, 10)) fail_('Too many tries. Please wait an hour.');
  var w = wFind_(b.ref);
  if (!w || String(w.email).toLowerCase() !== email) fail_('We couldn\'t find an application with that reference number and email.');
  return { ok: true, ref: w.ref, token: w.token };
};

ADMIN.wList = function () {
  return { ok: true, apps: rows_('Welfare').map(function (w) { return { ref: w.ref, created: iso_(w.created), status: w.status, name: w.name, matric: w.matric, amount: num_(w.amount), approvedAmount: num_(w.approvedAmount) }; }).reverse(), info: wInfo_() };
};
ADMIN.wGet = function (b) {
  var w = wFind_(b.ref); if (!w) fail_('Application not found.');
  return { ok: true, app: wFull_(w), activity: rows_('Activity').filter(function (a) { return a.ref === w.ref; }).map(cleanRow_).reverse() };
};
ADMIN.wFile = function (b) {
  var w = wFind_(b.ref); if (!w) fail_('Application not found.');
  var ids = parseFiles_(w.docs).map(function (f) { return f.id; }).concat([w.pdfFileId]);
  if (!b.fileId || ids.indexOf(b.fileId) < 0) fail_('File not found on this application.');
  return fileOut_(b.fileId);
};
ADMIN.wDecide = function (b, who) {
  return locked_(function () {
    var w = wFind_(b.ref); if (!w) fail_('Application not found.');
    var d = String(b.decision || ''), note = str_(b.note, 500);
    if (d === 'review') {
      if (w.status !== W_ST.NEW) fail_('Only new applications can be marked under review.');
      setRow_('Welfare', w, { status: W_ST.REVIEW, updated: new Date() });
      log_(w.ref, who, 'Marked under review', '', true);
      return ADMIN.wGet(b);
    }
    if (w.status !== W_ST.NEW && w.status !== W_ST.REVIEW) fail_('This application already has a decision.');
    if (d === 'approve') {
      var amt = round_(num_(b.amount));
      if (!(amt > 0)) fail_('Enter the amount approved.');
      setRow_('Welfare', w, { status: W_ST.APPROVED, approvedAmount: amt, decisionNote: note, decidedBy: who, decidedAt: new Date(), updated: new Date() });
      log_(w.ref, who, 'Approved', 'RM ' + money_(amt), true);
    } else if (d === 'reject') {
      if (!note) fail_('Give the student a reason.');
      setRow_('Welfare', w, { status: W_ST.REJECTED, decisionNote: note, decidedBy: who, decidedAt: new Date(), updated: new Date() });
      log_(w.ref, who, 'Not approved', note, true);
    } else fail_('Unknown decision.');
    try { var pdf = wMakePdf_(w); setRow_('Welfare', w, { pdfFileId: pdf.getId() }); } catch (err) { console.error('PDF failed', err); }
    wMailStudent_(w, d === 'approve' ? 'approved' : 'rejected');
    return ADMIN.wGet(b);
  });
};
ADMIN.wPdfRebuild = function (b, who) {
  var w = wFind_(b.ref); if (!w) fail_('Application not found.');
  var pdf = wMakePdf_(w); setRow_('Welfare', w, { pdfFileId: pdf.getId() });
  return ADMIN.wGet(b);
};
ADMIN.wInfoSave = function (b, who) {
  var keys = ['w_open', 'w_period', 'w_recipients', 'w_total', 'w_desc_en', 'w_desc_ms', 'w_elig_en', 'w_elig_ms'], v = b.info || {};
  keys.forEach(function (k) { if (Object.prototype.hasOwnProperty.call(v, k)) setSetting_(k, str_(v[k], 2000), 'MPP4U page'); });
  log_('', who, 'MPP4U page updated', '', false);
  return { ok: true, info: wInfo_() };
};

/* ======================================================================= catalogue helpers */
var CAT_TABS = ['Products', 'Jersey_Prices', 'Corporate_Prices', 'Add_ons', 'Committee', 'Text'];
function content_() {
  if (!CONFIG.CONTENT_SHEET_ID) fail_('Set CONTENT_SHEET_ID in the Apps Script CONFIG.');
  try { return SpreadsheetApp.openById(CONFIG.CONTENT_SHEET_ID); }
  catch (e) { fail_('The order system can\'t open the website content Sheet. Make sure the Google account that runs the Apps Script owns it or is an Editor on it.'); }
}
function catSheet_(tab) {
  if (CAT_TABS.indexOf(tab) < 0) fail_('This table can\'t be edited here.');
  var sh = content_().getSheetByName(tab);
  if (!sh) fail_('The content Sheet has no "' + tab + '" tab.');
  return sh;
}
/* Make sure the row still holds what the admin saw, so a row that moved isn't overwritten. */
function catCheck_(sh, head, row, match) {
  if (row > sh.getLastRow()) fail_('This row no longer exists. Reload and try again.');
  var cur = sh.getRange(row, 1, 1, head.length).getDisplayValues()[0];
  var same = head.every(function (h, j) { return !match || !Object.prototype.hasOwnProperty.call(match, h) || String(match[h]) === String(cur[j]); });
  if (!same) fail_('Someone changed this table since you opened it. Reload and try again.');
}
function catCell_(v) {
  v = String(v == null ? '' : v).trim().slice(0, 2000);
  if (/^-?\d+(\.\d+)?$/.test(v) && !/^0\d/.test(v)) return v; // numbers stay numbers
  return safeCell_(v);
}
function catName_(o) { return String(o.name_en || o.collar_en || o.type_en || o.item_en || '').slice(0, 80); }
function imageFolder_() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('IMAGE_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* recreate */ } }
  var folder = DriveApp.createFolder('MPP Inc Website photos (public)');
  props.setProperty('IMAGE_FOLDER_ID', folder.getId());
  return folder;
}

/* ======================================================================= daily job */
function daily() {
  var today = ymd_(new Date());
  var every = parseInt(setting_('reminderDays'), 10) || 3;
  rows_('Orders').forEach(function (o) {
    if (o.status === ST.QUOTED && expired_(o)) {
      update_(o, { status: ST.EXPIRED, closeReason: 'Quotation not answered by ' + ymd_(o.quoteValidUntil) });
      log_(o.ref, 'System', 'Quotation expired – order closed', '', true);
      mailStudent_(o, 'expired');
    } else if (o.status === ST.READY && !(num_(o.balanceDue) > 0)) {
      var lastC = o.lastReminder ? new Date(o.lastReminder) : new Date(o.updated || o.created);
      if ((Date.now() - lastC.getTime()) / 864e5 >= every - 0.05) {
        mailStudent_(o, 'collectReminder');
        update_(o, { lastReminder: new Date() });
        log_(o.ref, 'System', 'Collection reminder sent', '', false);
      }
    } else if ([ST.CONFIRMED, ST.PRODUCTION, ST.READY].indexOf(o.status) >= 0 && num_(o.balanceDue) > 0) {
      var last = o.lastReminder ? new Date(o.lastReminder) : new Date(o.updated || o.created);
      if ((Date.now() - last.getTime()) / 864e5 >= every - 0.05 && !payments_(o.ref).some(function (p) { return p.status === 'Pending'; })) {
        mailStudent_(o, 'reminder');
        update_(o, { lastReminder: new Date() });
        log_(o.ref, 'System', 'Balance reminder sent', 'RM ' + money_(o.balanceDue), false);
      }
    }
  });
}

/* ======================================================================= emails */
var MAIL = {
  en: {
    hi: 'Dear {name},', sign: 'MPP Inc, Universiti Pendidikan Sultan Idris', link: 'Track your order: {link}', ref: 'Order {ref}',
    submitted: ['We received your quote request', 'Thank you. MPP Inc has received your request for {product} × {quantity}.', 'We will review it {review} and email you when your quotation is ready.', 'Keep this email: the link below opens your private order page at any time.'],
    approved: ['Your request is approved', 'Your request has been approved for production under the UPSI name. We are now preparing your quotation.'],
    rejected: ['Your request was not approved', 'Unfortunately MPP Inc could not approve your request.', 'Reason: {reason}', 'You are welcome to send a new request from the Catalogue.'],
    quoted: ['Your quotation is ready', 'Your quotation {quoteNo} for RM {quoteTotal} is ready. It is valid until {valid}.', 'Open your order page to view it, then accept it to receive your invoice. If you decline, the order is cancelled.'],
    accepted: ['You accepted your quotation', 'Thank you for accepting quotation {quoteNo}. You chose: {plan}.', 'MPP Inc will upload your invoice next and email you.'],
    cancelled: ['Your order is cancelled', 'Your order {ref} is now cancelled, as you requested.', 'To order again, please send a new request from the Catalogue.'],
    cancelledByMpp: ['Your order is cancelled', 'MPP Inc has cancelled your order {ref}.', 'Reason: {reason}', 'Please contact the PIC if you have questions.'],
    expired: ['Your quotation has expired', 'Quotation {quoteNo} was not accepted by {valid}, so order {ref} is now closed.', 'To order again, please send a new request from the Catalogue.'],
    invoiced: ['Your invoice is ready – please pay RM {amountDue}', 'Your invoice {invoiceNo} is ready. Amount due now: RM {amountDue}{dueText}.', 'Pay to the bank account shown on your invoice, using {ref} as the reference. Then upload your receipt on your order page.'],
    payRejected: ['Please upload your receipt again', 'We could not verify your last payment receipt.', 'Note from the PIC: {note}', 'Please upload a clear receipt on your order page.'],
    confirmed: ['Payment verified – collect your Product Order Confirmation', 'Your payment has been verified and your order is approved for production.', 'Please collect your Product Order Confirmation at: {collect}', '{balanceText}'],
    production: ['Your order is in production', 'Good news: your order {ref} is now in production.', '{balanceText}'],
    ready: ['Your order is ready for collection', 'Your order {ref} is ready. Please collect it at: {collect}', 'Bring your reference number and matric card.', '{balanceText}'],
    balancePaid: ['Balance received – thank you', 'We verified your balance payment. Your order {ref} is now fully paid.'],
    completed: ['Order collected – thank you', 'Your order {ref} has been collected and is now complete. Thank you for ordering with MPP Inc.'],
    collectReminder: ['Reminder: your order is ready for collection', 'Your order {ref} is ready and waiting for you. Please collect it at: {collect}', 'Bring your reference number and matric card.'],
    reminder: ['Reminder: balance of RM {balanceDue} pending', 'This is a reminder that the balance of RM {balanceDue} for order {ref} is still unpaid.', 'Please pay before you collect your order, then upload the receipt on your order page.'],
    balanceText: 'Balance pending: RM {balanceDue}. Please pay it before you collect your order.', full: 'Full payment', deposit: '50% deposit', due: ', by {date}'
  },
  ms: {
    hi: 'Kepada {name},', sign: 'MPP Inc, Universiti Pendidikan Sultan Idris', link: 'Semak tempahan anda: {link}', ref: 'Tempahan {ref}',
    submitted: ['Permohonan sebut harga anda telah diterima', 'Terima kasih. MPP Inc telah menerima permohonan anda bagi {product} × {quantity}.', 'Kami akan menyemaknya {review} dan menghantar emel apabila sebut harga anda sedia.', 'Simpan emel ini: pautan di bawah membuka halaman tempahan peribadi anda pada bila-bila masa.'],
    approved: ['Permohonan anda diluluskan', 'Permohonan anda telah diluluskan untuk penghasilan atas nama UPSI. Kami sedang menyediakan sebut harga anda.'],
    rejected: ['Permohonan anda tidak diluluskan', 'Harap maaf, MPP Inc tidak dapat meluluskan permohonan anda.', 'Sebab: {reason}', 'Anda dialu-alukan untuk menghantar permohonan baharu melalui Katalog.'],
    quoted: ['Sebut harga anda telah sedia', 'Sebut harga {quoteNo} anda berjumlah RM {quoteTotal} telah sedia dan sah sehingga {valid}.', 'Buka halaman tempahan anda untuk melihatnya, kemudian terima untuk mendapatkan invois. Jika anda menolak, tempahan akan dibatalkan.'],
    accepted: ['Anda telah menerima sebut harga', 'Terima kasih kerana menerima sebut harga {quoteNo}. Pilihan anda: {plan}.', 'MPP Inc akan memuat naik invois anda dan menghantar emel.'],
    cancelled: ['Tempahan anda dibatalkan', 'Tempahan {ref} anda telah dibatalkan seperti yang diminta.', 'Untuk menempah semula, sila hantar permohonan baharu melalui Katalog.'],
    cancelledByMpp: ['Tempahan anda dibatalkan', 'MPP Inc telah membatalkan tempahan {ref} anda.', 'Sebab: {reason}', 'Sila hubungi PIC jika ada pertanyaan.'],
    expired: ['Sebut harga anda telah tamat tempoh', 'Sebut harga {quoteNo} tidak diterima sebelum {valid}, maka tempahan {ref} kini ditutup.', 'Untuk menempah semula, sila hantar permohonan baharu melalui Katalog.'],
    invoiced: ['Invois anda telah sedia – sila bayar RM {amountDue}', 'Invois {invoiceNo} anda telah sedia. Jumlah perlu dibayar sekarang: RM {amountDue}{dueText}.', 'Bayar ke akaun bank yang tertera pada invois dengan rujukan {ref}. Kemudian muat naik resit di halaman tempahan anda.'],
    payRejected: ['Sila muat naik resit sekali lagi', 'Kami tidak dapat mengesahkan resit pembayaran terakhir anda.', 'Catatan PIC: {note}', 'Sila muat naik resit yang jelas di halaman tempahan anda.'],
    confirmed: ['Bayaran disahkan – ambil Borang Pengesahan Produk Tempahan', 'Bayaran anda telah disahkan dan tempahan anda diluluskan untuk penghasilan.', 'Sila ambil Borang Pengesahan Produk Tempahan di: {collect}', '{balanceText}'],
    production: ['Tempahan anda dalam penghasilan', 'Berita baik: tempahan {ref} anda kini dalam penghasilan.', '{balanceText}'],
    ready: ['Tempahan anda sedia untuk diambil', 'Tempahan {ref} anda telah siap. Sila ambil di: {collect}', 'Bawa nombor rujukan dan kad matrik anda.', '{balanceText}'],
    balancePaid: ['Baki diterima – terima kasih', 'Kami telah mengesahkan bayaran baki anda. Tempahan {ref} kini telah dibayar sepenuhnya.'],
    completed: ['Tempahan telah diambil – terima kasih', 'Tempahan {ref} anda telah diambil dan kini selesai. Terima kasih kerana menempah dengan MPP Inc.'],
    collectReminder: ['Peringatan: tempahan anda sedia untuk diambil', 'Tempahan {ref} anda telah siap dan menunggu anda. Sila ambil di: {collect}', 'Bawa nombor rujukan dan kad matrik anda.'],
    reminder: ['Peringatan: baki RM {balanceDue} belum dibayar', 'Ini peringatan bahawa baki RM {balanceDue} bagi tempahan {ref} masih belum dibayar.', 'Sila bayar sebelum mengambil tempahan, kemudian muat naik resit di halaman tempahan anda.'],
    balanceText: 'Baki belum dibayar: RM {balanceDue}. Sila jelaskan sebelum mengambil tempahan anda.', full: 'Bayaran penuh', deposit: 'Deposit 50%', due: ', sebelum {date}'
  }
};

function mailStudent_(o, key, extra) {
  var m = MAIL[o.lang === 'ms' ? 'ms' : 'en'], t = m[key];
  if (!t || !o.email) return;
  var s = allSettings_();
  var vars = {
    name: o.name, ref: o.ref, product: o.product, quantity: o.quantity, quoteNo: o.quoteNo, quoteTotal: money_(o.quoteTotal),
    valid: ymd_(o.quoteValidUntil), plan: m[o.plan === 'deposit' ? 'deposit' : 'full'], invoiceNo: o.invoiceNo, amountDue: money_(o.amountDue),
    dueText: o.invoiceDueDate ? m.due.replace('{date}', ymd_(o.invoiceDueDate)) : '', balanceDue: money_(o.balanceDue), reason: o.closeReason || o.reviewNote || '',
    review: o.lang === 'ms' ? s.reviewTime_ms : s.reviewTime_en, collect: s.collectPoint + (s.collectHours ? ' (' + s.collectHours + ')' : ''), note: (extra && extra.note) || ''
  };
  vars.balanceText = num_(o.balanceDue) > 0 && o.plan === 'deposit' ? m.balanceText.replace('{balanceDue}', vars.balanceDue) : '';
  function fill(x) { return String(x).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] == null ? '' : vars[k]; }); }
  var lines = t.slice(1).map(fill).filter(function (x) { return x.trim(); });
  var link = trackLink_(o);
  var text = fill(m.hi) + '\n\n' + lines.join('\n\n') + '\n\n' + m.link.replace(/\{(\w+)\}/g, function (_, k) { return k === 'link' ? link : vars[k] == null ? '' : vars[k]; }) + '\n\n' + m.sign;
  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1E2B37;max-width:560px">' +
    '<div style="border-top:4px solid #CC2323;background:#0E3A5C;color:#fff;padding:16px 20px;font-weight:bold">MPP Inc · ' + esc_(fill(m.ref)) + '</div>' +
    '<div style="padding:20px;border:1px solid #E1EBF0;border-top:0"><p>' + esc_(fill(m.hi)) + '</p>' + lines.map(function (l) { return '<p>' + esc_(l) + '</p>'; }).join('') +
    '<p><a href="' + esc_(link) + '" style="display:inline-block;background:#CC2323;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">' + (o.lang === 'ms' ? 'Buka halaman tempahan' : 'Open my order page') + '</a></p>' +
    '<p style="color:#5A6B80;font-size:13px">' + esc_(m.sign) + '</p></div></div>';
  var subject = fill(t[0]) + ' – ' + o.ref;
  sendLogged_(o.ref, { to: o.email, subject: subject, body: text, htmlBody: html, name: 'MPP Inc UPSI', replyTo: firstPic_() || undefined });
}

/* Sends an email and records the result on the order (admins only), so a failed email is visible in the admin page. */
function sendLogged_(ref, msg) {
  if (!msg.replyTo) delete msg.replyTo;
  try {
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('daily email limit reached');
    MailApp.sendEmail(msg);
    log_(ref, 'System', 'Email sent to student', msg.subject + ' → ' + msg.to, false);
    return true;
  } catch (err) {
    console.error('Student email failed', err);
    log_(ref, 'System', 'Email to student FAILED', msg.subject + ' → ' + msg.to + ' · ' + (err && err.message || err), false);
    return false;
  }
}
/* Run this from the Apps Script editor to check that emails can be sent: it emails NOTIFY_EMAILS a sample student email. */
function testEmail() {
  var to = firstPic_();
  MailApp.sendEmail({ to: to, subject: 'MPP Inc – test email', body: 'If you can read this, the order system can send emails. Remaining today: ' + MailApp.getRemainingDailyQuota(), name: 'MPP Inc UPSI' });
  Logger.log('Test email sent to ' + to + '. Check the inbox and the Spam folder.');
}

function mailPic_(o, subject, lines) {
  if (!CONFIG.NOTIFY_EMAILS) return;
  var body = lines.filter(Boolean).join('\n') + '\n\nStudent: ' + o.name + ' · ' + o.phone + ' · ' + o.email + '\nOrganisation: ' + o.org +
    '\n\nOpen the admin page: ' + CONFIG.SITE_URL.replace(/\/?$/, '/') + 'admin.html#/o/' + o.ref;
  try { MailApp.sendEmail({ to: CONFIG.NOTIFY_EMAILS, subject: '[MPP Inc] ' + subject, body: body, name: 'MPP Inc order system', replyTo: o.email }); }
  catch (err) { console.error('PIC email failed', err); }
}

/* ======================================================================= views */
function publicOrder_(o) {
  var pays = payments_(o.ref).map(function (p) { return { kind: p.kind, amount: num_(p.amount), paidDate: ymd_(p.paidDate), status: p.status, note: p.status === 'Rejected' ? p.note : '', created: iso_(p.created) }; }).reverse();
  return {
    ref: o.ref, status: o.status, created: iso_(o.created), name: o.name, org: o.org, product: o.product, quantity: o.quantity, budget: num_(o.budget),
    neededBy: ymd_(o.neededBy), purpose: o.purpose, sizes: o.sizes, planPref: o.planPref, designFiles: parseFiles_(o.designFiles).map(function (f) { return f.name; }), bofFile: parseObj_(o.bofFile).name || '',
    reviewNote: o.status === ST.REJECTED ? o.reviewNote : '', closeReason: CLOSED.indexOf(o.status) >= 0 ? o.closeReason : '',
    quote: o.quoteFileId ? { no: o.quoteNo, total: num_(o.quoteTotal), validUntil: ymd_(o.quoteValidUntil), sent: iso_(o.quoteSentAt), expired: expired_(o) } : null,
    plan: o.plan, acceptedAt: iso_(o.acceptedAt),
    invoice: o.invoiceFileId ? { no: o.invoiceNo, amountDue: num_(o.amountDue), dueDate: ymd_(o.invoiceDueDate), sent: iso_(o.invoiceSentAt) } : null,
    paidTotal: num_(o.paidTotal), balanceDue: o.balanceDue === '' ? null : num_(o.balanceDue), payments: pays,
    activity: rows_('Activity').filter(function (a) { return a.ref === o.ref && String(a.public).toLowerCase() === 'true'; })
      .map(function (a) { return { time: iso_(a.time), action: a.action, detail: a.detail, byYou: a.who === o.name }; }).reverse()
  };
}
function publicSettings_() {
  var s = allSettings_();
  return { bofAvailable: !!s.bofFileId, bofUpdated: String(s.bofUpdated || '').slice(0, 10), collectPoint: s.collectPoint, collectHours: s.collectHours, mapsLink: s.mapsLink, reviewTime_en: s.reviewTime_en, reviewTime_ms: s.reviewTime_ms, maxFileMb: CONFIG.MAX_FILE_MB, maxDesignFiles: CONFIG.MAX_DESIGN_FILES };
}

/* ======================================================================= storage helpers */
function db_(create) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('DB_ID');
  if (id) return SpreadsheetApp.openById(id);
  var active = null;
  try { active = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { active = null; }
  if (active) { props.setProperty('DB_ID', active.getId()); return active; }
  if (!create) throw new Error('Run setup first.');
  var ss = SpreadsheetApp.create('MPP Inc Orders (private)');
  props.setProperty('DB_ID', ss.getId());
  return ss;
}
function folderId_() { return CONFIG.FOLDER_ID || PropertiesService.getScriptProperties().getProperty('FOLDER_ID'); }
function sheet_(name) { return db_().getSheetByName(name); }
function rows_(name) {
  var data = sheet_(name).getDataRange().getValues(), head = data[0];
  return data.slice(1).map(function (r, i) { var o = { _row: i + 2 }; head.forEach(function (h, j) { o[h] = r[j]; }); return o; });
}
function insert_(name, obj) {
  var sh = sheet_(name), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  sh.appendRow(head.map(function (k) { return safeCell_(obj[k] == null ? '' : obj[k]); }));
}
function setRow_(name, obj, patch) {
  Object.keys(patch).forEach(function (k) { obj[k] = patch[k]; });
  var sh = sheet_(name), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  sh.getRange(obj._row, 1, 1, head.length).setValues([head.map(function (h) { return safeCell_(obj[h] == null ? '' : obj[h]); })]);
}
function update_(o, patch) { patch.updated = new Date(); setRow_('Orders', o, patch); }
function find_(ref) { ref = String(ref || '').trim().toUpperCase(); if (!ref) return null; return rows_('Orders').filter(function (o) { return o.ref === ref; })[0] || null; }
function mustFind_(ref) { var o = find_(ref); if (!o) fail_('Order not found.'); return o; }
function auth_(b) {
  var o = find_(b.ref);
  if (!o || !b.token || String(o.token) !== String(b.token)) fail_('This order link isn\'t valid. Use the link in your email, or look up your order with your reference number and email.');
  return o;
}
function payments_(ref) { return rows_('Payments').filter(function (p) { return p.ref === ref; }); }
function log_(ref, who, action, detail, isPublic) { insert_('Activity', { time: new Date(), ref: ref, who: who, action: action, detail: detail || '', public: isPublic ? 'true' : 'false' }); }
function nextRef_() {
  var prefix = 'ORD-' + Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyMM') + '-';
  var n = rows_('Orders').filter(function (o) { return String(o.ref).indexOf(prefix) === 0; }).length + 1;
  return prefix + ('00' + n).slice(-3);
}
function allSettings_() {
  var out = {}; DEFAULT_SETTINGS.forEach(function (r) { out[r[0]] = r[1]; });
  try { rows_('Settings').forEach(function (r) { if (r.key) out[r.key] = String(r.value); }); } catch (e) { /* not set up */ }
  return out;
}
function setting_(k) { return allSettings_()[k]; }
function setSetting_(k, v, about) {
  var sh = sheet_('Settings'), data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) if (data[i][0] === k) { sh.getRange(i + 1, 2).setValue(safeCell_(v)); return; }
  sh.appendRow([k, safeCell_(v), about || '']);
}
function cleanRow_(r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k] instanceof Date ? iso_(r[k]) : r[k]; }); return o; }
function parseObj_(s) { try { return JSON.parse(s || '{}') || {}; } catch (e) { return {}; } }
/* Adds any new column (e.g. after an update) to the end of each tab's heading row. */
function ensureHeaders_() {
  var cache = CacheService.getScriptCache();
  if (cache.get('headers_ok_v4')) return;
  Object.keys(COLS).forEach(function (name) {
    var sh = sheet_(name);
    if (!sh) {
      sh = db_().insertSheet(name); sh.appendRow(COLS[name]);
      sh.getRange(1, 1, 1, COLS[name].length).setFontWeight('bold').setBackground('#0E3A5C').setFontColor('#FFFFFF'); sh.setFrozenRows(1);
      return;
    }
    var lastCol = Math.max(1, sh.getLastColumn());
    var head = sh.getRange(1, 1, 1, lastCol).getValues()[0];
    COLS[name].forEach(function (c) {
      if (head.indexOf(c) < 0) { head.push(c); sh.getRange(1, head.length).setValue(c); }
    });
  });
  cache.put('headers_ok_v4', '1', 21600);
}
function parseFiles_(s) { try { return JSON.parse(s || '[]'); } catch (e) { return []; } }

/* files */
function checkFile_(f, pdfOnly) {
  if (!f || !f.data || !f.name) fail_('A file is missing.');
  var type = String(f.type || '');
  var ok = pdfOnly ? /pdf/.test(type) || /\.pdf$/i.test(f.name) : /^(application\/pdf|image\/jpeg|image\/png)$/.test(type) || /\.(pdf|jpe?g|png)$/i.test(f.name);
  if (!ok) fail_(pdfOnly ? 'Use a PDF file.' : 'Use PDF, JPG or PNG files.');
  if (f.data.length * 0.75 > CONFIG.MAX_FILE_MB * 1048576) fail_('Each file must be ' + CONFIG.MAX_FILE_MB + ' MB or smaller.');
}
function saveFile_(folder, f, label) {
  var safe = String(f.name).replace(/[^\w.\- ]+/g, '_').slice(-80);
  var blob = Utilities.newBlob(Utilities.base64Decode(f.data), f.type || 'application/octet-stream', label + ' – ' + safe);
  return folder.createFile(blob);
}
function fileOut_(id) {
  var file = DriveApp.getFileById(id), blob = file.getBlob();
  return { ok: true, name: file.getName(), type: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}

/* sessions, limits, locks */
function tooMany_(key, max) { var c = CacheService.getScriptCache(), n = parseInt(c.get('rl_' + key) || '0', 10); if (n >= max) return true; c.put('rl_' + key, String(n + 1), 3600); return false; }
function count_(key) { return parseInt(CacheService.getScriptCache().get('rl_' + key) || '0', 10); }
function bump_(key) { var c = CacheService.getScriptCache(); c.put('rl_' + key, String(parseInt(c.get('rl_' + key) || '0', 10) + 1), 3600); }
function locked_(fn) { var lock = LockService.getScriptLock(); lock.waitLock(20000); try { return fn(); } finally { lock.releaseLock(); } }
function hash_(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'mppinc:' + s, Utilities.Charset.UTF_8)); }

/* small helpers */
function fail_(msg) { var e = new Error(msg); e.userMessage = msg; throw e; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function str_(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 500); }
function num_(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
function round_(n) { return Math.round(n * 100) / 100; }
function money_(v) { return num_(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function ymd_(d) { if (!d) return ''; if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10); var x = new Date(d); return isNaN(x) ? String(d) : Utilities.formatDate(x, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); }
function iso_(d) { if (!d) return ''; var x = new Date(d); return isNaN(x) ? String(d) : x.toISOString(); }
function expired_(o) { return o.status === ST.QUOTED && !!o.quoteValidUntil && ymd_(o.quoteValidUntil) < ymd_(new Date()); }
function labelKind_(k, lang) { return { deposit: lang === 'ms' ? 'Deposit 50%' : '50% deposit', full: lang === 'ms' ? 'Bayaran penuh' : 'Full payment', balance: lang === 'ms' ? 'Baki' : 'Balance' }[k] || k; }
function trackLink_(o) { return CONFIG.SITE_URL.replace(/\/?$/, '/') + '#/track/' + o.ref + '/' + o.token; }
function firstPic_() { return String(CONFIG.NOTIFY_EMAILS || '').split(',')[0].trim(); }
function esc_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function safeCell_(v) {
  if (typeof v !== 'string') return v;
  // stop formulas, and keep numbers-as-text (phone numbers with a leading 0, references) exactly as typed
  return /^[=+\-@]/.test(v) || /^[0-9][0-9\s().\/-]*$/.test(v) && !/^\d{4}-\d{2}-\d{2}$/.test(v) ? "'" + v : v;
}

/* MPP Inc logo for the PDF letterhead (small JPEG, embedded so no download is needed). */
var MPP_LOGO_B64 = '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';
