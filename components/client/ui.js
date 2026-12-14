// Browser code for the search boxes, the "Kategorier" menu and the phone menus. Plain JavaScript: pages are static
// HTML and calculators run as ordinary scripts, so React is not loaded in the browser (it would cost ~60 KB per page).
(function () {
  var CATS = __CATEGORIES__;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- search
  var index = null, loading = null;
  // æ/ø/å and case do not matter: "lonn", "LØNN" and "lønn" are the same
  function norm(s) { return s.toLowerCase().replace(/å/g, 'a').replace(/[øö]/g, 'o').replace(/[æä]/g, 'ae').replace(/é/g, 'e').replace(/[^a-z0-9%]+/g, ' ').trim(); }
  function load() {
    if (!loading) loading = fetch('/search-index.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (list) {
      index = list.map(function (x) { return { x: x, t: norm(x.t), k: x.k.map(norm), s: norm(x.s) }; });
    }).catch(function () { loading = null; });
    return loading;
  }
  function wordStart(text, w) { return (' ' + text).indexOf(' ' + w) >= 0; }
  function score(e, q, terms) {
    var n = 0;
    for (var i = 0; i < terms.length; i++) {
      var w = terms[i], best = 0;
      if (wordStart(e.t, w)) best = 40; else if (e.t.indexOf(w) >= 0) best = 25;
      else if (e.k.some(function (k) { return wordStart(k, w); })) best = 20;
      else if (e.s.indexOf(w) >= 0 || e.k.some(function (k) { return k.indexOf(w) >= 0; })) best = 10;
      if (!best) return 0;
      n += best;
    }
    n /= terms.length;
    if (e.t.indexOf(q) === 0) n += 60; else if (e.k.indexOf(q) >= 0) n += 50; else if (e.k.some(function (k) { return k.indexOf(q) === 0; })) n += 15;
    return n - e.t.length / 100;
  }
  function find(text) {
    var q = norm(text);
    if (!q || !index) return [];
    var terms = q.split(' ');
    return index.map(function (e) { return { x: e.x, n: score(e, q, terms) }; }).filter(function (r) { return r.n > 0; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, 6).map(function (r) { return r.x; });
  }
  function setup(form) {
    var input = $('input', form), list = $('[role=listbox]', form), status = $('[role=status]', form);
    var items = [], active = -1;
    function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
    function mark(i) {
      active = i;
      $$('[role=option]', list).forEach(function (o, n) { o.setAttribute('aria-selected', String(n === i)); });
      if (i >= 0) { input.setAttribute('aria-activedescendant', list.id + '-' + i); } else input.removeAttribute('aria-activedescendant');
    }
    function render() {
      var text = input.value.trim();
      items = find(text);
      list.textContent = '';
      if (!text || !index) { status.textContent = ''; return close(); }
      items.forEach(function (x, i) {
        var a = document.createElement('a'), c = CATS[x.c] || ['', 'math'];
        a.href = '/' + x.s + '/'; a.id = list.id + '-' + i; a.setAttribute('role', 'option'); a.tabIndex = -1; a.className = 'nk-option';
        a.innerHTML = '<svg aria-hidden="true"><use href="#i-' + c[1] + '"/></svg><span></span><small></small>';
        // the matching start of the title in bold
        var span = a.children[1], at = x.t.toLowerCase().indexOf(text.toLowerCase());
        if (at >= 0) { var b = document.createElement('b'); b.textContent = x.t.slice(at, at + text.length); span.append(x.t.slice(0, at), b, x.t.slice(at + text.length)); } else span.textContent = x.t;
        a.children[2].textContent = c[0];
        a.addEventListener('mousemove', function () { if (active !== i) mark(i); });
        list.appendChild(a);
      });
      if (!items.length) { var p = document.createElement('p'); p.className = 'nk-none'; p.textContent = 'Ingen treff. Prøv et annet ord, eller '; var l = document.createElement('a'); l.href = '/#alle-kalkulatorer'; l.textContent = 'se alle kalkulatorer'; p.append(l, '.'); list.appendChild(p); }
      status.textContent = items.length ? items.length + ' forslag. Bruk piltastene.' : 'Ingen treff.';
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      mark(items.length ? 0 : -1);
    }
    var go = function () { if (items[active]) location.href = '/' + items[active].s + '/'; else if (items[0]) location.href = '/' + items[0].s + '/'; else input.focus(); };
    input.addEventListener('focus', function () { load().then(function () { if (document.activeElement === input && input.value) render(); }); });
    input.addEventListener('input', function () { if (index) render(); else load().then(render); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) return render();
        if (items.length) mark((active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
      } else if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); close(); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); load().then(function () { if (list.hidden && input.value.trim()) render(); go(); }); });
    form.addEventListener('focusout', function (e) { if (!form.contains(e.relatedTarget)) close(); });
    list.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep the focus in the field while clicking
  }
  $$('form[data-search]').forEach(setup);

  // ---- phone: full-screen menu and search (<dialog> keeps the focus inside and closes on Esc)
  function open(d) {
    d.showModal(); document.documentElement.style.overflow = 'hidden';
    var i = $('input', d); if (i) i.focus();
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { open($('#' + b.dataset.open)); }); });
  $$('dialog.nk-sheet').forEach(function (d) {
    d.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
    d.addEventListener('click', function (e) { if (e.target.closest('[data-close], a[href*="#"]')) d.close(); });
  });

  // ---- the "Kategorier" menu
  var button = $('#nk-cat-button'), menu = $('#nk-mega');
  function toggle(show, focus) {
    menu.hidden = !show; button.setAttribute('aria-expanded', String(show));
    if (focus) (show ? $('a', menu) : button).focus();
  }
  if (button && menu) {
    // Enter and Space also arrive as a click (detail 0): then the focus moves into the menu
    button.addEventListener('click', function (e) { toggle(menu.hidden, menu.hidden && e.detail === 0); });
    document.addEventListener('click', function (e) { if (!menu.hidden && (!menu.contains(e.target) || e.target.closest('a[href*="#"]')) && !button.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function (e) {
      if (menu.hidden) return;
      if (e.key === 'Escape') return toggle(false, true);
      if (e.key !== 'Tab') return;
      var f = [button].concat($$('a', menu)), i = f.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); button.focus(); }
    });
  }

  // ---- "/" goes to the search box, unless something is being typed
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || $('dialog[open]')) return;
    var box = $$('form[data-search] input').filter(function (i) { return i.getClientRects().length; }).sort(function (a, b) { return (b.id === 'nk-search') - (a.id === 'nk-search'); })[0]; // the big one first
    e.preventDefault();
    if (box) { box.focus(); box.scrollIntoView({ block: 'nearest' }); } else open($('#nk-find'));
  });

  // ---- links to the A–Å list open it
  function openList() { var d = location.hash === '#alle-kalkulatorer' && $('#alle-kalkulatorer details'); if (d) d.open = true; }
  window.addEventListener('hashchange', openList); openList();
  $$('a[href$="#alle-kalkulatorer"]').forEach(function (a) { a.addEventListener('click', function () { var d = $('#alle-kalkulatorer details'); if (d) d.open = true; }); });
})();
