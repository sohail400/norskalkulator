// Page code for /gram-til-dl/. Runs in one closure after lib/gramdl.js (VARER, finn, tilDl, tilGram) and
// lib/result-actions.js (resultActions).
var $g = function (id) { return document.getElementById(id); };
var nb = function (v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('nb-NO', { maximumFractionDigits: d }).replace(/\s/g, '\u00a0'); };
var dlTxt = function (v) { return nb(v, v < 1 ? 2 : 1) + '\u00a0dl'; };
var gTxt = function (v) { return nb(v, v < 10 ? 1 : 0) + '\u00a0g'; };
var tall = function (s) { var v = parseFloat(String(s).replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
var STD = { retning: 'g', vare: 'Hvetemel', g: '100', dl: '1' };
var siste = null;

(function () {
  var html = '', gruppe = '';
  VARER.forEach(function (v) {
    if (v[4] !== gruppe) { if (gruppe) html += '</optgroup>'; gruppe = v[4]; html += '<optgroup label="' + gruppe + '">'; }
    html += '<option value="' + v[0] + '">' + v[0] + ' (' + v[2] + '\u00a0g/dl)</option>';
  });
  $g('gdVare').innerHTML = html + '</optgroup>';
})();
var retning = function () { return document.querySelector('input[name="gdRetning"]:checked').value; };

function calc() {
  var r = retning(), v = finn($g('gdVare').value), m = tall($g('gdMengde').value);
  var navn = v[0].toLowerCase();
  $g('gdMengdeLabel').textContent = r === 'g' ? 'Mengde i gram' : 'Mengde i dl';
  $g('gdLabel').textContent = r === 'g' ? v[0] + ' i dl' : v[0] + ' i gram';
  var rader = r === 'g' ? [50, 100, 200, 250, 300, 500, 1000] : [0.5, 1, 1.5, 2, 3, 4, 5, 10];
  $g('gdTabellTittel').textContent = 'Vanlige mengder ' + navn;
  document.querySelector('.gd-tabell thead tr').innerHTML = r === 'g' ? '<th scope="col">Gram</th><th scope="col">Dl</th>' : '<th scope="col">Dl</th><th scope="col">Gram</th>';
  $g('gdTabell').innerHTML = rader.map(function (x) {
    return r === 'g' ? '<tr><td>' + gTxt(x) + '</td><td>' + dlTxt(tilDl(x, v[2])) + '</td></tr>' : '<tr><td>' + dlTxt(x) + '</td><td>' + gTxt(tilGram(x, v[2])) + '</td></tr>';
  }).join('');
  if (!(m > 0)) {
    siste = null;
    $g('gdMain').textContent = '–';
    $g('gdSub').textContent = 'Skriv inn en mengde større enn 0.';
    ['gdRDl', 'gdRMl', 'gdRSs', 'gdRG'].forEach(function (id) { $g(id).textContent = '–'; });
    return;
  }
  var gram = r === 'g' ? m : tilGram(m, v[2]);
  var dl = r === 'g' ? tilDl(m, v[2]) : m;
  siste = { v: v, r: r, m: m, gram: gram, dl: dl };
  $g('gdMain').textContent = r === 'g' ? dlTxt(dl) : gTxt(gram);
  $g('gdSub').textContent = gTxt(gram) + ' ' + navn + ' er ' + dlTxt(dl) + '. 1 dl ' + navn + ' veier ' + v[2] + ' g, ifølge Matvaretabellen.';
  $g('gdRDl').textContent = dlTxt(dl);
  $g('gdRMl').textContent = nb(dl * 100, 0) + '\u00a0ml';
  $g('gdRSs').textContent = v[3] ? nb(gram / v[3], 1) + ' ss (1 ss = ' + nb(v[3], 1) + '\u00a0g)' : 'Ikke oppgitt';
  $g('gdRG').textContent = gTxt(gram);
}

function nullstill() {
  document.querySelector('input[name="gdRetning"][value="' + STD.retning + '"]').checked = true;
  $g('gdVare').value = STD.vare; $g('gdMengde').value = STD.g;
  calc();
}

document.querySelectorAll('input[name="gdRetning"]').forEach(function (el) {
  el.addEventListener('change', function () { $g('gdMengde').value = el.value === 'g' ? STD.g : STD.dl; calc(); });
});
$g('gdVare').addEventListener('change', calc);
$g('gdMengde').addEventListener('input', calc);
$g('gdBeregn').addEventListener('click', function () { calc(); $g('gdResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$g('gdNullstill').addEventListener('click', function () { nullstill(); $g('gdMengde').focus(); });

resultActions({
  title: 'Gram til dl',
  rows: function () {
    if (!siste) return [['Resultat', 'Skriv inn en mengde']];
    var s = siste;
    var rows = [['Ingrediens', s.v[0] + ' (' + s.v[2] + ' g per dl)'], ['Gram', gTxt(s.gram)], ['Desiliter', dlTxt(s.dl)], ['Milliliter', nb(s.dl * 100, 0) + ' ml']];
    if (s.v[3]) rows.push(['Spiseskjeer', nb(s.gram / s.v[3], 1) + ' ss']);
    return rows;
  },
  note: 'Vekter fra Matvaretabellen 2026, Mattilsynet (CC BY 4.0).',
  file: 'gram-til-dl.pdf',
});

nullstill();
