// Page code for /lonnsoppgjor-kalkulator/. Runs in one closure after lib/lonnsoppgjor.js (RAMMER, beregn, ...) and
// lib/result-actions.js (resultActions).
var $l = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var pst = function (v) { return (Math.round(v * 100) / 100).toLocaleString('nb-NO') + '\u00a0%'; };
var tall = function (s) { var v = parseFloat(String(s).replace(/[\s\u00a0kr%]/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
var MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
var STD = { per: 'aar', lonn: '600 000', type: 'prosent', verdi: '4,4', virk: 4, utbet: 5, kpi: String(KPI_ANSLAG.kpi).replace('.', ',') };
var VERDI = { prosent: ['Tillegg i prosent', '4,4'], kr: ['Tillegg i kroner per år', '25 000'], time: ['Tillegg i kroner per time', '10'] };
var siste = null;

['loVirk', 'loUtbet'].forEach(function (id) {
  $l(id).innerHTML = MND.map(function (n, i) { return '<option value="' + i + '">' + (id === 'loVirk' ? '1. ' : 'Lønnen for ') + n + '</option>'; }).join('');
});
var valgt = function (name) { return document.querySelector('input[name="' + name + '"]:checked').value; };

function hjelp(type) {
  $l('loVerdiLabel').textContent = VERDI[type][0];
  $l('loVerdiHelp').textContent = type === 'prosent'
    ? '4,4 % er rammen for frontfaget i 2026. Rammen er et snitt, ikke det alle får.'
    : type === 'time' ? 'Regnes om med 1 950 timer i året (37,5 timer i uken).' : 'Skriv tillegget for et helt år, før skatt.';
}

function calc() {
  var per = valgt('loPer'), type = valgt('loType');
  $l('loLonnLabel').textContent = per === 'mnd' ? 'Månedslønn før oppgjøret (kr)' : 'Årslønn før oppgjøret (kr)';
  var inn = { lonn: tall($l('loLonn').value), per: per, type: type, verdi: tall($l('loVerdi').value), virk: Number($l('loVirk').value), utbet: Number($l('loUtbet').value), kpi: tall($l('loKpi').value) };
  if (!(inn.lonn > 0) || !(inn.verdi >= 0) || !isFinite(inn.kpi)) {
    siste = null;
    $l('loMain').textContent = '–';
    $l('loSub').textContent = 'Skriv inn lønn, tillegg og prisvekst som tall.';
    ['loRNyMnd', 'loROkMnd', 'loROkAar', 'loRPst', 'loREtter', 'loRIAar', 'loRReal'].forEach(function (id) { $l(id).textContent = '–'; });
    $l('loNote').textContent = '';
    return;
  }
  var r = beregn(inn);
  siste = { inn: inn, r: r };
  $l('loMain').textContent = kr(r.ny);
  $l('loSub').textContent = 'Fra ' + kr(r.aarslonn) + ' til ' + kr(r.ny) + ' i året, ' + kr(r.okningMnd) + ' mer i måneden før skatt.';
  $l('loRNyMnd').textContent = kr(r.nyMnd);
  $l('loROkMnd').textContent = kr(r.okningMnd);
  $l('loROkAar').textContent = kr(r.okning);
  $l('loRPst').textContent = pst(r.prosent);
  $l('loREtterLabel').textContent = 'Etterbetaling (' + r.mndEtter + (r.mndEtter === 1 ? ' måned)' : ' måneder)');
  $l('loREtter').textContent = r.mndEtter ? kr(r.etterbetaling) : 'Ingen';
  $l('loRIAar').textContent = kr(r.iAar);
  $l('loRReal').textContent = pst(r.real);
  var note = [];
  if (inn.utbet < inn.virk) note.push('Utbetalingsmåneden er før virkningsdatoen. Da blir det ingen etterbetaling.');
  if (r.mndEtter) note.push('Etterbetalingen for ' + MND[inn.virk] + (r.mndEtter > 1 ? '–' + MND[inn.utbet - 1] : '') + ' kommer vanligvis sammen med den første lønnen med nytt tillegg, i ' + MND[inn.utbet] + '.');
  note.push(r.real >= 0 ? 'Med ' + pst(inn.kpi) + ' prisvekst øker kjøpekraften din med ' + pst(r.real) + '.' : 'Med ' + pst(inn.kpi) + ' prisvekst går kjøpekraften din ned med ' + pst(-r.real) + '.');
  $l('loNote').textContent = note.join(' ');
}

function nullstill() {
  document.querySelector('input[name="loPer"][value="' + STD.per + '"]').checked = true;
  document.querySelector('input[name="loType"][value="' + STD.type + '"]').checked = true;
  $l('loLonn').value = STD.lonn; $l('loVerdi').value = STD.verdi; $l('loKpi').value = STD.kpi;
  $l('loVirk').value = String(STD.virk); $l('loUtbet').value = String(STD.utbet);
  hjelp(STD.type);
  calc();
}

document.querySelectorAll('input[name="loType"]').forEach(function (el) {
  el.addEventListener('change', function () { hjelp(el.value); $l('loVerdi').value = VERDI[el.value][1]; calc(); });
});
document.querySelectorAll('input[name="loPer"]').forEach(function (el) {
  el.addEventListener('change', function () {
    var v = tall($l('loLonn').value);
    if (v > 0) $l('loLonn').value = Math.round(el.value === 'mnd' ? v / 12 : v * 12).toLocaleString('nb-NO');
    calc();
  });
});
var inputs = document.querySelector('.lo-calc .nk-calc-inputs');
inputs.addEventListener('input', function (e) { if (e.target.type === 'text') calc(); });
inputs.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') calc(); });
$l('loBeregn').addEventListener('click', function () { calc(); $l('loResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$l('loNullstill').addEventListener('click', function () { nullstill(); $l('loLonn').focus(); });

resultActions({
  title: 'Lønnsoppgjør kalkulator',
  rows: function () {
    if (!siste) return [['Resultat', 'Skriv inn lønn og tillegg']];
    var i = siste.inn, r = siste.r;
    return [
      ['Lønn før oppgjøret', kr(r.aarslonn) + ' i året'],
      ['Tillegg', i.type === 'prosent' ? pst(i.verdi) : i.type === 'time' ? kr(i.verdi) + ' per time' : kr(i.verdi) + ' per år'],
      ['Gjelder fra', '1. ' + MND[i.virk]],
      ['Ny årslønn', kr(r.ny)],
      ['Ny månedslønn', kr(r.nyMnd)],
      ['Økning per måned', kr(r.okningMnd)],
      ['Økning i prosent', pst(r.prosent)],
      ['Etterbetaling', r.mndEtter ? kr(r.etterbetaling) + ' (' + r.mndEtter + ' mnd)' : 'Ingen'],
      ['Lønn i år med tillegget', kr(r.iAar)],
      ['Reallønnsvekst (KPI ' + pst(i.kpi) + ')', pst(r.real)],
    ];
  },
  note: 'Beløpene er før skatt. Månedslønn er årslønn delt på 12.',
  file: 'lonnsoppgjor.pdf',
});

nullstill();
