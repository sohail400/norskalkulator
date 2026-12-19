// Page code for /valuta-kalkulator/. Runs in one closure after NK_DATA (snapshot data/valuta.json, from
// scripts/make-valuta.mjs), lib/valuta.js (API, POPULAER, lesNorgesBank, kurs, omregn, endring) and
// lib/result-actions.js (resultActions). Today's rates are fetched from Norges Bank once the page has loaded; until then,
// or if that fails, the snapshot is used and its date is shown.
var $v = function (id) { return document.getElementById(id); };
var data = NK_DATA, live = false, siste = null;
var nf = function (v, min, max) { return v.toLocaleString('nb-NO', { minimumFractionDigits: min, maximumFractionDigits: max }).replace(/\s/g, ' '); };
var belopTxt = function (v) { return nf(v, v >= 100000 ? 0 : 2, 2); };
// a rate with 4 significant digits, at least 2 decimals (1 JPY = 0,06190 kr)
var kursTxt = function (v) { var d = v >= 100 ? 2 : Math.min(8, Math.max(2, 3 - Math.floor(Math.log10(v)))); return nf(v, d, d); };
var datoTxt = function (iso) { var p = iso.split('-'); return Number(p[2]) + '.' + Number(p[1]) + '.' + p[0]; };
var navn = function (k) { return k === 'NOK' ? 'Norske kroner' : (data.kurser[k] ? data.kurser[k].navn : k); };

function fyll(sel, valgt) {
  var koder = Object.keys(data.kurser);
  var pop = ['NOK'].concat(POPULAER.filter(function (k) { return koder.indexOf(k) >= 0; }));
  var rest = koder.filter(function (k) { return pop.indexOf(k) < 0; }).sort(function (a, b) { return navn(a).localeCompare(navn(b), 'nb'); });
  var opt = function (k) { return '<option value="' + k + '">' + k + ' – ' + navn(k) + '</option>'; };
  sel.innerHTML = '<optgroup label="Mest brukt">' + pop.map(opt).join('') + '</optgroup><optgroup label="Alle valutaer">' + rest.map(opt).join('') + '</optgroup>';
  sel.value = koder.indexOf(valgt) >= 0 || valgt === 'NOK' ? valgt : 'NOK';
}
var belop = function () { var v = parseFloat(String($v('vkBelop').value).replace(/\s/g, '').replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; };
var paslag = function () { var v = parseFloat(String($v('vkPaslag').value).replace(',', '.')); return isNaN(v) || v < 0 ? 0 : Math.min(50, v); };

function calc() {
  var fra = $v('vkFra').value, til = $v('vkTil').value, b = belop(), p = paslag();
  var r = omregn(data, b, fra, til, p);
  siste = { fra: fra, til: til, b: b, p: p, r: r };
  if (!r) return;
  $v('vkLabel').textContent = belopTxt(b) + ' ' + fra + ' blir';
  $v('vkMain').textContent = belopTxt(r.brutto) + ' ' + til;
  $v('vkSub').textContent = navn(fra) + ' til ' + navn(til).toLowerCase() + (p > 0 ? '. Med ' + nf(p, 0, 1) + ' % påslag får du omtrent ' + belopTxt(r.netto) + ' ' + til + '.' : '.');
  $v('vkKurs').textContent = '1 ' + fra + ' = ' + kursTxt(r.rate) + ' ' + til;
  $v('vkOmvendt').textContent = '1 ' + til + ' = ' + kursTxt(r.omvendt) + ' ' + fra;
  var e = endring(data, fra, til);
  $v('vkEndring').textContent = e === null || fra === til ? '–' : (e > 0 ? '+' : e < 0 ? '−' : '') + nf(Math.abs(e), 2, 2) + ' %';
  $v('vkNetto').textContent = p > 0 ? belopTxt(r.netto) + ' ' + til + ' (' + nf(p, 0, 1) + ' %)' : 'Ingen påslag lagt inn';
  $v('vkDato').textContent = datoTxt(data.dato) + (live ? '' : ' (lagret kurs)');
  var mengder = [1, 10, 50, 100, 500, 1000];
  $v('vkHurtig').innerHTML = mengder.map(function (m) { return '<tr><th scope="row">' + nf(m, 0, 0) + ' ' + fra + '</th><td>' + belopTxt(m * r.rate) + ' ' + til + '</td></tr>'; }).join('');
  $v('vkHurtigT').textContent = 'Vanlige beløp, ' + fra + ' til ' + til;
}

// the rate table in the page text follows today's rates too
function oppdaterTekst() {
  document.querySelectorAll('.nk-table').forEach(function (fig) {
    var cap = fig.querySelector('caption');
    if (!cap || cap.textContent.indexOf('Valutakurser') !== 0) return;
    cap.textContent = 'Valutakurser ' + datoTxt(data.dato) + ' (Norges Bank)';
    fig.querySelectorAll('tbody tr').forEach(function (tr) {
      var m = tr.firstElementChild.textContent.match(/\(([A-Z]{3})\)/);
      var k = m && data.kurser[m[1]];
      if (!k) return;
      var td = tr.querySelectorAll('td');
      td[0].textContent = kursTxt(k.kurs) + ' kr';
      td[1].textContent = belopTxt(100 / k.kurs) + ' ' + m[1];
    });
  });
}

function hent() {
  fetch(API).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    var d = lesNorgesBank(j);
    if (!d.kurser.USD || !d.kurser.EUR) throw new Error('data');
    data = d; live = true;
    var fra = $v('vkFra').value, til = $v('vkTil').value;
    fyll($v('vkFra'), fra); fyll($v('vkTil'), til);
    calc(); oppdaterTekst();
  }).catch(function () { /* keep the snapshot; its date is shown */ });
}

