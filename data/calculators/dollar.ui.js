// Page code for /dollar-til-nok-kalkulator/. Runs in one closure after NK_DATA (snapshot data/dollar.json, from
// scripts/make-dollar.mjs), lib/dollar.js (API_DAG, lesSerie, dagskurs, omregn) and lib/result-actions.js
// (resultActions). Today's rate is fetched from Norges Bank once the page has loaded; until then, or if that fails,
// the snapshot is used and its date is shown.
var $d = function (id) { return document.getElementById(id); };
var dag = { dato: NK_DATA.dato, kurs: NK_DATA.kurs, forrige: NK_DATA.forrige, forrigeDato: NK_DATA.forrigeDato }, live = false, siste = null;
var nf = function (v, min, max) { return v.toLocaleString('nb-NO', { minimumFractionDigits: min, maximumFractionDigits: max }).replace(/\s/g, '\u00a0'); };
var belopTxt = function (v) { return nf(v, v >= 100000 ? 0 : 2, 2); };
var kursTxt = function (v) { return nf(v, 4, 4); };
var datoTxt = function (iso) { var p = iso.split('-'); return Number(p[2]) + '.' + Number(p[1]) + '.' + p[0]; };
var tall = function (s) { var v = parseFloat(String(s).replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
var retning = function () { return document.querySelector('input[name="dsRetning"]:checked').value; };
var HURTIG = { usd: [1, 10, 25, 50, 100, 150, 500, 1000, 5000, 10000], nok: [100, 500, 1000, 2000, 5000, 10000, 50000, 100000] };

function calc() {
  var r = retning(), b = tall($d('dsBelop').value), p = tall($d('dsPaslag').value);
  if (!(p > 0)) p = 0; p = Math.min(50, p);
  var fra = r === 'usd' ? 'USD' : 'NOK', til = r === 'usd' ? 'NOK' : 'USD';
  $d('dsBelopLabel').textContent = r === 'usd' ? 'Beløp i dollar (USD)' : 'Beløp i norske kroner (NOK)';
  $d('dsHurtigT').textContent = r === 'usd' ? 'Vanlige beløp, dollar til kroner' : 'Vanlige beløp, kroner til dollar';
  $d('dsHurtig').innerHTML = HURTIG[r].map(function (m) { return '<tr><th scope="row">' + nf(m, 0, 0) + ' ' + fra + '</th><td>' + belopTxt(omregn(dag.kurs, m, r).brutto) + ' ' + til + '</td></tr>'; }).join('');
  $d('dsKurs').textContent = kursTxt(dag.kurs) + '\u00a0kr';
  $d('dsOmvendt').textContent = belopTxt(100 / dag.kurs) + ' USD';
  var e = dag.forrige ? (dag.kurs / dag.forrige - 1) * 100 : null;
  $d('dsEndring').textContent = e === null ? '–' : (e > 0 ? '+' : e < 0 ? '−' : '') + nf(Math.abs(e), 2, 2) + ' %';
  $d('dsDato').textContent = datoTxt(dag.dato) + (live ? '' : ' (lagret kurs)');
  var res = b >= 0 ? omregn(dag.kurs, b, r, p) : null;
  siste = res ? { r: r, b: b, p: p, res: res, fra: fra, til: til } : null;
  if (!res) {
    $d('dsLabel').textContent = 'Skriv inn et beløp';
    $d('dsMain').textContent = '–'; $d('dsSub').textContent = 'Beløpet må være et tall.'; $d('dsNetto').textContent = '–';
    return;
  }
  $d('dsLabel').textContent = belopTxt(b) + ' ' + fra + ' blir';
  $d('dsMain').textContent = belopTxt(res.brutto) + ' ' + til;
  $d('dsSub').textContent = (r === 'usd' ? 'Amerikanske dollar til norske kroner' : 'Norske kroner til amerikanske dollar') + ' med Norges Banks kurs' + (p > 0 ? '. Med ' + nf(p, 0, 1) + ' % påslag får du omtrent ' + belopTxt(res.netto) + ' ' + til + '.' : '.');
  $d('dsNetto').textContent = p > 0 ? belopTxt(res.netto) + ' ' + til + ' (' + nf(p, 0, 1) + ' %)' : 'Ikke lagt inn';
}

// the rate tables in the page text follow today's rate too
function oppdaterTekst() {
  document.querySelectorAll('.nk-table').forEach(function (fig) {
    var cap = fig.querySelector('caption');
    if (!cap || cap.textContent.indexOf('Dollar til kroner') !== 0) return;
    cap.textContent = cap.textContent.replace(/\d{1,2}\.\d{1,2}\.\d{4}/, datoTxt(dag.dato));
    fig.querySelectorAll('tbody tr').forEach(function (tr) {
      var c = tr.children, usd = tall(c[0].textContent), nok = tall(c[2] ? c[2].textContent : '');
      if (usd > 0) c[1].textContent = belopTxt(usd * dag.kurs).replace(/\u00a0/g, ' ') + ' kr';
      if (c[2] && nok > 0) c[3].textContent = belopTxt(nok / dag.kurs).replace(/\u00a0/g, ' ') + ' USD';
    });
  });
}

function hent() {
  fetch(API_DAG).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    var d = dagskurs(lesSerie(j));
    if (!(d.kurs > 0)) throw new Error('data');
    dag = d; live = true;
    calc(); oppdaterTekst();
  }).catch(function () { /* keep the snapshot; its date is shown */ });
}

function nullstill() {
  document.querySelector('input[name="dsRetning"][value="usd"]').checked = true;
  $d('dsBelop').value = '100'; $d('dsPaslag').value = ''; $d('dsMer').open = false;
  calc();
}

document.querySelectorAll('input[name="dsRetning"]').forEach(function (el) {
  el.addEventListener('change', function () { $d('dsBelop').value = el.value === 'usd' ? '100' : '1000'; calc(); });
});
['dsBelop', 'dsPaslag'].forEach(function (id) { $d(id).addEventListener('input', calc); });
$d('dsBeregn').addEventListener('click', function () { calc(); $d('dsResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$d('dsNullstill').addEventListener('click', function () { nullstill(); $d('dsBelop').focus(); });

resultActions({
  title: 'Dollar til NOK',
  rows: function () {
    var s = siste;
    if (!s) return [['Resultat', 'Skriv inn et beløp']];
    var rows = [['Beløp', belopTxt(s.b) + ' ' + s.fra], ['Blir', belopTxt(s.res.brutto) + ' ' + s.til], ['Dollarkurs', '1 USD = ' + kursTxt(dag.kurs) + ' kr']];
    if (s.p > 0) rows.push(['Med ' + nf(s.p, 0, 1) + ' % påslag', belopTxt(s.res.netto) + ' ' + s.til]);
    rows.push(['Kursdato', datoTxt(dag.dato) + ', Norges Bank (midtkurs)']);
    return rows;
  },
  note: 'Kilde: Norges Bank, valutakurser (midtkurs). Kursen er veiledende og ikke bindende for bankene.',
  file: 'dollar-til-nok.pdf',
});

nullstill();
if (document.readyState === 'complete') hent(); else window.addEventListener('load', hent);
