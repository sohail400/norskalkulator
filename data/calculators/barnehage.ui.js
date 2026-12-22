// Page code for /barnehage-pris-kalkulator/. Runs in one closure after lib/barnehage.js (beregn, PERIODER, ...) and
// lib/result-actions.js (resultActions).
var $b = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0.]/g, '').replace(',', '.'); var v = Number(t); return t !== '' && isFinite(v) && v >= 0 ? v : NaN; };
var siste = null;
var NAVN = ['Barn 1 (eldste)', 'Barn 2', 'Barn 3', 'Barn 4'];
var opt = function (l) { return l.map(function (x) { return '<option value="' + x.id + '">' + x.navn + '</option>'; }).join(''); };
$b('bhKommune').innerHTML = opt(KOMMUNER);
$b('bhPeriode').innerHTML = opt(PERIODER);

function aldre() {
  var n = Number($b('bhBarn').value), box = $b('bhAlder');
  var valgt = Array.prototype.map.call(box.querySelectorAll('input'), function (i) { return i.checked; });
  var h = '';
  for (var i = 0; i < n; i++) h += '<label class="bh-check"><input type="checkbox"' + (valgt[i] === false ? '' : ' checked') + '> ' + NAVN[i] + ' er 2–5 år</label>';
  box.innerHTML = h;
}

function calc() {
  var barn = Array.prototype.map.call($b('bhAlder').querySelectorAll('input'), function (i) { return { kjernetid: i.checked }; });
  var inntekt = tall($b('bhInntekt').value);
  var harInntekt = inntekt >= 0;
  var kost = tall($b('bhKost').value) || 0;
  var r = beregn({ periodeId: $b('bhPeriode').value, kommune: $b('bhKommune').value, inntekt: harInntekt ? inntekt : -1, barn: barn, kost: kost });
  var rows = r.rader.map(function (x) {
    var merk = [];
    if (x.soesken === 0.7) merk.push('30 % søskenrabatt');
    if (x.soesken === 0) merk.push('gratis, søsken');
    if (x.kjerne && x.soesken) merk.push('gratis kjernetid');
    return [NAVN[x.nr - 1] + (merk.length ? ' (' + merk.join(', ') + ')' : ''), kr(x.pris)];
  });
  if (r.kostMnd) rows.push(['Matpenger', kr(r.kostMnd)]);
  rows.push(['Per år (' + MND + ' måneder)', kr(r.aar)]);
  $b('bhMain').textContent = kr(r.mnd);
  $b('bhSub').textContent = 'Makspris for én heltidsplass: ' + kr(r.maks) + ' per måned.';
  $b('bhRows').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
  var note = [];
  if (!harInntekt) note.push('Skriv inn inntekten for å se om du får redusert pris eller gratis kjernetid.');
  else if (r.maks && r.redusert) note.push('Prisen er redusert fordi én plass ikke skal koste mer enn 6 % av inntekten.');
  if (harInntekt && r.lavInntekt && r.maks) note.push('Inntekten er under ' + kr(r.grense) + ', så barn fra 2 til 5 år får 20 timer gratis per uke.');
  if (harInntekt && r.maks && (r.redusert || r.lavInntekt)) note.push('Du må søke kommunen om redusert betaling og gratis kjernetid.');
  $b('bhNote').textContent = note.join(' ');
  siste = { rows: [['Antall barn', String(barn.length)], ['Inntekt', harInntekt ? kr(inntekt) : 'ikke oppgitt'], ['Gjelder', periode($b('bhPeriode').value).navn]].concat(rows, [['Per måned i alt', kr(r.mnd)]]) };
}

function nullstill() {
  $b('bhBarn').value = '1'; $b('bhAlder').innerHTML = ''; aldre();
  $b('bhInntekt').value = '800 000'; $b('bhKost').value = '';
  $b('bhKommune').value = 'vanlig'; $b('bhPeriode').value = '2026';
  calc();
}

$b('bhBarn').addEventListener('change', function () { aldre(); calc(); });
document.querySelector('.bh-calc .nk-calc-inputs').addEventListener('change', calc);
['bhInntekt', 'bhKost'].forEach(function (id) { $b(id).addEventListener('input', calc); });
$b('bhBeregn').addEventListener('click', function () { calc(); $b('bhResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$b('bhNullstill').addEventListener('click', function () { nullstill(); $b('bhBarn').focus(); });

resultActions({
  title: 'Barnehage pris kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Velg antall barn']]; },
  note: 'Heltidsplass. Kilder: Utdanningsdirektoratet og forskrift om foreldrebetaling i barnehager. Kommunen avgjør hva du skal betale.',
  file: 'barnehagepris.pdf',
});

nullstill();
