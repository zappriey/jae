/* MPP Inc order system – shared by the website (orders.js) and the admin page (admin.js). */
(function () {
  'use strict';
  var CFG = window.MPP_CONFIG || {};

  function apiUrl() { return CFG.API_URL || CFG.SUBMIT_URL || ''; }

  /* Calls the Apps Script web app. Plain-text body avoids a CORS preflight. */
  function api(action, payload) {
    if (!apiUrl()) return Promise.reject(Object.assign(new Error('notsetup'), { notSetup: true }));
    var body = Object.assign({ action: action }, payload || {});
    return fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' })
      .then(function (res) { if (!res.ok) throw new Error('network'); return res.json(); }, function () { throw new Error('network'); })
      .then(function (out) {
        if (!out || !out.ok) { var e = new Error((out && out.error) || 'server'); e.server = true; e.signin = out && out.signin; throw e; }
        return out;
      });
  }

  var OKTYPES = ['application/pdf', 'image/jpeg', 'image/png'];
  function checkFile(file, maxMb, pdfOnly) {
    var isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (pdfOnly ? !isPdf : OKTYPES.indexOf(file.type) < 0 && !/\.(pdf|jpe?g|png)$/i.test(file.name)) return pdfOnly ? 'pdf' : 'type';
    if (file.size > maxMb * 1048576) return 'size';
    return '';
  }
  function readFile(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res({ name: file.name, type: file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'image/jpeg'), size: file.size, data: String(r.result).split(',')[1] }); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(file);
    });
  }
  /* Opens a file returned by the API ({name, type, data}) in a new tab, or downloads it when a new tab is blocked. */
  function openFile(out, win) {
    var bin = atob(out.data), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([bytes], { type: out.type || 'application/octet-stream' }));
    if (win && !win.closed) { win.location.href = url; return; }
    var a = document.createElement('a'); a.href = url; a.download = out.name || 'document'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function money(v) { var n = parseFloat(v); if (isNaN(n)) n = 0; return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmtDate(s, lang) {
    if (!s) return '';
    var d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T00:00:00') : new Date(s);
    if (isNaN(d)) return String(s);
    try { return d.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d.toDateString(); }
  }

  /* Status → progress step (0–8), chip colour and labels */
  var STEPS = { en: ['Request sent', 'MPP review', 'Quotation', 'Invoice', 'Payment', 'Confirmation', 'Production', 'Ready'],
                ms: ['Permohonan', 'Semakan MPP', 'Sebut harga', 'Invois', 'Bayaran', 'Pengesahan', 'Penghasilan', 'Sedia'] };
  var STATUS = {
    NEW: { step: 1, kind: 'new', en: 'Under review', ms: 'Dalam semakan' },
    APPROVED: { step: 2, kind: 'new', en: 'Approved – quotation coming', ms: 'Diluluskan – sebut harga akan dihantar' },
    QUOTED: { step: 2, kind: 'action', en: 'Quotation ready', ms: 'Sebut harga sedia' },
    ACCEPTED: { step: 3, kind: 'new', en: 'Accepted – invoice coming', ms: 'Diterima – invois akan dihantar' },
    INVOICED: { step: 4, kind: 'action', en: 'Waiting for payment', ms: 'Menunggu bayaran' },
    CONFIRMED: { step: 5, kind: 'ok', en: 'Payment verified', ms: 'Bayaran disahkan' },
    PRODUCTION: { step: 6, kind: 'ok', en: 'In production', ms: 'Dalam penghasilan' },
    READY: { step: 7, kind: 'ok', en: 'Ready for collection', ms: 'Sedia untuk diambil' },
    COMPLETED: { step: 8, kind: 'ok', en: 'Collected – completed', ms: 'Telah diambil – selesai' },
    REJECTED: { step: -1, kind: 'grey', en: 'Not approved', ms: 'Tidak diluluskan' },
    DECLINED: { step: -1, kind: 'grey', en: 'Declined – cancelled', ms: 'Ditolak – dibatalkan' },
    WITHDRAWN: { step: -1, kind: 'grey', en: 'Withdrawn', ms: 'Ditarik balik' },
    EXPIRED: { step: -1, kind: 'grey', en: 'Quotation expired', ms: 'Sebut harga tamat tempoh' },
    CANCELLED: { step: -1, kind: 'grey', en: 'Cancelled by MPP Inc', ms: 'Dibatalkan oleh MPP Inc' }
  };
  function statusLabel(s, lang) { var x = STATUS[s]; return x ? x[lang === 'ms' ? 'ms' : 'en'] : s; }
  function chip(text, kind) { return '<span class="ochip ' + (kind || 'grey') + '">' + esc(text) + '</span>'; }
  function tracker(status, lang) {
    var st = STATUS[status], cur = st ? st.step : 0, steps = STEPS[lang === 'ms' ? 'ms' : 'en'];
    if (cur < 0) return '';
    return '<ol class="tracker" aria-label="' + (lang === 'ms' ? 'Kemajuan tempahan' : 'Order progress') + '">' + steps.map(function (s, i) {
      var cls = i < cur ? 't-done' : i === cur ? 't-on' : '';
      return '<li class="' + cls + '"' + (i === cur ? ' aria-current="step"' : '') + '><span class="dot">' + (i < cur ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>' : (i + 1)) + '</span><span class="lb">' + esc(s) + '</span></li>';
    }).join('') + '</ol>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

  window.MPP_ORDERS = { api: api, apiUrl: apiUrl, checkFile: checkFile, readFile: readFile, openFile: openFile, kb: kb, money: money, today: today, addDays: addDays,
    fmtDate: fmtDate, STATUS: STATUS, statusLabel: statusLabel, chip: chip, tracker: tracker, esc: esc };
})();
