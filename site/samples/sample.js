// Capsule sample screen: a working Counter sale built from Capsule components.
// Draws the table, the bill and the counters from the data below. No colours here: every colour comes from Capsule tokens in CSS.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var svg = function (d) { return '<svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    right: svg('<path d="m9 6 6 6-6 6"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), doc: svg('<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    promise: svg('<path d="m5 12 5 5 9-10"/>'), user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    truck: svg('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'), time: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    list: svg('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'), plusc: svg('<path d="M12 5v14M5 12h14"/>')
  };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var money = function (n) { return (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  // the product list the medicine search looks in
  var MEDS = [
    { name: 'Dolo 650 Tab', pack: '15s', batch: 'B2041', exp: 'Mar 2028', mrp: 33.6, stock: 120, rack: 'A1', last: 'today' },
    { name: 'Azithral 500 Tab', pack: '5s', batch: 'AZ118', exp: 'Jan 2027', soon: true, mrp: 119.5, stock: 24, rack: 'C2', last: 'yesterday', sch: 'Scheduled H' },
    { name: 'Pantop 40 Tab', pack: '15s', batch: 'P0912', exp: 'Dec 2026', soon: true, mrp: 165, stock: 8, rack: 'B1', last: '3 days ago' },
    { name: 'Shelcal 500 Tab', pack: '15s', batch: 'SC077', exp: 'Aug 2027', mrp: 128.4, stock: 42, rack: 'B3', last: '2 days ago' },
    { name: 'Crocin Advance Tab', pack: '20s', batch: 'CR551', exp: 'Jun 2028', mrp: 30.9, stock: 64, rack: 'A1', last: 'today' },
    { name: 'Allegra 120 Tab', pack: '10s', batch: 'AL230', exp: 'Feb 2028', mrp: 236.0, stock: 15, rack: 'A4', last: '5 days ago' },
    { name: 'Montair LC Tab', pack: '10s', batch: 'MT904', exp: 'Apr 2027', mrp: 246.5, stock: 6, rack: 'C1', last: '1 week ago', sch: 'Scheduled H' },
    { name: 'Augmentin 625 Duo Tab', pack: '10s', batch: 'AU318', exp: 'Nov 2027', mrp: 223.4, stock: 18, rack: 'C2', last: 'today', sch: 'Scheduled H1' }
  ];
  var med = function (n) { for (var i = 0; i < MEDS.length; i++) if (MEDS[i].name === n) return MEDS[i]; };
  var line = function (n, qty) { var m = med(n); return { m: m, qty: qty }; };

  var COUNTERS = [
    { name: 'Counter 1', bill: 'CNTR-1042', items: [line('Dolo 650 Tab', 2), line('Azithral 500 Tab', 1), line('Pantop 40 Tab', 1), line('Shelcal 500 Tab', 1)], sel: 3, disc: 5, less: 0, credit: false, mode: 'Cash',
      f: { mobile: '98200 12345', name: 'Ramesh Shah', address: 'Flat 12, Shanti Nagar, Opposite the Municipal School, Thane West 400601', doctor: '', docaddr: '', docphone: '', rxdate: '04 Dec 2026' } },
    { name: 'Counter 2', bill: 'CNTR-1043', items: [], sel: 0, disc: 0, less: 0, credit: false, mode: 'Cash', f: {} }
  ];
  var cur = 0, soldToday = 12480, bills = 38;
  var C = function () { return COUNTERS[cur]; };

  function totals(c) {
    var bill = 0, qty = 0;
    c.items.forEach(function (it) { bill += it.qty * it.m.mrp; qty += it.qty; });
    var disc = bill * (parseFloat(c.disc) || 0) / 100, less = parseFloat(c.less) || 0, credit = c.credit ? Math.min(120, bill - disc - less) : 0;
    var pre = Math.max(0, bill - disc - less - credit), net = Math.round(pre), tax = pre / 1.12 * 0.12;
    return { bill: bill, qty: qty, disc: disc, less: less, credit: credit, cgst: tax / 2, sgst: tax / 2, round: net - pre, net: net };
  }
  var needsDoctor = function (c) { return c.items.some(function (it) { return it.m.sch; }) && !(c.f.doctor || '').trim(); };

  // ---------- render ----------
  function renderCounters() {
    $('counters').innerHTML = COUNTERS.map(function (c, i) {
      return '<button class="x-counter' + (i === cur ? ' on' : c.items.length ? ' busy' : '') + '" data-c="' + i + '">' + esc(c.name) + '</button>';
    }).join('') + '<button class="x-counter add" id="new-counter">' + IC.plus + 'Add</button>';
  }
  function renderWork() {
    var c = C(), t = totals(c);
    $('strip').innerHTML = c.items.length
      ? '<h2>' + esc(c.name) + (c.f.name ? ', ' + esc(c.f.name) : '') + ' <span class="x-chip yellow">Editing</span></h2><div class="r"><span>Sold today<b>' + money(soldToday) + '</b></span><span>Bills<b>' + bills + '</b></span></div>'
      : '<h2>' + esc(c.name) + ' is free</h2><div class="r"><span>Sold today<b>' + money(soldToday) + '</b></span><span>Bills<b>' + bills + '</b></span></div>';
    var sch = c.items.filter(function (it) { return it.m.sch; }).map(function (it) { return it.m.name.replace(/ Tab$/, '') + ' (' + it.m.sch + ')'; });
    var note = $('sch-note');
    note.hidden = !needsDoctor(c);
    if (sch.length) note.textContent = sch.join(' and ') + ' need' + (sch.length > 1 ? '' : 's') + ' a prescription. Add the doctor\'s name before you save.';
    if (!c.items.length) {
      $('panel').innerHTML = '<div class="x-glance">' +
        glance('sell', IC.promise, 'Promises ready', 'Stock came, call them', 3) + glance('people', IC.user, 'Refills due', 'Next 5 days', 5) +
        glance('buy', IC.truck, 'To order', 'Prepare orders', 7) + glance('stock', IC.time, 'Near expiry', 'Next 4 months', 0) + '</div>';
      $('stockbar').hidden = true;
    } else {
      $('panel').innerHTML = '<div class="x-table"><table><colgroup><col style="width:calc(var(--u)*8)"><col><col style="width:calc(var(--u)*18)"><col style="width:calc(var(--u)*20)"><col style="width:calc(var(--u)*12)"><col style="width:calc(var(--u)*18)"><col style="width:calc(var(--u)*20)"></colgroup>' +
        '<thead><tr><th>#</th><th>Product</th><th>Batch</th><th>Expiry</th><th class="r">Qty</th><th class="r">MRP</th><th class="r">Amount</th></tr></thead><tbody>' +
        c.items.map(function (it, i) {
          var m = it.m;
          return '<tr data-i="' + i + '"' + (i === c.sel ? ' class="sel"' : '') + '><td class="m">' + (i + 1) + '</td><td class="b">' + esc(m.name) + ' <span class="sx-pack">' + m.pack + '</span>' + (m.sch ? ' <span class="x-tag">' + m.sch + '</span>' : '') + '</td><td class="m">' + m.batch + '</td><td>' + (m.soon ? '<span class="x-soon">' + m.exp + '</span>' : m.exp) + '</td><td class="r">' + it.qty + '</td><td class="r">' + money(m.mrp) + '</td><td class="r b">' + money(it.qty * m.mrp) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      var s = c.items[c.sel] && c.items[c.sel].m;
      $('stockbar').hidden = !s;
      if (s) $('stockbar').innerHTML = '<b>' + esc(s.name) + '</b><span><i>Stock</i><em class="' + (s.stock < 10 ? 'low' : '') + '">' + s.stock + '</em></span><span><i>Rack</i>' + s.rack + '</span><span><i>Last sold</i>' + s.last + '</span><span class="sx-keys">' + key('+') + key('-') + 'Qty ' + key('Del') + 'Remove</span>';
    }
    $('panel').classList.toggle('free', !c.items.length);
    return t;
  }
  var key = function (k) { return '<span class="x-key">' + k + '</span>'; };
  function glance(g, icon, b, s, n) { return '<button class="x-gl' + (n ? '' : ' zero') + '" data-soon><span class="x-rd ' + g + '">' + icon + '</span><span class="tx"><b>' + b + '</b><small>' + s + '</small></span><em>' + n + '</em>' + IC.right + '</button>'; }
  function sum(l, v, cls) { return '<div class="x-sum ' + (cls || '') + '"><span>' + l + '</span><span>' + v + '</span></div>'; }
  function renderBill() {
    var c = C(), t = totals(c), empty = !c.items.length;
    $('slip').innerHTML = '<div class="x-slipbox"><div class="x-sliph"><span class="nm">' + IC.doc + c.bill + '</span><span class="st">04 Dec 2026</span></div><div class="x-sums">' +
      sum('Outstanding', '0.00', 'out') + sum('Items / Qty', c.items.length + ' / ' + t.qty) + sum('Bill Amount', money(t.bill)) + sum('Discount', money(t.disc)) + sum('Less', money(t.less)) +
      (t.credit ? sum('Credit used', money(t.credit), 'adv') : '') + sum('CGST (incl.)', money(t.cgst)) + sum('SGST (incl.)', money(t.sgst)) + sum('Round off', (t.round < 0 ? '-' : '') + money(Math.abs(t.round))) + sum('Margin', empty ? '0%' : '18%') +
      '</div>' + (empty || c.credit ? '' : '<button class="x-small good sx-credit" id="use-credit">Credit 120.00: use it</button>') + '</div>' +
      '<svg class="x-tear" viewBox="0 0 288 8" preserveAspectRatio="none" aria-hidden="true"><polygon points="' + tear() + '"/><polyline points="' + tear(true) + '"/></svg>';
    $('net').innerHTML = '<span>Net Amount</span><span>' + money(t.net) + '</span>';
    $('disc').value = c.disc; $('less').value = money(c.less);
    qa('.x-mode').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === c.mode); });
    var save = $('save');
    save.classList.toggle('off', empty);
    save.disabled = empty;
    $('save-t').textContent = empty ? 'Save' : 'Save ' + c.mode + ' ' + money(t.net);
    $('save-s').textContent = empty ? 'Add a medicine first' : needsDoctor(c) ? 'Doctor\'s name needed' : c.items.length + ' items, ' + t.qty + ' qty';
    return t;
  }
  function tear(line) { var p = line ? [] : ['0,0']; for (var i = 0; i <= 48; i++) p.push(i * 6 + ',' + (i % 2 ? 0 : 8)); return p.join(' '); }
  function renderFields() {
    var c = C();
    qa('[data-field]').forEach(function (l) { var k = l.getAttribute('data-field'), inp = $('f-' + k); inp.value = c.f[k] || ''; });
    var d = qa('[data-field="doctor"]')[0];
    d.classList.toggle('need', needsDoctor(c));
    d.querySelector('.l span:last-child').textContent = needsDoctor(c) ? 'Needed' : 'Name';
    $('addr-tip').textContent = c.f.address || '';
  }
  function render() { renderCounters(); renderWork(); renderBill(); renderFields(); }

  // ---------- toast ----------
  var tt;
  function toast(t) { var el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(function () { el.hidden = true; }, 2200); }

  // ---------- overlays ----------
  function openOver(id) { closeOver(); $(id).hidden = false; var f = $(id).querySelector('input'); if (f) setTimeout(function () { f.focus(); }, 0); }
  function closeOver() { ['quick', 'dlg'].forEach(function (id) { $(id).hidden = true; }); }
  function overOpen() { return !$('quick').hidden || !$('dlg').hidden; }

  // ---------- views (window tabs) ----------
  function go(view) {
    qa('.sx-view').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== view; });
    qa('.x-tab').forEach(function (t) { var on = t.getAttribute('data-view') === view; t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
    closeOver();
  }

  // ---------- saving ----------
  function save(anyway) {
    var c = C(); if (!c.items.length) return;
    if (needsDoctor(c) && !anyway) { $('dlg-net').textContent = money(totals(c).net); $('dlg-date').value = c.f.rxdate || ''; $('dlg-doc').value = ''; openOver('dlg'); return; }
    var t = totals(c);
    soldToday += t.net; bills++;
    toast('Saved. Bill ' + c.bill + ', ' + c.mode + ' ' + money(t.net));
    var n = parseInt(c.bill.split('-')[1], 10) + COUNTERS.length;
    c.bill = 'CNTR-' + n; c.items = []; c.sel = 0; c.disc = 0; c.less = 0; c.credit = false; c.mode = 'Cash'; c.f = {};
    render();
  }

  // ---------- medicine search ----------
  function renderDrop() {
    var q = $('find-in').value.trim().toLowerCase(), drop = $('drop');
    if (!q) { drop.hidden = true; return; }
    var hits = MEDS.filter(function (m) { return m.name.toLowerCase().indexOf(q) > -1; });
    if (hits.length) {
      drop.innerHTML = '<div class="x-opts">' + hits.map(function (m, i) {
        return '<button class="x-opt' + (i === 0 ? ' on' : '') + '" data-add="' + esc(m.name) + '"><i>' + IC.plusc + '</i><span><b>' + esc(m.name) + ' <span class="sx-pack">' + m.pack + '</span>' + (m.sch ? ' <span class="x-tag">' + m.sch + '</span>' : '') + '</b><small>Stock ' + m.stock + ', MRP ' + money(m.mrp) + ', expiry ' + m.exp + '</small></span></button>';
      }).join('') + '</div>';
    } else {
      var shown = esc($('find-in').value.trim());
      drop.innerHTML = '<div class="x-note careful">' + shown + ' is not in the list</div><div class="x-opts">' +
        '<button class="x-opt on" data-toast="Promise Order taken for ' + shown + '"><i>' + IC.promise + '</i><span><b>Promise Order</b><small>Take the order now, call when it comes</small></span></button>' +
        '<button class="x-opt" data-toast="' + shown + ' added to the next order"><i>' + IC.list + '</i><span><b>Add to order</b><small>Add to the next supplier order</small></span></button>' +
        '<button class="x-opt" data-toast="New product opens here in the app"><i>' + IC.plusc + '</i><span><b>Add a new product</b><small>Create it in the product list</small></span></button></div>';
    }
    drop.hidden = false;
  }
  function addMed(name) {
    var c = C(), m = med(name); if (!m) return;
    var at = -1; c.items.forEach(function (it, i) { if (it.m === m) at = i; });
    if (at > -1) c.items[at].qty++; else { c.items.push({ m: m, qty: 1 }); at = c.items.length - 1; }
    c.sel = at; $('find-in').value = ''; $('drop').hidden = true;
    render(); $('find-in').focus();
  }
  function moveDrop(d) {
    var o = qa('#drop .x-opt'); if (!o.length) return;
    var i = o.findIndex(function (x) { return x.classList.contains('on'); });
    o[i].classList.remove('on'); o[(i + d + o.length) % o.length].classList.add('on');
  }

  // ---------- events ----------
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-c]'))) { cur = +el.getAttribute('data-c'); render(); return; }
    if (e.target.closest('#new-counter')) { var n = COUNTERS.length + 1; COUNTERS.push({ name: 'Counter ' + n, bill: 'CNTR-' + (1041 + n), items: [], sel: 0, disc: 0, less: 0, credit: false, mode: 'Cash', f: {} }); cur = COUNTERS.length - 1; render(); toast('Counter ' + n + ' added'); return; }
    if ((el = e.target.closest('tr[data-i]'))) { C().sel = +el.getAttribute('data-i'); renderWork(); return; }
    if ((el = e.target.closest('.x-mode'))) { C().mode = el.getAttribute('data-mode'); renderBill(); return; }
    if (e.target.closest('#use-credit')) { C().credit = true; renderBill(); toast('Credit 120.00 used on this bill'); return; }
    if (e.target.closest('#save')) { save(); return; }
    if ((el = e.target.closest('.x-tab'))) { if (e.target.closest('.x')) { toast('Tabs close in the app. This sample keeps them open.'); return; } go(el.getAttribute('data-view')); return; }
    if (e.target.closest('.x-newtab')) { openOver('quick'); return; }
    if (e.target.closest('#open-quick')) { openOver('quick'); return; }
    if ((el = e.target.closest('[data-go]'))) { go(el.getAttribute('data-go')); return; }
    if (e.target.closest('[data-soon]')) { toast('That screen opens here in the app. This sample has the Counter sale.'); return; }
    if ((el = e.target.closest('[data-act]'))) { toast(el.textContent.replace(/\s+\S+$/, '').trim() + ' opens here in the app'); return; }
    if ((el = e.target.closest('[data-add]'))) { addMed(el.getAttribute('data-add')); return; }
    if ((el = e.target.closest('[data-toast]'))) { toast(el.getAttribute('data-toast')); $('find-in').value = ''; $('drop').hidden = true; return; }
    if (e.target.closest('#dlg-close')) { closeOver(); return; }
    if (e.target.closest('#dlg-save')) { dlgSave(); return; }
    if (e.target.closest('#dlg-skip')) { closeOver(); save(true); return; }
    if (e.target.closest('#dd-btn')) { var l = $('dd-list'); l.hidden = !l.hidden; $('dd').classList.toggle('open', !l.hidden); $('dd-btn').setAttribute('aria-expanded', String(!l.hidden)); return; }
    if ((el = e.target.closest('#dd-list [data-v]'))) {
      qa('#dd-list [data-v]').forEach(function (d) { d.classList.remove('hi'); var s = d.querySelector('svg'); if (s) s.remove(); });
      el.classList.add('hi'); el.insertAdjacentHTML('beforeend', svg('<path d="m5 12 5 5 9-10"/>'));
      $('dd-val').textContent = el.getAttribute('data-v'); $('dd-list').hidden = true; $('dd').classList.remove('open'); return;
    }
    if (e.target.closest('.x-switch')) { e.preventDefault(); $('wa').classList.toggle('on'); toast($('wa').classList.contains('on') ? 'Bill goes on WhatsApp' : 'No WhatsApp for this bill'); return; }
    if (e.target.classList && e.target.classList.contains('sx-over')) { closeOver(); return; }
    if (!e.target.closest('.sx-findwrap')) $('drop').hidden = true;
    if (!e.target.closest('#dd')) { $('dd-list').hidden = true; $('dd').classList.remove('open'); }
  });
  function dlgSave() {
    var d = $('dlg-doc').value.trim();
    if (!d) { $('dlg-doc').closest('.x-fi').classList.add('stop'); $('dlg-doc').focus(); return; }
    C().f.doctor = d; C().f.rxdate = $('dlg-date').value; closeOver(); save();
  }
  $('dlg-doc').addEventListener('input', function () { this.closest('.x-fi').classList.remove('stop'); });
  qa('[data-field] input').forEach(function (inp) {
    inp.addEventListener('input', function () {
      var k = inp.closest('[data-field]').getAttribute('data-field'); C().f[k] = inp.value;
      if (k === 'doctor') { renderWork(); renderBill(); var d = inp.closest('.x-field'); d.classList.toggle('need', needsDoctor(C())); d.querySelector('.l span:last-child').textContent = needsDoctor(C()) ? 'Needed' : 'Name'; }
      if (k === 'name') renderWork();
      if (k === 'address') $('addr-tip').textContent = inp.value;
    });
  });
  $('disc').addEventListener('input', function () { C().disc = parseFloat(this.value) || 0; var p = this.selectionStart; renderBill(); this.value = C().disc || ''; });
  $('less').addEventListener('change', function () { C().less = parseFloat(this.value) || 0; renderBill(); });
  $('find-in').addEventListener('input', renderDrop);
  $('find-in').addEventListener('focus', function () { $('find').classList.add('focus'); if (this.value) renderDrop(); });
  $('find-in').addEventListener('blur', function () { $('find').classList.remove('focus'); });
  $('find-in').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveDrop(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveDrop(-1); }
    else if (e.key === 'Enter') { var o = document.querySelector('#drop .x-opt.on'); if (o) o.click(); }
  });
  $('quick-in').addEventListener('input', function () {
    var q = this.value.trim().toLowerCase();
    qa('#quick .x-app').forEach(function (a) { a.hidden = q && a.textContent.toLowerCase().indexOf(q) === -1; });
  });
  $('quick-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = qa('#quick .x-app').filter(function (x) { return !x.hidden; })[0]; if (a) a.click(); } });
  $('dlg-doc').addEventListener('keydown', function (e) { if (e.key === 'Enter') dlgSave(); });

  document.addEventListener('keydown', function (e) {
    var k = e.key, inField = /INPUT|TEXTAREA/.test((e.target || {}).tagName || '');
    if (e.ctrlKey && (k === ' ' || e.code === 'Space')) { e.preventDefault(); $('quick').hidden ? openOver('quick') : closeOver(); return; }
    if (k === 'Escape') { if (overOpen()) closeOver(); else { $('drop').hidden = true; if (inField) e.target.blur(); } return; }
    if (overOpen()) return;
    if (k === 'F2') { e.preventDefault(); go('sale'); $('find-in').focus(); return; }
    if (e.altKey && (e.code === 'KeyP')) { e.preventDefault(); save(); return; }
    if (e.altKey && (e.code === 'KeyM')) { e.preventDefault(); $('f-mobile').focus(); return; }
    if (e.altKey && (e.code === 'KeyO' || e.code === 'KeyL' || e.code === 'KeyH')) { e.preventDefault(); var id = { KeyO: 'promise', KeyL: 'order', KeyH: 'history' }[e.code]; document.querySelector('[data-act="' + id + '"]').click(); return; }
    if (k === 'F3') { e.preventDefault(); document.querySelector('[data-act="substitute"]').click(); return; }
    if (inField) return;
    var c = C(); if (!c.items.length) return;
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); c.sel = Math.max(0, Math.min(c.items.length - 1, c.sel + (k === 'ArrowDown' ? 1 : -1))); renderWork(); }
    else if (k === '+' || k === '=') { c.items[c.sel].qty++; render(); }
    else if (k === '-') { if (c.items[c.sel].qty > 1) { c.items[c.sel].qty--; render(); } }
    else if (k === 'Delete' || k === 'Backspace') { c.items.splice(c.sel, 1); c.sel = Math.max(0, Math.min(c.sel, c.items.length - 1)); render(); }
  });

  render();
})();
