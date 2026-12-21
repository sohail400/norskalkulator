// Page code for /utbytteskatt-kalkulator/. Runs in one closure after lib/utbytte.js (person, selskap, ...)
// and lib/result-actions.js (resultActions).
var $u = function (id) { return document.getElementById(id); };
var kr = function (v) { return Math.round(v).toLocaleString('nb-NO').replace(/\s/g, '\u00a0') + '\u00a0kr'; };
var pst = function (v) { return (Math.round(v * 100) / 100).toLocaleString('nb-NO') + '\u00a0%'; };
var minus = function (v) { return v > 0 ? '−' + kr(v) : kr(0); };
var tall = function (s) { var t = String(s).replace(/[\s\u00a0kr%]/g, '').replace(',', '.'); if (t === '') return 0; return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
var STD = { eier: 'person', utbytte: '10 000', inngang: '100 000', rente: String(SKJERMINGSRENTE[SISTE_RENTE_AAR]).replace('.', ','), kilde: '0', ubenyttet: '0' };
var siste = null;
var eier = function () { return document.querySelector('input[name="utEier"]:checked').value; };

function vis(rows) {
  $u('utRows').innerHTML = rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');
}

function tom(msg) {
  siste = null;
  $u('utMain').textContent = '–'; $u('utSub').textContent = msg; $u('utNote').textContent = ''; vis([]);
}

function calc() {
  var e = eier();
  $u('utPerson').hidden = e !== 'person';
  $u('utSelskap').hidden = e !== 'as';
  var utbytte = tall($u('utUtbytte').value);
  if (!(utbytte >= 0)) return tom('Skriv inn utbyttet som tall.');
  if (e === 'as') {
    var s = selskap({ utbytte: utbytte, konsern: $u('utKonsern').checked });
    var rowsAs = [
      ['Utbytte', kr(utbytte)],
      ['Skattepliktig (' + FRITAK_ANDEL + ' % av utbyttet)', kr(s.skattepliktig)],
      ['Skatt (' + SATS + ' %)', kr(s.skatt)],
      ['Netto utbytte', kr(s.netto)],
    ];
    siste = { rows: rowsAs };
    $u('utMain').textContent = kr(s.skatt);
    $u('utSub').textContent = 'Du sitter igjen med ' + kr(s.netto) + '. Effektiv skatt: ' + pst(s.effektiv) + '.';
    vis(rowsAs);
    $u('utNote').textContent = $u('utKonsern').checked ? 'Når selskapet eier 90 % eller mer, er utbyttet skattefritt (konsernregelen).' : 'Fritaksmetoden: bare 3 % av utbyttet er skattepliktig. Tas pengene senere ut til deg som person, skattes de igjen som utbytte.';
    return;
  }
  var inngang = tall($u('utInngang').value), rente = tall($u('utRente').value), kilde = tall($u('utKilde').value), ubenyttet = tall($u('utUbenyttet').value);
  if (!(inngang >= 0) || !(rente >= 0) || rente > 20 || !(kilde >= 0) || kilde > 100 || !(ubenyttet >= 0)) return tom('Skriv inn tallene som tall.');
  var ask = $u('utAsk').checked;
  var r = person({ utbytte: utbytte, inngang: inngang, ubenyttet: ubenyttet, rente: rente, kildeskatt: kilde, ask: ask });
  var rows = [['Utbytte', kr(utbytte)]];
  if (ask) {
    rows.push(['Skatt nå', kr(0)]);
  } else {
    rows.push(['Skjermingsfradrag', minus(r.fradrag)]);
    rows.push(['Skattepliktig utbytte', kr(r.skattepliktig)]);
    rows.push(['Oppjustert (× ' + String(OPPJUSTERING).replace('.', ',') + ')', kr(r.oppjustert)]);
    rows.push(['Norsk skatt (' + SATS + ' %)', kr(r.norskSkatt)]);
    if (r.kilde > 0) { rows.push(['Kildeskatt i utlandet', kr(r.kilde)]); rows.push(['Kreditfradrag', minus(r.kredit)]); }
    rows.push(['Skatt i alt', kr(r.skatt)]);
  }
  rows.push(['Netto utbytte', kr(r.netto)]);
  if (!ask) rows.push(['Ubenyttet skjerming til neste år', kr(r.nesteUbenyttet)]);
  siste = { rows: rows };
  $u('utMain').textContent = kr(r.skatt);
  $u('utSub').textContent = 'Du sitter igjen med ' + kr(r.netto) + '. Effektiv skatt: ' + pst(r.effektiv) + '.';
  vis(rows);
  var note = [];
  if (ask) note.push('På aksjesparekonto skattes utbyttet først når du tar ut mer enn du har satt inn. Skjermingen regnes da av innskuddet.');
  else if (r.fradrag > 0) note.push('Skjermingen gjør at ' + kr(r.fradrag) + ' av utbyttet er skattefritt.');
  if (!ask && r.kilde > r.kredit) note.push('Kildeskatten er høyere enn den norske skatten. Du får bare fradrag opp til den norske skatten.');
  $u('utNote').textContent = note.join(' ');
}

function nullstill() {
  document.querySelector('input[name="utEier"][value="' + STD.eier + '"]').checked = true;
  $u('utUtbytte').value = STD.utbytte; $u('utInngang').value = STD.inngang; $u('utRente').value = STD.rente;
  $u('utKilde').value = STD.kilde; $u('utUbenyttet').value = STD.ubenyttet;
  $u('utAsk').checked = false; $u('utKonsern').checked = false;
  calc();
}

var inputs = document.querySelector('.ut-calc .nk-calc-inputs');
inputs.addEventListener('input', function (e) { if (e.target.type === 'text') calc(); });
inputs.addEventListener('change', calc);
$u('utBeregn').addEventListener('click', function () { calc(); $u('utResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$u('utNullstill').addEventListener('click', function () { nullstill(); $u('utUtbytte').focus(); });

resultActions({
  title: 'Utbytteskatt kalkulator',
  rows: function () { return siste ? [['Eier', eier() === 'as' ? 'Aksjeselskap' : 'Privatperson']].concat(siste.rows) : [['Resultat', 'Skriv inn utbytte']]; },
  note: 'Satser for ' + AAR + ' fra Skatteetaten: oppjusteringsfaktor ' + String(OPPJUSTERING).replace('.', ',') + ', skatt på alminnelig inntekt ' + SATS + ' %.',
  file: 'utbytteskatt.pdf',
});

nullstill();
