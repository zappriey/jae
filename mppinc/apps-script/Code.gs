/**
 * MPP Inc – payment submission receiver (Google Apps Script)
 *
 * Receives invoices and payment receipts from the website's "Submit Payment" page,
 * saves the files to a private Google Drive folder, logs each submission in this
 * spreadsheet, emails the PICs, and sends the customer a reference number.
 *
 * Setup (once) – full steps are in SETUP.md:
 *   1. Create a NEW, private Google Sheet called "MPP Inc Payment Submissions".
 *      Do NOT use the public website content Sheet – submissions contain personal data.
 *   2. Extensions > Apps Script, paste this file, fill in CONFIG below, save.
 *   3. Run setup() once and allow the permissions it asks for.
 *   4. Deploy > New deployment > Web app: Execute as "Me", Who has access "Anyone".
 *   5. Paste the web app URL into SUBMIT_URL in the website's config.js.
 * After any change to this code: Deploy > Manage deployments > Edit > Version: New version.
 */
const CONFIG = {
  // PIC / admin emails that receive a notification for every submission (comma-separated).
  NOTIFY_EMAILS: 'pic@example.com',
  // Drive folder for uploaded files. Leave empty and setup() creates a private one.
  FOLDER_ID: '',
  // Send the customer a confirmation email with their reference number.
  SEND_CONFIRMATION: true,
  // Maximum size of each file in MB (keep the same as MAX_FILE_MB in config.js).
  MAX_FILE_MB: 5,
  // Most submissions accepted from one email address per hour (spam protection).
  MAX_PER_HOUR: 5,
  SHEET_NAME: 'Submissions',
  ORG_NAME: 'MPP Inc UPSI'
};

const HEADERS = ['Submitted at', 'Reference', 'Status', 'Payment for', 'Amount (RM)', 'Payment date', 'Method',
  'Invoice / quotation no.', 'Product', 'Name', 'Phone', 'Email', 'Organisation', 'Matric / staff no.', 'Notes',
  'Invoice file', 'Receipt file', 'Folder', 'Language', 'Checked by', 'PIC remarks'];
const STATUSES = ['New', 'Verified', 'Needs follow-up', 'Rejected', 'Completed'];
const TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const PAY_LABEL = { deposit: '50% deposit', balance: 'Balance payment', full: 'Full payment' };
const METHOD_LABEL = { transfer: 'Online transfer', duitnow: 'DuitNow QR', cash: 'Cash deposit', other: 'Other' };

/** Run once from the editor: creates the Submissions tab, status menu and upload folder. */
function setup() {
  const sheet = getSheet_();
  if (!CONFIG.FOLDER_ID) {
    const props = PropertiesService.getScriptProperties();
    if (!props.getProperty('FOLDER_ID')) {
      const folder = DriveApp.createFolder('MPP Inc Payment Submissions (files)');
      props.setProperty('FOLDER_ID', folder.getId());
      Logger.log('Created private folder: ' + folder.getUrl());
    }
  }
  Logger.log('Ready. Submissions are logged in: ' + sheet.getParent().getUrl());
}

