// Page code for /kalorier-i-mat-kalkulator/. Runs in one closure after lib/kalorier-mat.js (FAKTOR, FELT, matvare,
// forMengde, sum, sokMat) and lib/result-actions.js (resultActions). The food list (/data/matvarer.json, about 50 kB
// gzipped) is fetched only when the visitor starts to search, so it does not slow the page down.
var $k = function (id) { return document.getElementById(id); };
var dec = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' '); };
var heltall = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, ' '); };
var gram = function (v) { return dec(v, v < 10 ? 1 : 0) + ' g'; };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

var alle = null, lasting = null, treff = [], aktiv = -1, valgt = null, maltid = [];
var sok = $k('kmSok'), liste = $k('kmListe');

function last() {
  if (alle) return Promise.resolve(alle);
  if (!lasting) lasting = fetch('/data/matvarer.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { alle = d.matvarer.map(matvare); return alle; })
    .catch(function (e) { lasting = null; throw e; });
  return lasting;
}

function lukk() { liste.hidden = true; sok.setAttribute('aria-expanded', 'false'); sok.removeAttribute('aria-activedescendant'); aktiv = -1; }
function visListe() {
  var q = sok.value.trim();
  if (q.length < 2) { lukk(); return; }
  if (!alle) {
    liste.innerHTML = '<li class="km-ingen" role="option" aria-disabled="true">Laster matvarer …</li>'; liste.hidden = false; sok.setAttribute('aria-expanded', 'true');
    last().then(visListe, function () { liste.innerHTML = '<li class="km-ingen" role="option" aria-disabled="true">Kunne ikke laste matvarene. Prøv igjen.</li>'; });
    return;
  }
  treff = sokMat(alle, q, 8);
  aktiv = -1;
  sok.removeAttribute('aria-activedescendant');
  liste.innerHTML = treff.length ? treff.map(function (m, i) { return '<li role="option" id="kmOpt' + i + '" aria-selected="false" data-i="' + i + '">' + esc(m.navn) + '<span>' + heltall(m.kcal) + ' kcal/100 g</span></li>'; }).join('')
    : '<li class="km-ingen" role="option" aria-disabled="true">Fant ingen matvare. Prøv et annet ord.</li>';
  liste.hidden = false;
  sok.setAttribute('aria-expanded', 'true');
}
function marker(i) {
  var li = liste.querySelectorAll('li[data-i]');
  if (!li.length) return;
  aktiv = (i + li.length) % li.length;
  li.forEach(function (e, n) { e.setAttribute('aria-selected', n === aktiv ? 'true' : 'false'); });
  sok.setAttribute('aria-activedescendant', 'kmOpt' + aktiv);
  li[aktiv].scrollIntoView({ block: 'nearest' });
}

function velg(m) {
  valgt = m;
  sok.value = m.navn;
  lukk();
  var e = $k('kmEnhet');
  e.innerHTML = '<option value="g">gram</option>' + m.porsjoner.map(function (p, i) { return '<option value="' + i + '">' + esc(p.navn) + ' (' + dec(p.g, 1) + ' g)</option>'; }).join('');
  // default: a natural portion (stk, skive, glass, porsjon) rather than desiliter or spiseskje
  var best = -1, poeng = -1;
  m.porsjoner.forEach(function (p, i) {
    var s = /^stk/.test(p.navn) ? (p.navn.indexOf('middels') > 0 ? 6 : 5) : /^(skive|glass$|boks|beger|porsjon|filet|kopp)/.test(p.navn) ? 4 : /desiliter|spiseskje|teskje/.test(p.navn) ? 1 : 2;
    if (s > poeng) { poeng = s; best = i; }
  });
  e.value = best >= 0 ? String(best) : 'g';
  enhet();
  $k('kmValgt').innerHTML = '<strong>' + esc(m.navn) + '</strong>: ' + heltall(m.kcal) + ' kcal, ' + dec(m.protein, 1) + ' g protein, ' + dec(m.fett, 1) + ' g fett og ' + dec(m.karbo, 1) + ' g karbohydrater per 100 g.';
}
function gramNa() {
  if (!valgt) return 0;
  var v = parseFloat(String($k('kmMengde').value).replace(',', '.'));
  if (isNaN(v) || v <= 0) return 0;
  var u = $k('kmEnhet').value;
  return u === 'g' ? v : v * valgt.porsjoner[Number(u)].g;
}
function enhet() {
  var u = $k('kmEnhet').value;
  $k('kmMengdeLbl').textContent = u === 'g' ? 'Gram' : 'Antall';
  $k('kmMengde').value = u === 'g' ? '100' : '1';
  $k('kmMengde').step = u === 'g' ? '1' : '0.5';
  forh();
}
function forh() {
  var g = gramNa();
  $k('kmForh').textContent = g > 0 ? gram(g) + ' gir ' + heltall(forMengde(valgt, g).kcal) + ' kcal' : '';
  $k('kmLeggTil').disabled = !(g > 0);
}
function beskriv(l) {
  return l.u === 'g' ? gram(l.g) : dec(l.antall, 1) + ' ' + l.m.porsjoner[l.u].navn + ' (' + gram(l.g) + ')';
}
function leggTil() {
  var g = gramNa();
  if (!(g > 0)) return false;
  var u = $k('kmEnhet').value;
  maltid.push({ m: valgt, g: g, u: u === 'g' ? 'g' : Number(u), antall: parseFloat(String($k('kmMengde').value).replace(',', '.')) });
  valgt = null; sok.value = '';
  $k('kmEnhet').innerHTML = '<option value="g">gram</option>';
  enhet();
  $k('kmValgt').textContent = 'Lagt til. Søk etter neste matvare, eller trykk Beregn.';
  tegnMaltid(); calc();
  return true;
}
function tegnMaltid() {
  var ul = $k('kmMaltid');
  ul.innerHTML = maltid.length ? maltid.map(function (l, i) {
    return '<li><span>' + esc(l.m.navn) + '<small>' + beskriv(l) + '</small></span><b>' + heltall(forMengde(l.m, l.g).kcal) + ' kcal</b><button type="button" data-fjern="' + i + '" aria-label="Fjern ' + esc(l.m.navn) + '">×</button></li>';
  }).join('') : '<li class="km-tom">Ingen matvarer lagt til ennå.</li>';
}

var siste = null;
function calc() {
  var t = sum(maltid);
  siste = t;
  var tom = !maltid.length;
  $k('kmResult').classList.toggle('km-dim', tom);
  $k('kmMain').textContent = heltall(t.kcal) + ' kcal';
  $k('kmSub').textContent = tom ? 'Søk etter en matvare og legg den til for å se kalorier og næringsinnhold.'
    : maltid.length + (maltid.length === 1 ? ' matvare' : ' matvarer') + ', ' + gram(t.gram) + ' til sammen.';
  var set = function (id, v) { $k(id).textContent = tom ? '–' : v; };
  set('kmKj', heltall(t.kcal * 4.184) + ' kJ');
  set('kmProtein', dec(t.protein, 1) + ' g');
  set('kmFett', dec(t.fett, 1) + ' g');
  set('kmKarbo', dec(t.karbo, 1) + ' g');
  set('kmSukker', dec(t.sukker, 1) + ' g');
  set('kmFiber', dec(t.fiber, 1) + ' g');
  set('kmSalt', dec(t.salt, 2) + ' g');
  set('kmGram', gram(t.gram));
  [['p', 'protein'], ['f', 'fett'], ['k', 'karbo'], ['fi', 'fiber']].forEach(function (x) {
    var v = t.ep ? t.ep[x[1]] : 0;
    $k('kmB' + x[0]).style.width = v + '%';
    $k('kmE' + x[0]).textContent = t.ep ? dec(v, 0) + ' %' : '–';
  });
}
function nullstill() {
  maltid = []; valgt = null; sok.value = ''; lukk();
  $k('kmEnhet').innerHTML = '<option value="g">gram</option>';
  enhet();
  $k('kmValgt').textContent = 'Ingen matvare valgt.';
  tegnMaltid(); calc();
  sok.focus();
}

sok.addEventListener('focus', function () { last().catch(function () {}); });
sok.addEventListener('input', function () { if (valgt && sok.value !== valgt.navn) { valgt = null; $k('kmValgt').textContent = 'Ingen matvare valgt.'; forh(); } visListe(); });
sok.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); if (liste.hidden) visListe(); else marker(aktiv + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); marker(aktiv - 1); }
  else if (e.key === 'Enter') { if (!liste.hidden && treff.length) { e.preventDefault(); velg(treff[aktiv < 0 ? 0 : aktiv]); $k('kmMengde').focus(); } }
  else if (e.key === 'Escape') lukk();
});
liste.addEventListener('mousedown', function (e) { e.preventDefault(); });
liste.addEventListener('click', function (e) { var li = e.target.closest('li[data-i]'); if (li) { velg(treff[Number(li.dataset.i)]); $k('kmMengde').focus(); } });
sok.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== sok) lukk(); }, 120); });
$k('kmEnhet').addEventListener('change', enhet);
$k('kmMengde').addEventListener('input', forh);
$k('kmMengde').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (leggTil()) sok.focus(); } });
$k('kmLeggTil').addEventListener('click', function () { if (leggTil()) sok.focus(); });
$k('kmMaltid').addEventListener('click', function (e) {
  var b = e.target.closest('button[data-fjern]');
  if (!b) return;
  maltid.splice(Number(b.dataset.fjern), 1);
  tegnMaltid(); calc();
  sok.focus();
});
$k('kmBeregn').addEventListener('click', function () {
  leggTil();
  calc();
  if (!maltid.length) { $k('kmValgt').textContent = 'Søk etter en matvare først, og velg den i listen.'; sok.focus(); return; }
  $k('kmResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
$k('kmNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Kalorier i mat',
  rows: function () {
    var t = siste || sum([]);
    var rows = maltid.slice(0, 12).map(function (l) { return [l.m.navn.length > 38 ? l.m.navn.slice(0, 36) + '...' : l.m.navn, beskriv(l) + ': ' + heltall(forMengde(l.m, l.g).kcal) + ' kcal']; });
    if (maltid.length > 12) rows.push(['Flere matvarer', '+ ' + (maltid.length - 12)]);
    return rows.concat([['Kalorier totalt', heltall(t.kcal) + ' kcal (' + heltall(t.kcal * 4.184) + ' kJ)'], ['Protein', dec(t.protein, 1) + ' g'], ['Fett', dec(t.fett, 1) + ' g'],
      ['Karbohydrater', dec(t.karbo, 1) + ' g (herav sukkerarter ' + dec(t.sukker, 1) + ' g)'], ['Kostfiber', dec(t.fiber, 1) + ' g'], ['Salt', dec(t.salt, 2) + ' g'], ['Vekt totalt', gram(t.gram)]]);
  },
  note: 'Kilde: Matvaretabellen 2026. Mattilsynet. www.matvaretabellen.no (CC BY 4.0).',
  file: 'kalorier-i-mat.pdf',
});

tegnMaltid();
enhet();
calc();
