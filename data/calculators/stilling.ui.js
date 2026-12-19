// Page code for /stillingsprosent-kalkulator/. Runs in one closure after lib/stillingsprosent.js (FULLTID, UKER,
// ARSRAMMER, beregn, beregnLaerer) and lib/result-actions.js (resultActions).
var $p = function (id) { return document.getElementById(id); };
var dec = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\s/g, ' '); };
var pst = function (v) { return dec(v, 1) + ' %'; };
var tim = function (v) { return dec(v, 2) + ' timer'; };
var kr = function (v) { return dec(Math.round(v), 0) + ' kr'; };
var num = function (e) { var v = parseFloat(String(e.value).replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
var valgt = function (name) { var e = document.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : ''; };
var siste = null;

function fulltid() {
  var v = $p('spFull').value;
  return v === 'annet' ? (num($p('spAnnet')) || 37.5) : parseFloat(v);
}

function rad(th, td) { return '<tr><th scope="row">' + th + '</th><td>' + td + '</td></tr>'; }

function vis(prosent, tom) {
  $p('spResult').classList.toggle('sp-dim', tom);
  var bar = $p('spBar');
  bar.style.width = tom ? '0' : Math.min(100, prosent) + '%';
  bar.parentNode.classList.toggle('sp-over', prosent > 100.05);
}

function calcVanlig() {
  var kjent = valgt('spKjent');
  var v = num($p('spVerdi'));
  var inp = { kjent: kjent, timer: kjent === 'timer' ? v : 0, prosent: kjent === 'prosent' ? v : 0, fulltid: fulltid(), arslonn: num($p('spLonn')) };
  var r = beregn(inp);
  var tom = v <= 0;
  siste = { modus: 'vanlig', inp: inp, r: r, tom: tom };
  $p('spMainLabel').textContent = kjent === 'timer' ? 'Stillingsprosent' : 'Timer per uke';
  $p('spMain').textContent = tom ? '–' : (kjent === 'timer' ? pst(r.prosent) : tim(r.timer));
  $p('spSub').textContent = tom ? (kjent === 'timer' ? 'Legg inn timene dine for å se stillingsprosenten.' : 'Legg inn stillingsprosenten for å se timene.')
    : (kjent === 'timer' ? tim(r.timer) + ' av ' + dec(r.fulltid, 2) + ' timer per uke' : pst(r.prosent) + ' av ' + dec(r.fulltid, 2) + ' timer per uke') + (r.prosent > 100.05 ? ', mer enn full stilling.' : '.');
  var h = rad(kjent === 'timer' ? 'Timer per uke' : 'Stillingsprosent', tom ? '–' : (kjent === 'timer' ? tim(r.timer) : pst(r.prosent)))
    + rad('Full stilling', dec(r.fulltid, 2) + ' timer per uke')
    + rad('Timer per dag (5 dager)', tom ? '–' : tim(r.perDag))
    + rad('Timer per måned (snitt)', tom ? '–' : tim(r.perMnd))
    + rad('Timer per år (52 uker)', tom ? '–' : dec(r.perAar, 1) + ' timer');
  if (r.arslonn !== null && !tom) h += rad('Årslønn i ' + pst(r.prosent) + ' stilling', kr(r.arslonn)) + rad('Månedslønn (÷ 12)', kr(r.mndLonn));
  $p('spTab').innerHTML = h;
  vis(r.prosent, tom);
}

function rader() {
  return Array.prototype.map.call(document.querySelectorAll('[data-rad]'), function (el) {
    return { id: el.querySelector('[data-fag]').value, timer: num(el.querySelector('[data-ant]')) };
  });
}

function calcLaerer() {
  var inp = { rader: rader(), enhet: valgt('spEnhet'), uker: num($p('spUker')) || UKER };
  var r = beregnLaerer(inp);
  var tom = r.linjer.length === 0;
  siste = { modus: 'laerer', inp: inp, r: r, tom: tom };
  $p('spMainLabel').textContent = 'Stillingsprosent';
  $p('spMain').textContent = tom ? '–' : pst(r.prosent);
  $p('spSub').textContent = tom ? 'Legg inn undervisningstimene dine for å se stillingsprosenten.'
    : 'Ut fra årsrammene i SFS 2213' + (inp.enhet === 'uke45' ? ' og ' + dec(r.uker, 0) + ' undervisningsuker' : '') + (r.prosent > 100.05 ? '. Det er mer enn full stilling.' : '.');
  var h = '';
  r.linjer.forEach(function (l) {
    var enh = inp.enhet === 'uke45' ? dec(l.timer, 2) + ' t/uke' : dec(l.timer, 1) + ' t/år';
    h += rad(l.kort + '<small>' + enh + ' av ' + (inp.enhet === 'uke45' ? dec(l.fullUke, 2) + ' t/uke' : dec(l.t60, 1) + ' t/år') + ' i full stilling</small>', pst(l.prosent));
  });
  if (tom) h = rad('Fag', '–') + rad('Stillingsprosent', '–');
  else h += rad('Samlet stillingsprosent', pst(r.prosent));
  $p('spTab').innerHTML = h;
  vis(r.prosent, tom);
}

function calc() { return valgt('spModus') === 'laerer' ? calcLaerer() : calcVanlig(); }

function modus() {
  var l = valgt('spModus') === 'laerer';
  $p('spVanlig').hidden = l;
  $p('spLaerer').hidden = !l;
  calc();
}

function kjent() {
  var t = valgt('spKjent') === 'timer';
  $p('spVerdiLbl').textContent = t ? 'Dine timer per uke' : 'Din stillingsprosent';
  $p('spVerdi').placeholder = t ? 'f.eks. 22,5' : 'f.eks. 60';
  // keep the person's numbers: switch the value to the other unit
  if (siste && siste.modus === 'vanlig' && !siste.tom) $p('spVerdi').value = String(Math.round((t ? siste.r.timer : siste.r.prosent) * 100) / 100);
  calc();
}

function enhet() {
  var u = valgt('spEnhet') === 'uke45';
  document.querySelectorAll('[data-antlbl]').forEach(function (e) { e.textContent = u ? 'Timer per uke' : 'Timer per år'; });
  $p('spLHelp').textContent = u ? 'Skriv inn undervisningstimer à 45 minutter per uke for hvert fag. Årsrammene er fra SFS 2213 (60/45 min).'
    : 'Skriv inn årsrammetimer à 60 minutter per år for hvert fag, slik de står i arbeidsplanen din.';
  calc();
}

var nr = 2;
function nyRad() {
  var alle = document.querySelectorAll('[data-rad]');
  if (alle.length >= 8) return;
  var kopi = alle[0].cloneNode(true);
  nr += 1;
  kopi.querySelector('[data-fag]').id = 'spFag' + nr;
  kopi.querySelector('.sp-fag label').setAttribute('for', 'spFag' + nr);
  kopi.querySelector('[data-ant]').id = 'spAnt' + nr;
  kopi.querySelector('.sp-ant label').setAttribute('for', 'spAnt' + nr);
  kopi.querySelector('[data-ant]').value = '';
  kopi.querySelector('[data-fag]').value = alle[alle.length - 1].querySelector('[data-fag]').value;
  koble(kopi);
  $p('spRader').appendChild(kopi);
  kopi.querySelector('[data-ant]').focus();
  calc();
}

function koble(el) {
  el.querySelector('[data-fag]').addEventListener('change', calc);
  el.querySelector('[data-ant]').addEventListener('input', calc);
  el.querySelector('[data-fjern]').addEventListener('click', function () {
    if (document.querySelectorAll('[data-rad]').length > 1) el.remove();
    else { el.querySelector('[data-ant]').value = ''; }
    calc();
  });
}

function nullstill() {
  ['spVerdi', 'spAnnet', 'spLonn'].forEach(function (id) { $p(id).value = ''; });
  $p('spFull').value = FULLTID[0].id;
  $p('spAnnetW').hidden = true;
  $p('spUker').value = String(UKER);
  var alle = document.querySelectorAll('[data-rad]');
  for (var i = alle.length - 1; i >= 2; i--) alle[i].remove();
  document.querySelectorAll('[data-ant]').forEach(function (e) { e.value = ''; });
  document.querySelector('input[name="spKjent"][value="timer"]').checked = true;
  document.querySelector('input[name="spEnhet"][value="uke45"]').checked = true;
  siste = null;
  kjent();
  enhet();
  (valgt('spModus') === 'laerer' ? document.querySelector('[data-ant]') : $p('spVerdi')).focus();
}

document.querySelectorAll('input[name="spModus"]').forEach(function (e) { e.addEventListener('change', modus); });
document.querySelectorAll('input[name="spKjent"]').forEach(function (e) { e.addEventListener('change', kjent); });
document.querySelectorAll('input[name="spEnhet"]').forEach(function (e) { e.addEventListener('change', enhet); });
['spVerdi', 'spAnnet', 'spLonn', 'spUker'].forEach(function (id) { $p(id).addEventListener('input', calc); });
$p('spFull').addEventListener('change', function () { $p('spAnnetW').hidden = $p('spFull').value !== 'annet'; calc(); });
document.querySelectorAll('[data-rad]').forEach(koble);
$p('spLeggTil').addEventListener('click', nyRad);
$p('spBeregn').addEventListener('click', function () { calc(); $p('spResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$p('spNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Stillingsprosent kalkulator',
  rows: function () {
    var s = siste, r = s.r, rows;
    if (s.modus === 'vanlig') {
      rows = [['Stillingsprosent', pst(r.prosent)], ['Timer per uke', tim(r.timer)], ['Full stilling', dec(r.fulltid, 2) + ' timer per uke'],
        ['Timer per måned (snitt)', tim(r.perMnd)], ['Timer per år (52 uker)', dec(r.perAar, 1) + ' timer']];
      if (r.arslonn !== null) rows.push(['Årslønn i stillingen', kr(r.arslonn)], ['Månedslønn', kr(r.mndLonn)]);
      return rows;
    }
    rows = [['Telling', s.inp.enhet === 'uke45' ? 'Timer à 45 min per uke, ' + dec(r.uker, 0) + ' uker' : 'Årsrammetimer à 60 min per år']];
    r.linjer.forEach(function (l) { rows.push([l.kort, dec(l.timer, 2) + (s.inp.enhet === 'uke45' ? ' t/uke' : ' t/år') + ' = ' + pst(l.prosent)]); });
    rows.push(['Samlet stillingsprosent', pst(r.prosent)]);
    return rows;
  },
  note: 'Årsrammer for lærere fra SFS 2213 (2026–2027). Resultatet er veiledende.',
  file: 'stillingsprosent.pdf',
});

calc();
