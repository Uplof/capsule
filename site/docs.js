(function () {
  var root = document.documentElement, body = document.body;
  // mobile menu
  var mb = document.getElementById('menu-btn'), sc = document.querySelector('.scrim');
  function menu(open) { body.classList.toggle('menu-open', open); if (mb) mb.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (mb) mb.addEventListener('click', function () { menu(!body.classList.contains('menu-open')); });
  if (sc) sc.addEventListener('click', function () { menu(false); });
  // copy
  var toast = document.getElementById('copy-toast'), tt;
  function say(t) { if (!toast) return; toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 1400); }
  function copy(text) {
    function fallback() { var a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(fallback); else fallback();
    say('Copied');
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-copy],[data-copy-target]');
    if (!el) return;
    var txt = el.getAttribute('data-copy');
    if (!txt) { var t = document.getElementById(el.getAttribute('data-copy-target')); txt = t ? t.textContent : ''; }
    copy(txt);
  });
  // search
  var input = document.getElementById('q'), res = document.getElementById('results'), nav = document.getElementById('nav');
  var data = window.CAP_SEARCH || [], base = document.documentElement.getAttribute('data-root') || '', sel = -1;
  function render(q) {
    q = q.trim().toLowerCase();
    if (!q) { res.classList.remove('on'); res.innerHTML = ''; nav.classList.remove('off'); return; }
    var words = q.split(/\s+/), hits = [];
    data.forEach(function (d) {
      var hay = (d.t + ' ' + d.k).toLowerCase(), ok = words.every(function (w) { return hay.indexOf(w) > -1; });
      if (!ok) return;
      var s = d.t.toLowerCase() === q ? 0 : d.t.toLowerCase().indexOf(q) === 0 ? 1 : d.p ? 2 : 3;
      hits.push([s, d]);
    });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    nav.classList.add('off'); res.classList.add('on'); sel = -1;
    if (!hits.length) { res.innerHTML = '<li class="none">Nothing found for "' + q.replace(/[<>&"]/g, '') + '"</li>'; return; }
    res.innerHTML = hits.slice(0, 14).map(function (h) {
      var d = h[1];
      return '<li><a href="' + base + d.u + '">' + d.t.replace(/[<>&]/g, '') + '<small>' + d.g + '</small></a></li>';
    }).join('');
  }
  if (input) {
    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('keydown', function (e) {
      var links = res.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!links.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (l, i) { l.classList.toggle('sel', i === sel); });
      } else if (e.key === 'Enter' && links.length) { links[sel < 0 ? 0 : sel].click(); }
      else if (e.key === 'Escape') { input.value = ''; render(''); input.blur(); }
    });
    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag))) {
        e.preventDefault(); menu(true); input.focus(); input.select();
      }
    });
  }
  // keep current page visible in sidebar
  var cur = document.querySelector('nav.side [aria-current="page"]');
  if (cur) { var sb = document.querySelector('.sidebar'); sb.scrollTop = Math.max(0, cur.offsetTop - 160); }
  // close the mobile menu after picking a link
  document.querySelectorAll('nav.side a, #results').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  // on this page: mark the section being read
  var links = [].slice.call(document.querySelectorAll('.rail a'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {}; links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); byId[e.target.id].classList.add('on'); } });
    }, { rootMargin: '-96px 0px -65% 0px' });
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) io.observe(t); });
  }
  // safety net: a preview still wider than its stage is scaled down, never scrolled
  function fit() {
    [].forEach.call(document.querySelectorAll('.stage .fit, .stage .items'), function (el) {
      el.style.zoom = '';
      var avail = el.parentElement.clientWidth, need = el.scrollWidth;
      if (need > avail + 1) el.style.zoom = (avail / need).toFixed(3);
    });
  }
  fit(); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