function nullstill() {
  $v('vkBelop').value = '100';
  $v('vkPaslag').value = '';
  $v('vkMer').open = false;
  $v('vkFra').value = 'USD'; $v('vkTil').value = 'NOK';
  calc();
  $v('vkBelop').focus();
}

fyll($v('vkFra'), 'USD');
fyll($v('vkTil'), 'NOK');
['vkBelop', 'vkPaslag'].forEach(function (id) { $v(id).addEventListener('input', calc); });
['vkFra', 'vkTil'].forEach(function (id) { $v(id).addEventListener('change', calc); });
$v('vkBytt').addEventListener('click', function () { var f = $v('vkFra').value; $v('vkFra').value = $v('vkTil').value; $v('vkTil').value = f; calc(); });
$v('vkBeregn').addEventListener('click', function () { calc(); $v('vkResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$v('vkNullstill').addEventListener('click', nullstill);

resultActions({
  title: 'Valuta kalkulator',
  rows: function () {
    var s = siste, r = s.r;
    if (!r) return [['Resultat', '–']];
    var rows = [['Beløp', belopTxt(s.b) + ' ' + s.fra + ' (' + navn(s.fra) + ')'], ['Blir', belopTxt(r.brutto) + ' ' + s.til + ' (' + navn(s.til) + ')'],
      ['Kurs', '1 ' + s.fra + ' = ' + kursTxt(r.rate) + ' ' + s.til], ['Omvendt kurs', '1 ' + s.til + ' = ' + kursTxt(r.omvendt) + ' ' + s.fra]];
    if (s.p > 0) rows.push(['Med ' + nf(s.p, 0, 1) + ' % påslag', belopTxt(r.netto) + ' ' + s.til]);
    rows.push(['Kursdato', datoTxt(data.dato) + ', Norges Bank (midtkurs)']);
    return rows;
  },
  note: 'Kilde: Norges Bank, valutakurser (midtkurs). Kursene er veiledende og ikke bindende for bankene.',
  file: 'valuta.pdf',
});

calc();
if (document.readyState === 'complete') hent(); else window.addEventListener('load', hent);