/** Lets you check the deployment in a browser: open the web app URL. */
function doGet() {
  return json_({ ok: true, service: 'MPP Inc payment submissions' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true, ref: 'MPP-0' });          // hidden spam trap was filled in
    const problem = validate_(d);
    if (problem) return json_({ ok: false, error: problem });
    if (tooMany_(d.email)) return json_({ ok: false, error: 'Too many submissions from this email. Please try again later or contact the PIC.' });

    lock.waitLock(20000);
    const ref = makeRef_();
    const root = DriveApp.getFolderById(folderId_());
    const folder = root.createFolder(ref + ' – ' + clean_(d.name).slice(0, 60));
    const invoice = saveFile_(folder, d.invoice, ref + ' Invoice');
    const receipt = saveFile_(folder, d.receipt, ref + ' Receipt');

    const sheet = getSheet_();
    sheet.appendRow([new Date(), ref, 'New', PAY_LABEL[d.paymentType] || d.paymentType, Number(d.amount), d.paymentDate,
      METHOD_LABEL[d.method] || d.method, d.quoteNo, d.product, d.name, d.phone, d.email, d.org, d.matric, d.notes,
      invoice.getUrl(), receipt.getUrl(), folder.getUrl(), d.lang === 'ms' ? 'BM' : 'EN', '', ''].map(safeCell_));
    lock.releaseLock();

    notifyPic_(d, ref, invoice, receipt, folder, sheet);
    let emailed = false;
    if (CONFIG.SEND_CONFIRMATION) { try { confirmCustomer_(d, ref); emailed = true; } catch (err) { console.warn('Confirmation email failed: ' + err); } }
    return json_({ ok: true, ref: ref, emailed: emailed });
  } catch (err) {
    console.error(err);
    try { lock.releaseLock(); } catch (x) {}
    return json_({ ok: false, error: 'Something went wrong on our side. Please try again in a few minutes.' });
  }
}

/* ------------------------------------------------------------------ checks */
function validate_(d) {
  const need = ['quoteNo', 'name', 'phone', 'email', 'amount', 'paymentDate', 'paymentType'];
  for (const k of need) if (!String(d[k] || '').trim()) return 'Missing field: ' + k;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return 'Email address is not valid.';
  if (!/^\+?[0-9]{9,15}$/.test(String(d.phone).replace(/[\s()-]/g, ''))) return 'Phone number is not valid.';
  if (!(parseFloat(d.amount) > 0)) return 'Amount is not valid.';
  if (!PAY_LABEL[d.paymentType]) return 'Payment type is not valid.';
  for (const k of ['invoice', 'receipt']) {
    const f = d[k];
    if (!f || !f.data) return 'Missing file: ' + k;
    if (TYPES.indexOf(f.type) < 0) return 'Files must be PDF, JPG or PNG.';
    if (f.data.length * 0.75 > CONFIG.MAX_FILE_MB * 1048576) return 'Each file must be under ' + CONFIG.MAX_FILE_MB + ' MB.';
  }
  for (const k of ['quoteNo', 'name', 'org', 'matric', 'product']) if (String(d[k] || '').length > 200) return 'A field is too long: ' + k;
  if (String(d.notes || '').length > 1000) return 'Notes are too long.';
  return '';
}
function tooMany_(email) {
  const cache = CacheService.getScriptCache();
  const key = 'n_' + Utilities.base64EncodeWebSafe(String(email).toLowerCase()).slice(0, 200);
  const n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 3600);
  return n > CONFIG.MAX_PER_HOUR;
}

/* ------------------------------------------------------------------ storage */
function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#0E3A5C').setFontColor('#FFFFFF');
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
    sheet.getRange(2, 3, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
    sheet.setColumnWidths(1, HEADERS.length, 140);
  }
  return sheet;
}
function folderId_() { return CONFIG.FOLDER_ID || PropertiesService.getScriptProperties().getProperty('FOLDER_ID'); }
function saveFile_(folder, f, base) {
  const ext = f.type === 'application/pdf' ? '.pdf' : (f.type === 'image/png' ? '.png' : '.jpg');
  const blob = Utilities.newBlob(Utilities.base64Decode(f.data), f.type, base + ext);
  return folder.createFile(blob);   // stays private: only you and people you share the folder with can open it
}
function makeRef_() {
  const day = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyMMdd');
  const props = PropertiesService.getScriptProperties();
  const key = 'seq_' + day;
  const n = Number(props.getProperty(key) || 0) + 1;
  props.setProperty(key, String(n));
  return 'MPP-' + day + '-' + ('000' + n).slice(-3);
}

