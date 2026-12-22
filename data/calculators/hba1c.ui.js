// Page code for /hba1c-kalkulator/. Runs in one closure after lib/hba1c.js (beregn, GRENSER, MAAL, ...) and
// lib/result-actions.js (resultActions).
var $h = function (id) { return document.getElementById(id); };
var nf = function (v, d) { return v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d }); };
var tall = function (s) { var v = parseFloat(String(s).replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
var type = function () { return document.querySelector('input[name="hbType"]:checked').value; };
var START = { mmol: '48', prosent: '6,5', glukose: '7,8' };
var LABEL = { mmol: 'HbA1c i mmol/mol', prosent: 'HbA1c i prosent', glukose: 'Gjennomsnittlig blodsukker i mmol/L' };
var siste = null;

function calc() {
  var t = type(), v = tall($h('hbVerdi').value), r = beregn(t, v);
  $h('hbVerdiLabel').textContent = LABEL[t];
  if (!r) {
    siste = null;
    $h('hbLabel').textContent = 'Skriv inn et tall';
    $h('hbMain').textContent = '–';
    $h('hbSub').textContent = 'Verdien må være mellom ' + GRENSER[t][0] + ' og ' + GRENSER[t][1] + '.';
    $h('hbRows').innerHTML = ''; $h('hbNote').textContent = '';
    return;
  }
  var inn = t === 'mmol' ? 'HbA1c ' + nf(v, v % 1 ? 1 : 0) + ' mmol/mol' : t === 'prosent' ? 'HbA1c ' + nf(v, 1) + ' %' : 'Snittblodsukker ' + nf(v, 1) + ' mmol/L';
  var mmol = nf(r.mmol, 0) + ' mmol/mol', pst = nf(r.prosent, 1) + ' %', glu = nf(r.glukose, 1) + ' mmol/L';
  var main = t === 'mmol' ? pst : mmol;
  var rows = [['HbA1c i mmol/mol', mmol], ['HbA1c i prosent', pst], ['Gjennomsnittlig blodsukker (anslag)', glu]];
  if (t !== 'glukose') rows.push(['Område', r.omraade.navn]);
  siste = { rows: [['Du skrev inn', inn]].concat(rows) };
  $h('hbLabel').textContent = inn + (t === 'glukose' ? ' tilsvarer omtrent' : ' er');
  $h('hbMain').textContent = main;
  $h('hbSub').textContent = t === 'glukose'
    ? 'Det er en HbA1c på omtrent ' + pst + '. Et anslag kan ikke brukes til diagnose.'
    : 'Det tilsvarer et gjennomsnittlig blodsukker på omtrent ' + glu + '.';
  $h('hbRows').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
  var note = [];
  if (t !== 'glukose' && r.omraade.id === 'diabetes') note.push('For å stille diagnosen må en verdi fra ' + DIABETES + ' mmol/mol bekreftes i en ny prøve. Har du allerede diabetes, er behandlingsmålet for de fleste omkring ' + MAAL + ' mmol/mol.');
  if (r.usikker) note.push('Anslaget for blodsukker er mer usikkert utenfor HbA1c ' + EAG_MIN + '–' + EAG_MAKS + ' %.');
  $h('hbNote').textContent = note.join(' ');
}

function nullstill() {
  document.querySelector('input[name="hbType"][value="mmol"]').checked = true;
  $h('hbVerdi').value = START.mmol;
  calc();
}

document.querySelectorAll('input[name="hbType"]').forEach(function (el) {
  el.addEventListener('change', function () { $h('hbVerdi').value = START[el.value]; calc(); });
});
$h('hbVerdi').addEventListener('input', calc);
$h('hbBeregn').addEventListener('click', function () { calc(); $h('hbResult').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$h('hbNullstill').addEventListener('click', function () { nullstill(); $h('hbVerdi').focus(); });

resultActions({
  title: 'HbA1c kalkulator',
  rows: function () { return siste ? siste.rows : [['Resultat', 'Skriv inn et tall']]; },
  note: 'Omregning: NGSP/IFCC. Snittblodsukker: ADAG-studien (anslag). Grenser: Helsedirektoratet. Ingen diagnose, snakk med legen din.',
  file: 'hba1c.pdf',
});

nullstill();
