// Page code for /chf-til-nok-kalkulator/. Runs in one closure after NK_DATA (snapshot data/chf.json, from
// scripts/make-chf.mjs), lib/chf.js (API_DAG, lesSerie, dagskurs, omregn) and lib/result-actions.js
// (resultActions). Today's rate is fetched from Norges Bank once the page has loaded; until then, or if that fails,
// the snapshot is used and its date is shown.
var $c = function (id) { return document.getElementById(id); };
var dag = { dato: NK_DATA.dato, kurs: NK_DATA.kurs, forrige: NK_DATA.forrige, forrigeDato: NK_DATA.forrigeDato }, live = false, siste = null;
var nf = function (v, min, max) { return v.toLocaleString('nb-NO', { minimumFractionDigits: min, maximumFractionDigits: max }).replace(/\s/g, '\u00a0'); };
var belopTxt = function (v) { return nf(v, v >= 100000 ? 0 : 2, 2); };
var kursTxt = function (v) { return nf(v, 4, 4); };
var datoTxt = function (iso) { var p = iso.split('-'); return Number(p[2]) + '.' + Number(p[1]) + '.' + p[0]; };
var tall = function (s) { var v = parseFloat(String(s).replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
var retning = function () { return document.querySelector('input[name="cfRetning"]:checked').value; };
var HURTIG = { chf: [1, 10, 25, 50, 100, 150, 500, 1000, 5000, 10000], nok: [100, 500, 1000, 2000, 5000, 10000, 50000, 100000] };

function calc() {
  var r = retning(), b = tall($c('cfBelop').value), p = tall($c('cfPaslag').value);
  if (!(p > 0)) p = 0; p = Math.min(50, p);
  var fra = r === 'chf' ? 'CHF' : 'NOK', til = r === 'chf' ? 'NOK' : 'CHF';
  $c('cfBelopLabel').textContent = r === 'chf' ? 'Beløp i sveitsiske franc (CHF)' : 'Beløp i norske kroner (NOK)';
  $c('cfHurtigT').textContent = r === 'chf' ? 'Vanlige beløp, franc til kroner' : 'Vanlige beløp, kroner til franc';
  $c('cfHurtig').innerHTML = HURTIG[r].map(function (m) { return '<tr><th scope="row">' + nf(m, 0, 0) + ' ' + fra + '</th><td>' + belopTxt(omregn(dag.kurs, m, r).brutto) + ' ' + til + '</td></tr>'; }).join('');
  $c('cfKurs').textContent = kursTxt(dag.kurs) + '\u00a0kr';
  $c('cfOmvendt').textContent = belopTxt(100 / dag.kurs) + ' CHF';
  var e = dag.forrige ? (dag.kurs / dag.forrige - 1) * 100 : null;
  $c('cfEndring').textContent = e === null ? '–' : (e > 0 ? '+' : e < 0 ? '−' : '') + nf(Math.abs(e), 2, 2) + ' %';
  $c('cfDato').textContent = datoTxt(dag.dato) + (live ? '' : ' (lagret kurs)');
  var res = b >= 0 ? omregn(dag.kurs, b, r, p) : null;
  siste = res ? { r: r, b: b, p: p, res: res, fra: fra, til: til } : null;
  if (!res) {
    $c('cfLabel').textContent = 'Skriv inn et beløp';
    $c('cfMain').textContent = '–'; $c('cfSub').textContent = 'Beløpet må være et tall.'; $c('cfNetto').textContent = '–';
    return;
  }
  $c('cfLabel').textContent = belopTxt(b) + ' ' + fra + ' blir';
  $c('cfMain').textContent = belopTxt(res.brutto) + ' ' + til;
  $c('cfSub').textContent = (r === 'chf' ? 'Sveitsiske franc til norske kroner' : 'Norske kroner til sveitsiske franc') + ' med Norges Banks kurs' + (p > 0 ? '. Med ' + nf(p, 0, 1) + ' % påslag får du omtrent ' + belopTxt(res.netto) + ' ' + til + '.' : '.');
  $c('cfNetto').textContent = p > 0 ? belopTxt(res.netto) + ' ' + til + ' (' + nf(p, 0, 1) + ' %)' : 'Ikke lagt inn';
}

// the rate tables in the page text follow today's rate too
function oppdaterTekst() {
  document.querySelectorAll('.nk-table').forEach(function (fig) {
    var cap = fig.querySelector('caption');
    if (!cap || cap.textContent.indexOf('CHF til kroner') !== 0) return;
    cap.textContent = cap.textContent.replace(/\d{1,2}\.\d{1,2}\.\d{4}/, datoTxt(dag.dato));
    fig.querySelectorAll('tbody tr').forEach(function (tr) {
      var c = tr.children, chf = tall(c[0].textContent), nok = tall(c[2] ? c[2].textContent : '');
      if (chf > 0) c[1].textContent = belopTxt(chf * dag.kurs).replace(/\u00a0/g, ' ') + ' kr';
      if (c[2] && nok > 0) c[3].textContent = belopTxt(nok / dag.kurs).replace(/\u00a0/g, ' ') + ' CHF';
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
  document.querySelector('input[name="cfRetning"][value="chf"]').checked = true;
  $c('cfBelop').value = '100'; $c('cfPaslag').value = ''; $c('cfMer').open = false;
  calc();
}

document.querySelectorAll('input[name="cfRetning"]').forEach(function (el) {
  el.addEventListener('change', function () { $c('cfBelop').value = el.value === 'chf' ? '100' : '1000'; calc(); });
});
['cfBelop', 'cfPaslag'].forEach(function (id) { $c(id).addEventListener('input', calc); });
$c('cfBeregn').addEventListener('click', function () { calc(); $c('cfResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$c('cfNullstill').addEventListener('click', function () { nullstill(); $c('cfBelop').focus(); });

resultActions({
  title: 'CHF til NOK',
  rows: function () {
    var s = siste;
    if (!s) return [['Resultat', 'Skriv inn et beløp']];
    var rows = [['Beløp', belopTxt(s.b) + ' ' + s.fra], ['Blir', belopTxt(s.res.brutto) + ' ' + s.til], ['Franckurs', '1 CHF = ' + kursTxt(dag.kurs) + ' kr']];
    if (s.p > 0) rows.push(['Med ' + nf(s.p, 0, 1) + ' % påslag', belopTxt(s.res.netto) + ' ' + s.til]);
    rows.push(['Kursdato', datoTxt(dag.dato) + ', Norges Bank (midtkurs)']);
    return rows;
  },
  note: 'Kilde: Norges Bank, valutakurser (midtkurs). Kursen er veiledende og ikke bindende for bankene.',
  file: 'chf-til-nok.pdf',
});

nullstill();
if (document.readyState === 'complete') hent(); else window.addEventListener('load', hent);
