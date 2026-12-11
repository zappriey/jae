/* MPP Inc – admin page for the order system (admin.html).
   Sign in with the admin password set in Apps Script. Routes: #/ (orders), #/o/<ref> (order), #/settings. */
(function () {
  'use strict';
  var O = window.MPP_ORDERS, CFG = window.MPP_CONFIG || {}, esc = O.esc, rm = function (n) { return 'RM ' + O.money(n); };
  var SKEY = 'mppinc-admin';
  var MAXMB = CFG.MAX_FILE_MB || 5;
  var A = { session: '', name: '', list: null, detail: null, settings: null, loading: false, error: '', filter: 'action', q: '', menu: false, toast: '', forms: {}, open: {} };
  try { var saved = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); if (saved) { A.session = saved.session; A.name = saved.name; A.me = saved.me || null; } } catch (e) { /* private mode */ }
  function saveSess() { try { sessionStorage.setItem(SKEY, JSON.stringify({ session: A.session, name: A.name, me: A.me })); } catch (e) { /* ignore */ } }

  function ic(p, s, c) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  var I = { inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
    cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
    ext: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3', out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5', up: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
    shirt: 'M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z',
    img: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    plus: 'M12 5v14M5 12h14', eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
    heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z', text: 'M4 7V4h16v3M9 20h6M12 4v16',
    org: 'M12 3v4M5 14v-3h14v3M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 7v10',
    key: 'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zM15.5 7.5l3 3L22 7l-3-3', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4', mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
    up2: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7',
    check: 'M20 6L9 17l-5-5', x: 'M18 6L6 18M6 6l12 12', menu: 'M4 7h16M4 12h16M4 17h16', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v5M12 16.5v.5', back: 'M15 18l-6-6 6-6',
    link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71', bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0' };

  function parts() { return location.hash.replace(/^#\/?/, '').split('/'); }
  function view() {
    var p = parts();
    if (!p[0]) return { v: 'dash' };
    if (p[0] === 'orders') return { v: 'list' };
    if (p[0] === 'pages') return { v: 'pages', group: p[1] || '' };
    if (p[0] === 'org') return { v: 'org', row: p[1] || '' };
    if (p[0] === 'settings') return { v: 'settings', tab: p[1] || 'orders' };
    if (p[0] === 'o' && p[1]) return { v: 'order', ref: decodeURIComponent(p[1]) };
    if (p[0] === 'settings') return { v: 'settings' };
    if (p[0] === 'mpp4u') return { v: 'mpp4u', ref: p[1] ? decodeURIComponent(p[1]) : '' };
    if (p[0] === 'catalogue') return { v: 'catalogue', tab: CAT[p[1]] ? p[1] : 'Products', row: p[2] || '' };
    return { v: 'list' };
  }
  function d(s) { return O.fmtDate(s, 'en'); }
  function form(n) { return A.forms[n] || (A.forms[n] = { v: {}, files: {}, err: {}, status: 'idle', msg: '' }); }
  function call(action, payload) {
    return O.api(action, Object.assign({ session: A.session }, payload || {})).catch(function (err) {
      if (err.signin) { signOut(true); }
      throw err;
    });
  }
  function errText(err) { return err && err.notSetup ? 'The order system isn\'t connected yet. Put the Apps Script web app URL in config.js (API_URL).' : err && err.server ? err.message : 'Couldn\'t reach the order system. Check your connection and try again.'; }
  function signOut(expired) {
    if (!expired && A.session) O.api('logout', { session: A.session }).catch(function () {});
    A.session = ''; A.name = ''; A.me = null; A.list = null; A.detail = null; A.forms = {}; A.dash = null; A.cat = null; A.admins = null; A.wList = null; A.wDetail = null; A.settings = null; A.temp = null;
    try { sessionStorage.removeItem(SKEY); } catch (e) { /* ignore */ }
    if (expired) form('login').msg = 'Your session ended. Please sign in again.';
    render();
  }

  /* ---------------------------------------------------------------- shell */
  function shell(active, body) {
    var nav = [['dash', '#/', I.grid, 'Dashboard'], ['list', '#/orders', I.inbox, 'Orders'], ['mpp4u', '#/mpp4u', I.heart, 'MPP4U'], ['catalogue', '#/catalogue', I.shirt, 'Catalogue'],
      ['pages', '#/pages', I.text, 'Pages &amp; Text'], ['org', '#/org', I.org, 'Organisation Chart'], ['settings', '#/settings', I.cog, 'Settings']].filter(function (n) { return n[0] !== 'mpp4u' || P().mpp4u; });
    var links = nav.map(function (n) { return '<a class="side-link" href="' + n[1] + '"' + (active === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[2]) + n[3] + '</a>'; }).join('') +
      '<a class="side-link" href="index.html" target="_blank" rel="noopener">' + ic(I.ext) + 'View website</a>';
    return '<div class="admin">' +
      '<header class="a-top"><a class="a-brand" href="#/"><span class="logo"><img src="assets/img/mppinc-logo.png" alt="MPP Inc"></span><span><strong>MPP Inc</strong><small>ADMIN</small></span></a>' +
      '<button type="button" class="a-burger" data-a="menu" aria-expanded="' + A.menu + '" aria-label="Open menu">' + ic(I.menu, 22, '#fff') + '</button></header>' +
      '<aside class="a-side' + (A.menu ? ' open' : '') + '"><a class="a-brand" href="#/"><span class="logo"><img src="assets/img/mppinc-logo.png" alt="MPP Inc"></span><span><strong>MPP Inc</strong><small>ADMIN</small></span></a>' +
      '<nav aria-label="Admin">' + links + '</nav><div class="a-user"><span class="av">' + esc(String((A.me && A.me.name) || A.name || '?').split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase()) + '</span><span><strong>' + esc((A.me && A.me.name) || A.name) + '</strong><small>' + esc((A.me && A.me.roleLabel) || 'Signed in') + '</small></span></div>' +
      '<button type="button" class="side-link" data-a="signout">' + ic(I.out) + 'Sign out</button></aside>' +
      '<main class="a-main" id="main">' + (A.toast ? '<div class="toast" role="status">' + ic(I.check, 18, '#1C6B3F') + esc(A.toast) + '</div>' : '') + body + '</main></div>';
  }
  function topbar(crumb, title, actions) {
    return '<div class="a-head"><div class="stack" style="gap:6px"><span class="crumb">' + crumb + '</span><h1>' + title + '</h1></div><div class="btnrow">' + (actions || '') + '</div></div>';
  }

  /* ---------------------------------------------------------------- login */
  function pageLogin() {
    var F = form('login');
    return '<div class="a-login"><form class="card" data-af="login" novalidate><div class="a-logos"><img src="assets/img/upsi-logo.png" alt="Universiti Pendidikan Sultan Idris"><img src="assets/img/mppinc-logo.png" alt="MPP Inc"></div>' +
      '<div class="stack" style="gap:6px"><h1>Admin sign in</h1><p>Sign in with your own admin email and password.</p></div>' +
      (F.msg ? '<div class="form-alert" role="alert" id="a-alert" tabindex="-1">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(F.msg) + '</span></div>' : '') +
      '<div class="field"><label for="af-email">Email</label><input id="af-email" data-f="login:email" type="text" inputmode="email" autocomplete="username" value="' + esc(F.v.email || '') + '" required></div>' +
      '<div class="field"><label for="af-password">Password</label><input id="af-password" data-f="login:password" type="password" autocomplete="current-password" required></div>' +
      '<button type="submit" class="btn btn-red submit" style="align-self:stretch"' + (F.status === 'sending' ? ' aria-busy="true" disabled><span class="spin" aria-hidden="true"></span>Signing in…' : '>Sign in') + '</button>' +
      '<p class="muted" style="margin:0;text-align:center">Forgot your password? Ask a Super Admin to reset it.<br>First-time setup: type your name and the shared admin password.</p>' +
      '<a href="index.html" class="back-site">← Back to the website</a></form></div>';
  }
  function doLogin() {
    var F = form('login');
    if (!String(F.v.email || '').trim() || !F.v.password) { F.msg = 'Enter your email and password.'; render(); focus('#a-alert'); return; }
    F.status = 'sending'; F.msg = ''; render();
    O.api('login', { email: String(F.v.email).trim(), name: String(F.v.email).trim(), password: F.v.password }).then(function (out) {
      A.session = out.session; A.me = out.me; A.name = out.me.name; A.forms = {};
      saveSess(); render();
    }).catch(function (err) { F.status = 'idle'; F.msg = errText(err); F.v.password = ''; render(); focus('#a-alert'); });
  }

  /* ---------------------------------------------------------------- orders list */
  var OPEN = ['NEW', 'APPROVED', 'QUOTED', 'ACCEPTED', 'INVOICED', 'CONFIRMED', 'PRODUCTION', 'READY'];
  function balancePending(o) { return ['CONFIRMED', 'PRODUCTION', 'READY'].indexOf(o.status) >= 0 && Number(o.balanceDue) > 0; }
  function nextAction(o) {
    if (o.paymentPending) return ['Verify payment', 'pay'];
    return { NEW: ['Review', 'new'], APPROVED: ['Send quotation', 'action'], ACCEPTED: ['Upload invoice', 'action'], QUOTED: o.expired ? ['Expired – closes tonight', 'grey'] : ['Waiting for student', ''],
      INVOICED: ['Waiting for payment', ''], CONFIRMED: ['Start production', 'ok'], PRODUCTION: ['Mark ready', 'ok'], READY: [balancePending(o) ? 'Balance unpaid' : 'Mark as collected', balancePending(o) ? 'nego' : 'ok'] }[o.status] || ['View', ''];
  }
  function needsAction(o) { var k = nextAction(o)[1]; return k === 'new' || k === 'action' || k === 'pay'; }
  function loadList() {
    A.loading = true; A.error = ''; render();
    call('list').then(function (out) { A.list = out.orders; A.loading = false; render(); }).catch(function (err) { A.loading = false; A.error = errText(err); render(); });
  }
  function pageList() {
    if (!A.list && !A.loading && !A.error) setTimeout(loadList, 0);
    var all = A.list || [];
    var kpis = [['NEW', 'New requests to review', function (o) { return o.status === 'NEW'; }, 'new'], ['APPROVED', 'Quotations to send', function (o) { return o.status === 'APPROVED'; }, 'action'],
      ['ACCEPTED', 'Invoices to upload', function (o) { return o.status === 'ACCEPTED'; }, 'action'], ['PAY', 'Payments to verify', function (o) { return o.paymentPending; }, 'pay'],
      ['BAL', 'Balances pending (50%)', balancePending, 'nego']];
    var tabs = [['action', 'Needs action'], ['open', 'Open'], ['all', 'All'], ['closed', 'Closed']];
    var k = kpis.filter(function (x) { return x[0] === A.filter; })[0];
    var q = A.q.trim().toLowerCase();
    var shown = all.filter(function (o) {
      if (k) return k[2](o);
      if (A.filter === 'action') return needsAction(o);
      if (A.filter === 'open') return OPEN.indexOf(o.status) >= 0;
      if (A.filter === 'closed') return OPEN.indexOf(o.status) < 0;
      return true;
    }).filter(function (o) { return !q || [o.ref, o.name, o.org, o.product].join(' ').toLowerCase().indexOf(q) >= 0; });
    var body = topbar('Admin / Orders', 'Orders', '<button type="button" class="btn btn-line btn-sm" data-a="refresh">Refresh</button>');
    if (A.error) body += '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div>';
    body += '<div class="kpis">' + kpis.map(function (x) {
      var n = all.filter(x[2]).length;
      return '<button type="button" class="kpi ' + x[3] + '" data-a="filter" data-v="' + x[0] + '" aria-pressed="' + (A.filter === x[0]) + '"><strong>' + n + '</strong><span>' + x[1] + '</span></button>';
    }).join('') + '</div>';
    body += '<div class="card a-table"><div class="a-tools"><div class="pills" role="group" aria-label="Show">' + tabs.map(function (t) {
      return '<button type="button" class="pill" data-a="filter" data-v="' + t[0] + '" aria-pressed="' + (A.filter === t[0]) + '">' + t[1] + (t[0] === 'action' ? ' (' + all.filter(needsAction).length + ')' : '') + '</button>';
    }).join('') + '</div><label class="sr-only" for="a-search">Search orders</label><input id="a-search" class="a-search" type="search" placeholder="Search name, club, product or reference" value="' + esc(A.q) + '" data-a-search></div>';
    if (A.loading && !A.list) body += '<div class="load-card"><span class="spin dark" aria-hidden="true"></span>Loading orders…</div>';
    else if (!shown.length) body += '<p class="empty">' + (all.length ? 'No orders match.' : 'No orders yet. Requests from the website appear here.') + '</p>';
    else body += '<table class="otable"><thead><tr><th>Reference</th><th>Requested by</th><th>Product</th><th>Budget</th><th>Status</th><th><span class="sr-only">Next step</span></th></tr></thead><tbody>' + shown.map(function (o) {
      var na = nextAction(o), st = O.STATUS[o.status] || {};
      var extra = o.paymentPending ? O.chip('Payment to verify', 'pay') : balancePending(o) ? O.chip('Balance ' + rm(o.balanceDue), 'nego') : '';
      return '<tr><td data-l="Reference"><a href="#/o/' + encodeURIComponent(o.ref) + '"><strong>' + esc(o.ref) + '</strong></a><small>' + esc(d(o.created)) + '</small></td>' +
        '<td data-l="Requested by"><strong>' + esc(o.name) + '</strong><small>' + esc(o.org) + '</small></td><td data-l="Product">' + esc(o.product) + ' × ' + esc(o.quantity) + '</td>' +
        '<td data-l="Budget">' + rm(o.budget) + '</td><td data-l="Status"><span class="chips">' + O.chip(O.statusLabel(o.status, 'en'), st.kind) + extra + '</span></td>' +
        '<td class="go"><a class="btn btn-sm ' + (na[1] && na[1] !== 'ok' && na[1] !== 'grey' ? 'btn-navy' : 'btn-line') + '" href="#/o/' + encodeURIComponent(o.ref) + '">' + esc(na[0]) + '</a></td></tr>';
    }).join('') + '</tbody></table>';
    body += '</div>';
    return shell('list', body);
  }

  /* ---------------------------------------------------------------- order detail */
  function loadOrder(ref, keep) {
    if (!keep) { A.detail = null; A.open = {}; }
    A.loading = true; A.error = ''; render();
    call('get', { ref: ref }).then(function (out) { A.detail = out; A.loading = false; render(); }).catch(function (err) { A.loading = false; A.error = errText(err); render(); });
  }
  function field(fn, name, label, control, hint, wide) {
    var F = form(fn), e = F.err[name];
    return '<div class="field' + (wide ? ' wide' : '') + '"><label for="af-' + fn + '-' + name + '">' + esc(label) + '</label>' + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + control +
      '<span class="err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
  }
  function inp(fn, name, type, attrs) { var F = form(fn); return '<input id="af-' + fn + '-' + name + '" data-f="' + fn + ':' + name + '" type="' + type + '" value="' + esc(F.v[name] == null ? '' : F.v[name]) + '"' + (attrs || '') + (F.err[name] ? ' aria-invalid="true"' : '') + '>'; }
  function area(fn, name, rows, ph) { var F = form(fn); return '<textarea id="af-' + fn + '-' + name + '" data-f="' + fn + ':' + name + '" rows="' + (rows || 3) + '" placeholder="' + esc(ph || '') + '"' + (F.err[name] ? ' aria-invalid="true"' : '') + '>' + esc(F.v[name] || '') + '</textarea>'; }
  function pdfBox(fn, label, hint) {
    var F = form(fn), f = F.files.pdf, e = F.err.pdf;
    return '<div class="field wide"><span class="lbl">' + esc(label) + '</span><span class="hint">' + esc(hint || ('PDF, up to ' + MAXMB + ' MB. Include your bank details on it.')) + '</span>' +
      (f ? '<div class="file-chip">' + ic(I.doc, 22, '#0E3A5C') + '<span class="fn"><strong>' + esc(f.name) + '</strong><small>' + O.kb(f.size) + '</small></span><button type="button" class="btn btn-line btn-sm" data-a="rmpdf" data-f="' + fn + '">Remove</button></div>'
        : '<div class="drop" data-adrop="' + fn + '">' + ic(I.up, 22, '#0E7FA3') + '<label class="btn btn-line btn-sm" for="af-' + fn + '-pdf">Choose PDF</label><span>or drag it here</span><input class="sr-only" id="af-' + fn + '-pdf" type="file" accept=".pdf,application/pdf" data-afile="' + fn + '"' + (e ? ' aria-invalid="true"' : '') + '></div>') +
      '<span class="err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
  }
  function fAlert(fn) { var F = form(fn); return F.msg ? '<div class="form-alert" role="alert" tabindex="-1" id="a-alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(F.msg) + '</span></div>' : ''; }
  function sbtn(fn, label, cls, act) { var s = form(fn).status === 'sending'; return '<button type="' + (act ? 'button' : 'submit') + '" class="btn ' + (cls || 'btn-red') + '"' + (act ? ' data-a="' + act + '" data-f="' + fn + '"' : '') + (s ? ' disabled aria-busy="true"><span class="spin" aria-hidden="true"></span>Saving…' : '>' + label) + '</button>'; }
  function kv(k, v) { return v === '' || v == null ? '' : '<div class="kv"><span>' + esc(k) + '</span><strong>' + v + '</strong></div>'; }
  function blk(title, inner, cls) { return '<section class="card a-blk ' + (cls || '') + '"><h2>' + title + '</h2>' + inner + '</section>'; }
  function fileBtn(id, label) { return id ? '<button type="button" class="btn btn-line btn-sm" data-a="file" data-id="' + esc(id) + '">' + ic(I.doc, 16) + esc(label || 'Open') + '</button>' : ''; }

  function quoteForm(o, replacing) {
    var fn = 'quote', F = form(fn), days = parseInt((A.settings && A.settings.quoteValidDays) || '14', 10) || 14;
    if (F.v.validUntil == null) F.v.validUntil = O.addDays(days);
    return '<form data-af="quote" class="stack" style="gap:16px" novalidate>' + fAlert(fn) + '<div class="fields">' + field(fn, 'quoteNo', 'Quotation number', inp(fn, 'quoteNo', 'text', ' placeholder="QT-0012"')) +
      field(fn, 'total', 'Quotation total (RM)', inp(fn, 'total', 'number', ' step="0.01" min="0.01" placeholder="1380.00"'), 'Student\'s budget: ' + rm(o.budget)) +
      field(fn, 'validUntil', 'Valid until', inp(fn, 'validUntil', 'date', ' min="' + O.today() + '"'), 'If the student doesn\'t accept by then, the order closes.') + pdfBox(fn, 'Quotation PDF') + '</div>' +
      '<div class="btnrow">' + sbtn(fn, ic(I.up, 18) + (replacing ? 'Replace and resend' : 'Upload and send to student')) + '</div></form>';
  }
  function invoiceForm(o, replacing) {
    var fn = 'invoice', F = form(fn), total = Number(o.quoteTotal) || 0;
    if (F.v.amountDue == null) F.v.amountDue = (o.plan === 'deposit' ? total / 2 : total).toFixed(2);
    return '<form data-af="invoice" class="stack" style="gap:16px" novalidate>' + fAlert(fn) + '<div class="fields">' + field(fn, 'invoiceNo', 'Invoice number', inp(fn, 'invoiceNo', 'text', ' placeholder="INV-0031"')) +
      field(fn, 'amountDue', 'Amount due now (RM)', inp(fn, 'amountDue', 'number', ' step="0.01" min="0.01"'), o.plan === 'deposit' ? '50% of ' + rm(total) : 'Full payment of ' + rm(total)) +
      field(fn, 'dueDate', 'Due date', inp(fn, 'dueDate', 'date', ' min="' + O.today() + '"'), 'Optional') + pdfBox(fn, 'Invoice PDF') + '</div>' +
      '<div class="btnrow">' + sbtn(fn, ic(I.up, 18) + (replacing ? 'Replace and resend' : 'Upload and send to student')) + '</div></form>';
  }
  function nextStep(o, pays) {
    if (!P().edit) return viewOnly('change orders');
    var pending = pays.filter(function (p) { return p.status === 'Pending'; });
    var out = '';
    pending.forEach(function (p) {
      var fn = 'pay-' + p.id;
      out += blk('Next step: verify payment', '<div class="stat3"><div>' + kv('Payment for', esc({ deposit: '50% deposit', full: 'Full payment', balance: 'Balance' }[p.kind] || p.kind)) + '</div><div>' + kv('Amount paid', '<span class="big">' + rm(p.amount) + '</span>') + '</div><div>' + kv('Paid on', esc(d(p.paidDate))) + '</div></div>' +
        '<div class="btnrow">' + fileBtn(p.fileId, 'Open receipt') + '</div><p class="muted">Check the amount against the bank statement. Verifying emails the student' + (o.status === 'INVOICED' ? ' to collect the Product Order Confirmation.' : '.') + '</p>' +
        fAlert(fn) + field(fn, 'note', 'Note', area(fn, 'note', 2, 'Needed if you ask for a new receipt'), '', true) +
        '<div class="btnrow">' + sbtn(fn, ic(I.check, 18, '#fff') + 'Verify payment', 'btn-navy', 'verify') + sbtn(fn, 'Ask for a new receipt', 'btn-line', 'rejectpay') + '</div>', 'next');
    });
    if (pending.length) return out;
    var st = o.status;
    if (st === 'NEW') return blk('Next step: review the request', '<p class="muted">Check the design and purpose. Approve if it can be produced under the UPSI name.</p>' + fAlert('review') +
      field('review', 'note', 'Note to the student', area('review', 'note', 2, 'Required if you don\'t approve'), '', true) +
      '<div class="btnrow">' + sbtn('review', ic(I.check, 18, '#fff') + 'Approve', 'btn-navy', 'approve') + sbtn('review', 'Don\'t approve', 'btn-line', 'reject') + '</div>', 'next');
    if (st === 'APPROVED') return blk('Next step: send the quotation', quoteForm(o, false), 'next');
    if (st === 'QUOTED') return blk('Waiting for the student', '<p class="muted">Quotation ' + esc(o.quoteNo) + ' (' + rm(o.quoteTotal) + ') was sent on ' + esc(d(o.quoteSentAt)) + '. Valid until <strong>' + esc(d(o.quoteValidUntil)) + '</strong>.</p>' +
      (A.open.quote ? quoteForm(o, true) : '<div class="btnrow"><button type="button" class="btn btn-line btn-sm" data-a="toggle" data-v="quote">Replace quotation</button></div>'));
    if (st === 'ACCEPTED') return blk('Next step: upload the invoice', '<p class="muted">' + esc(o.acceptedName) + ' accepted on ' + esc(d(o.acceptedAt)) + ' and chose <strong>' + (o.plan === 'deposit' ? '50% deposit' : 'full payment') + '</strong>.</p>' + invoiceForm(o, false), 'next');
    if (st === 'INVOICED') return blk('Waiting for payment', '<p class="muted">Invoice ' + esc(o.invoiceNo) + ' for ' + rm(o.amountDue) + ' was sent on ' + esc(d(o.invoiceSentAt)) + '. The student uploads the receipt on their order page.</p>' +
      (A.open.invoice ? invoiceForm(o, true) : '<div class="btnrow"><button type="button" class="btn btn-line btn-sm" data-a="toggle" data-v="invoice">Replace invoice</button></div>'));
    var bal = Number(o.balanceDue) > 0 ? Number(o.balanceDue) : 0;
    var balHtml = bal ? '<div class="notice-bal"><div class="row">' + ic(I.bell, 20, '#7A4B00') + '<div><strong>Balance pending: ' + rm(bal) + '</strong><span>' + (o.lastReminder ? 'Last reminder ' + esc(d(o.lastReminder)) + '. ' : '') + 'Students get an automatic email reminder every ' + esc((A.settings && A.settings.reminderDays) || '3') + ' days.</span></div></div>' +
      '<button type="button" class="btn btn-line btn-sm" data-a="remind">Send a reminder now</button></div>' : '';
    if (st === 'CONFIRMED') return blk('Payment verified', '<p class="muted">The student has been told to collect the Product Order Confirmation.</p>' + balHtml + fAlert('status') + '<div class="btnrow">' + sbtn('status', 'Mark in production', 'btn-navy', 'production') + sbtn('status', 'Mark ready for collection', 'btn-line', 'ready') + '</div>', 'next');
    if (st === 'PRODUCTION') return blk('In production', balHtml + fAlert('status') + '<div class="btnrow">' + sbtn('status', 'Mark ready for collection', 'btn-navy', 'ready') + '</div><p class="muted">The student gets an email when you mark it ready.</p>', 'next');
    if (st === 'READY') return blk('Ready for collection', balHtml + fAlert('status') + '<div class="btnrow">' + (bal ? '<button type="button" class="btn btn-navy" disabled>Mark as collected</button><span class="muted">Available once the balance is verified.</span>' : sbtn('status', 'Mark as collected', 'btn-navy', 'complete')) + '</div><p class="muted">The student was emailed that it\'s ready, and gets a reminder every ' + esc((A.settings && A.settings.reminderDays) || '3') + ' days until you mark it collected.</p>', 'next');
    if (st === 'COMPLETED') return blk('Completed', '<p class="muted">This order is complete and fully paid.</p>');
    return blk('Closed – ' + esc(O.statusLabel(st, 'en')), o.closeReason ? '<p class="muted"><strong>Reason:</strong> ' + esc(o.closeReason) + '</p>' : '');
  }
  function pageOrder(ref) {
    var D = A.detail;
    if (!D || D.order.ref !== ref) { if (!A.loading && !A.error) setTimeout(function () { loadOrder(ref); }, 0); }
    if (!D || D.order.ref !== ref) return shell('list', topbar('<a href="#/orders">Orders</a> / ' + esc(ref), esc(ref)) + (A.error ? '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div><button type="button" class="btn btn-line" data-a="reload">Try again</button>' : '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading order…</div>'));
    if (!A.settings && !A.settingsLoading) { A.settingsLoading = true; call('settingsGet').then(function (out) { A.settings = out.settings; render(); }).catch(function () {}); }
    var o = D.order, pays = D.payments || [], st = O.STATUS[o.status] || {};
    var open = OPEN.indexOf(o.status) >= 0;
    var pcard = pays.length ? blk('Payments', pays.map(function (p) {
      var k = p.status === 'Verified' ? 'ok' : p.status === 'Rejected' ? 'grey' : 'pay';
      return '<div class="doc-row"><span class="dt"><strong>' + esc({ deposit: '50% deposit', full: 'Full payment', balance: 'Balance' }[p.kind] || p.kind) + ' · ' + rm(p.amount) + '</strong><small>Paid ' + esc(d(p.paidDate)) + (p.checkedBy ? ' · checked by ' + esc(p.checkedBy) : '') + (p.note ? ' · ' + esc(p.note) : '') + '</small></span>' + O.chip(p.status, k) + fileBtn(p.fileId, 'Receipt') + '</div>';
    }).join('') + '<div class="kv-row">' + kv('Quotation total', rm(o.quoteTotal)) + kv('Paid', rm(o.paidTotal)) + kv('Balance', rm(o.balanceDue || 0)) + '</div>') : '';
    var docs = (o.quoteFileId ? '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>Quotation ' + esc(o.quoteNo) + '</strong><small>' + rm(o.quoteTotal) + ' · sent ' + esc(d(o.quoteSentAt)) + ' · valid until ' + esc(d(o.quoteValidUntil)) + '</small></span>' + fileBtn(o.quoteFileId) + '</div>' : '') +
      (o.invoiceFileId ? '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>Invoice ' + esc(o.invoiceNo) + '</strong><small>' + rm(o.amountDue) + ' due now · sent ' + esc(d(o.invoiceSentAt)) + '</small></span>' + fileBtn(o.invoiceFileId) + '</div>' : '');
    var request = '<div class="stat3 six">' + [['Product', esc(o.product)], ['Quantity', esc(o.quantity) + ' pieces'], ['Budget', rm(o.budget)], ['Needed by', esc(d(o.neededBy))], ['Purpose', esc(o.purpose)], ['Payment plan', o.plan ? (o.plan === 'deposit' ? '50% deposit' : 'Full payment') + ' (chosen)' : (o.planPref === 'deposit' ? '50% deposit' : 'Full payment') + ' (preferred)']].map(function (x) { return '<div>' + kv(x[0], x[1]) + '</div>'; }).join('') + '</div>' +
      (o.sizes ? kv('Sizes', esc(o.sizes)) : '') + (o.notes ? kv('Student\'s notes', esc(o.notes)) : '') +
      (o.bofFile && o.bofFile.id ? '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>' + esc(o.bofFile.name) + '</strong><small>Business Order Form (filled in by the student)</small></span>' + fileBtn(o.bofFile.id) + '</div>' : '') +
      (o.designFiles || []).map(function (f) { return '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>' + esc(f.name) + '</strong><small>Design file</small></span>' + fileBtn(f.id) + '</div>'; }).join('') +
      (o.reviewedBy ? '<p class="muted">' + (o.status === 'REJECTED' ? 'Not approved' : 'Approved') + ' by ' + esc(o.reviewedBy) + (o.reviewNote ? ' – ' + esc(o.reviewNote) : '') + '</p>' : '');
    var nf = form('notes'); if (nf.v.ref !== o.ref) { nf.v = { ref: o.ref, pic: o.pic || '', adminNotes: o.adminNotes || '' }; }
    var acts = (D.activity || []).map(function (a) { return '<li' + (/FAILED/.test(a.action) ? ' class="act-fail"' : '') + '><span class="adot"></span><span class="at"><strong>' + esc(a.action) + '</strong><small>' + esc(a.who) + (a.detail ? ' · ' + esc(a.detail) : '') + (String(a.public) === 'true' ? '' : ' · admins only') + '</small></span><span class="aw">' + esc(d(a.time)) + '</span></li>'; }).join('');
    var body = topbar('<a href="#/orders">Orders</a> / ' + esc(o.ref), esc(o.ref) + ' ' + O.chip(O.statusLabel(o.status, 'en'), st.kind),
      '<button type="button" class="btn btn-line btn-sm" data-a="resend" title="Send the student the email for the current status again">' + ic(I.bell, 16) + 'Resend email</button><button type="button" class="btn btn-line btn-sm" data-a="copylink">' + ic(I.link, 16) + 'Copy student\'s link</button><button type="button" class="btn btn-line btn-sm" data-a="reload">Refresh</button>') +
      (st.step >= 0 ? '<div class="card a-blk">' + O.tracker(o.status, 'en') + '</div>' : '') +
      '<div class="track-grid"><div class="stack" style="gap:20px">' + nextStep(o, pays) + pcard + (docs ? blk('Quotation and invoice', docs) : '') + blk('Request and design', request) + '</div>' +
      '<aside class="stack" style="gap:20px">' + blk('Student', kv('Name', esc(o.name)) + kv('Matric / staff no.', esc(o.matric)) + kv('Organisation', esc(o.org) + (o.position ? ' · ' + esc(o.position) : '')) +
        kv('Phone', '<a href="tel:' + esc(String(o.phone).replace(/[^\d+]/g, '')) + '">' + esc(o.phone) + '</a>') + kv('Email', '<a href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a>') + kv('Submitted', esc(d(o.created))), 'kvs') +
      blk('PIC and notes', '<form data-af="notes" class="stack" style="gap:12px">' + field('notes', 'pic', 'Assigned PIC', inp('notes', 'pic', 'text', ' placeholder="Name of the PIC"')) + field('notes', 'adminNotes', 'Internal notes', area('notes', 'adminNotes', 3, 'Only admins see this')) + sbtn('notes', 'Save', 'btn-line') + '</form>') +
      blk('Activity', acts ? '<ol class="acts">' + acts + '</ol>' : '<p class="muted">No activity yet.</p>') +
      (open ? blk('Cancel order', '<p class="muted">Use only if MPP Inc can\'t go ahead. The student is emailed the reason.</p>' + (A.open.cancel ? fAlert('cancel') + field('cancel', 'note', 'Reason for the student', area('cancel', 'note', 2)) + '<div class="btnrow">' + sbtn('cancel', 'Cancel this order', 'btn-red', 'cancel') + '<button type="button" class="btn btn-line btn-sm" data-a="toggle" data-v="cancel">Keep order</button></div>' : '<button type="button" class="linkbtn danger" data-a="toggle" data-v="cancel">Cancel this order…</button>')) : '') +
      '</aside></div>';
    return shell('list', body);
  }

  /* ---------------------------------------------------------------- settings */
  var SETTINGS = [['collectPoint', 'Collection point', 'Where students collect the Product Order Confirmation and their order.'], ['collectHours', 'Opening hours', ''], ['mapsLink', 'Google Maps link', 'Optional'],
    ['reviewTime_en', 'Review time (English)', 'Shown to students, e.g. "within a week".'], ['reviewTime_ms', 'Review time (Malay)', 'e.g. "dalam tempoh seminggu".'],
    ['quoteValidDays', 'Quotation valid for (days)', 'Default when you upload a quotation.'], ['reminderDays', 'Remind about unpaid balance every (days)', 'Email reminders for 50% deposit orders.']];
  function pageSettings() {
    var F = form('settings');
    if (!A.settings && !A.settingsLoading) { A.settingsLoading = true; call('settingsGet').then(function (out) { A.settings = out.settings; A.settingsLoading = false; render(); }).catch(function (err) { A.settingsLoading = false; A.error = errText(err); render(); }); }
    if (A.settings && !F.v._loaded) { SETTINGS.forEach(function (s) { F.v[s[0]] = A.settings[s[0]] || ''; }); F.v._loaded = true; }
    var body = topbar('Admin / Settings', 'Settings') + settingsTabs('orders') + (P().super ? '' : viewOnly('change order settings')) + '<p class="muted">Shown to students on the website and in emails. Bank details are not stored here – they appear on the quotation and invoice PDFs you upload.</p>';
    if (A.settings) {
      var hasBof = !!A.settings.bofFileId;
      if (P().super) body += '<section class="card a-blk"><h2>Business Order Form (blank)</h2><p class="muted">Students download this in step 1 of Request a Quote. When the format changes, upload the newest PDF here – the website uses it straight away.</p>' +
        (hasBof ? '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>' + esc(A.settings.bofFileName || 'Business Order Form') + '</strong><small>Updated ' + esc(A.settings.bofUpdated || '') + '</small></span><button type="button" class="btn btn-line btn-sm" data-a="bofopen">' + ic(I.doc, 16) + 'Open</button></div>' : '<p class="muted"><strong>Not uploaded yet.</strong> Until you upload it, the website uses the link in the content Sheet (Documents tab), if there is one.</p>') +
        '<form data-af="bofup" class="stack" style="gap:14px" novalidate>' + fAlert('bofup') + pdfBox('bofup', hasBof ? 'Upload a newer version' : 'Upload the form', 'PDF, up to ' + MAXMB + ' MB.') + '<div class="btnrow">' + sbtn('bofup', ic(I.up, 18) + (hasBof ? 'Replace the form' : 'Upload the form'), 'btn-navy') + '</div></form></section>';
    }
    body += !A.settings ? '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading…</div>' : !P().super ? blk('Current order settings', SETTINGS.map(function (x) { return kv(x[1], esc(A.settings[x[0]] || '–')); }).join(''), 'kvs') : '<form class="card pay-form" data-af="settings" novalidate>' + fAlert('settings') + '<div class="fields">' +
      SETTINGS.map(function (s) { return field('settings', s[0], s[1], inp('settings', s[0], /Days$/.test(s[0]) ? 'number' : s[0] === 'mapsLink' ? 'url' : 'text', /Days$/.test(s[0]) ? ' min="1" step="1"' : ''), s[2], s[0] === 'collectPoint'); }).join('') +
      '</div>' + sbtn('settings', ic(I.check, 18, '#fff') + 'Save settings', 'btn-navy') + '</form>';
    return shell('settings', body);
  }

  /* ---------------------------------------------------------------- MPP4U (welfare) */
  var WST = { NEW: ['New', 'new'], REVIEW: ['Under review', 'action'], APPROVED: ['Approved', 'ok'], REJECTED: ['Not approved', 'grey'] };
  var WLBL = { inc: { sponsor: 'Scholarship / loan sponsor', family: 'Family contribution', work: 'Part-time work', other: 'Other income' },
    exp: { food: 'Food', transport: 'Transport', rent: 'Rent / college fees', phone: 'Phone / internet', study: 'Study materials', other: 'Other expenses' },
    rel: { sibling: 'Sibling', child: 'Child', grandparent: 'Grandparent', other: 'Other', father: 'Father', mother: 'Mother', guardian: 'Guardian', spouse: 'Spouse' },
    mar: { single: 'Single', married: 'Married', other: 'Other' } };
  function loadW() {
    A.wLoading = true; A.error = ''; render();
    call('wList').then(function (out) { A.wList = out.apps; A.wInfo = out.info; A.wLoading = false; render(); }).catch(function (err) { A.wLoading = false; A.error = errText(err); render(); });
  }
  function wChip(a) { var s = WST[a.status] || [a.status, 'grey']; return O.chip(s[0] + (a.status === 'APPROVED' && a.approvedAmount ? ' · ' + rm(a.approvedAmount) : ''), s[1]); }
  function pageW(v) {
    if (v.ref) return pageWDetail(v.ref);
    if (!A.wList && !A.wLoading && !A.error) setTimeout(loadW, 0);
    var head = topbar('Admin / MPP4U', 'MPP4U applications', '<button type="button" class="btn btn-line btn-sm" data-a="wreload">Refresh</button><a class="btn btn-line btn-sm" href="index.html#/mpp4u" target="_blank" rel="noopener">' + ic(I.ext, 16) + 'View MPP4U page</a>');
    if (A.error) return shell('mpp4u', head + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div><button type="button" class="btn btn-line" data-a="wreload">Try again</button>');
    if (!A.wList) return shell('mpp4u', head + '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading applications…</div>');
    var all = A.wList, f = A.wFilter || 'open';
    var approved = all.filter(function (a) { return a.status === 'APPROVED'; }).reduce(function (s, a) { return s + (Number(a.approvedAmount) || 0); }, 0);
    var kpis = '<div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))">' + [['NEW', 'New applications', 'new'], ['REVIEW', 'Under review', 'action']].map(function (k) {
      return '<button type="button" class="kpi ' + k[2] + '" data-a="wfilter" data-v="' + k[0] + '" aria-pressed="' + (f === k[0]) + '"><strong>' + all.filter(function (a) { return a.status === k[0]; }).length + '</strong><span>' + k[1] + '</span></button>'; }).join('') +
      '<div class="kpi ok" style="cursor:default"><strong>' + rm(approved) + '</strong><span>Approved via the website</span></div><button type="button" class="kpi pay" data-a="wfilter" data-v="all" aria-pressed="' + (f === 'all') + '"><strong>' + all.length + '</strong><span>All applications</span></button></div>';
    var tabs = '<div class="pills" role="group" aria-label="Show">' + [['open', 'Open'], ['all', 'All'], ['APPROVED', 'Approved'], ['REJECTED', 'Not approved']].map(function (t) { return '<button type="button" class="pill" data-a="wfilter" data-v="' + t[0] + '" aria-pressed="' + (f === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var q = (A.wq || '').toLowerCase();
    var shown = all.filter(function (a) { return f === 'all' ? true : f === 'open' ? (a.status === 'NEW' || a.status === 'REVIEW') : a.status === f; })
      .filter(function (a) { return !q || [a.ref, a.name, a.matric].join(' ').toLowerCase().indexOf(q) >= 0; });
    var table = shown.length ? '<table class="otable"><thead><tr><th>Reference</th><th>Student</th><th>Requested</th><th>Status</th><th><span class="sr-only">Open</span></th></tr></thead><tbody>' + shown.map(function (a) {
      var open = a.status === 'NEW' || a.status === 'REVIEW';
      return '<tr><td data-l="Reference"><a href="#/mpp4u/' + encodeURIComponent(a.ref) + '"><strong>' + esc(a.ref) + '</strong></a><small>' + esc(d(a.created)) + '</small></td><td data-l="Student"><strong>' + esc(a.name) + '</strong><small>' + esc(a.matric) + '</small></td>' +
        '<td data-l="Requested">' + rm(a.amount) + '</td><td data-l="Status">' + wChip(a) + '</td><td class="go"><a class="btn btn-sm ' + (open ? 'btn-navy' : 'btn-line') + '" href="#/mpp4u/' + encodeURIComponent(a.ref) + '">' + (open ? 'Review' : 'View') + '</a></td></tr>';
    }).join('') + '</tbody></table>' : '<p class="empty">' + (all.length ? 'No applications match.' : 'No applications yet. Applications from the MPP4U page appear here.') + '</p>';
    var F = form('winfo'), i = A.wInfo || {};
    if (!F.v._init) { F.v = { _init: true, w_open: i.open === false ? 'no' : 'yes', w_period: i.period || '', w_recipients: i.recipients || '', w_total: i.total || '', w_desc_en: i.desc_en || '', w_desc_ms: i.desc_ms || '', w_elig_en: i.elig_en || '', w_elig_ms: i.elig_ms || '' }; }
    var content = '<section class="card a-blk"><div class="row-between"><div><h2>MPP4U page content</h2><span class="muted">Shown on the public MPP4U page. Update the figures whenever MPP4U gives out help.</span></div></div>' +
      '<form data-af="winfo" class="stack" style="gap:16px" novalidate>' + fAlert('winfo') + '<div class="fields three">' + field('winfo', 'w_period', 'Figures period', inp('winfo', 'w_period', 'text', ' placeholder="1 Januari hingga 3 Disember 2026"')) +
      field('winfo', 'w_recipients', 'Total recipients (students)', inp('winfo', 'w_recipients', 'number', ' min="0" step="1"')) + field('winfo', 'w_total', 'Total amount (RM)', inp('winfo', 'w_total', 'number', ' min="0" step="0.01"')) + '</div>' +
      '<div class="fields">' + field('winfo', 'w_desc_en', 'Short description (English)', area('winfo', 'w_desc_en', 3)) + field('winfo', 'w_desc_ms', 'Short description (Malay)', area('winfo', 'w_desc_ms', 3)) +
      field('winfo', 'w_elig_en', 'Who can apply – English (one per line)', area('winfo', 'w_elig_en', 3, 'Leave empty to hide this list')) + field('winfo', 'w_elig_ms', 'Who can apply – Malay (one per line)', area('winfo', 'w_elig_ms', 3)) + '</div>' +
      '<label class="check"><input type="checkbox" data-a-yes="winfo:w_open"' + (F.v.w_open !== 'no' ? ' checked' : '') + '><span>Applications are open (untick to close the form, e.g. between rounds)</span></label>' +
      '<div class="btnrow">' + sbtn('winfo', ic(I.check, 18, '#fff') + 'Save page content', 'btn-navy') + '</div></form></section>';
    if (!P().mpp4uEdit) content = '';
    return shell('mpp4u', head + kpis + '<div class="card a-table"><div class="a-tools">' + tabs + '<label class="sr-only" for="w-search">Search</label><input id="w-search" class="a-search" type="search" placeholder="Search name, matric or reference" value="' + esc(A.wq || '') + '" data-w-search></div>' + table + '</div>' + content);
  }
  function wTable(head, rows, total) {
    return '<div class="w-mini"><table class="otable static"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (c, j) { return '<td data-l="' + esc(head[j]) + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + head.length + '" class="muted">None</td></tr>') +
      (total ? '<tr class="sum"><td colspan="' + (head.length - 1) + '" style="text-align:right">Total</td><td>' + total + '</td></tr>' : '') + '</tbody></table></div>';
  }
  function sum(list, k) { return list.reduce(function (s, r) { return s + (Number(r[k]) || 0); }, 0); }
  function pageWDetail(ref) {
    var D = A.wDetail;
    if (!D || D.app.ref !== ref) {
      if (!A.wLoading && !A.error) { A.wLoading = true; setTimeout(function () { call('wGet', { ref: ref }).then(function (out) { A.wDetail = out; A.wLoading = false; render(); }).catch(function (err) { A.wLoading = false; A.error = errText(err); render(); }); }, 0); }
      return shell('mpp4u', topbar('<a href="#/mpp4u">MPP4U</a> / ' + esc(ref), esc(ref)) + (A.error ? '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div>' : '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading application…</div>'));
    }
    var a = D.app, open = a.status === 'NEW' || a.status === 'REVIEW', inc = a.income || [], exp = a.expenses || [], fam = a.family || [], par = a.parents || [];
    var F = form('wdec'); if (F.v.ref !== a.ref) F.v = { ref: a.ref, amount: Number(a.amount).toFixed(2), note: '' };
    var hh = sum(par, 'income');
    var decision = open && !P().mpp4uEdit ? viewOnly('decide MPP4U applications') : open ? blk('Decision', '<div class="stat3"><div>' + kv('Requested', '<span class="big">' + rm(a.amount) + '</span>') + '</div><div>' + kv('Parents / guardian income', rm(hh) + ' / month') + '</div><div>' + kv('Student income − expenses', rm(sum(inc, 'amount')) + ' − ' + rm(sum(exp, 'amount'))) + '</div></div>' +
        fAlert('wdec') + '<div class="fields" style="grid-template-columns:220px minmax(0,1fr)">' + field('wdec', 'amount', 'Amount approved (RM)', inp('wdec', 'amount', 'number', ' min="0" step="0.01"')) + field('wdec', 'note', 'Note to the student', area('wdec', 'note', 2, 'Required if not approved; e.g. how and when the help is given')) + '</div>' +
        '<div class="btnrow">' + sbtn('wdec', ic(I.check, 18, '#fff') + 'Approve', 'btn-navy', 'wapprove') + sbtn('wdec', 'Not approved', 'btn-line', 'wreject') + (a.status === 'NEW' ? '<button type="button" class="btn btn-line" data-a="wreview">Mark under review</button>' : '') + '</div>', 'next')
      : blk('Decision: ' + esc((WST[a.status] || [a.status])[0]), (a.status === 'APPROVED' ? kv('Amount approved', '<span class="big" style="color:#1C6B3F !important">' + rm(a.approvedAmount) + '</span>') : '') + (a.decisionNote ? kv('Note to the student', esc(a.decisionNote)) : '') + kv('Decided by', esc(a.decidedBy) + ' · ' + esc(d(a.decidedAt))));
    var acts = (D.activity || []).map(function (x) { return '<li><span class="adot"></span><span class="at"><strong>' + esc(x.action) + '</strong><small>' + esc(x.who) + (x.detail ? ' · ' + esc(x.detail) : '') + '</small></span><span class="aw">' + esc(d(x.time)) + '</span></li>'; }).join('');
    var body = topbar('<a href="#/mpp4u">MPP4U</a> / ' + esc(a.ref), esc(a.ref) + ' ' + wChip(a), '<button type="button" class="btn btn-navy btn-sm" data-a="wpdf" data-id="' + esc(a.pdfFileId || '') + '">' + ic(I.doc, 16, '#fff') + 'Download PDF</button><button type="button" class="btn btn-line btn-sm" data-a="wpdfbuild" title="Make the PDF again from the saved details">Recreate PDF</button>') +
      '<div class="track-grid"><div class="stack" style="gap:20px">' + decision +
      blk('1. Student details', '<div class="stat3 six">' + [['Name', a.name], ['Matric no.', a.matric], ['Programme / semester', a.programme + ' / ' + a.semester], ['Phone', a.phone], ['Email', a.email], ['Marital status', WLBL.mar[a.marital] || a.marital]].map(function (x) { return '<div>' + kv(x[0], esc(x[1])) + '</div>'; }).join('') + '</div>' +
        kv('Home address', esc(a.address)) + kv('UPSI friend', esc(a.friendName) + (a.friendMatric ? ' (' + esc(a.friendMatric) + ')' : '') + ' · ' + esc(a.friendPhone))) +
      blk('2. Income · 4. Expenses', '<div class="w-pair">' + wTable(['Source', 'RM / month'], inc.map(function (r) { return [(WLBL.inc[r.source] || r.source) + (r.other ? ' – ' + r.other : ''), O.money(r.amount)]; }), O.money(sum(inc, 'amount'))) +
        wTable(['Expense', 'RM'], exp.map(function (r) { return [(WLBL.exp[r.type] || r.type) + (r.other ? ' – ' + r.other : ''), O.money(r.amount)]; }), O.money(sum(exp, 'amount'))) + '</div>') +
      blk('3. Family members (dependants)', wTable(['Name', 'IC no.', 'Age', 'Relationship', 'Job / school'], fam.map(function (r) { return [r.name, r.ic, r.age, WLBL.rel[r.relation] || r.relation, r.job]; })) + '<span class="muted">Estimated cost of supporting dependants: ' + rm(a.dependCost || 0) + ' / month</span>') +
      blk('5. Parents / guardian / spouse', wTable(['Relationship', 'Name', 'IC no.', 'Phone', 'Job', 'Income (RM)'], par.map(function (r) { return [WLBL.rel[r.relation] || r.relation, r.name, r.ic, r.phone || '–', r.job || '–', O.money(r.income)]; }))) +
      blk('6. Application', kv('Amount requested', rm(a.amount)) + kv('Purpose', esc(a.purpose)) + ((a.docs || []).length ? kv('Bank statement', '<div class="btnrow">' + a.docs.map(function (f) { return '<button type="button" class="btn btn-line btn-sm" data-a="wfile" data-id="' + esc(f.id) + '">' + ic(I.doc, 16) + esc(f.name) + '</button>'; }).join('') + '</div>') : kv('Bank statement', '<span style="color:#B3261E">Not attached</span>'))) +
      '</div><aside class="stack" style="gap:20px">' + blk('Activity', acts ? '<ol class="acts">' + acts + '</ol>' : '<p class="muted">No activity yet.</p>') + '</aside></div>';
    return shell('mpp4u', body);
  }
  function wAct(action, payload, okMsg, validate) {
    var F = form('wdec'); F.err = validate ? validate(F) : {};
    if (Object.keys(F.err).length) { F.msg = 'Check the highlighted fields.'; render(); focus('[aria-invalid="true"]'); return; }
    F.status = 'sending'; F.msg = ''; render();
    call('wDecide', Object.assign({ ref: A.wDetail.app.ref }, payload(F))).then(function (out) { A.wDetail = out; A.wList = null; delete A.forms.wdec; toast(okMsg); })
      .catch(function (err) { F.status = 'idle'; F.msg = errText(err); render(); focus('#a-alert'); });
  }

  /* ---------------------------------------------------------------- catalogue (content Sheet) */
  var CAT = {
    Products: { title: 'Products', add: 'Add product', note: 'The products shown in the Catalogue. Lower "order" numbers show first.', cols: [
      ['name_en', 'Name (English)', 'text', '', true], ['name_ms', 'Name (Malay)', 'text', '', true], ['desc_en', 'Description (English)', 'area'], ['desc_ms', 'Description (Malay)', 'area'],
      ['price_from', '"From" price (RM)', 'money', 'Leave empty to show "Price on request".'],
      ['prices', '"View prices" button opens', 'select', '', false, [['', 'Nothing – show "How to order" instead'], ['jersey', 'Jersey price list'], ['corporate', 'Corporate price list']]],
      ['image', 'Photo', 'image'], ['order', 'Order on the page', 'number', 'Lower numbers show first.'], ['show', 'Show on the website', 'yesno']] },
    Jersey_Prices: { title: 'Jersey prices', add: 'Add row', note: 'One row per collar style and fabric. Prices are per piece in RM.', cols: [
      ['collar_en', 'Collar (English)', 'text', '', true], ['collar_ms', 'Collar (Malay)', 'text'], ['fabric', 'Fabric', 'text', '', true],
      ['short_sleeve', 'Short sleeve (RM)', 'money'], ['long_sleeve', 'Long sleeve (RM)', 'money'], ['muslimah', 'Muslimah (RM)', 'money']] },
    Corporate_Prices: { title: 'Corporate prices', add: 'Add type', note: 'Prices are per piece in RM.', cols: [
      ['type_en', 'Type (English)', 'text', '', true], ['type_ms', 'Type (Malay)', 'text'], ['desc_en', 'Description (English)', 'area'], ['desc_ms', 'Description (Malay)', 'area'],
      ['men', 'Men (RM)', 'money'], ['women', 'Women (RM)', 'money'], ['min_qty', 'Minimum quantity', 'number']] },
    Committee: { title: 'Organisation Chart', add: 'Add member', hidden: true, note: '', cols: [
      ['name_en', 'Name', 'text', '', true], ['name_ms', 'Name (Malay, if different)', 'text'], ['role_en', 'Position (English)', 'text', '', true], ['role_ms', 'Position (Malay)', 'text'],
      ['level', 'Level', 'select', '', true, [['leader', 'Top leadership'], ['manager', 'Manager'], ['member', 'Member']]], ['reports_to', 'Reports to', 'text', 'For members: the name of their manager, exactly as written.'],
      ['photo', 'Photo', 'image'], ['order', 'Order on the page', 'number', 'Lower numbers show first.'], ['show', 'Show on the website', 'yesno', 'Show this person on the About page']] },
    Add_ons: { title: 'Add-ons', add: 'Add item', note: 'Extra charges shown under the price lists.', cols: [
      ['group', 'Group', 'select', '', true, [['size', 'Size surcharge (3XL and up)'], ['jersey', 'Jersey add-on'], ['corporate', 'Corporate add-on']]],
      ['item_en', 'Item (English)', 'text', '', true], ['item_ms', 'Item (Malay)', 'text'], ['price', 'Price (RM)', 'money']] }
  };
  function driveId(u) { var s = String(u || '').trim(), m = s.match(/\/d\/([\w-]{10,})/) || s.match(/[?&]id=([\w-]{10,})/); return m ? m[1] : /^[\w-]{25,}$/.test(s) ? s : ''; }
  function imgSrc(u) { var id = driveId(u); return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w400' : String(u || ''); }
  function colsFor(tab) {
    var spec = CAT[tab], known = spec.cols.map(function (c) { return c[0]; });
    var extra = ((A.cat && A.cat[tab] && A.cat[tab].headers) || []).filter(function (h) { return h && known.indexOf(h) < 0; }).map(function (h) { return [h, h, 'text']; });
    return spec.cols.concat(extra).filter(function (c) { return !A.cat || !A.cat[tab] || !A.cat[tab].headers.length || A.cat[tab].headers.indexOf(c[0]) >= 0; });
  }
  function loadCat() {
    A.catLoading = true; A.error = ''; render();
    call('catGet').then(function (out) { A.cat = out.tabs; A.catUrl = out.sheetUrl; A.catLoading = false; render(); }).catch(function (err) { A.catLoading = false; A.error = errText(err); render(); });
  }
  function isShown(r) { return !/^(no|false|hide|hidden|0)$/i.test(String(r.show || '').trim()); }
  function pageCatalogue(v) {
    if (!A.cat && !A.catLoading && !A.error) setTimeout(loadCat, 0);
    var tab = v.tab, spec = CAT[tab];
    var tabs = '<div class="pills cat-tabs" role="tablist" aria-label="Catalogue tables">' + Object.keys(CAT).filter(function (t) { return !CAT[t].hidden; }).map(function (t) { return '<a class="pill" role="tab" href="#/catalogue/' + t + '" aria-selected="' + (t === tab) + '" aria-pressed="' + (t === tab) + '">' + CAT[t].title + '</a>'; }).join('') + '</div>';
    var head = topbar('Admin / Catalogue', 'Catalogue', '<button type="button" class="btn btn-line btn-sm" data-a="catreload">Refresh</button>' + (A.catUrl ? '<a class="btn btn-line btn-sm" href="' + esc(A.catUrl) + '" target="_blank" rel="noopener">' + ic(I.ext, 16) + 'Open content Sheet</a>' : ''));
    var info = '<div class="notice-wait">' + ic(I.info, 20, '#0E3A5C') + '<span>Changes are saved to the website content Google Sheet and show on the website within a minute or two (visitors may need to refresh). You can still edit the Sheet directly as well.</span></div>';
    if (A.error) return shell('catalogue', head + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div><button type="button" class="btn btn-line" data-a="catreload">Try again</button>');
    if (!A.cat) return shell('catalogue', head + tabs + '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading the catalogue…</div>');
    var T = A.cat[tab];
    if (T.missing) return shell('catalogue', head + tabs + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>The content Sheet has no "' + esc(tab) + '" tab.</span></div>');
    if (v.row) return shell('catalogue', head + tabs + (P().edit ? catEdit(tab, v.row) : viewOnly('edit the catalogue')));
    var rows = T.rows.slice(), cols = colsFor(tab), list;
    if (tab === 'Products') {
      rows.sort(function (a, b) { return (parseFloat(a.order) || 999) - (parseFloat(b.order) || 999); });
      list = '<div class="prod-grid">' + rows.map(function (r) {
        return '<article class="card prod-card' + (isShown(r) ? '' : ' hidden-prod') + '"><div class="pimg">' + (r.image ? '<img src="' + esc(imgSrc(r.image)) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : ic(I.img, 32, '#8A97A6')) + '</div>' +
          '<div class="pbody"><div class="row-between"><h3>' + esc(r.name_en || '(no name)') + '</h3>' + O.chip(isShown(r) ? 'Shown' : 'Hidden', isShown(r) ? 'ok' : 'grey') + '</div><small>' + esc(r.name_ms) + '</small>' +
          '<span class="pprice">' + (String(r.price_from).trim() ? 'From RM ' + esc(O.money(r.price_from)) : 'Price on request') + '</span><span class="muted">Order: ' + esc(r.order || '–') + '</span>' +
          '<div class="btnrow"><a class="btn btn-navy btn-sm" href="#/catalogue/Products/' + r._row + '">Edit</a><button type="button" class="btn btn-line btn-sm" data-a="catshow" data-row="' + r._row + '">' + (isShown(r) ? 'Hide' : 'Show') + '</button>' +
          '<button type="button" class="btn btn-line btn-sm danger-btn" data-a="catdel" data-tab="Products" data-row="' + r._row + '">' + ic(I.trash, 16) + 'Delete</button></div></div></article>';
      }).join('') + '</div>';
    } else {
      var lc = cols.filter(function (c) { return c[2] !== 'area'; });
      list = '<div class="card a-table">' + (rows.length ? '<table class="otable"><thead><tr>' + lc.map(function (c) { return '<th>' + esc(c[1]) + '</th>'; }).join('') + '<th><span class="sr-only">Actions</span></th></tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + lc.map(function (c) { var val = r[c[0]]; if (c[2] === 'money' && String(val).trim()) val = O.money(val); if (c[2] === 'select') { var o = (c[5] || []).filter(function (x) { return x[0] === r[c[0]]; })[0]; if (o) val = o[1]; } return '<td data-l="' + esc(c[1]) + '">' + esc(val) + '</td>'; }).join('') +
          '<td class="go"><span class="btnrow" style="justify-content:flex-end"><a class="btn btn-line btn-sm" href="#/catalogue/' + tab + '/' + r._row + '">Edit</a><button type="button" class="btn btn-line btn-sm danger-btn" data-a="catdel" data-tab="' + tab + '" data-row="' + r._row + '" aria-label="Delete">' + ic(I.trash, 16) + '</button></span></td></tr>';
      }).join('') + '</tbody></table>' : '<p class="empty">No rows yet.</p>') + '</div>';
    }
    if (!P().edit) return shell('catalogue', head + tabs + viewOnly('edit the catalogue') + '<div class="ro">' + list + '</div>');
    return shell('catalogue', head + tabs + info + '<div class="row-between"><p class="muted" style="margin:0">' + esc(spec.note) + '</p><a class="btn btn-red btn-sm" href="#/catalogue/' + tab + '/new">' + ic(I.plus, 16, '#fff') + esc(spec.add) + '</a></div>' + list);
  }
  function listHref(tab) { return tab === 'Committee' ? '#/org' : '#/catalogue/' + tab; }
  function catRow(tab, row) { return (A.cat[tab].rows || []).filter(function (r) { return String(r._row) === String(row); })[0]; }
  function catEdit(tab, row) {
    var isNew = row === 'new', r = isNew ? null : catRow(tab, row), fn = 'cat-' + tab + '-' + row, F = form(fn);
    if (!isNew && !r) return '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>This row no longer exists. <a href="#/catalogue/' + tab + '">Back to the list</a></span></div>';
    var cols = colsFor(tab);
    if (!F.v._init) {
      cols.forEach(function (c) { F.v[c[0]] = r ? r[c[0]] : ''; });
      if (isNew && tab === 'Products') { F.v.show = 'yes'; F.v.order = String((A.cat.Products.rows || []).reduce(function (m, x) { return Math.max(m, parseFloat(x.order) || 0); }, 0) + 1); }
      if (isNew && tab === 'Add_ons') F.v.group = 'jersey';
      if (isNew && tab === 'Committee') { F.v.show = 'yes'; F.v.level = 'member'; F.v.order = String((A.cat.Committee.rows || []).reduce(function (m, x) { return Math.max(m, parseFloat(x.order) || 0); }, 0) + 1); }
      F.v._init = true;
    }
    var fields = cols.map(function (c) {
      var name = c[0], type = c[2] || 'text', hint = c[3] || '', ctl;
      if (type === 'area') ctl = area(fn, name, 3);
      else if (type === 'select') ctl = '<select id="af-' + fn + '-' + name + '" data-f="' + fn + ':' + name + '">' + (c[5] || []).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(F.v[name]) === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
      else if (type === 'yesno') { ctl = '<label class="check"><input type="checkbox" data-a-yes="' + fn + ':' + name + '"' + (isShown({ show: F.v[name] }) ? ' checked' : '') + '><span>' + esc(c[3] || 'Show this product in the Catalogue') + '</span></label>'; hint = ''; }
      else if (type === 'image') {
        var up = form(fn).status === 'uploading';
        ctl = '<div class="img-field"><div class="pimg big">' + (F.v[name] ? '<img src="' + esc(imgSrc(F.v[name])) + '" alt="Current photo" onerror="this.style.display=\'none\'">' : ic(I.img, 32, '#8A97A6')) + '</div><div class="stack" style="gap:10px;flex:1;min-width:0">' +
          '<label class="btn btn-line btn-sm" for="af-' + fn + '-upload" style="align-self:flex-start">' + (up ? '<span class="spin dark" aria-hidden="true"></span>Uploading…' : ic(I.up, 16) + 'Upload a photo') + '</label><input class="sr-only" id="af-' + fn + '-upload" type="file" accept="image/jpeg,image/png,image/webp" data-acat-img="' + fn + ':' + name + '"' + (up ? ' disabled' : '') + '>' +
          '<span class="hint">JPG, PNG or WebP, up to ' + MAXMB + ' MB. A square photo with a plain background looks best.</span>' +
          '<label class="hint" for="af-' + fn + '-' + name + '">Or paste a Google Drive link, file ID or file path</label>' + inp(fn, name, 'text', ' placeholder="https://drive.google.com/file/d/…"') + '</div></div>';
        hint = '';
      }
      else ctl = inp(fn, name, type === 'money' || type === 'number' ? 'number' : 'text', type === 'money' ? ' step="0.01" min="0" inputmode="decimal"' : type === 'number' ? ' step="1" inputmode="numeric"' : '');
      var wide = type === 'area' || type === 'image' || type === 'yesno';
      return field(fn, name, c[1] + (c[4] ? '' : ''), ctl, hint, wide);
    }).join('');
    return '<form class="card pay-form" data-af="' + fn + '" data-cat="' + tab + ':' + row + '" novalidate><div class="row-between"><h2 style="font-size:22px">' + (isNew ? esc(CAT[tab].add) : 'Edit ' + esc(r.name_en || r.collar_en || r.type_en || r.item_en || 'row')) + '</h2><a href="#/catalogue/' + tab + '" class="btn btn-line btn-sm">' + ic(I.back, 16) + 'Back to ' + esc(CAT[tab].title) + '</a></div>' +
      fAlert(fn) + '<div class="fields">' + fields + '</div><div class="btnrow">' + sbtn(fn, ic(I.check, 18, '#fff') + (isNew ? 'Add' : 'Save changes'), 'btn-navy') + '<a class="btn btn-line" href="#/catalogue/' + tab + '">Cancel</a>' +
      (isNew ? '' : '<button type="button" class="linkbtn danger" data-a="catdel" data-tab="' + tab + '" data-row="' + row + '">Delete this row</button>') + '</div></form>';
  }
  function matchOf(tab, row) { var r = catRow(tab, row), m = {}; if (r) A.cat[tab].headers.forEach(function (h) { m[h] = r[h]; }); return m; }
  function saveCat(fn, tab, row) {
    var F = form(fn), cols = colsFor(tab), e = {}, vals = {};
    cols.forEach(function (c) {
      var v = String(F.v[c[0]] == null ? '' : F.v[c[0]]).trim();
      if (c[4] && !v) e[c[0]] = 'Fill in this field.';
      if (c[2] === 'money' && v && !(parseFloat(v) >= 0)) e[c[0]] = 'Enter an amount, like 25.00.';
      if (c[2] === 'money' && v) v = parseFloat(v).toFixed(2);
      vals[c[0]] = v;
    });
    F.err = e;
    if (Object.keys(e).length) { F.msg = 'Check the highlighted fields.'; render(); focus('[aria-invalid="true"]'); return; }
    F.status = 'sending'; F.msg = ''; render();
    call('catSave', { tab: tab, row: row === 'new' ? '' : row, values: vals, match: row === 'new' ? null : matchOf(tab, row) }).then(function (out) {
      A.cat = out.tabs; delete A.forms[fn]; location.hash = listHref(tab); toast(row === 'new' ? 'Added. It shows on the website within a minute or two.' : 'Saved. Changes show on the website within a minute or two.');
    }).catch(function (err) { F.status = 'idle'; F.msg = errText(err); render(); focus('#a-alert'); });
  }

  /* ---------------------------------------------------------------- permissions */
  function P() { return (A.me && A.me.perms) || { edit: true, mpp4u: true, mpp4uEdit: true, super: true }; }
  function viewOnly(what) { return '<div class="notice-wait">' + ic(I.eye, 20, '#0E3A5C') + '<span>View only – your admin role (' + esc((A.me && A.me.roleLabel) || '') + ') can\'t ' + what + '. Ask a Super Admin if you need this.</span></div>'; }

  /* ---------------------------------------------------------------- dashboard */
  function loadDash() {
    A.dashLoading = true; A.error = ''; render();
    call('dash').then(function (out) { A.dash = out; if (out.me) { A.me = out.me; saveSess(); } A.dashLoading = false; render(); }).catch(function (err) { A.dashLoading = false; A.error = errText(err); render(); });
  }
  function pageDash() {
    if (!A.dash && !A.dashLoading && !A.error) setTimeout(loadDash, 0);
    var hr = new Date().getHours(), hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    var first = String((A.me && A.me.name) || A.name || '').split(' ')[0];
    var head = topbar('Admin / Dashboard', esc(hello + (first ? ', ' + first : '')), '<button type="button" class="btn btn-line btn-sm" data-a="dashreload">Refresh</button><a class="btn btn-line btn-sm" href="index.html" target="_blank" rel="noopener">' + ic(I.ext, 16) + 'View website</a>');
    var boot = A.me && A.me.bootstrap ? '<div class="form-alert" role="status" style="background:#FEF7E0;border-color:#F0C878;color:#5B4A12">' + ic(I.info, 20, '#7A4B00') + '<span><strong>You signed in with the shared password.</strong> Add each admin with their own email in <a href="#/settings/admins">Settings → Admins &amp; Access</a> – start with yourself as Super Admin. Once the first account exists, the shared password stops working.</span></div>' : '';
    if (A.error) return shell('dash', head + boot + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div>');
    if (!A.dash) return shell('dash', head + boot + '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading…</div>');
    var D = A.dash, c = D.counts;
    var kpi = function (n, l, k, href) { return '<a class="kpi ' + k + '" href="' + href + '" style="text-decoration:none"><strong>' + n + '</strong><span>' + l + '</span></a>'; };
    var kpis = '<div class="kpis">' + kpi(c.todo, 'Need action now', 'pay', '#/orders') + kpi(c.open, 'Open orders', 'new', '#/orders') + kpi('RM ' + Math.round(c.paidMonth).toLocaleString('en-MY'), 'Paid this month', 'ok', '#/orders') +
      (c.mpp4u === null ? '' : kpi(c.mpp4u, 'MPP4U to review', 'action', '#/mpp4u')) + kpi('RM ' + Math.round(c.balances).toLocaleString('en-MY'), 'Balances pending', 'nego', '#/orders') + '</div>';
    var icon = { pay: I.doc, new: I.inbox, action: I.up };
    var todo = D.todo.length ? D.todo.map(function (t) { return '<div class="doc-row"><span class="dicon">' + ic(icon[t.kind] || I.inbox, 20, '#0E3A5C') + '</span><span class="dt"><strong>' + esc(t.title) + '</strong><small>' + esc(t.detail) + '</small></span>' + O.chip(t.area, 'grey') + '<a class="btn btn-navy btn-sm" href="' + esc(t.href) + '">Open</a></div>'; }).join('')
      : '<p class="muted" style="margin:0">Nothing needs your action right now.</p>';
    var quick = [['plus', 'Add a product', '#/catalogue/Products/new', P().edit], ['text', 'Edit website text', '#/pages', P().edit], ['org', 'Update the organisation chart', '#/org', P().edit],
      ['heart', 'Update MPP4U figures', '#/mpp4u', P().mpp4uEdit], ['doc', 'Upload Business Order Form', '#/settings', P().super], ['user', 'Add an admin', '#/settings/admins', P().super]]
      .filter(function (q) { return q[3]; }).map(function (q) { return '<a class="card quick" href="' + q[2] + '">' + ic(I[q[0]] || q[0], 22, '#0E7FA3') + esc(q[1]) + '</a>'; }).join('');
    var acts = D.activity.length ? '<ol class="acts">' + D.activity.map(function (x) { return '<li' + (/FAILED/.test(x.action) ? ' class="act-fail"' : '') + '><span class="adot"></span><span class="at"><strong>' + esc(x.action + (x.ref ? ' ' + x.ref : '')) + '</strong><small>' + esc(x.who) + (x.detail ? ' · ' + esc(x.detail) : '') + '</small></span><span class="aw">' + esc(d(x.time)) + '</span></li>'; }).join('') + '</ol>' : '<p class="muted">No activity yet.</p>';
    var st = D.status, ok = function (b, y, n) { return '<span style="color:' + (b ? '#1C6B3F' : '#A01D1D') + '">' + (b ? y : n) + '</span>'; };
    return shell('dash', head + boot + kpis + '<div class="track-grid"><div class="stack" style="gap:20px">' + blk('Needs your action', todo, D.todo.length ? 'next' : '') +
      (quick ? blk('Quick actions', '<div class="quick-grid">' + quick + '</div>') : '') + '</div><aside class="stack" style="gap:20px">' + blk('Recent activity', acts) +
      blk('Website status', kv('Content Sheet', ok(st.content, 'Connected', 'Can\'t open – check sharing')) + kv('Order system', ok(true, 'Connected', '')) + kv('MPP4U applications', st.mpp4uOpen ? 'Open' : 'Closed') + (st.lastContent ? kv('Last content change', esc(d(st.lastContent))) : ''), 'kvs') + '</aside></div>');
  }

  /* ---------------------------------------------------------------- Pages & Text */
  var TEXT_GROUPS = [['home', 'Home'], ['about', 'About MPP Inc'], ['cat', 'Catalogue'], ['terms', 'Terms & Conditions'], ['contact', 'Footer & contact']];
  function groupOf(key) { var g = String(key).split('.')[0]; return TEXT_GROUPS.some(function (x) { return x[0] === g; }) ? g : 'other'; }
  function pagePages(v) {
    if (!A.cat && !A.catLoading && !A.error) setTimeout(loadCat, 0);
    var groups = TEXT_GROUPS.slice(), on = v.group || 'home';
    var head = topbar('Admin / Pages &amp; Text', 'Pages &amp; Text', (A.catUrl ? '<a class="btn btn-line btn-sm" href="' + esc(A.catUrl) + '" target="_blank" rel="noopener">' + ic(I.ext, 16) + 'Open content Sheet</a>' : '') + '<a class="btn btn-line btn-sm" href="index.html#/' + ({ home: 'home', about: 'about', cat: 'catalogue', terms: 'terms', contact: 'home' }[on] || 'home') + '" target="_blank" rel="noopener">' + ic(I.eye, 16) + 'View this page</a>');
    if (A.error) return shell('pages', head + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div><button type="button" class="btn btn-line" data-a="catreload">Try again</button>');
    if (!A.cat) return shell('pages', head + '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading…</div>');
    var T = A.cat.Text || { rows: [] };
    if (T.rows.some(function (r) { return groupOf(r.key) === 'other'; })) groups.push(['other', 'Other']);
    var tabs = '<div class="pills cat-tabs" role="tablist">' + groups.map(function (g) { return '<a class="pill" role="tab" href="#/pages/' + g[0] + '" aria-selected="' + (g[0] === on) + '" aria-pressed="' + (g[0] === on) + '">' + esc(g[1]) + '</a>'; }).join('') + '</div>';
    var rows = T.rows.filter(function (r) { return groupOf(r.key) === on; }), fn = 'text-' + on, F = form(fn), ro = !P().edit;
    if (!F.v._init) { rows.forEach(function (r) { F.v['en_' + r._row] = r.en; F.v['ms_' + r._row] = r.ms; }); F.v._init = true; }
    var items = rows.map(function (r) {
      var isImg = /image|photo|img$/i.test(r.key), label = esc(r.note || r.key);
      if (isImg) {
        var up = F.status === 'uploading';
        return '<div class="card text-row img"><div class="stack" style="gap:4px"><strong>' + label + '</strong><small class="mono">' + esc(r.key) + '</small></div><div class="img-field"><div class="pimg big" style="width:240px;height:120px">' + (F.v['en_' + r._row] ? '<img src="' + esc(imgSrc(F.v['en_' + r._row])) + '" alt="" style="object-fit:cover" onerror="this.style.display=\'none\'">' : ic(I.img, 32, '#8A97A6')) + '</div>' +
          (ro ? '' : '<div class="stack" style="gap:8px;flex:1;min-width:220px"><label class="btn btn-line btn-sm" for="af-' + fn + '-up-' + r._row + '" style="align-self:flex-start">' + (up ? '<span class="spin dark" aria-hidden="true"></span>Uploading…' : ic(I.up, 16) + 'Upload a new photo') + '</label><input class="sr-only" id="af-' + fn + '-up-' + r._row + '" type="file" accept="image/jpeg,image/png,image/webp" data-acat-img="' + fn + ':en_' + r._row + '"><span class="hint">JPG or PNG, landscape, up to ' + MAXMB + ' MB.</span>' + inp(fn, 'en_' + r._row, 'text', ' placeholder="Drive link or file path"') + '</div>') + '</div></div>';
      }
      var long = String(r.en || '').length > 70 || String(r.ms || '').length > 70;
      var ctl = function (lang) { return long ? area(fn, lang + '_' + r._row, 3) : inp(fn, lang + '_' + r._row, 'text'); };
      return '<div class="card text-row"><div class="stack" style="gap:4px"><strong>' + label + '</strong><small class="mono">' + esc(r.key) + '</small></div>' +
        '<div class="field"><label for="af-' + fn + '-en_' + r._row + '">English</label>' + (ro ? '<p>' + esc(r.en) + '</p>' : ctl('en')) + '</div><div class="field"><label for="af-' + fn + '-ms_' + r._row + '">Bahasa Melayu</label>' + (ro ? '<p>' + esc(r.ms) + '</p>' : ctl('ms')) + '</div></div>';
    }).join('') || '<p class="muted">No texts in this group.</p>';
    var info = '<div class="notice-wait">' + ic(I.info, 20, '#0E3A5C') + '<span>Edit English and Malay side by side. Changes save to the website content Sheet and show on the website within a minute or two.</span></div>';
    return shell('pages', head + (ro ? viewOnly('edit website text') : '') + tabs + info + '<form class="card a-blk" data-af="' + fn + '" data-text="' + on + '" novalidate><div class="row-between"><h2>' + esc((groups.filter(function (g) { return g[0] === on; })[0] || [0, ''])[1]) + '</h2><span class="muted">' + rows.length + ' text(s)</span></div>' + fAlert(fn) + items +
      (ro ? '' : '<div class="btnrow">' + sbtn(fn, ic(I.check, 18, '#fff') + 'Save changes', 'btn-navy') + '<button type="button" class="btn btn-line" data-a="textundo" data-v="' + fn + '">Undo changes</button></div>') + '</form>');
  }
  function saveText(fn, group) {
    var F = form(fn), T = A.cat.Text, changes = [];
    T.rows.filter(function (r) { return groupOf(r.key) === group; }).forEach(function (r) {
      var en = F.v['en_' + r._row], ms = F.v['ms_' + r._row];
      if (String(en) !== String(r.en) || String(ms) !== String(r.ms)) changes.push({ row: r._row, match: matchOf('Text', r._row), values: { en: en, ms: ms } });
    });
    if (!changes.length) { toast('No changes to save.'); return; }
    F.status = 'sending'; F.msg = ''; render();
    call('textSave', { changes: changes }).then(function (out) { A.cat = out.tabs; delete A.forms[fn]; toast(changes.length + ' text(s) saved. The website updates within a minute or two.'); })
      .catch(function (err) { F.status = 'idle'; F.msg = errText(err); render(); focus('#a-alert'); });
  }

  /* ---------------------------------------------------------------- Organisation chart */
  var LEVELS = [['leader', 'Top leadership'], ['manager', 'Managers'], ['member', 'Members']];
  function pageOrg(v) {
    if (!A.cat && !A.catLoading && !A.error) setTimeout(loadCat, 0);
    var head = topbar('Admin / Organisation Chart', 'Organisation Chart', '<a class="btn btn-line btn-sm" href="index.html#/about/chart" target="_blank" rel="noopener">' + ic(I.ext, 16) + 'View on website</a>' + (P().edit ? '<a class="btn btn-red btn-sm" href="#/org/new">' + ic(I.plus, 16, '#fff') + 'Add member</a>' : ''));
    if (A.error) return shell('org', head + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div><button type="button" class="btn btn-line" data-a="catreload">Try again</button>');
    if (!A.cat) return shell('org', head + '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading…</div>');
    if (!A.cat.Committee || A.cat.Committee.missing) return shell('org', head + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>The content Sheet has no "Committee" tab.</span></div>');
    if (v.row) return shell('org', head + (P().edit ? catEdit('Committee', v.row) : viewOnly('edit the organisation chart')));
    var rows = A.cat.Committee.rows.slice().sort(function (a, b) { return (parseFloat(a.order) || 999) - (parseFloat(b.order) || 999); }), ro = !P().edit;
    var lv = LEVELS.concat(rows.some(function (r) { return !LEVELS.some(function (l) { return l[0] === r.level; }); }) ? [['', 'Other']] : []).map(function (L) {
      var ms = rows.filter(function (r) { return L[0] ? r.level === L[0] : !LEVELS.some(function (l) { return l[0] === r.level; }); });
      if (!ms.length && !L[0]) return '';
      return '<section class="card a-blk"><div class="row-between"><h2>' + esc(L[1]) + '</h2><span class="muted">' + ms.length + (ms.length === 1 ? ' person' : ' people') + '</span></div>' + (ms.length ? '<div class="prod-grid">' + ms.map(function (r, i) {
        return '<article class="card prod-card org-card' + (isShown(r) ? '' : ' hidden-prod') + '"><div class="pimg" style="width:72px;height:72px;border-radius:50%">' + (r.photo ? '<img src="' + esc(imgSrc(r.photo)) + '" alt="" style="object-fit:cover" onerror="this.style.display=\'none\'">' : ic(I.user || I.img, 30, '#8A97A6')) + '</div>' +
          '<div class="pbody"><div class="row-between"><h3>' + esc(r.name_en || r.name_ms || '(no name)') + '</h3>' + (isShown(r) ? '' : O.chip('Hidden', 'grey')) + '</div><small>' + esc(r.role_en) + (r.role_ms ? ' · ' + esc(r.role_ms) : '') + '</small>' + (r.reports_to ? '<span class="muted">Reports to ' + esc(r.reports_to) + '</span>' : '') +
          (ro ? '' : '<div class="btnrow"><a class="btn btn-navy btn-sm" href="#/org/' + r._row + '">Edit</a><button type="button" class="btn btn-line btn-sm" data-a="orgmove" data-row="' + r._row + '" data-dir="-1" aria-label="Move up"' + (rows.indexOf(r) === 0 ? ' disabled' : '') + '>' + ic(I.up2, 16) + '</button><button type="button" class="btn btn-line btn-sm" data-a="orgmove" data-row="' + r._row + '" data-dir="1" aria-label="Move down"' + (rows.indexOf(r) === rows.length - 1 ? ' disabled' : '') + '>' + ic(I.down, 16) + '</button>' +
            '<button type="button" class="btn btn-line btn-sm danger-btn" data-a="catdel" data-tab="Committee" data-row="' + r._row + '">' + ic(I.trash, 16) + 'Delete</button></div>') + '</div></article>';
      }).join('') + '</div>' : '<p class="muted">No one at this level yet.</p>') + '</section>';
    }).join('');
    return shell('org', head + (ro ? viewOnly('edit the organisation chart') : '') + '<div class="notice-wait">' + ic(I.info, 20, '#0E3A5C') + '<span>Shown on the About page in this order. Use the arrows to reorder. Changes save to the content Sheet (Committee tab).</span></div>' + lv);
  }
  function orgMove(btn) {
    var rows = A.cat.Committee.rows.slice().sort(function (a, b) { return (parseFloat(a.order) || 999) - (parseFloat(b.order) || 999); });
    var i = rows.findIndex(function (r) { return String(r._row) === btn.getAttribute('data-row'); }), j = i + parseInt(btn.getAttribute('data-dir'), 10);
    if (i < 0 || j < 0 || j >= rows.length) return;
    var a = rows[i], b = rows[j], oa = a.order || String(i + 1), ob = b.order || String(j + 1);
    if (oa === ob) { oa = String(i + 1); ob = String(j + 1); }
    btn.disabled = true;
    call('catSave', { tab: 'Committee', row: a._row, values: { order: ob }, match: matchOf('Committee', a._row) }).then(function (out) {
      A.cat = out.tabs; return call('catSave', { tab: 'Committee', row: b._row, values: { order: oa }, match: matchOf('Committee', b._row) });
    }).then(function (out) { A.cat = out.tabs; toast('Order updated.'); }).catch(function (err) { btn.disabled = false; window.alert(errText(err)); A.cat = null; loadCat(); });
  }

  /* ---------------------------------------------------------------- Settings: tabs */
  function settingsTabs(on) {
    var t = [['orders', 'Order settings', '#/settings'], ['admins', 'Admins &amp; Access', '#/settings/admins'], ['account', 'My account', '#/settings/account']].filter(function (x) { return x[0] !== 'admins' || P().super; });
    return '<div class="pills cat-tabs" role="tablist">' + t.map(function (x) { return '<a class="pill" role="tab" href="' + x[2] + '" aria-selected="' + (x[0] === on) + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</a>'; }).join('') + '</div>';
  }
  function loadAdmins() {
    A.admLoading = true; render();
    call('adminsList').then(function (out) { A.admins = out.admins; A.admLoading = false; render(); }).catch(function (err) { A.admLoading = false; A.error = errText(err); render(); });
  }
  var PERMS = [['See the dashboard and orders', 1, 1, 1], ['Handle orders: review, quotations, invoices, payments, collection', 1, 1, 0], ['Edit catalogue, Pages &amp; Text, Organisation Chart', 1, 1, 0],
    ['See MPP4U applications (IC numbers, family income)', 1, 2, 2], ['Decide MPP4U applications and edit the MPP4U page', 1, 2, 0], ['Order settings, Business Order Form', 1, 0, 0], ['Admins &amp; Access', 1, 0, 0]];
  function pageAdmins() {
    if (!P().super) return shell('settings', topbar('Admin / Settings', 'Settings') + settingsTabs('admins') + viewOnly('manage admins'));
    if (!A.admins && !A.admLoading && !A.error) setTimeout(loadAdmins, 0);
    var head = topbar('Admin / Settings', 'Settings') + settingsTabs('admins');
    if (A.error) return shell('settings', head + '<div class="form-alert" role="alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(A.error) + '</span></div>');
    var temp = A.temp ? '<div class="form-alert" role="status" style="background:#E7F6EC;border-color:#9BD3AE;color:#134D2D">' + ic(I.key, 20, '#1C6B3F') + '<span><strong>Temporary password for ' + esc(A.temp.name) + ': <code class="temp">' + esc(A.temp.pw) + '</code></strong><br>' + (A.temp.mailed ? 'It was also emailed to them.' : '<b>The email could not be sent</b> – give it to them yourself.') + ' They must choose their own password when they first sign in. This is shown only once.</span></div>' : '';
    var list = !A.admins ? '<div class="card load-card"><span class="spin dark" aria-hidden="true"></span>Loading…</div>' : '<div class="card a-table"><div class="a-tools"><h2 style="font-size:18px;flex-grow:1">People with access</h2><span class="muted">' + A.admins.length + (A.admins.length === 1 ? ' person' : ' people') + ' · only Super Admins see this page</span></div>' +
      (A.admins.length ? '<table class="otable"><thead><tr><th>Name</th><th>Role</th><th>MPP4U access</th><th>Status</th><th>Last sign-in</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' + A.admins.map(function (a) {
        var me = A.me && A.me.email && A.me.email.toLowerCase() === String(a.email).toLowerCase();
        var st = a.status === 'disabled' ? O.chip('Disabled', 'grey') : a.status === 'must_change' ? O.chip('Must change password', 'action') : O.chip('Active', 'ok');
        return '<tr><td data-l="Name"><strong>' + esc(a.name) + (me ? ' (you)' : '') + '</strong><small>' + esc(a.email) + '</small></td>' +
          '<td data-l="Role"><select data-admrole="' + esc(a.email) + '" aria-label="Role for ' + esc(a.name) + '">' + ['super', 'editor', 'viewer'].map(function (r) { return '<option value="' + r + '"' + (a.role === r ? ' selected' : '') + '>' + { super: 'Super Admin', editor: 'Editor', viewer: 'Viewer' }[r] + '</option>'; }).join('') + '</select></td>' +
          '<td data-l="MPP4U access">' + (a.role === 'super' ? O.chip('Yes', 'ok') : '<label class="check" style="min-height:0"><input type="checkbox" data-admmpp="' + esc(a.email) + '"' + (a.mpp4u ? ' checked' : '') + '><span>' + (a.mpp4u ? 'Yes' : 'No') + '</span></label>') + '</td>' +
          '<td data-l="Status">' + st + '</td><td data-l="Last sign-in">' + esc(a.lastLogin ? d(a.lastLogin) : 'Never') + '</td>' +
          '<td class="go"><span class="btnrow" style="justify-content:flex-end"><button type="button" class="btn btn-line btn-sm" data-a="admreset" data-email="' + esc(a.email) + '">' + ic(I.key, 16) + 'Reset password</button>' +
          (me ? '' : '<button type="button" class="btn btn-line btn-sm" data-a="admtoggle" data-email="' + esc(a.email) + '" data-dis="' + (a.status === 'disabled' ? '0' : '1') + '">' + (a.status === 'disabled' ? 'Enable' : 'Disable') + '</button>') + '</span></td></tr>';
      }).join('') + '</tbody></table>' : '<p class="empty">No admin accounts yet – add yourself first, as Super Admin.</p>') + '</div>';
    var mark = function (v) { return v === 1 ? '<span style="color:#1C6B3F;font-weight:700">✓</span>' : v === 2 ? '<span class="ochip action">If ticked</span>' : '<span class="muted">–</span>'; };
    var ptab = '<table class="otable static"><thead><tr><th>Permission</th><th>Super Admin</th><th>Editor</th><th>Viewer</th></tr></thead><tbody>' + PERMS.map(function (p) { return '<tr><td>' + p[0] + '</td><td>' + mark(p[1]) + '</td><td>' + mark(p[2]) + '</td><td>' + mark(p[3]) + '</td></tr>'; }).join('') + '</tbody></table>';
    var F = form('admnew'); if (!F.v.role) F.v.role = A.admins && !A.admins.length ? 'super' : 'editor';
    var add = '<form class="card a-blk" data-af="admnew" novalidate><h2>Add an admin</h2>' + fAlert('admnew') + '<div class="fields" style="border:0;padding:0">' + field('admnew', 'name', 'Full name', inp('admnew', 'name', 'text', ' autocomplete="off"')) +
      field('admnew', 'email', 'Email', inp('admnew', 'email', 'email', ' autocomplete="off"'), 'They sign in with this email.') +
      field('admnew', 'role', 'Role', '<select id="af-admnew-role" data-f="admnew:role">' + ['super', 'editor', 'viewer'].map(function (r) { return '<option value="' + r + '"' + (F.v.role === r ? ' selected' : '') + '>' + { super: 'Super Admin', editor: 'Editor', viewer: 'Viewer' }[r] + '</option>'; }).join('') + '</select>') +
      '<div class="field"><span class="lbl">MPP4U access</span><label class="check"><input type="checkbox" data-a-yes="admnew:mpp4u"' + (F.v.mpp4u === 'yes' ? ' checked' : '') + '><span>Can see MPP4U applications</span></label></div></div>' +
      '<div class="btnrow">' + sbtn('admnew', ic(I.mail, 18, '#fff') + 'Add admin', 'btn-red') + '</div><p class="muted" style="margin:0">They get a temporary password by email and choose their own the first time they sign in.</p></form>';
    return shell('settings', head + temp + list + '<div class="track-grid" style="grid-template-columns:minmax(0,1fr) 420px">' + blk('What each role can do', ptab) + add + '</div>');
  }
  function pageAccount() {
    var me = A.me || {}, F = form('pw');
    var head = me.must ? '' : topbar('Admin / Settings', 'Settings') + settingsTabs('account');
    var info = '<div class="stat3"><div>' + kv('Name', esc(me.name || A.name)) + '</div><div>' + kv('Email', esc(me.email || '– (shared password)')) + '</div><div>' + kv('Role', esc((me.roleLabel || '') + (me.mpp4u && me.role !== 'super' ? ' · MPP4U access' : ''))) + '</div></div>';
    var formHtml = me.bootstrap ? '<p class="muted">You signed in with the shared password, so there is no account to change. Add yourself under <a href="#/settings/admins">Admins &amp; Access</a>.</p>'
      : '<form class="stack" data-af="pw" style="gap:14px" novalidate>' + fAlert('pw') + '<div class="fields" style="border:0;padding:0">' + field('pw', 'current', me.must ? 'Temporary password' : 'Current password', inp('pw', 'current', 'password', ' autocomplete="current-password"')) + '<div></div>' +
        field('pw', 'next', 'New password', inp('pw', 'next', 'password', ' autocomplete="new-password"'), 'At least 10 characters.') + field('pw', 'again', 'Repeat new password', inp('pw', 'again', 'password', ' autocomplete="new-password"')) + '</div><div class="btnrow">' + sbtn('pw', ic(I.lock, 18, '#fff') + (me.must ? 'Save my password' : 'Change password'), 'btn-navy') + '</div></form>';
    if (me.must) return '<div class="a-login"><div class="card" style="width:min(560px,100%);padding:32px;display:flex;flex-direction:column;gap:18px"><div class="stack" style="gap:6px"><h1>Choose your password</h1><p>Welcome, ' + esc(me.name) + '. Before you start, replace the temporary password with your own.</p></div>' + formHtml.replace('<div></div>', '') + '<button type="button" class="linkbtn" data-a="signout" style="align-self:flex-start">Sign out</button></div></div>';
    return shell('settings', head + '<div class="track-grid">' + blk('My account', info + '<h3 style="font-size:16px;margin-top:6px">Change password</h3>' + formHtml) + blk('Good to know', '<p class="muted" style="margin:0">Sessions end automatically after 6 hours. If you forget your password, ask a Super Admin to reset it.</p>') + '</div>');
  }

  /* ---------------------------------------------------------------- actions */
  function act(fn, action, payload, okMsg, validate) {
    var F = form(fn);
    F.err = validate ? validate(F) : {};
    if (Object.keys(F.err).length) { F.msg = 'Check the highlighted fields.'; render(); focus('[aria-invalid="true"]'); return; }
    F.status = 'sending'; F.msg = ''; render();
    var files = F.files.pdf ? O.readFile(F.files.pdf).then(function (x) { return { file: x }; }) : Promise.resolve({});
    files.then(function (extra) { return call(action, Object.assign({ ref: A.detail && A.detail.order.ref }, payload(F), extra)); }).then(function (out) {
      delete A.forms[fn]; if (out.order) A.detail = out; A.open = {}; A.list = null; toast(okMsg);
    }).catch(function (err) { F.status = 'idle'; F.msg = errText(err); render(); focus('#a-alert'); });
  }
  function toast(msg) { A.toast = msg; render(); window.scrollTo(0, 0); clearTimeout(toast.t); toast.t = setTimeout(function () { A.toast = ''; render(); }, 4000); }
  function req(names) { return function (F) { var e = {}; names.forEach(function (n) { if (!String(F.v[n] || '').trim()) e[n] = 'Fill in this field.'; }); return e; }; }
  function withPdf(names) { return function (F) { var e = req(names)(F); if (!F.files.pdf) e.pdf = 'Attach the PDF.'; return e; }; }
  function focus(sel) { setTimeout(function () { var el = document.querySelector(sel); if (el) el.focus(); }, 0); }

  document.addEventListener('submit', function (e) {
    var n = e.target.getAttribute('data-af'); if (!n) return;
    e.preventDefault();
    if (form(n).status === 'sending') return;
    if (n === 'login') doLogin();
    else if (n === 'quote') act('quote', 'quote', function (F) { return { quoteNo: F.v.quoteNo, total: F.v.total, validUntil: F.v.validUntil }; }, 'Quotation sent to the student.', withPdf(['quoteNo', 'total']));
    else if (n === 'invoice') act('invoice', 'invoice', function (F) { return { invoiceNo: F.v.invoiceNo, amountDue: F.v.amountDue, dueDate: F.v.dueDate }; }, 'Invoice sent to the student.', withPdf(['invoiceNo', 'amountDue']));
    else if (n === 'notes') act('notes', 'save', function (F) { return { pic: F.v.pic, adminNotes: F.v.adminNotes }; }, 'Saved.');
    else if (n.indexOf('text-') === 0) saveText(n, e.target.getAttribute('data-text'));
    else if (n === 'admnew') {
      var AF = form('admnew'), er = {};
      if (!String(AF.v.name || '').trim()) er.name = 'Fill in this field.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(AF.v.email || '').trim())) er.email = 'Enter a valid email.';
      AF.err = er; if (Object.keys(er).length) { AF.msg = 'Check the highlighted fields.'; render(); focus('[aria-invalid="true"]'); return; }
      AF.status = 'sending'; AF.msg = ''; render();
      call('adminSave', { isNew: true, name: AF.v.name, email: AF.v.email, role: AF.v.role || 'editor', mpp4u: AF.v.mpp4u === 'yes' }).then(function (out) {
        A.admins = out.admins; A.temp = { name: out.forName, pw: out.temp, mailed: out.mailed }; delete A.forms.admnew; toast('Admin added.');
      }).catch(function (err) { AF.status = 'idle'; AF.msg = errText(err); render(); });
    }
    else if (n === 'pw') {
      var PF = form('pw'), pe = {};
      if (!PF.v.current) pe.current = 'Fill in this field.';
      if (String(PF.v.next || '').length < 10) pe.next = 'Use at least 10 characters.';
      if (PF.v.next !== PF.v.again) pe.again = 'The passwords don\'t match.';
      PF.err = pe; if (Object.keys(pe).length) { PF.msg = 'Check the highlighted fields.'; render(); focus('[aria-invalid="true"]'); return; }
      PF.status = 'sending'; PF.msg = ''; render();
      var wasMust = A.me && A.me.must; call('changePassword', { current: PF.v.current, next: PF.v.next }).then(function (out) { A.me = out.me; saveSess(); delete A.forms.pw; if (wasMust) location.hash = '#/'; toast('Password saved.'); })
        .catch(function (err) { PF.status = 'idle'; PF.msg = errText(err); render(); });
    }
    else if (n === 'winfo') {
      var WF = form('winfo'); WF.status = 'sending'; WF.msg = ''; render();
      var vals = {}; ['w_open', 'w_period', 'w_recipients', 'w_total', 'w_desc_en', 'w_desc_ms', 'w_elig_en', 'w_elig_ms'].forEach(function (k) { vals[k] = WF.v[k] == null ? '' : WF.v[k]; });
      call('wInfoSave', { info: vals }).then(function (out) { A.wInfo = out.info; delete A.forms.winfo; toast('MPP4U page updated. It shows on the website straight away.'); }).catch(function (err) { WF.status = 'idle'; WF.msg = errText(err); render(); });
    }
    else if (n.indexOf('cat-') === 0) { var ct = e.target.getAttribute('data-cat').split(':'); saveCat(n, ct[0], ct[1]); }
    else if (n === 'bofup') {
      var B = form('bofup');
      if (!B.files.pdf) { B.err.pdf = 'Attach the PDF.'; B.msg = 'Check the highlighted fields.'; render(); return; }
      B.status = 'sending'; B.msg = ''; render();
      O.readFile(B.files.pdf).then(function (file) { return call('bofUpload', { file: file }); })
        .then(function (out) { A.settings = out.settings; delete A.forms.bofup; toast('Business Order Form updated. Students now download the new version.'); })
        .catch(function (err) { B.status = 'idle'; B.msg = errText(err); render(); });
    }
    else if (n === 'settings') {
      var F = form('settings'); F.status = 'sending'; F.msg = ''; render();
      var vals = {}; SETTINGS.forEach(function (s) { vals[s[0]] = F.v[s[0]]; });
      call('settingsSave', { settings: vals }).then(function (out) { A.settings = out.settings; delete A.forms.settings; toast('Settings saved.'); }).catch(function (err) { F.status = 'idle'; F.msg = errText(err); render(); });
    }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), fn = b.getAttribute('data-f');
    if (a === 'menu') { A.menu = !A.menu; render(); }
    else if (a === 'signout') signOut(false);
    else if (a === 'refresh') { A.list = null; loadList(); }
    else if (a === 'reload') loadOrder(view().ref, true);
    else if (a === 'filter') { A.filter = A.filter === b.getAttribute('data-v') && /^[A-Z]/.test(A.filter) ? 'action' : b.getAttribute('data-v'); render(); }
    else if (a === 'toggle') { var v = b.getAttribute('data-v'); A.open[v] = !A.open[v]; render(); }
    else if (a === 'rmpdf') { delete form(fn).files.pdf; render(); }
    else if (a === 'approve') act('review', 'review', function (F) { return { decision: 'approve', note: F.v.note || '' }; }, 'Approved. The student has been emailed.');
    else if (a === 'reject') act('review', 'review', function (F) { return { decision: 'reject', note: F.v.note }; }, 'Marked as not approved. The student has been emailed.', req(['note']));
    else if (a === 'verify' || a === 'rejectpay') act(fn, 'payment', function (F) { return { paymentId: fn.slice(4), decision: a === 'verify' ? 'verify' : 'reject', note: F.v.note || '' }; }, a === 'verify' ? 'Payment verified. The student has been emailed.' : 'The student has been asked for a new receipt.', a === 'rejectpay' ? req(['note']) : null);
    else if (a === 'production' || a === 'ready' || a === 'complete') act('status', 'status', function () { return { status: { production: 'PRODUCTION', ready: 'READY', complete: 'COMPLETED' }[a] }; }, { production: 'Marked in production.', ready: 'Marked ready. The student has been emailed.', complete: 'Marked as collected. The student has been emailed a thank-you.' }[a]);
    else if (a === 'cancel') act('cancel', 'status', function (F) { return { status: 'CANCELLED', note: F.v.note }; }, 'Order cancelled. The student has been emailed.', req(['note']));
    else if (a === 'resend') { b.disabled = true; call('resend', { ref: A.detail.order.ref }).then(function (out) { A.detail = out; var last = (out.activity || [])[0]; toast(last && /FAILED/.test(last.action) ? 'The email could not be sent – see Activity for the reason.' : 'Email sent to the student again.'); }).catch(function (err) { b.disabled = false; window.alert(errText(err)); }); }
    else if (a === 'remind') { b.disabled = true; call('remind', { ref: A.detail.order.ref }).then(function (out) { A.detail = out; toast('Reminder sent.'); }).catch(function (err) { b.disabled = false; window.alert(errText(err)); }); }
    else if (a === 'copylink') {
      var link = A.detail && A.detail.trackLink;
      var done = function () { toast('Student\'s private link copied. Share it only with the student.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, function () { window.prompt('Copy the link:', link); }); else window.prompt('Copy the link:', link);
    }
    else if (a === 'dashreload') { A.dash = null; loadDash(); }
    else if (a === 'textundo') { delete A.forms[b.getAttribute('data-v')]; render(); }
    else if (a === 'orgmove') orgMove(b);
    else if (a === 'admreset' || a === 'admtoggle') {
      var em = b.getAttribute('data-email'), adm = (A.admins || []).filter(function (x) { return x.email === em; })[0];
      if (a === 'admtoggle' && b.getAttribute('data-dis') === '1' && !window.confirm('Disable ' + (adm ? adm.name : em) + '? They are signed out straight away.')) return;
      if (a === 'admreset' && !window.confirm('Reset the password for ' + (adm ? adm.name : em) + '? They get a new temporary password by email.')) return;
      b.disabled = true;
      call(a === 'admreset' ? 'adminReset' : 'adminToggle', { email: em, disable: b.getAttribute('data-dis') === '1' }).then(function (out) {
        A.admins = out.admins; if (out.temp) A.temp = { name: out.forName, pw: out.temp, mailed: out.mailed }; toast(a === 'admreset' ? 'Password reset.' : 'Saved.');
      }).catch(function (err) { b.disabled = false; window.alert(errText(err)); });
    }
    else if (a === 'wreload') { A.wList = null; A.error = ''; loadW(); }
    else if (a === 'wfilter') { A.wFilter = b.getAttribute('data-v'); render(); }
    else if (a === 'wreview') { var R = form('wdec'); R.status = 'sending'; render(); call('wDecide', { ref: A.wDetail.app.ref, decision: 'review' }).then(function (out) { A.wDetail = out; A.wList = null; delete A.forms.wdec; toast('Marked under review.'); }).catch(function (err) { R.status = 'idle'; R.msg = errText(err); render(); }); }
    else if (a === 'wapprove') wAct('wDecide', function (F) { return { decision: 'approve', amount: F.v.amount, note: F.v.note || '' }; }, 'Approved. The student has been emailed.', function (F) { return parseFloat(F.v.amount) > 0 ? {} : { amount: 'Enter the amount approved.' }; });
    else if (a === 'wreject') wAct('wDecide', function (F) { return { decision: 'reject', note: F.v.note }; }, 'Marked as not approved. The student has been emailed.', function (F) { return String(F.v.note || '').trim() ? {} : { note: 'Give the student a reason.' }; });
    else if (a === 'wpdfbuild') { b.disabled = true; call('wPdfRebuild', { ref: A.wDetail.app.ref }).then(function (out) { A.wDetail = out; toast('PDF recreated.'); }).catch(function (err) { b.disabled = false; window.alert(errText(err)); }); }
    else if (a === 'wpdf' || a === 'wfile') {
      var fid = b.getAttribute('data-id'); if (!fid) { window.alert('The PDF isn\'t ready yet. Press "Recreate PDF".'); return; }
      var ww = null; try { ww = window.open('', '_blank'); if (ww) ww.document.write('<p style="font-family:sans-serif;padding:24px">Opening…</p>'); } catch (x) { ww = null; }
      var lbl = b.innerHTML; b.disabled = true; b.textContent = 'Opening…';
      call('wFile', { ref: A.wDetail.app.ref, fileId: fid }).then(function (out) { O.openFile(out, ww); }).catch(function (err) { if (ww) ww.close(); window.alert(errText(err)); }).then(function () { b.disabled = false; b.innerHTML = lbl; });
    }
    else if (a === 'catreload') { A.cat = null; A.error = ''; loadCat(); }
    else if (a === 'catshow') {
      var row = b.getAttribute('data-row'), r = catRow('Products', row); b.disabled = true;
      call('catSave', { tab: 'Products', row: row, values: { show: isShown(r) ? 'no' : 'yes' }, match: matchOf('Products', row) })
        .then(function (out) { A.cat = out.tabs; toast(isShown(r) ? 'Hidden from the website.' : 'Shown on the website.'); }).catch(function (err) { b.disabled = false; window.alert(errText(err)); });
    }
    else if (a === 'catdel') {
      var t = b.getAttribute('data-tab'), rw = b.getAttribute('data-row'), rr = catRow(t, rw);
      if (!rr || !window.confirm('Delete "' + (rr.name_en || rr.collar_en || rr.type_en || rr.item_en || 'this row') + '" from the website? This can\'t be undone here (but the Sheet\'s Version history can restore it).')) return;
      b.disabled = true;
      call('catDelete', { tab: t, row: rw, match: matchOf(t, rw) }).then(function (out) { A.cat = out.tabs; if (location.hash !== '#/catalogue/' + t) location.hash = '#/catalogue/' + t; toast('Deleted.'); })
        .catch(function (err) { b.disabled = false; window.alert(errText(err)); });
    }
    else if (a === 'bofopen') {
      var w = null; try { w = window.open('', '_blank'); } catch (x) { w = null; }
      O.api('bof').then(function (out) { O.openFile(out, w); }).catch(function (err) { if (w) w.close(); window.alert(errText(err)); });
    }
    else if (a === 'file') {
      var win = null; try { win = window.open('', '_blank'); if (win) win.document.write('<p style="font-family:sans-serif;padding:24px">Opening…</p>'); } catch (x) { win = null; }
      var label = b.innerHTML; b.disabled = true; b.textContent = 'Opening…';
      call('file', { ref: A.detail.order.ref, fileId: b.getAttribute('data-id') }).then(function (out) { O.openFile(out, win); }).catch(function (err) { if (win) win.close(); window.alert(errText(err)); })
        .then(function () { b.disabled = false; b.innerHTML = label; });
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-w-search')) { A.wq = t.value; var wp = t.selectionStart; render(); var ws = document.getElementById('w-search'); if (ws) { ws.focus(); ws.setSelectionRange(wp, wp); } return; }
    if (t.hasAttribute && t.hasAttribute('data-a-search')) { A.q = t.value; var pos = t.selectionStart; render(); var s = document.getElementById('a-search'); if (s) { s.focus(); s.setSelectionRange(pos, pos); } return; }
    var spec = t.getAttribute && t.getAttribute('data-f'); if (!spec || t.tagName === 'BUTTON') return;
    var p = spec.split(':'), F = form(p[0]); F.v[p[1]] = t.value;
    if (F.err[p[1]]) { delete F.err[p[1]]; t.removeAttribute('aria-invalid'); }
  });
  function setPdf(fn, file) {
    var F = form(fn), bad = file ? O.checkFile(file, MAXMB, true) : '';
    if (bad) F.err.pdf = bad === 'size' ? 'This file is larger than ' + MAXMB + ' MB.' : 'Use a PDF file.'; else if (file) { F.files.pdf = file; delete F.err.pdf; }
    render();
  }
  document.addEventListener('change', function (e) {
    var t = e.target, fn = t.getAttribute && t.getAttribute('data-afile'); if (fn) setPdf(fn, t.files[0]);
    var ar = t.getAttribute && (t.getAttribute('data-admrole') || t.getAttribute('data-admmpp'));
    if (ar) {
      var arow = (A.admins || []).filter(function (x) { return x.email === ar; })[0]; if (!arow) return;
      var arole = t.getAttribute('data-admrole') ? t.value : arow.role, amp = t.getAttribute('data-admmpp') ? t.checked : arow.mpp4u;
      t.disabled = true;
      call('adminSave', { email: arow.email, name: arow.name, role: arole, mpp4u: amp }).then(function (out) { A.admins = out.admins; toast('Saved.'); }).catch(function (err) { window.alert(errText(err)); A.admins = null; loadAdmins(); });
      return;
    }
    var yes = t.getAttribute && t.getAttribute('data-a-yes'); if (yes) { var q = yes.split(':'); form(q[0]).v[q[1]] = t.checked ? 'yes' : 'no'; }
    var sel = t.tagName === 'SELECT' && t.getAttribute('data-f'); if (sel) { var s2 = sel.split(':'); form(s2[0]).v[s2[1]] = t.value; }
    var im = t.getAttribute && t.getAttribute('data-acat-img');
    if (im && t.files[0]) {
      var p = im.split(':'), F = form(p[0]), file = t.files[0];
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { F.err[p[1]] = 'Use a JPG, PNG or WebP photo.'; render(); return; }
      if (file.size > MAXMB * 1048576) { F.err[p[1]] = 'The photo must be ' + MAXMB + ' MB or smaller.'; render(); return; }
      F.status = 'uploading'; delete F.err[p[1]]; render();
      O.readFile(file).then(function (x) { return call('catImage', { file: x }); }).then(function (out) { F.v[p[1]] = out.id; F.status = 'idle'; render(); })
        .catch(function (err) { F.status = 'idle'; F.err[p[1]] = errText(err); render(); });
    }
  });
  ['dragover', 'dragleave', 'drop'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var z = e.target.closest && e.target.closest('[data-adrop]'); if (!z) return;
      e.preventDefault(); if (type === 'dragover') z.classList.add('over'); else z.classList.remove('over');
      if (type === 'drop' && e.dataTransfer.files[0]) setPdf(z.getAttribute('data-adrop'), e.dataTransfer.files[0]);
    });
  });
  window.addEventListener('hashchange', function () { A.menu = false; A.error = ''; Object.keys(A.forms).forEach(function (k) { if ((k.indexOf('cat-') === 0 || k.indexOf('text-') === 0) && A.forms[k].status !== 'sending') delete A.forms[k]; }); var v = view(); if (v.v === 'list') { A.list = null; } if (v.v === 'dash') { A.dash = null; } if (v.v !== 'settings') A.temp = null; render(); window.scrollTo(0, 0); });

  var lastView = '';
  function render() {
    var root = document.getElementById('admin');
    if (!A.session) { root.innerHTML = pageLogin(); document.title = 'Admin sign in – MPP Inc'; return; }
    var v = view();
    if (A.me && A.me.must) { root.innerHTML = pageAccount(); document.title = 'Choose your password – MPP Inc Admin'; return; }
    if (v.v === 'mpp4u' && !P().mpp4u) v = { v: 'dash' };
    root.innerHTML = v.v === 'order' ? pageOrder(v.ref) : v.v === 'settings' ? (v.tab === 'admins' ? pageAdmins() : v.tab === 'account' ? pageAccount() : pageSettings()) : v.v === 'catalogue' ? pageCatalogue(v) : v.v === 'mpp4u' ? pageW(v)
      : v.v === 'pages' ? pagePages(v) : v.v === 'org' ? pageOrg(v) : v.v === 'list' ? pageList() : pageDash();
    document.title = ({ order: v.ref, settings: 'Settings', catalogue: 'Catalogue', mpp4u: v.ref || 'MPP4U', pages: 'Pages & Text', org: 'Organisation Chart', list: 'Orders', dash: 'Dashboard' }[v.v] || 'Admin') + ' – MPP Inc Admin';
    var key = v.v + (v.ref || v.tab || v.group || v.row || ''); if (key !== lastView) { lastView = key; var h = document.querySelector('.a-head h1'); if (h) { h.setAttribute('tabindex', '-1'); } }
  }
  render();
})();