/* ------------------------------------------------------------------ email */
function notifyPic_(d, ref, invoice, receipt, folder, sheet) {
  if (!CONFIG.NOTIFY_EMAILS) return;
  const rows = [['Reference', ref], ['Payment for', PAY_LABEL[d.paymentType]], ['Amount', 'RM ' + Number(d.amount).toFixed(2)], ['Payment date', d.paymentDate],
    ['Method', METHOD_LABEL[d.method] || d.method], ['Invoice / quotation no.', d.quoteNo], ['Product', d.product || '–'], ['Name', d.name], ['Phone', d.phone],
    ['Email', d.email], ['Organisation', d.org || '–'], ['Matric / staff no.', d.matric || '–'], ['Notes', d.notes || '–']];
  const html = '<div style="font-family:Arial,sans-serif;color:#1E2B37"><h2 style="color:#0E3A5C;margin:0 0 12px">New payment submission ' + esc_(ref) + '</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse;font-size:14px">' + rows.map(r => '<tr><td style="color:#5A6B80">' + esc_(r[0]) + '</td><td><b>' + esc_(r[1]) + '</b></td></tr>').join('') + '</table>' +
    '<p><a href="' + invoice.getUrl() + '">Open invoice</a> · <a href="' + receipt.getUrl() + '">Open receipt</a> · <a href="' + folder.getUrl() + '">Folder</a> · <a href="' + sheet.getParent().getUrl() + '">Submissions sheet</a></p>' +
    '<p style="color:#5A6B80;font-size:13px">Check the payment against the bank statement, then set Status in the Submissions sheet.</p></div>';
  MailApp.sendEmail({ to: CONFIG.NOTIFY_EMAILS, subject: '[' + CONFIG.ORG_NAME + '] Payment ' + ref + ' – ' + PAY_LABEL[d.paymentType] + ' RM ' + Number(d.amount).toFixed(2) + ' – ' + clean_(d.name),
    htmlBody: html, replyTo: d.email, name: CONFIG.ORG_NAME + ' website' });
}
function confirmCustomer_(d, ref) {
  const ms = d.lang === 'ms';
  const subject = ms ? 'Bayaran diterima – rujukan ' + ref : 'Payment received – reference ' + ref;
  const body = ms
    ? 'Salam ' + clean_(d.name) + ',\n\nTerima kasih. Kami telah menerima invois dan resit pembayaran anda.\n\nNombor rujukan: ' + ref + '\nBayaran untuk: ' + ({ deposit: 'Deposit 50%', balance: 'Baki bayaran', full: 'Bayaran penuh' }[d.paymentType]) + '\nJumlah: RM ' + Number(d.amount).toFixed(2) + '\nNo. invois / sebut harga: ' + d.quoteNo + '\n\nPIC kami akan menyemak bayaran anda dan menghubungi anda jika ada maklumat yang tidak lengkap. Sila nyatakan nombor rujukan ini jika anda menghubungi kami.\n\n' + CONFIG.ORG_NAME
    : 'Hi ' + clean_(d.name) + ',\n\nThank you. We have received your invoice and payment receipt.\n\nReference number: ' + ref + '\nPayment for: ' + PAY_LABEL[d.paymentType] + '\nAmount: RM ' + Number(d.amount).toFixed(2) + '\nInvoice / quotation no.: ' + d.quoteNo + '\n\nOur PIC will check your payment and contact you if anything is missing. Please quote this reference number if you contact us.\n\n' + CONFIG.ORG_NAME;
  MailApp.sendEmail({ to: d.email, subject: subject, body: body, name: CONFIG.ORG_NAME, replyTo: CONFIG.NOTIFY_EMAILS.split(',')[0].trim() });
}

/* ------------------------------------------------------------------ helpers */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(s) { return String(s || '').replace(/[\r\n\t]+/g, ' ').trim(); }
function esc_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
/** Stops a typed value like "=IMPORTXML(...)" from running as a formula in the sheet. */
function safeCell_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
