// Page code for /barnepensjon-kalkulator/. Runs in one closure after lib/barnepensjon.js (beregn, G, ...) and
// lib/result-actions.js (resultActions).
var $b = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0.]/g, '').replace(/kr$/i, '').replace(',', '.'); var v = Number(t); return t !== '' && isFinite(v) && v >= 0 ? v : NaN; };
var MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
var naa = new Date(), AAR = naa.getFullYear(), MAANED = naa.getMonth() + 1;
var siste = null;

$b('bpMnd').innerHTML = MND.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join('');
var aarValg = '';
for (var y = AAR; y >= AAR - 20; y--) aarValg += '<option value="' + y + '">' + y + '</option>';
$b('bpAar').innerHTML = aarValg;

function tom(tekst) {
  siste = null;
  $b('bpMain').textContent = '–'; $b('bpRows').innerHTML = ''; $b('bpNote').textContent = ''; $b('bpSub').textContent = tekst;
}

function calc() {
  var tidTekst = $b('bpTid').value, tid = tall(tidTekst), fodtAar = Number($b('bpAar').value), fodtMnd = Number($b('bpMnd').value);
  if (!(tid >= 0)) return tom('Skriv inn trygdetiden i år (0–40).');
  if (fodtAar === AAR && fodtMnd > MAANED) return tom('Fødselsmåneden er frem i tid.');
  var foreldre = $b('bpForeldre').value, barn = Number($b('bpBarn').value), ufore = tall($b('bpUfore').value) || 0;
  var r = beregn({ foreldre: foreldre, trygdetid: tid, barn: barn, ufore: ufore, fodtAar: fodtAar, fodtMnd: fodtMnd, aar: AAR, mnd: MAANED });
  if (r.alder >= ALDER_GRENSE && r.igjen === 0 && !(fodtAar + ALDER_GRENSE === AAR && fodtMnd === MAANED)) {
    tom('Barnepensjonen stopper etter måneden barnet fyller 20 år.');
    $b('bpMain').textContent = kr(0);
    return;
  }
  var slutt = MND[r.slutt.mnd - 1] + ' ' + r.slutt.aar;
  var rows = [['Per år før skatt', kr(ufore ? r.perBarn * 12 : r.aarBelop)], ['Skattetrekk 17 %', '− ' + kr(r.trekk)], ['Utbetalt per måned', kr(r.netto)]];
  if (barn > 1) rows.push(['Alle ' + barn + ' barn per måned, før skatt', kr(r.alle)]);
  rows.push(['Til og med', slutt]);
  rows.push(['Sum per barn etter denne måneden, før skatt', kr(r.sum)]);
  $b('bpMain').textContent = kr(r.perBarn);
  $b('bpSub').textContent = (foreldre === 'begge' ? '2,25 G' : '1 G') + (r.andel < 1 ? ', redusert til ' + Math.round(r.andel * 40 * 10) / 10 + '/40 for trygdetid' : '') + ' (G = ' + kr(G) + ').';
  $b('bpRows').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
  $b('bpNote').textContent = (r.alder >= 18 ? 'Fra 18 år må barnet søke selv. ' : '') + 'Summen er regnet med dagens G. G endres 1. mai hvert år.';
  siste = { rows: [['Mistet', foreldre === 'begge' ? 'begge foreldrene' : 'én forelder'], ['Født', MND[fodtMnd - 1] + ' ' + fodtAar], ['Trygdetid', Math.min(40, tid) + ' år'], ['Per måned før skatt', kr(r.perBarn)]].concat(rows) };
}

function nullstill() {
  $b('bpForeldre').value = 'en'; $b('bpMnd').value = '1'; $b('bpAar').value = String(AAR - 10);
  $b('bpTid').value = '40'; $b('bpBarn').value = '1'; $b('bpUfore').value = '';
  calc();
}

document.querySelector('.bp-calc .nk-calc-inputs').addEventListener('change', calc);
['bpTid', 'bpUfore'].forEach(function (id) { $b(id).addEventListener('input', calc); });
$b('bpBeregn').addEventListener('click', function () { calc(); $b('bpResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$b('bpNullstill').addEventListener('click', function () { nullstill(); $b('bpForeldre').focus(); });

resultActions({
  title: 'Barnepensjon kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Fyll ut feltene']]; },
  note: 'Anslag etter folketrygdloven kapittel 18 med G = ' + kr(G) + '. 17 % er forskuddstrekk, ikke endelig skatt. Nav avgjør hva barnet får.',
  file: 'barnepensjon.pdf',
});

nullstill();
